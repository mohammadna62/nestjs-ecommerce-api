import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class smsListener {
  @OnEvent('sms.send')
  handelFactorCreate(payload:{message: string , mobile: string}) {
    console.log(`Send sms : ${payload.message} to ${payload.mobile}`);
  }
}
