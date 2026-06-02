import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { PlatformSettings } from '../entities/platform-settings.entity';
import { Giveaway } from '../entities/giveaway.entity';
import { Tournament } from '../entities/tournament.entity';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Withdrawal) private readonly withdrawals: Repository<Withdrawal>,
    @InjectRepository(PlatformSettings) private readonly settings: Repository<PlatformSettings>,
    @InjectRepository(Giveaway) private readonly giveaways: Repository<Giveaway>,
    @InjectRepository(Tournament) private readonly tournaments: Repository<Tournament>,
    @InjectRepository(AuditLog) private readonly audit: Repository<AuditLog>,
  ) {}

  listUsers() {
    return this.users.find({ order: { createdAt: 'DESC' }, take: 200 });
  }

  setBan(id: string, banned: boolean) {
    return this.users.update(id, { isBanned: banned });
  }

  pendingWithdrawals() {
    return this.withdrawals.find({ where: { status: 'pending' }, order: { createdAt: 'ASC' } });
  }

  processWithdrawal(id: string, status: string, txHash?: string) {
    return this.withdrawals.update(id, { status, txHash });
  }

  async getSettings() {
    const rows = await this.settings.find();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  async setSetting(key: string, value: unknown) {
    let row = await this.settings.findOneBy({ key });
    if (!row) row = this.settings.create({ key, value });
    else row.value = value;
    return this.settings.save(row);
  }

  createGiveaway(dto: {
    title: string;
    prize: string;
    currency: string;
    winnersCount: number;
    endsAt: string;
  }) {
    return this.giveaways.save({
      ...dto,
      endsAt: new Date(dto.endsAt),
      createdBy: 'admin',
      status: 'active',
    });
  }

  createTournament(body: Record<string, unknown>) {
    return this.tournaments.save(body as Partial<Tournament>);
  }

  auditLogs() {
    return this.audit.find({ order: { createdAt: 'DESC' }, take: 500 });
  }
}
