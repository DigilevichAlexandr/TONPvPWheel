import { Controller, Get } from '@nestjs/common';
import { GAME_MODE_LABELS, GameMode } from '@tonpvp/shared';

@Controller('game-modes')
export class GameModesController {
  @Get()
  list() {
    return Object.values(GameMode).map((id) => ({
      id,
      label: GAME_MODE_LABELS[id],
      enabled: id === GameMode.Wheel,
    }));
  }
}
