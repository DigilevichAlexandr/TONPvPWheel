import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('tournament_entries')
@Unique(['tournamentId', 'userId'])
export class TournamentEntry {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tournament_id' })
  tournamentId!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ type: 'decimal', precision: 18, scale: 9, default: 0 })
  score!: string;
}
