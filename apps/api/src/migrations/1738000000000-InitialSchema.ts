import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1738000000000 implements MigrationInterface {
  name = 'InitialSchema1738000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        telegram_id bigint UNIQUE NOT NULL,
        username varchar,
        first_name varchar,
        avatar_url varchar,
        balance_ton decimal(18,9) DEFAULT 0,
        balance_stars decimal(18,2) DEFAULT 0,
        balance_gifts int DEFAULT 0,
        role varchar DEFAULT 'user',
        referral_code varchar UNIQUE NOT NULL,
        referred_by_id uuid,
        client_seed varchar DEFAULT 'default',
        games_played int DEFAULT 0,
        games_won int DEFAULT 0,
        total_bet decimal(18,9) DEFAULT 0,
        total_won decimal(18,9) DEFAULT 0,
        is_banned boolean DEFAULT false,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now()
      );

      CREATE TABLE deposits (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        amount decimal(18,9) NOT NULL,
        currency varchar NOT NULL,
        status varchar DEFAULT 'pending',
        tx_hash varchar,
        meta jsonb,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE withdrawals (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        amount decimal(18,9) NOT NULL,
        address varchar NOT NULL,
        status varchar DEFAULT 'pending',
        fee decimal(18,9) DEFAULT 0,
        tx_hash varchar,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE games (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        mode varchar DEFAULT 'wheel',
        status varchar DEFAULT 'betting',
        bank decimal(18,9) DEFAULT 0,
        currency varchar DEFAULT 'TON',
        winner_id uuid REFERENCES users(id),
        server_seed_hash varchar NOT NULL,
        server_seed varchar,
        client_seed varchar DEFAULT 'house',
        nonce int DEFAULT 0,
        roll float,
        ends_at timestamptz NOT NULL,
        finished_at timestamptz,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE bets (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        game_id uuid NOT NULL REFERENCES games(id),
        user_id uuid NOT NULL REFERENCES users(id),
        amount decimal(18,9) NOT NULL,
        currency varchar DEFAULT 'TON',
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE referrals (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        inviter_id uuid NOT NULL REFERENCES users(id),
        invited_id uuid UNIQUE NOT NULL REFERENCES users(id),
        level int DEFAULT 1,
        total_earned decimal(18,9) DEFAULT 0,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE balance_ledger (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        type varchar NOT NULL,
        currency varchar NOT NULL,
        amount decimal(18,9) NOT NULL,
        balance_after decimal(18,9) NOT NULL,
        reference varchar,
        meta jsonb,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE shop_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar NOT NULL,
        category varchar NOT NULL,
        price_ton decimal(18,9),
        price_stars decimal(18,2),
        asset_url varchar NOT NULL,
        active boolean DEFAULT true,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE user_inventory (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        shop_item_id uuid NOT NULL REFERENCES shop_items(id),
        equipped boolean DEFAULT false,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE tournaments (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        period varchar NOT NULL,
        metric varchar NOT NULL,
        starts_at timestamptz NOT NULL,
        ends_at timestamptz NOT NULL,
        prizes jsonb NOT NULL,
        status varchar DEFAULT 'active',
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE tournament_entries (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tournament_id uuid NOT NULL REFERENCES tournaments(id),
        user_id uuid NOT NULL REFERENCES users(id),
        score decimal(18,9) DEFAULT 0,
        UNIQUE(tournament_id, user_id)
      );

      CREATE TABLE giveaways (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title varchar NOT NULL,
        prize varchar NOT NULL,
        currency varchar NOT NULL,
        winners_count int DEFAULT 1,
        ends_at timestamptz NOT NULL,
        status varchar DEFAULT 'active',
        created_by uuid NOT NULL,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE audit_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid,
        action varchar NOT NULL,
        payload jsonb,
        ip_address varchar,
        created_at timestamptz DEFAULT now()
      );

      CREATE TABLE platform_settings (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        key varchar UNIQUE NOT NULL,
        value jsonb NOT NULL,
        updated_at timestamptz DEFAULT now()
      );

      CREATE INDEX idx_bets_game ON bets(game_id);
      CREATE INDEX idx_ledger_user ON balance_ledger(user_id);
      CREATE INDEX idx_games_status ON games(status);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS platform_settings, audit_logs, giveaways,
      tournament_entries, tournaments, user_inventory, shop_items,
      balance_ledger, referrals, bets, games, withdrawals, deposits, users;
    `);
  }
}
