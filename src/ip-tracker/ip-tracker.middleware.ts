import { Injectable, NestMiddleware } from '@nestjs/common';
import { IpTrackerService } from './ip-tracker.service.js';
import { Request, Response } from 'express';

@Injectable()
export class IpTrackerMiddleware implements NestMiddleware {
  constructor(private readonly ipTrackerService: IpTrackerService) {}
  async use(req: Request, res: Response, next: () => void) {
    await this.ipTrackerService.ipTracker(req.ip);
    next();
  }
}
