import { Module } from '@nestjs/common';
import { SmsService } from './sms.service.js';
import { SmsController } from './sms.controller.js';
import { BullModule } from '@nestjs/bull';

@Module({
  imports:[
    BullModule.registerQueue({
      name:'sms-queue'
    })
  ],
  providers: [SmsService],
  controllers: [SmsController]
})
export class SmsModule {}
