import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsersService } from './users.service';
import { User } from '../entities/user.entity';

class ClientSeedDto {
  @IsString()
  @MinLength(8)
  clientSeed!: string;
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@Req() req: { user: User }) {
    return this.users.getProfile(req.user.id);
  }

  @Patch('client-seed')
  setClientSeed(@Req() req: { user: User }, @Body() dto: ClientSeedDto) {
    return this.users.setClientSeed(req.user.id, dto.clientSeed);
  }
}
