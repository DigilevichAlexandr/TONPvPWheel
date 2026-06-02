import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Game } from '../entities/game.entity';
import { Bet } from '../entities/bet.entity';
import { User } from '../entities/user.entity';
import { Referral } from '../entities/referral.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import { WheelController } from './wheel.controller';
import { WheelService } from './wheel.service';
import { WheelGateway } from './wheel.gateway';
import { WheelScheduler } from './wheel.scheduler';
import { BalanceService } from '../common/balance.service';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Game, Bet, User, Referral, BalanceLedger]),
  ],
  controllers: [WheelController],
  providers: [WheelService, WheelGateway, WheelScheduler, BalanceService],
  exports: [WheelService],
})
export class WheelModule {}
