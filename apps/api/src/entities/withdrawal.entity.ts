import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('withdrawals')
export class Withdrawal {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9 })
  amount!: string;

  @Column()
  address!: string;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9, default: 0 })
  fee!: string;

  @Column({ name: 'tx_hash', nullable: true })
  txHash?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
