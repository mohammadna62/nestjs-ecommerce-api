import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class BodyLoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: () => any) {
    const body = req.body;
    
    if (!body || Object.keys(body).length === 0) {
      console.log('This request do not have body');
    } else {
      console.log(body);
    }

    next();
  }
}
