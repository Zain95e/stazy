import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { HostelsService } from './hostels.service';
import { CreateHostelDto } from './dto/create-hostel.dto';
import { FilterHostelDto } from './dto/filter-hostel.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('hostels')
export class HostelsController {
  constructor(private hostelsService: HostelsService) {}

  // Public, unauthenticated browsing + filtering (FR-1, FR-2).
  @Get()
  browse(@Query() filter: FilterHostelDto) {
    return this.hostelsService.browse(filter);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.hostelsService.findOnePublic(id);
  }

  // --- Hostel Manager routes ---

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER)
  @Get('manager/mine')
  myListings(@CurrentUser() user: { userId: string }) {
    return this.hostelsService.findByManager(user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER)
  @Post('manager')
  create(@CurrentUser() user: { userId: string }, @Body() dto: CreateHostelDto) {
    return this.hostelsService.create(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER)
  @Patch('manager/:id')
  update(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
    @Body() dto: Partial<CreateHostelDto>,
  ) {
    return this.hostelsService.update(user.userId, id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER)
  @Patch('manager/rooms/:roomId/availability')
  setAvailability(
    @CurrentUser() user: { userId: string },
    @Param('roomId') roomId: string,
    @Body('availableCount') availableCount: number,
  ) {
    return this.hostelsService.setRoomAvailability(user.userId, roomId, availableCount);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER)
  @Delete('manager/:id')
  remove(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return this.hostelsService.remove(user.userId, id);
  }

  // --- Admin routes ---

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/pending')
  pending() {
    return this.hostelsService.findPendingVerification();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/all')
  allForAdmin() {
    return this.hostelsService.findAllForAdmin();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('admin/:id/approve')
  approve(@Param('id') id: string) {
    return this.hostelsService.approve(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('admin/:id/reject')
  reject(@Param('id') id: string, @Body('reason') reason: string) {
    return this.hostelsService.reject(id, reason);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('admin/:id')
  removeAsAdmin(@Param('id') id: string) {
    return this.hostelsService.removeAsAdmin(id);
  }
}
