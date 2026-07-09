import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';
import { Hostel } from '../hostels/entities/hostel.entity';
import { Room } from '../hostels/entities/room.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { Review } from '../reviews/entities/review.entity';

// Central TypeORM configuration. All entities map through TypeORM (SRS 2.5)
// instead of raw SQL, to avoid injection vulnerabilities.
export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [User, Hostel, Room, Booking, Review],
    synchronize: process.env.NODE_ENV !== 'production', // use migrations in production
    logging: process.env.NODE_ENV === 'development',
  }),
);
