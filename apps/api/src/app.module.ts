import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';
import * as entities from './entities';
import { AuthModule } from './auth/auth.module';
import { WheelModule } from './wheel/wheel.module';
import { ProvablyFairModule } from './provably-fair/provably-fair.module';
import { UsersModule } from './users/users.module';
import { BalanceModule } from './balance/balance.module';
import { PaymentsModule } from './payments/payments.module';
import { ShopModule } from './shop/shop.module';
import { ReferralsModule } from './referrals/referrals.module';
import { TournamentsModule } from './tournaments/tournaments.module';
import { GiveawaysModule } from './giveaways/giveaways.module';
import { AdminModule } from './admin/admin.module';
import { GameModesModule } from './game-modes/game-modes.module';
import { HealthController } from './health/health.controller';
import { RedisService } from './common/redis.service';
import { AppConfigModule } from './config/config.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isDev = config.get('NODE_ENV') !== 'production';
        const useSqlite = config.get('USE_SQLITE') === 'true';

        if (useSqlite) {
          return {
            type: 'better-sqlite3',
            database: String(config.get('SQLITE_PATH') || 'data/dev.sqlite'),
            entities: Object.values(entities),
            synchronize: true,
          } satisfies TypeOrmModuleOptions;
        }

        return {
          type: 'postgres',
          url: config.get('DATABASE_URL'),
          entities: Object.values(entities),
          synchronize: isDev,
          migrationsRun: !isDev,
          migrations: [__dirname + '/migrations/*.{ts,js}'],
        } satisfies TypeOrmModuleOptions;
      },
    }),
    AppConfigModule,
    AuthModule,
    WheelModule,
    ProvablyFairModule,
    UsersModule,
    BalanceModule,
    PaymentsModule,
    ShopModule,
    ReferralsModule,
    TournamentsModule,
    GiveawaysModule,
    AdminModule,
    GameModesModule,
  ],
  controllers: [HealthController],
  providers: [
    RedisService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
