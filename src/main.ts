import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import {DocumentBuilder, SwaggerModule} from '@nestjs/swagger'
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
   //* Auth Guard
    app.useGlobalGuards(new JwtAuthGuard())


   app.useGlobalPipes(new ValidationPipe)
   //* Swagger Config
   const config = new DocumentBuilder().setTitle('E-Commerce Backend API – NestJS & TypeScript').setDescription("A NestJS-based RESTful E-Commerce API featuring authentication, product management, shopping cart, order processing, online payments, and IP-based rate limiting.").setVersion('1.0.0').addBearerAuth().build()

   const document = SwaggerModule.createDocument(app, config)
   SwaggerModule.setup('api', app , document)

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
