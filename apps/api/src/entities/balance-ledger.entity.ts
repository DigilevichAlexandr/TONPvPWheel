import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('balance_ledger')
export class BalanceLedger {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column()
  type!: string;

  @Column()
  currency!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9 })
  amount!: string;

  @Column({ name: 'balance_after', type: 'decimal', precision: 18, scale: 9 })
  balanceAfter!: string;

  @Column({ nullable: true })
  reference?: string;

  @Column({ type: 'simple-json', nullable: true })
  meta?: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => User, (u) => u.ledger)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
