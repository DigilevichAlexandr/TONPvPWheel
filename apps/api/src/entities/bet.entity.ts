import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Game } from './game.entity';
import { User } from './user.entity';

@Entity('bets')
export class Bet {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'game_id' })
  gameId!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9 })
  amount!: string;

  @Column({ default: 'TON' })
  currency!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => Game, (g) => g.bets)
  @JoinColumn({ name: 'game_id' })
  game?: Game;

  @ManyToOne(() => User, (u) => u.bets)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
