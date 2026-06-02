import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog) private readonly repo: Repository<AuditLog>,
  ) {}

  async log(action: string, userId?: string, payload?: Record<string, unknown>, ip?: string) {
    await this.repo.save({ action, userId, payload, ipAddress: ip });
  }
}
