import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('user_inventory')
export class UserInventory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'shop_item_id' })
  shopItemId!: string;

  @Column({ default: false })
  equipped!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
