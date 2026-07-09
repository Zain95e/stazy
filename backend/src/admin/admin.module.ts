import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { HostelsModule } from '../hostels/hostels.module';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';

@Module({
  imports: [UsersModule, HostelsModule],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
