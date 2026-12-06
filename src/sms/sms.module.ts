import { Module } from '@nestjs/common';
import { SmsService } from './sms.service.js';
import { SmsController } from './sms.controller.js';

@Module({
  providers: [SmsService],
  controllers: [SmsController]
})
export class SmsModule {}
