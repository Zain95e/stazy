import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Hostel } from '../../hostels/entities/hostel.entity';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.reviews, { onDelete: 'CASCADE' })
  student: User;

  @ManyToOne(() => Hostel, (hostel) => hostel.reviews, { onDelete: 'CASCADE' })
  hostel: Hostel;

  @Column({ type: 'smallint' })
  rating: number; // 1-5

  @Column({ type: 'text' })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;
}
