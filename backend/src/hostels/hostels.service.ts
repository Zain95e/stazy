import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hostel } from './entities/hostel.entity';
import { Room } from './entities/room.entity';
import { CreateHostelDto } from './dto/create-hostel.dto';
import { FilterHostelDto } from './dto/filter-hostel.dto';
import { HostelStatus } from '../common/enums/status.enum';

@Injectable()
export class HostelsService implements OnModuleInit {
  private readonly logger = new Logger(HostelsService.name);
  // Set once at boot: whether pg_trgm is available for fuzzy search (see onModuleInit).
  private trgmAvailable = false;

  constructor(
    @InjectRepository(Hostel) private hostelRepo: Repository<Hostel>,
    @InjectRepository(Room) private roomRepo: Repository<Room>,
  ) {}

  async onModuleInit() {
    // pg_trgm is a "trusted" extension - installable by the DB owner without
    // superuser. If it can't be enabled (e.g. locked-down managed Postgres),
    // browse() below falls back to a plain ILIKE search instead of erroring.
    try {
      await this.hostelRepo.manager.query('CREATE EXTENSION IF NOT EXISTS pg_trgm');
      this.trgmAvailable = true;
    } catch (err) {
      this.logger.warn(
        `Could not enable pg_trgm — search will fall back to plain substring match: ${
          (err as Error).message
        }`,
      );
    }
  }

  // Public search - only ever returns ACTIVE (admin-approved) listings (FR-1, FR-4).
  async browse(filter: FilterHostelDto) {
    const qb = this.hostelRepo
      .createQueryBuilder('hostel')
      .leftJoinAndSelect('hostel.rooms', 'room')
      .where('hostel.status = :status', { status: HostelStatus.ACTIVE });

    if (filter.maxDistanceKm !== undefined) {
      qb.andWhere('hostel.distanceToUniversityKm <= :maxDistance', {
        maxDistance: filter.maxDistanceKm,
      });
    }
    if (filter.maxPrice !== undefined) {
      qb.andWhere('room.pricePerMonth <= :maxPrice', { maxPrice: filter.maxPrice });
    }

    if (filter.q && this.trgmAvailable) {
      // Typo-tolerant free-text search across name/city/university/address.
      // word_similarity (not similarity/`%`) is used because it scores the query
      // against the best-matching word *within* a longer field (e.g. "Hazera" still
      // finds "Hazara University") rather than the two full strings' overall overlap.
      // ILIKE is kept as a fallback for short substrings word_similarity can miss.
      qb.andWhere(
        `(
          word_similarity(:q, hostel.name) > 0.3 OR
          word_similarity(:q, hostel.city) > 0.3 OR
          word_similarity(:q, hostel."nearestUniversity") > 0.3 OR
          hostel.name ILIKE '%' || :q || '%' OR
          hostel.city ILIKE '%' || :q || '%' OR
          hostel."nearestUniversity" ILIKE '%' || :q || '%' OR
          hostel.address ILIKE '%' || :q || '%'
        )`,
        { q: filter.q },
      );
      qb.addSelect(
        `GREATEST(
          word_similarity(:q, hostel.name),
          word_similarity(:q, hostel.city),
          word_similarity(:q, hostel."nearestUniversity")
        )`,
        'relevance',
      ).setParameter('q', filter.q);
      qb.orderBy('relevance', 'DESC').addOrderBy('hostel.distanceToUniversityKm', 'ASC');
    } else if (filter.q) {
      // Fallback when pg_trgm isn't available: plain substring match, no relevance ranking.
      qb.andWhere(
        `(
          hostel.name ILIKE '%' || :q || '%' OR
          hostel.city ILIKE '%' || :q || '%' OR
          hostel."nearestUniversity" ILIKE '%' || :q || '%' OR
          hostel.address ILIKE '%' || :q || '%'
        )`,
        { q: filter.q },
      );
      qb.orderBy('hostel.distanceToUniversityKm', 'ASC');
    } else {
      qb.orderBy('hostel.distanceToUniversityKm', 'ASC');
    }

    return qb.getMany();
  }

  async findOnePublic(id: string) {
    const hostel = await this.hostelRepo.findOne({
      where: { id, status: HostelStatus.ACTIVE },
      relations: ['rooms', 'reviews', 'reviews.student'],
    });
    if (!hostel) throw new NotFoundException('Hostel not found or not yet verified.');
    return hostel;
  }

  findByManager(managerId: string) {
    return this.hostelRepo.find({
      where: { manager: { id: managerId } },
      relations: ['rooms'],
      order: { createdAt: 'DESC' },
    });
  }

  async create(managerId: string, dto: CreateHostelDto) {
    const hostel = this.hostelRepo.create({
      name: dto.name,
      description: dto.description,
      city: dto.city,
      address: dto.address,
      latitude: dto.latitude,
      longitude: dto.longitude,
      nearestUniversity: dto.nearestUniversity,
      distanceToUniversityKm: dto.distanceToUniversityKm,
      amenities: dto.amenities,
      imageUrls: dto.imageUrls,
      manager: { id: managerId } as any,
      status: HostelStatus.PENDING, // always starts pending admin verification (FR-4)
      rooms: dto.rooms.map((r) =>
        this.roomRepo.create({
          roomType: r.roomType,
          pricePerMonth: r.pricePerMonth,
          totalCapacity: r.totalCapacity,
          availableCount: r.totalCapacity,
        }),
      ),
    });
    return this.hostelRepo.save(hostel);
  }

  async update(managerId: string, hostelId: string, dto: Partial<CreateHostelDto>) {
    const hostel = await this.hostelRepo.findOne({
      where: { id: hostelId },
      relations: ['manager'],
    });
    if (!hostel) throw new NotFoundException('Hostel not found.');
    if (hostel.manager.id !== managerId) {
      throw new ForbiddenException('You do not manage this hostel.');
    }

    Object.assign(hostel, dto);

    // Listing Integrity (SRS 5.2): any edit to an already-approved listing must
    // pull it back into the verification queue and hide it from public search.
    if (hostel.status === HostelStatus.ACTIVE) {
      hostel.status = HostelStatus.PENDING;
      hostel.hasUnreviewedEdits = true;
    }

    return this.hostelRepo.save(hostel);
  }

  async remove(managerId: string, hostelId: string) {
    const hostel = await this.hostelRepo.findOne({
      where: { id: hostelId },
      relations: ['manager'],
    });
    if (!hostel) throw new NotFoundException('Hostel not found.');
    if (hostel.manager.id !== managerId) {
      throw new ForbiddenException('You do not manage this hostel.');
    }
    // Rooms/bookings/reviews cascade via ON DELETE CASCADE foreign keys.
    await this.hostelRepo.remove(hostel);
  }

  async setRoomAvailability(managerId: string, roomId: string, availableCount: number) {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ['hostel', 'hostel.manager'],
    });
    if (!room) throw new NotFoundException('Room not found.');
    if (room.hostel.manager.id !== managerId) {
      throw new ForbiddenException('You do not manage this room.');
    }
    room.availableCount = Math.max(0, Math.min(availableCount, room.totalCapacity));
    return this.roomRepo.save(room);
  }

  // --- Admin operations ---

  findPendingVerification() {
    return this.hostelRepo.find({
      where: { status: HostelStatus.PENDING },
      relations: ['manager', 'rooms'],
      order: { createdAt: 'ASC' },
    });
  }

  // Full moderation view - every listing regardless of status, for admin delete/oversight.
  findAllForAdmin() {
    return this.hostelRepo.find({
      relations: ['manager', 'rooms'],
      order: { createdAt: 'DESC' },
    });
  }

  async removeAsAdmin(hostelId: string) {
    const hostel = await this.hostelRepo.findOne({ where: { id: hostelId } });
    if (!hostel) throw new NotFoundException('Hostel not found.');
    await this.hostelRepo.remove(hostel);
  }

  async approve(hostelId: string) {
    const hostel = await this.hostelRepo.findOne({ where: { id: hostelId } });
    if (!hostel) throw new NotFoundException('Hostel not found.');
    hostel.status = HostelStatus.ACTIVE;
    hostel.hasUnreviewedEdits = false;
    hostel.rejectionReason = null;
    return this.hostelRepo.save(hostel);
  }

  async reject(hostelId: string, reason: string) {
    const hostel = await this.hostelRepo.findOne({ where: { id: hostelId } });
    if (!hostel) throw new NotFoundException('Hostel not found.');
    hostel.status = HostelStatus.REJECTED;
    hostel.rejectionReason = reason;
    return this.hostelRepo.save(hostel);
  }

  getRoomForBooking(roomId: string) {
    return this.roomRepo.findOne({ where: { id: roomId }, relations: ['hostel'] });
  }

  saveRoom(room: Room) {
    return this.roomRepo.save(room);
  }
}
