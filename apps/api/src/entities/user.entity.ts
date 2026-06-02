import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Bet } from './bet.entity';
import { BalanceLedger } from './balance-ledger.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'telegram_id', type: 'varchar', unique: true })
  telegramId!: string;

  @Column({ nullable: true })
  username?: string;

  @Column({ name: 'first_name', nullable: true })
  firstName?: string;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl?: string;

  @Column({ type: 'decimal', precision: 18, scale: 9, default: 0 })
  balanceTon!: string;

  @Column({ type: 'decimal', precision: 18, scale: 2, default: 0 })
  balanceStars!: string;

  @Column({ type: 'int', default: 0 })
  balanceGifts!: number;

  @Column({ type: 'varchar', default: 'user' })
  role!: string;

  @Column({ name: 'referral_code', unique: true })
  referralCode!: string;

  @Column({ name: 'referred_by_id', nullable: true })
  referredById?: string;

  @Column({ name: 'client_seed', default: () => "'default'" })
  clientSeed!: string;

  @Column({ name: 'games_played', default: 0 })
  gamesPlayed!: number;

  @Column({ name: 'games_won', default: 0 })
  gamesWon!: number;

  @Column({ name: 'total_bet', type: 'decimal', precision: 18, scale: 9, default: 0 })
  totalBet!: string;

  @Column({ name: 'total_won', type: 'decimal', precision: 18, scale: 9, default: 0 })
  totalWon!: string;

  @Column({ name: 'is_banned', default: false })
  isBanned!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => Bet, (b) => b.user)
  bets?: Bet[];

  @OneToMany(() => BalanceLedger, (l) => l.user)
  ledger?: BalanceLedger[];
}
