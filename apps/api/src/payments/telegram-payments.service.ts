import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Deposit } from '../entities/deposit.entity';
import { BalanceService } from '../common/balance.service';

/**
 * Telegram Stars & Gifts — integration stubs.
 * Production: wire Bot API createInvoiceLink / pre_checkout / successful_payment webhooks.
 */
@Injectable()
export class TelegramPaymentsService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Deposit) private readonly deposits: Repository<Deposit>,
    private readonly balance: BalanceService,
  ) {}

  async createStarsInvoice(userId: string, starsAmount: number) {
    const rate = Number(this.config.get('STARS_TO_TON_RATE') || 0.01);
    return {
      invoicePayload: `stars_${userId}_${starsAmount}`,
      starsAmount,
      equivalentTon: starsAmount * rate,
      /** POST /api/v1/payments/stars/webhook after successful_payment */
    };
  }

  async confirmStarsPayment(userId: string, starsAmount: number, paymentId: string) {
    await this.deposits.save({
      userId,
      amount: starsAmount.toFixed(2),
      currency: 'STARS',
      status: 'confirmed',
      txHash: paymentId,
    });
    await this.balance.adjust(userId, 'STARS', starsAmount, 'deposit_stars', paymentId);
    return { ok: true };
  }

  async creditGift(userId: string, giftId: string) {
    const rate = Number(this.config.get('GIFT_TO_TON_RATE') || 0.5);
    await this.deposits.save({
      userId,
      amount: '1',
      currency: 'GIFTS',
      status: 'confirmed',
      meta: { giftId, rate },
    });
    await this.balance.adjust(userId, 'GIFTS', 1, 'deposit_gift', giftId);
    return { ok: true, equivalentTon: rate };
  }
}
