import { Injectable } from '@nestjs/common';

@Injectable()
export class IpTrackerService {
  private readonly MAX_REQUEST   = 10;
  private readonly WINDOW_MINUTE = 1;
  private readonly BLOCK_MINUTE  = 1;
  async track(ip: any) {
    const nowTime = new Date()

    console.log(`IP: ${ip} send request on time : ${nowTime}`);
    
  }
}
