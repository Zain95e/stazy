import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Hostel } from './hostel.entity';
import { Booking } from '../../bookings/entities/booking.entity';

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 60 })
  roomType: string; // e.g. "single", "shared-2", "shared-4"

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerMonth: number;

  @Column({ default: 1 })
  totalCapacity: number;

  // Decremented whenever a booking is approved (FR-5 Inventory Consistency).
  @Column({ default: 1 })
  availableCount: number;

  @ManyToOne(() => Hostel, (hostel) => hostel.rooms, { onDelete: 'CASCADE' })
  hostel: Hostel;

  @OneToMany(() => Booking, (booking) => booking.room)
  bookings: Booking[];
}
