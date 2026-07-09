import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hostel } from './entities/hostel.entity';
import { Room } from './entities/room.entity';
import { CreateHostelDto } from './dto/create-hostel.dto';
import { FilterHostelDto } from './dto/filter-hostel.dto';
import { HostelStatus } from '../common/enums/status.enum';

@Injectable()
export class HostelsService {
  constructor(
    @InjectRepository(Hostel) private hostelRepo: Repository<Hostel>,
    @InjectRepository(Room) private roomRepo: Repository<Room>,
  ) {}

  // Public search - only ever returns ACTIVE (admin-approved) listings (FR-1, FR-4).
  async browse(filter: FilterHostelDto) {
    const qb = this.hostelRepo
      .createQueryBuilder('hostel')
      .leftJoinAndSelect('hostel.rooms', 'room')
      .where('hostel.status = :status', { status: HostelStatus.ACTIVE });

    if (filter.city) {
      qb.andWhere('LOWER(hostel.city) = LOWER(:city)', { city: filter.city });
    }
    if (filter.university) {
      qb.andWhere('LOWER(hostel.nearestUniversity) LIKE LOWER(:uni)', {
        uni: `%${filter.university}%`,
      });
    }
    if (filter.maxDistanceKm !== undefined) {
      qb.andWhere('hostel.distanceToUniversityKm <= :maxDistance', {
        maxDistance: filter.maxDistanceKm,
      });
    }
    if (filter.maxPrice !== undefined) {
      qb.andWhere('room.pricePerMonth <= :maxPrice', { maxPrice: filter.maxPrice });
    }

    qb.orderBy('hostel.distanceToUniversityKm', 'ASC');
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
