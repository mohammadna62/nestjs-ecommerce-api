import { Module } from '@nestjs/common';
import { fileURLToPath } from 'node:url';
import {dirname , join} from 'node:path'
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename)


@Module({
  imports: [TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'nest_ecommerce',
      entities: [join(__dirname, '/**/entities/*.entity{.ts,.js}')],
      synchronize:true,
    }),],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
