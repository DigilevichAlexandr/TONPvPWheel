import { Module } from '@nestjs/common';
import { ProvablyFairController } from './provably-fair.controller';

@Module({ controllers: [ProvablyFairController] })
export class ProvablyFairModule {}
