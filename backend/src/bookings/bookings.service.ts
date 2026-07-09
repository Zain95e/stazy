import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '../common/enums/status.enum';
import { HostelsService } from '../hostels/hostels.service';

const RESPONSE_WINDOW_HOURS = 48; // Booking Resolution Rule, SRS 5.5

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private repo: Repository<Booking>,
    private hostelsService: HostelsService,
  ) {}

  // Execute Room Reservation use case (SRS 4.3.3).
  async create(studentId: string, dto: CreateBookingDto) {
    const room = await this.hostelsService.getRoomForBooking(dto.roomId);
    if (!room) throw new NotFoundException('Room not found.');
    if (room.availableCount < 1) {
      throw new BadRequestException('No rooms available for this listing.');
    }

    const respondBy = new Date();
    respondBy.setHours(respondBy.getHours() + RESPONSE_WINDOW_HOURS);

    const booking = this.repo.create({
      student: { id: studentId } as any,
      room: { id: dto.roomId } as any,
      moveInDate: new Date(dto.moveInDate),
      respondByDate: respondBy,
      status: BookingStatus.PENDING,
    });
    return this.repo.save(booking);
  }

  findForStudent(studentId: string) {
    return this.repo.find({
      where: { student: { id: studentId } },
      relations: ['room', 'room.hostel'],
      order: { createdAt: 'DESC' },
    });
  }

  findForManager(managerId: string) {
    return this.repo
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.room', 'room')
      .leftJoinAndSelect('room.hostel', 'hostel')
      .leftJoinAndSelect('booking.student', 'student')
      .where('hostel.managerId = :managerId', { managerId })
      .orderBy('booking.createdAt', 'DESC')
      .getMany();
  }

  async respond(managerId: string, bookingId: string, approve: boolean) {
    const booking = await this.repo.findOne({
      where: { id: bookingId },
      relations: ['room', 'room.hostel', 'room.hostel.manager'],
    });
    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.room.hostel.manager.id !== managerId) {
      throw new ForbiddenException('You do not manage this booking.');
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('This booking has already been resolved.');
    }

    if (approve) {
      if (booking.room.availableCount < 1) {
        throw new BadRequestException('Room is no longer available.');
      }
      booking.status = BookingStatus.APPROVED;
      // Inventory Consistency (FR-5): decrement availability immediately on approval.
      booking.room.availableCount -= 1;
      await this.hostelsService.saveRoom(booking.room);
    } else {
      booking.status = BookingStatus.REJECTED;
    }

    return this.repo.save(booking);
  }

  // Intended to run on a schedule (e.g. a cron job) to enforce the 48-hour SLA.
  async expireOverdueBookings() {
    const overdue = await this.repo
      .createQueryBuilder('booking')
      .where('booking.status = :status', { status: BookingStatus.PENDING })
      .andWhere('booking.respondByDate < :now', { now: new Date() })
      .getMany();

    for (const booking of overdue) {
      booking.status = BookingStatus.EXPIRED;
    }
    return this.repo.save(overdue);
  }
}
