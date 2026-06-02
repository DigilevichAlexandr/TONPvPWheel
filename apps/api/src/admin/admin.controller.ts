import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { IsNumber, IsObject, IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AdminService } from './admin.service';

class SettingsDto {
  @IsString()
  key!: string;

  @IsObject()
  value!: unknown;
}

class GiveawayDto {
  @IsString() title!: string;
  @IsString() prize!: string;
  @IsString() currency!: string;
  @IsNumber() winnersCount!: number;
  @IsString() endsAt!: string;
}

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'moderator')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('users')
  users() {
    return this.admin.listUsers();
  }

  @Patch('users/:id/ban')
  ban(@Param('id') id: string, @Body() body: { banned: boolean }) {
    return this.admin.setBan(id, body.banned);
  }

  @Get('withdrawals/pending')
  pendingWithdrawals() {
    return this.admin.pendingWithdrawals();
  }

  @Patch('withdrawals/:id')
  processWithdrawal(@Param('id') id: string, @Body() body: { status: string; txHash?: string }) {
    return this.admin.processWithdrawal(id, body.status, body.txHash);
  }

  @Get('settings')
  settings() {
    return this.admin.getSettings();
  }

  @Post('settings')
  updateSettings(@Body() dto: SettingsDto) {
    return this.admin.setSetting(dto.key, dto.value);
  }

  @Roles('admin')
  @Post('giveaways')
  createGiveaway(@Body() dto: GiveawayDto) {
    return this.admin.createGiveaway(dto);
  }

  @Post('tournaments')
  createTournament(@Body() body: Record<string, unknown>) {
    return this.admin.createTournament(body);
  }

  @Get('audit-logs')
  auditLogs() {
    return this.admin.auditLogs();
  }
}
