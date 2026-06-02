import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Deposit } from '../entities/deposit.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { User } from '../entities/user.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { PaymentsController } from './payments.controller';
import { TonService } from './ton.service';
import { TelegramPaymentsService } from './telegram-payments.service';
import { BalanceService } from '../common/balance.service';
import { AuditService } from '../common/audit.service';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Deposit, Withdrawal, User, BalanceLedger, AuditLog]),
  ],
  controllers: [PaymentsController],
  providers: [TonService, TelegramPaymentsService, BalanceService, AuditService],
})
export class PaymentsModule {}
