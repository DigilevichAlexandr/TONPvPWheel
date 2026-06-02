import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedShop1738000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO shop_items (name, category, price_ton, price_stars, asset_url) VALUES
      ('Neon Wheel', 'wheel_skin', 2.5, 250, '/icons/wheel-logo.svg'),
      ('Gold Frame', 'profile_frame', 1.0, 100, '/icons/wheel-logo.svg'),
      ('Victory Burst', 'win_effect', 0.5, 50, '/icons/wheel-logo.svg');
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM shop_items WHERE name IN ('Neon Wheel', 'Gold Frame', 'Victory Burst');`);
  }
}
