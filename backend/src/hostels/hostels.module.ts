import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hostel } from './entities/hostel.entity';
import { Room } from './entities/room.entity';
import { HostelsService } from './hostels.service';
import { HostelsController } from './hostels.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Hostel, Room])],
  providers: [HostelsService],
  controllers: [HostelsController],
  exports: [HostelsService],
})
export class HostelsModule {}
