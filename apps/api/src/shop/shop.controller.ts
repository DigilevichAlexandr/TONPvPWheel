import { Body, Controller, Get, Param, Post, UseGuards, Req } from '@nestjs/common';
import { IsEnum, IsUUID } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../entities/user.entity';
import { ShopService } from './shop.service';

class PurchaseDto {
  @IsEnum(['TON', 'STARS'])
  currency!: 'TON' | 'STARS';
}

@Controller('shop')
export class ShopController {
  constructor(private readonly shop: ShopService) {}

  @Get('items')
  list() {
    return this.shop.listItems();
  }

  @UseGuards(JwtAuthGuard)
  @Post('purchase/:itemId')
  purchase(
    @Req() req: { user: User },
    @Param('itemId') itemId: string,
    @Body() dto: PurchaseDto,
  ) {
    return this.shop.purchase(req.user.id, itemId, dto.currency);
  }

  @UseGuards(JwtAuthGuard)
  @Get('inventory')
  inventory(@Req() req: { user: User }) {
    return this.shop.getInventory(req.user.id);
  }
}
