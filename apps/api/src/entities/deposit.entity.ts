import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('deposits')
export class Deposit {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9 })
  amount!: string;

  @Column()
  currency!: string;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ name: 'tx_hash', nullable: true })
  txHash?: string;

  @Column({ type: 'simple-json', nullable: true })
  meta?: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
