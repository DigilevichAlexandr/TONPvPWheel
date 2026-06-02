import { Controller, Get, Param } from '@nestjs/common';
import { TournamentsService } from './tournaments.service';

@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournaments: TournamentsService) {}

  @Get('active')
  active() {
    return this.tournaments.getActive();
  }

  @Get(':id/leaderboard')
  leaderboard(@Param('id') id: string) {
    return this.tournaments.leaderboard(id);
  }
}
