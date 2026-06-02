import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('giveaways')
export class Giveaway {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column()
  prize!: string;

  @Column()
  currency!: string;

  @Column({ name: 'winners_count', default: 1 })
  winnersCount!: number;

  @Column({ name: 'ends_at', type: 'datetime' })
  endsAt!: Date;

  @Column({ default: 'active' })
  status!: string;

  @Column({ name: 'created_by' })
  createdBy!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
