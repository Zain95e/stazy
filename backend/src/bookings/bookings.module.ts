import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { HostelsModule } from '../hostels/hostels.module';

@Module({
  imports: [TypeOrmModule.forFeature([Booking]), HostelsModule],
  providers: [BookingsService],
  controllers: [BookingsController],
})
export class BookingsModule {}
