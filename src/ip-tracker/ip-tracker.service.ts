import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IpRecord } from './entities/ip-record.entity.js';
import { Repository } from 'typeorm';
import { NotFoundError } from 'rxjs';
import { log } from 'console';

@Injectable()
export class IpTrackerService {
  private readonly MAX_REQUEST = 4;
  private readonly WINDOW_MINUTE = 1;
  private readonly BLOCK_MINUTE = 2;
  private readonly TEHRAN_TIMEZONE = 3.5 * 60 * 60 * 1000;
  constructor(
    @InjectRepository(IpRecord)
    private readonly ipTrackerRepository: Repository<IpRecord>,
  ) {}
  async track(ip: any) {
    // now times
    const nowTime = new Date();
    const nowTimeTh = new Date(nowTime.getTime() + this.TEHRAN_TIMEZONE);

    let record = await this.ipTrackerRepository.findOne({
      where: { ip },
    });

    // create first record
    if (!record) {
      let newRecord = this.ipTrackerRepository.create({
        ip,
        requestCount: 1,
        windowStart: nowTime,
        isBlocked: false,
        blockUntil: null,
      });
      await this.ipTrackerRepository.save(newRecord);
      console.log(`[${ip}] sent first Request`);
      return;
    }
    // calculate window end
    const windowEnd = new Date(
      record.windowStart.getTime() +
        this.WINDOW_MINUTE * 60 * 1000 +
        this.TEHRAN_TIMEZONE,
    );

    // refresh record
    if (nowTimeTh > windowEnd) {
      record.requestCount = 1;
      record.windowStart = nowTime;
    } else {
      if ((record?.requestCount ?? 0) >= this.MAX_REQUEST) {
        record.isBlocked = true;
        record.blockUntil = new Date(
          nowTime.getTime() +
            this.BLOCK_MINUTE * 60 * 1000 +
            this.TEHRAN_TIMEZONE,
        );
      } else {
        record.requestCount += 1;
      }
    }

    await this.ipTrackerRepository.save(record);
  }
}
