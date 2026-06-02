import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Giveaway } from '../entities/giveaway.entity';

@Injectable()
export class GiveawaysService {
  constructor(@InjectRepository(Giveaway) private readonly giveaways: Repository<Giveaway>) {}

  getActive() {
    return this.giveaways.find({
      where: { status: 'active', endsAt: MoreThan(new Date()) },
      order: { endsAt: 'ASC' },
    });
  }
}
