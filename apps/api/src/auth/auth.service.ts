import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { User } from '../entities/user.entity';
import { Referral } from '../entities/referral.entity';
import { validateTelegramInitData } from './telegram.util';
import { AuditService } from '../common/audit.service';
import { TestModeService } from '../common/test-mode.service';
import { BalanceService } from '../common/balance.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Referral) private readonly referrals: Repository<Referral>,
    private readonly audit: AuditService,
    private readonly testMode: TestModeService,
    private readonly balance: BalanceService,
  ) {}

  async loginWithTelegram(initData: string, refCode?: string) {
    const token = this.config.get('TELEGRAM_BOT_TOKEN');
    if (!token) throw new UnauthorizedException('Bot token not configured');

    const tgUser = validateTelegramInitData(initData, token);
    if (!tgUser) throw new UnauthorizedException('Invalid Telegram init data');

    let user = await this.users.findOne({
      where: { telegramId: String(tgUser.id) },
    });

    if (!user) {
      user = this.users.create({
        telegramId: String(tgUser.id),
        username: tgUser.username,
        firstName: tgUser.first_name,
        avatarUrl: tgUser.photo_url,
        referralCode: randomBytes(6).toString('hex'),
        clientSeed: randomBytes(16).toString('hex'),
      });
      await this.users.save(user);

      if (refCode) {
        const inviter = await this.users.findOne({ where: { referralCode: refCode } });
        if (inviter && inviter.id !== user.id) {
          user.referredById = inviter.id;
          await this.users.save(user);
          await this.referrals.save({ inviterId: inviter.id, invitedId: user.id, level: 1 });
        }
      }
    } else {
      user.username = tgUser.username ?? user.username;
      user.firstName = tgUser.first_name ?? user.firstName;
      user.avatarUrl = tgUser.photo_url ?? user.avatarUrl;
      await this.users.save(user);
    }

    await this.audit.log('auth.login', user.id, { telegramId: tgUser.id });
    return this.tokenResponse(user);
  }

  async loginTest(guestId?: string) {
    this.testMode.assertEnabled();
    const id = (guestId || 'player1').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'player1';
    const telegramId = `test_${id}`;

    let user = await this.users.findOne({ where: { telegramId } });
    if (!user) {
      user = this.users.create({
        telegramId,
        username: `test_${id}`,
        firstName: 'Test Player',
        referralCode: randomBytes(6).toString('hex'),
        clientSeed: randomBytes(16).toString('hex'),
      });
      await this.users.save(user);
    }

    const balances = await this.testMode.applyTestBalances(user.id);
    await this.audit.log('auth.test_login', user.id, { guestId: id });

    const response = await this.tokenResponse(user);
    return { ...response, testMode: true, balances };
  }

  private async tokenResponse(user: User) {
    const accessToken = this.jwt.sign({
      sub: user.id,
      telegramId: user.telegramId,
      role: user.role,
    });
    const balances = await this.balance.getBalances(user.id);
    return {
      accessToken,
      user: this.sanitize(user),
      testMode: user.telegramId.startsWith('test_'),
      balances,
    };
  }

  sanitize(user: User) {
    return {
      id: user.id,
      telegramId: user.telegramId,
      username: user.username,
      firstName: user.firstName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      referralCode: user.referralCode,
      gamesPlayed: user.gamesPlayed,
      gamesWon: user.gamesWon,
      winRate: user.gamesPlayed ? (user.gamesWon / user.gamesPlayed) * 100 : 0,
      totalBet: parseFloat(user.totalBet),
      totalWon: parseFloat(user.totalWon),
    };
  }
}
