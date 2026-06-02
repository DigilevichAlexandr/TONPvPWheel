import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { BalanceService } from '../common/balance.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([User, BalanceLedger])],
  controllers: [UsersController],
  providers: [UsersService, BalanceService],
})
export class UsersModule {}
