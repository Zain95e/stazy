import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { HostelsService } from '../hostels/hostels.service';
import { UserVerificationStatus } from '../common/enums/status.enum';

@Injectable()
export class AdminService {
  constructor(
    private usersService: UsersService,
    private hostelsService: HostelsService,
  ) {}

  // Simple activity summary for the admin monitoring panel (SRS 2.2 Admin Module).
  async dashboardSummary() {
    const [allUsers, pendingManagers, pendingListings] = await Promise.all([
      this.usersService.findAll(),
      this.usersService.findPendingManagers(),
      this.hostelsService.findPendingVerification(),
    ]);

    return {
      totalUsers: allUsers.length,
      pendingManagerVerifications: pendingManagers.length,
      pendingListingVerifications: pendingListings.length,
    };
  }

  verifyUser(id: string) {
    return this.usersService.setVerificationStatus(id, UserVerificationStatus.VERIFIED);
  }

  suspendUser(id: string) {
    return this.usersService.setVerificationStatus(id, UserVerificationStatus.SUSPENDED);
  }

  pendingManagers() {
    return this.usersService.findPendingManagers();
  }
}
