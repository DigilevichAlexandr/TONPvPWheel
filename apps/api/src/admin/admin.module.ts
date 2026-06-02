import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { PlatformSettings } from '../entities/platform-settings.entity';
import { Giveaway } from '../entities/giveaway.entity';
import { Tournament } from '../entities/tournament.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      User,
      Withdrawal,
      PlatformSettings,
      Giveaway,
      Tournament,
      AuditLog,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
