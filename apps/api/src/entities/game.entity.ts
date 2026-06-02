import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Bet } from './bet.entity';

@Entity('games')
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ default: 'wheel' })
  mode!: string;

  @Column({ default: 'betting' })
  status!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9, default: 0 })
  bank!: string;

  @Column({ default: 'TON' })
  currency!: string;

  @Column({ name: 'winner_id', nullable: true })
  winnerId?: string;

  @Column({ name: 'server_seed_hash' })
  serverSeedHash!: string;

  @Column({ name: 'server_seed', nullable: true })
  serverSeed?: string;

  @Column({ name: 'client_seed', default: 'house' })
  clientSeed!: string;

  @Column({ default: 0 })
  nonce!: number;

  @Column({ type: 'float', nullable: true })
  roll?: number;

  @Column({ name: 'ends_at', type: 'datetime' })
  endsAt!: Date;

  @Column({ name: 'finished_at', type: 'datetime', nullable: true })
  finishedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => Bet, (b) => b.game)
  bets?: Bet[];
}
