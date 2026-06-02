import { Body, Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import { IsNumber, IsString, Min } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../entities/user.entity';
import { TonService } from './ton.service';
import { TelegramPaymentsService } from './telegram-payments.service';

class ConfirmTonDto {
  @IsNumber() @Min(0.01) amount!: number;
  @IsString() txHash!: string;
}

class WithdrawDto {
  @IsNumber() @Min(0.1) amount!: number;
  @IsString() address!: string;
}

class StarsDto {
  @IsNumber() @Min(1) starsAmount!: number;
}

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly ton: TonService,
    private readonly telegram: TelegramPaymentsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('ton/deposit-info')
  depositInfo(@Req() req: { user: User }) {
    return this.ton.getDepositInfo(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('ton/confirm')
  confirmTon(@Req() req: { user: User }, @Body() dto: ConfirmTonDto) {
    return this.ton.confirmDeposit(req.user.id, dto.amount, dto.txHash);
  }

  @UseGuards(JwtAuthGuard)
  @Post('ton/withdraw')
  withdraw(@Req() req: { user: User }, @Body() dto: WithdrawDto) {
    return this.ton.requestWithdraw(req.user.id, dto.amount, dto.address);
  }

  @UseGuards(JwtAuthGuard)
  @Post('stars/invoice')
  starsInvoice(@Req() req: { user: User }, @Body() dto: StarsDto) {
    return this.telegram.createStarsInvoice(req.user.id, dto.starsAmount);
  }

  @Post('stars/webhook')
  starsWebhook(@Body() body: { userId: string; starsAmount: number; paymentId: string }) {
    return this.telegram.confirmStarsPayment(body.userId, body.starsAmount, body.paymentId);
  }

  @Post('gifts/webhook')
  giftsWebhook(@Body() body: { userId: string; giftId: string }) {
    return this.telegram.creditGift(body.userId, body.giftId);
  }
}
