import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('referrals')
export class Referral {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'inviter_id' })
  inviterId!: string;

  @Column({ name: 'invited_id', unique: true })
  invitedId!: string;

  @Column({ default: 1 })
  level!: number;

  @Column({ name: 'total_earned', type: 'decimal', precision: 18, scale: 9, default: 0 })
  totalEarned!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
