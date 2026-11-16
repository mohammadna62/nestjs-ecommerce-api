import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { BodyLoggerMiddleware } from './middlewares/body-logger/body-logger.middleware.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
   app.useGlobalPipes(new ValidationPipe)
   app.use(new BodyLoggerMiddleware().use)
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
