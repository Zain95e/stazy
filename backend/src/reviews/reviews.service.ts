import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { BookingStatus } from '../common/enums/status.enum';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review) private reviewRepo: Repository<Review>,
    @InjectRepository(Booking) private bookingRepo: Repository<Booking>,
  ) {}

  // Review Submission Rule (SRS 5.5): only students with a confirmed booking
  // for this hostel may leave a review.
  async create(studentId: string, hostelId: string, rating: number, comment: string) {
    const hasConfirmedBooking = await this.bookingRepo
      .createQueryBuilder('booking')
      .leftJoin('booking.room', 'room')
      .leftJoin('room.hostel', 'hostel')
      .where('booking.studentId = :studentId', { studentId })
      .andWhere('hostel.id = :hostelId', { hostelId })
      .andWhere('booking.status = :status', { status: BookingStatus.APPROVED })
      .getExists();

    if (!hasConfirmedBooking) {
      throw new ForbiddenException(
        'You can only review hostels you have a confirmed booking with.',
      );
    }

    const review = this.reviewRepo.create({
      student: { id: studentId } as any,
      hostel: { id: hostelId } as any,
      rating,
      comment,
    });
    return this.reviewRepo.save(review);
  }

  findForHostel(hostelId: string) {
    return this.reviewRepo.find({
      where: { hostel: { id: hostelId } },
      relations: ['student'],
      order: { createdAt: 'DESC' },
    });
  }
}
