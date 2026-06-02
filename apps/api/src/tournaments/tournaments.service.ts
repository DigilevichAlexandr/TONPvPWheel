import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, LessThan } from 'typeorm';
import { Tournament } from '../entities/tournament.entity';
import { TournamentEntry } from '../entities/tournament-entry.entity';

@Injectable()
export class TournamentsService {
  constructor(
    @InjectRepository(Tournament) private readonly tournaments: Repository<Tournament>,
    @InjectRepository(TournamentEntry) private readonly entries: Repository<TournamentEntry>,
  ) {}

  getActive() {
    const now = new Date();
    return this.tournaments.find({
      where: { status: 'active', startsAt: LessThan(now), endsAt: MoreThan(now) },
      order: { endsAt: 'ASC' },
    });
  }

  async leaderboard(tournamentId: string) {
    return this.entries.find({
      where: { tournamentId },
      order: { score: 'DESC' },
      take: 100,
    });
  }
}
