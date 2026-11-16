import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpRecord } from './entities/ip-record.entity.js';
import { Repository } from 'typeorm';
import { NotFoundError } from 'rxjs';

@Injectable()
export class IpTrackerService {
  private readonly MAX_REQUEST = 10;
  private readonly WINDOW_MINUTE = 1;
  private readonly BLOCK_MINUTE = 1;
  constructor(
    @InjectRepository(IpRecord)
    private readonly ipTrackerRepository: Repository<IpRecord>,
  ) {}
  async track(ip: any) {
    const nowTime = new Date();

    let record = await this.ipTrackerRepository.findOne({
      where: { ip },
    });
    if (!record) {
      let newRecord = this.ipTrackerRepository.create({
        ip,
        requestCount: 1,
        windowStart: nowTime,
        isBlocked: false,
        blockUntil: null,
      });
      await this.ipTrackerRepository.save(newRecord)
      console.log(`[${ip}] sent first Request`);
      return;
      
    }
  }
}
