import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, LessThan, In } from 'typeorm';
import {
  generateServerSeed,
  hashServerSeed,
  rollResult,
  pickWinnerIndex,
} from '@tonpvp/shared';
import { Game } from '../entities/game.entity';
import { Bet } from '../entities/bet.entity';
import { User } from '../entities/user.entity';
import { BalanceService } from '../common/balance.service';
import { Referral } from '../entities/referral.entity';
import type { Currency } from '@tonpvp/shared';

@Injectable()
export class WheelService {
  private readonly logger = new Logger(WheelService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    @InjectRepository(Game) private readonly games: Repository<Game>,
    @InjectRepository(Bet) private readonly bets: Repository<Bet>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Referral) private readonly referrals: Repository<Referral>,
    private readonly balance: BalanceService,
  ) {}

  async getCurrentRound() {
    let game = await this.games.findOne({
      where: { status: In(['betting', 'locked', 'spinning']), mode: 'wheel' },
      order: { createdAt: 'DESC' },
    });
    if (!game) game = await this.createRound();
    return this.mapRound(game);
  }

  async createRound(): Promise<Game> {
    const duration = Number(this.config.get('ROUND_DURATION_SEC') || 60);
    const serverSeed = generateServerSeed();
    const game = this.games.create({
      mode: 'wheel',
      status: 'betting',
      bank: '0',
      currency: 'TON',
      serverSeedHash: hashServerSeed(serverSeed),
      serverSeed,
      clientSeed: 'house',
      endsAt: new Date(Date.now() + duration * 1000),
    });
    return this.games.save(game);
  }

  async placeBet(userId: string, amount: number, currency: Currency = 'TON') {
    const min = Number(this.config.get('MIN_BET_TON') || 0.1);
    const max = Number(this.config.get('MAX_BET_TON') || 100);
    if (amount < min || amount > max) {
      throw new BadRequestException(`Bet must be between ${min} and ${max}`);
    }

    const game = await this.games.findOne({
      where: { status: 'betting', mode: 'wheel' },
      order: { createdAt: 'DESC' },
    });
    if (!game) throw new BadRequestException('No active round');
    if (new Date() >= game.endsAt) throw new BadRequestException('Betting closed');

    await this.balance.adjust(userId, currency, -amount, 'bet', game.id);

    const bet = await this.bets.save({
      gameId: game.id,
      userId,
      amount: amount.toFixed(9),
      currency,
    });

    const allBets = await this.bets.find({ where: { gameId: game.id } });
    const bank = allBets.reduce((s, b) => s + parseFloat(b.amount), 0);
    game.bank = bank.toFixed(9);
    await this.games.save(game);

    const user = await this.users.findOneByOrFail({ id: userId });
    user.totalBet = (parseFloat(user.totalBet) + amount).toFixed(9);
    user.gamesPlayed += 1;
    await this.users.save(user);

    return { bet, game: await this.mapRound(game) };
  }

  async processExpiredRounds() {
    const expired = await this.games.find({
      where: { status: 'betting', mode: 'wheel', endsAt: LessThan(new Date()) },
    });
    for (const game of expired) {
      await this.finishRound(game.id);
    }
  }

  async finishRound(gameId: string) {
    return this.dataSource.transaction(async (manager) => {
      const gameRepo = manager.getRepository(Game);
      const betRepo = manager.getRepository(Bet);
      const userRepo = manager.getRepository(User);

      const game = await gameRepo.findOne({ where: { id: gameId } });
      if (!game || game.status !== 'betting') return null;

      game.status = 'locked';
      await gameRepo.save(game);

      const bets = await betRepo.find({
        where: { gameId },
        relations: ['user'],
        order: { createdAt: 'ASC' },
      });
      if (!bets.length) {
        game.status = 'finished';
        game.finishedAt = new Date();
        await gameRepo.save(game);
        await this.createRound();
        return null;
      }

      const clientSeed = bets[0].user?.clientSeed || 'default';
      game.clientSeed = clientSeed;
      game.nonce = game.nonce + 1;
      const serverSeed = game.serverSeed!;
      const roll = rollResult(serverSeed, clientSeed, game.nonce);
      const amounts = bets.map((b) => parseFloat(b.amount));
      const winnerIdx = pickWinnerIndex(amounts, roll);
      const winnerBet = bets[winnerIdx];
      const bank = amounts.reduce((a, b) => a + b, 0);
      const feePercent = Number(this.config.get('PLATFORM_FEE_PERCENT') || 5) / 100;
      const fee = bank * feePercent;
      const payout = bank - fee;

      game.status = 'spinning';
      game.roll = roll;
      game.winnerId = winnerBet.userId;
      await gameRepo.save(game);

      await this.balance.adjust(
        winnerBet.userId,
        game.currency as Currency,
        payout,
        'win',
        game.id,
      );

      const winner = await userRepo.findOneByOrFail({ id: winnerBet.userId });
      winner.gamesWon += 1;
      winner.totalWon = (parseFloat(winner.totalWon) + payout).toFixed(9);
      await userRepo.save(winner);

      await this.distributeReferralFees(manager, winnerBet.userId, fee);

      game.status = 'finished';
      game.finishedAt = new Date();
      await gameRepo.save(game);

      await this.createRound();
      return {
        gameId: game.id,
        winnerId: winnerBet.userId,
        roll,
        serverSeed,
        serverSeedHash: game.serverSeedHash,
        clientSeed,
        nonce: game.nonce,
        bank,
        payout,
      };
    });
  }

  private async distributeReferralFees(
    manager: DataSource['manager'],
    winnerId: string,
    platformFee: number,
  ) {
    const refRepo = manager.getRepository(Referral);
    const userRepo = manager.getRepository(User);
    const winner = await userRepo.findOneBy({ id: winnerId });
    if (!winner?.referredById) return;

    const l1 = await refRepo.findOne({ where: { invitedId: winnerId, level: 1 } });
    if (l1) {
      const reward = platformFee * 0.05;
      await this.balance.adjust(l1.inviterId, 'TON', reward, 'referral_l1', winnerId);
      l1.totalEarned = (parseFloat(l1.totalEarned) + reward).toFixed(9);
      await refRepo.save(l1);
    }
    if (l1) {
      const l1User = await userRepo.findOneBy({ id: l1.inviterId });
      if (l1User?.referredById) {
        const reward = platformFee * 0.02;
        await this.balance.adjust(l1User.referredById, 'TON', reward, 'referral_l2', winnerId);
      }
    }
  }

  async getHistory(limit = 10) {
    const games = await this.games.find({
      where: { status: 'finished', mode: 'wheel' },
      order: { finishedAt: 'DESC' },
      take: limit,
    });
    return Promise.all(games.map((g) => this.mapRound(g, true)));
  }

  async mapRound(game: Game, revealSeed = false) {
    const bets = await this.bets.find({
      where: { gameId: game.id },
      relations: ['user'],
    });
    const bank = parseFloat(game.bank);
    const sectors = bets.map((b) => ({
      userId: b.userId,
      username: b.user?.username || b.user?.firstName || 'Player',
      avatarUrl: b.user?.avatarUrl,
      amount: parseFloat(b.amount),
      currency: b.currency,
      chancePercent: bank > 0 ? (parseFloat(b.amount) / bank) * 100 : 0,
    }));

    const onlinePlayers = await this.users.count();

    return {
      id: game.id,
      status: game.status,
      bank,
      currency: game.currency,
      endsAt: game.endsAt,
      sectors,
      onlinePlayers,
      provablyFair: {
        serverSeedHash: game.serverSeedHash,
        serverSeed: revealSeed && game.status === 'finished' ? game.serverSeed : undefined,
        clientSeed: revealSeed && game.status === 'finished' ? game.clientSeed : undefined,
        nonce: revealSeed && game.status === 'finished' ? game.nonce : undefined,
        roll: revealSeed && game.status === 'finished' ? game.roll : undefined,
      },
      winnerId: game.winnerId,
    };
  }
}
