import { Body, Controller, Post } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { AuthService } from './auth.service';

class TelegramAuthDto {
  @IsString()
  initData!: string;

  @IsOptional()
  @IsString()
  refCode?: string;
}

class TestLoginDto {
  @IsOptional()
  @IsString()
  guestId?: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('telegram')
  telegram(@Body() dto: TelegramAuthDto) {
    return this.auth.loginWithTelegram(dto.initData, dto.refCode);
  }

  @Post('test')
  testLogin(@Body() dto: TestLoginDto) {
    return this.auth.loginTest(dto.guestId);
  }
}
