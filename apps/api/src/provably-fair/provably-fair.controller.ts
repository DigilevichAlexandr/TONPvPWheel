import { Body, Controller, Post } from '@nestjs/common';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { verifyProvablyFair } from '@tonpvp/shared';

class VerifyDto {
  @IsString()
  serverSeed!: string;

  @IsString()
  serverSeedHash!: string;

  @IsString()
  clientSeed!: string;

  @IsNumber()
  nonce!: number;

  @IsOptional()
  @IsNumber()
  expectedRoll?: number;
}

@Controller('provably-fair')
export class ProvablyFairController {
  @Post('verify')
  verify(@Body() dto: VerifyDto) {
    return verifyProvablyFair(dto);
  }
}
