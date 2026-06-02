import { Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BalanceService } from '../common/balance.service';
import { TestModeService } from '../common/test-mode.service';
import { User } from '../entities/user.entity';

@Controller('balance')
@UseGuards(JwtAuthGuard)
export class BalanceController {
  constructor(
    private readonly balance: BalanceService,
    private readonly testMode: TestModeService,
  ) {}

  @Get()
  get(@Req() req: { user: User }) {
    return this.balance.getBalances(req.user.id);
  }

  @Get('history')
  history(@Req() req: { user: User }) {
    return this.balance.history(req.user.id);
  }

  @Post('test-refill')
  async testRefill(@Req() req: { user: User }) {
    this.testMode.assertEnabled();
    const balances = await this.testMode.applyTestBalances(req.user.id);
    return { ok: true, balances, testMode: true };
  }
}
