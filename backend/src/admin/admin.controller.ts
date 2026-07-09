import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

// Every route in this controller is admin-only (SRS 2.2 Admin Module).
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  dashboard() {
    return this.adminService.dashboardSummary();
  }

  @Get('managers/pending')
  pendingManagers() {
    return this.adminService.pendingManagers();
  }

  @Patch('users/:id/verify')
  verify(@Param('id') id: string) {
    return this.adminService.verifyUser(id);
  }

  @Patch('users/:id/suspend')
  suspend(@Param('id') id: string) {
    return this.adminService.suspendUser(id);
  }
}
