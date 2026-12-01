import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from '../auth/entities/role.entity.js';
import { Permission } from '../auth/entities/permission.entity.js';

@Module({
  imports:[TypeOrmModule.forFeature([Role , Permission,])],
  providers: [SeederService]
})
export class SeederModule {}
