import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { SeederService } from './seeder/seeder.service.js';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const seeder = app.get(SeederService);
  await seeder.seedPermissionAndRole();
  await app.close();
}
 bootstrap().then(()=>{
    console.log("Seeder Completed ...");
    
 }).catch((err)=>{
    console.log("Seeding failed" , err);
    
 })