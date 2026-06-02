import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Referral } from '../entities/referral.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { AuditLog } from '../entities/audit-log.entity';
import { AuditService } from '../common/audit.service';
import { TestModeService } from '../common/test-mode.service';
import { BalanceService } from '../common/balance.service';
import { BalanceLedger } from '../entities/balance-ledger.entity';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET') || 'dev-secret',
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN') || '7d' },
      }),
    }),
    TypeOrmModule.forFeature([User, Referral, AuditLog, BalanceLedger]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, AuditService, TestModeService, BalanceService],
  exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule {}
