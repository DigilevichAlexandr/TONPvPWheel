import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../entities/user.entity';
import { ReferralsService } from './referrals.service';

@Controller('referrals')
@UseGuards(JwtAuthGuard)
export class ReferralsController {
  constructor(private readonly referrals: ReferralsService) {}

  @Get('stats')
  stats(@Req() req: { user: User }) {
    return this.referrals.getStats(req.user.id);
  }

  @Get('link')
  link(@Req() req: { user: User }) {
    return this.referrals.getLink(req.user);
  }
}
