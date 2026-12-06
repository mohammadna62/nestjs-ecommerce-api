import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';

@Processor('sms-queue')
export class SmsProcessor {
  @Process('send-sms')
  async handelSms(job: Job<{ mobile: string; message: string }>) {
    console.log(
      `🗨️Sending SMS to ${job.data.mobile} with message: ${job.data.message}`,
    );
    console.log('✅ SMS send successfully!');
    return true;
  }
}
