import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import type { Currency } from '@tonpvp/shared';

@Injectable()
export class BalanceService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(BalanceLedger) private readonly ledger: Repository<BalanceLedger>,
  ) {}

  private field(currency: Currency): keyof User {
    if (currency === 'TON') return 'balanceTon';
    if (currency === 'STARS') return 'balanceStars';
    return 'balanceGifts';
  }

  async getBalances(userId: string) {
    const u = await this.users.findOneByOrFail({ id: userId });
    return {
      ton: parseFloat(u.balanceTon),
      stars: parseFloat(u.balanceStars),
      gifts: u.balanceGifts,
    };
  }

  async adjust(
    userId: string,
    currency: Currency,
    delta: number,
    type: string,
    reference?: string,
    meta?: Record<string, unknown>,
  ) {
    if (delta === 0) return;
    return this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(User);
      const ledgerRepo = manager.getRepository(BalanceLedger);
      const user = await userRepo.findOne({ where: { id: userId } });
      if (!user) throw new BadRequestException('User not found');

      const field = this.field(currency);
      let current: number;
      if (currency === 'GIFTS') {
        current = user.balanceGifts;
        const next = current + delta;
        if (next < 0) throw new BadRequestException('Insufficient gifts balance');
        user.balanceGifts = next;
      } else {
        current = parseFloat(String(user[field]));
        const next = current + delta;
        if (next < 0) throw new BadRequestException(`Insufficient ${currency} balance`);
        if (currency === 'TON') user.balanceTon = next.toFixed(9);
        else user.balanceStars = next.toFixed(2);
      }

      await userRepo.save(user);
      const balanceAfter =
        currency === 'GIFTS' ? user.balanceGifts : parseFloat(String(user[field]));

      await ledgerRepo.save({
        userId,
        type,
        currency,
        amount: delta.toFixed(currency === 'GIFTS' ? 0 : currency === 'STARS' ? 2 : 9),
        balanceAfter: String(balanceAfter),
        reference,
        meta,
      });
      return balanceAfter;
    });
  }

  async history(userId: string, limit = 50) {
    return this.ledger.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
