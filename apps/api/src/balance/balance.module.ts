import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import { BalanceController } from './balance.controller';
import { BalanceService } from '../common/balance.service';
import { TestModeService } from '../common/test-mode.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([User, BalanceLedger])],
  controllers: [BalanceController],
  providers: [BalanceService, TestModeService],
})
export class BalanceModule {}
