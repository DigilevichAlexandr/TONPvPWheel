import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopItem } from '../entities/shop-item.entity';
import { UserInventory } from '../entities/user-inventory.entity';
import { User } from '../entities/user.entity';
import { BalanceLedger } from '../entities/balance-ledger.entity';
import { ShopController } from './shop.controller';
import { ShopService } from './shop.service';
import { BalanceService } from '../common/balance.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([ShopItem, UserInventory, User, BalanceLedger])],
  controllers: [ShopController],
  providers: [ShopService, BalanceService],
})
export class ShopModule {}
