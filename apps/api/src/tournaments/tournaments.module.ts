import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tournament } from '../entities/tournament.entity';
import { TournamentEntry } from '../entities/tournament-entry.entity';
import { TournamentsController } from './tournaments.controller';
import { TournamentsService } from './tournaments.service';

@Module({
  imports: [TypeOrmModule.forFeature([Tournament, TournamentEntry])],
  controllers: [TournamentsController],
  providers: [TournamentsService],
})
export class TournamentsModule {}
