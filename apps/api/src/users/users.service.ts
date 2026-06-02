import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { BalanceService } from '../common/balance.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly balance: BalanceService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.users.findOneByOrFail({ id: userId });
    const balances = await this.balance.getBalances(userId);
    return {
      id: user.id,
      telegramId: user.telegramId,
      username: user.username,
      firstName: user.firstName,
      avatarUrl: user.avatarUrl,
      balances,
      gamesPlayed: user.gamesPlayed,
      gamesWon: user.gamesWon,
      winRate: user.gamesPlayed ? (user.gamesWon / user.gamesPlayed) * 100 : 0,
      totalBet: parseFloat(user.totalBet),
      totalWon: parseFloat(user.totalWon),
      turnover: parseFloat(user.totalBet),
      referralCode: user.referralCode,
    };
  }

  async setClientSeed(userId: string, clientSeed: string) {
    await this.users.update(userId, { clientSeed });
    return { ok: true };
  }
}
