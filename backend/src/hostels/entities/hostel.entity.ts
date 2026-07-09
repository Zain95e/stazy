import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Room } from './room.entity';
import { Review } from '../../reviews/entities/review.entity';
import { HostelStatus } from '../../common/enums/status.enum';

@Entity('hostels')
export class Hostel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  // Region is constrained per SRS 2.5 Regional Optimization (Abbottabad / Mansehra initially).
  @Column({ length: 60 })
  city: string;

  @Column({ length: 255 })
  address: string;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  @Column({ length: 120 })
  nearestUniversity: string;

  // Straight-line distance in km to nearestUniversity, used for proximity filtering (FR-2).
  @Column({ type: 'double precision', default: 0 })
  distanceToUniversityKm: number;

  @Column('text', { array: true, default: () => "'{}'" })
  amenities: string[]; // e.g. ["wifi", "power_backup", "laundry"]

  @Column('text', { array: true, default: () => "'{}'" })
  imageUrls: string[];

  @Column({
    type: 'enum',
    enum: HostelStatus,
    default: HostelStatus.PENDING,
  })
  status: HostelStatus;

  // If a manager edits an approved listing, it must return to the verification
  // queue automatically (SRS 5.2 Listing Integrity).
  @Column({ default: false })
  hasUnreviewedEdits: boolean;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @ManyToOne(() => User, (user) => user.hostels, { onDelete: 'CASCADE' })
  manager: User;

  @OneToMany(() => Room, (room) => room.hostel, { cascade: true })
  rooms: Room[];

  @OneToMany(() => Review, (review) => review.hostel)
  reviews: Review[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
