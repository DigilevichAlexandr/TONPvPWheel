import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Deposit } from '../entities/deposit.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { BalanceService } from '../common/balance.service';
import { AuditService } from '../common/audit.service';

@Injectable()
export class TonService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Deposit) private readonly deposits: Repository<Deposit>,
    @InjectRepository(Withdrawal) private readonly withdrawals: Repository<Withdrawal>,
    private readonly balance: BalanceService,
    private readonly audit: AuditService,
  ) {}

  getDepositInfo(userId: string) {
    return {
      receiverWallet: this.config.get('TON_RECEIVER_WALLET') || '',
      comment: `dep_${userId.slice(0, 8)}`,
      minAmount: 0.1,
    };
  }

  async confirmDeposit(userId: string, amount: number, txHash: string) {
    const dep = await this.deposits.save({
      userId,
      amount: amount.toFixed(9),
      currency: 'TON',
      status: 'confirmed',
      txHash,
    });
    await this.balance.adjust(userId, 'TON', amount, 'deposit', dep.id);
    await this.audit.log('deposit.ton', userId, { amount, txHash });
    return dep;
  }

  async requestWithdraw(userId: string, amount: number, address: string) {
    const min = Number(this.config.get('TON_MIN_WITHDRAW') || 0.5);
    const fee = Number(this.config.get('TON_WITHDRAW_FEE') || 0.05);
    if (amount < min) throw new BadRequestException(`Minimum withdraw ${min} TON`);
    const total = amount + fee;
    await this.balance.adjust(userId, 'TON', -total, 'withdraw_request');
    const w = await this.withdrawals.save({
      userId,
      amount: amount.toFixed(9),
      address,
      fee: fee.toFixed(9),
      status: 'pending',
    });
    await this.audit.log('withdraw.request', userId, { amount, address });
    return w;
  }
}
