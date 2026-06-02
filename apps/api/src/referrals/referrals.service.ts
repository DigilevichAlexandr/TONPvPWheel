import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Referral } from '../entities/referral.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class ReferralsService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Referral) private readonly referrals: Repository<Referral>,
  ) {}

  async getStats(userId: string) {
    const l1 = await this.referrals.find({ where: { inviterId: userId, level: 1 } });
    const l2 = await this.referrals.find({ where: { inviterId: userId, level: 2 } });
    return {
      level1Count: l1.length,
      level2Count: l2.length,
      level1Earnings: l1.reduce((s, r) => s + parseFloat(r.totalEarned), 0),
      level2Earnings: l2.reduce((s, r) => s + parseFloat(r.totalEarned), 0),
    };
  }

  getLink(user: User) {
    const bot = this.config.get('TELEGRAM_BOT_USERNAME') || 'YourBot';
    return {
      url: `https://t.me/${bot}?start=${user.referralCode}`,
      code: user.referralCode,
    };
  }
}
