import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WheelService } from './wheel.service';
import { WheelGateway } from './wheel.gateway';

@Injectable()
export class WheelScheduler {
  private readonly logger = new Logger(WheelScheduler.name);

  constructor(
    private readonly wheel: WheelService,
    private readonly gateway: WheelGateway,
  ) {}

  @Cron(CronExpression.EVERY_SECOND)
  async tick() {
    const before = await this.wheel.getCurrentRound();
    await this.wheel.processExpiredRounds();
    const after = await this.wheel.getCurrentRound();
    if (before.id !== after.id || before.status !== after.status) {
      this.gateway.emitRoundUpdate(after);
      if (after.status === 'finished' || before.status === 'spinning') {
        this.gateway.emitSpinResult(after);
      }
    }
  }
}
