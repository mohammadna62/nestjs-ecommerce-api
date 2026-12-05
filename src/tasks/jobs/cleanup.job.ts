import { Injectable } from '@nestjs/common';

@Injectable()
export class CleanupJob {
  cleanData() {
    console.log('cleaning ....');
  }
}
