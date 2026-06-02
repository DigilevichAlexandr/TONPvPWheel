import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TestModeService } from '../common/test-mode.service';

@Controller('config')
export class ConfigController {
  constructor(
    private readonly config: ConfigService,
    private readonly testMode: TestModeService,
  ) {}

  @Get()
  getPublicConfig() {
    const testMode = this.testMode.isEnabled();
    return {
      testMode,
      testBalances: testMode ? this.testMode.getTestAmounts() : undefined,
    };
  }
}
