import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShopItem } from '../entities/shop-item.entity';
import { UserInventory } from '../entities/user-inventory.entity';
import { BalanceService } from '../common/balance.service';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(ShopItem) private readonly items: Repository<ShopItem>,
    @InjectRepository(UserInventory) private readonly inventory: Repository<UserInventory>,
    private readonly balance: BalanceService,
  ) {}

  listItems() {
    return this.items.find({ where: { active: true } });
  }

  async purchase(userId: string, itemId: string, currency: 'TON' | 'STARS') {
    const item = await this.items.findOneBy({ id: itemId, active: true });
    if (!item) throw new BadRequestException('Item not found');

    if (currency === 'TON') {
      const price = parseFloat(item.priceTon || '0');
      if (!price) throw new BadRequestException('TON price not set');
      await this.balance.adjust(userId, 'TON', -price, 'shop_purchase', itemId);
    } else {
      const price = parseFloat(item.priceStars || '0');
      if (!price) throw new BadRequestException('Stars price not set');
      await this.balance.adjust(userId, 'STARS', -price, 'shop_purchase', itemId);
    }

    return this.inventory.save({ userId, shopItemId: itemId });
  }

  getInventory(userId: string) {
    return this.inventory.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}
