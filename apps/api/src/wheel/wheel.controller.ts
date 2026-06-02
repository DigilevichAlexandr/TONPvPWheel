import { Body, Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import { IsEnum, IsNumber, Min } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WheelService } from './wheel.service';
import { User } from '../entities/user.entity';
import type { Currency } from '@tonpvp/shared';

class PlaceBetDto {
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsEnum(['TON', 'STARS', 'GIFTS'])
  currency!: Currency;
}

@Controller('wheel')
export class WheelController {
  constructor(private readonly wheel: WheelService) {}

  @Get('current')
  current() {
    return this.wheel.getCurrentRound();
  }

  @Get('history')
  history() {
    return this.wheel.getHistory();
  }

  @UseGuards(JwtAuthGuard)
  @Post('bet')
  bet(@Req() req: { user: User }, @Body() dto: PlaceBetDto) {
    return this.wheel.placeBet(req.user.id, dto.amount, dto.currency);
  }
}
