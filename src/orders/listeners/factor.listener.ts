import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class factorListener {
  @OnEvent('factor.create')
  handelFactorCreate(order: any) {
    console.log('Create factor for this order ', order);
  }
}
