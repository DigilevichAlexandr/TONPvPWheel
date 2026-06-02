import { Controller, Get } from '@nestjs/common';
import { GiveawaysService } from './giveaways.service';

@Controller('giveaways')
export class GiveawaysController {
  constructor(private readonly giveaways: GiveawaysService) {}

  @Get('active')
  active() {
    return this.giveaways.getActive();
  }
}
