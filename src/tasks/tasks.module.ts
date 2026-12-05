import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CleanupJob } from './jobs/cleanup.job.js';

@Module({
  imports:[],
  providers: [TasksService, CleanupJob]
})
export class TasksModule {}
