import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserVerificationStatus } from '../common/enums/status.enum';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  findPendingManagers() {
    return this.repo.find({
      where: { verificationStatus: UserVerificationStatus.PENDING },
      order: { createdAt: 'ASC' },
    });
  }

  async setVerificationStatus(id: string, status: UserVerificationStatus) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found.');
    user.verificationStatus = status;
    return this.repo.save(user);
  }
}
