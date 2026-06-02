import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import { ConfigController } from './config.controller';
import { TestModeService } from '../common/test-mode.service';
import { BalanceService } from '../common/balance.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, BalanceLedger])],
  controllers: [ConfigController],
  providers: [TestModeService, BalanceService],
  exports: [TestModeService],
})
export class AppConfigModule {}
