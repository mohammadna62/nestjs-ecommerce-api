import { Body, Controller, Post } from '@nestjs/common';
import { SmsService } from './sms.service.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { sendSmsDto } from './dto/send-sms.dto.js';

@Controller('sms')
export class SmsController {
    constructor(private readonly smsService : SmsService){}
    @Post('send')
    @Public()
    async send(@Body() sendSmsDto:sendSmsDto){
        
        await this.smsService.sendSms(sendSmsDto.mobile , sendSmsDto.message)
        return "SMS Job Queued"
    }

}
