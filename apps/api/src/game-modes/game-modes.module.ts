import { Module } from '@nestjs/common';
import { GameModesController } from './game-modes.controller';

@Module({ controllers: [GameModesController] })
export class GameModesModule {}
