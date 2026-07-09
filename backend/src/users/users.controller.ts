import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Authenticated students/managers/admins can fetch their own profile.
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() current: { userId: string }) {
    const user = await this.usersService.findById(current.userId);
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
  }
}
