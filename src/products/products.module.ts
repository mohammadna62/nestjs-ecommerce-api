import { Module } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { ProductsController } from './products.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { UsersModule } from '../users/users.module.js';
import { BookmarkProduct } from './entities/product-bookmark.entity.js';

@Module({
  imports:[TypeOrmModule.forFeature([Product, Category,BookmarkProduct]),UsersModule],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
