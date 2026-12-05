import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CleanupJob } from './jobs/cleanup.job.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IpRecord } from '../ip-tracker/entities/ip-record.entity.js';

@Module({
  imports:[TypeOrmModule.forFeature([IpRecord])],
  providers: [TasksService, CleanupJob]
})
export class TasksModule {}
