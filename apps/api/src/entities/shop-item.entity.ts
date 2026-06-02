import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('shop_items')
export class ShopItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  category!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9, nullable: true })
  priceTon?: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, nullable: true })
  priceStars?: string;

  @Column({ name: 'asset_url' })
  assetUrl!: string;

  @Column({ default: true })
  active!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
