import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  HttpStatus,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';

import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { BookmarkProductDto } from './dto/bookmark-product.dto.js';

import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

import { Roles } from '../auth/decorators/roles.decorator.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import Role from '../users/enums/Role.js';

@ApiBearerAuth()
@ApiTags('Product Management')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Create a new product
  @Post()
  @Roles(Role.admin, Role.Moderator)
  @Permissions('product:create')
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.productsService.create(createProductDto);
    return product;
  }

  // Get all products with pagination
  @Get()
  @Public()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const products = await this.productsService.findAll(page, limit);
    return products;
  }

  // Get a product by ID
  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productsService.findOne(id);
    return product;
  }

  // Update a product
  @Patch(':id')
  @Roles(Role.admin, Role.Moderator)
  @Permissions('product:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const product = await this.productsService.update(id, updateProductDto);
    return product;
  }

  // Remove a product from the user's shopping basket
  @Delete('remove-basket')
  async removeItemFromBasket(
    @Req() request: { user: { userId: number } },
    @Body() bookmarkProductDto: BookmarkProductDto,
  ) {
    const userId = request.user.userId;
    const { product_id } = bookmarkProductDto;

    await this.productsService.removeProductFromBasket(userId, product_id);

    return null;
  }

  // Delete a product
  @Delete(':id')
  @Roles(Role.admin, Role.Moderator)
  @Permissions('product:delete')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.productsService.remove(id);
    return null;
  }

  // Toggle bookmark for a product
  @Post('bookmark-product')
  async bookmarkProduct(
    @Req() request: { user: { userId: number } },
    @Body() bookmarkProductDto: BookmarkProductDto,
  ) {
    const userId = request.user.userId;
    const { product_id } = bookmarkProductDto;

    return this.productsService.toggleBookmark(userId, product_id);
  }

  // Add a product to the shopping basket
  @Post('add-basket')
  async addItemToBasket(
    @Req() request: { user: { userId: number } },
    @Body() bookmarkProductDto: BookmarkProductDto,
  ) {
    const userId = request.user.userId;
    const { product_id } = bookmarkProductDto;

    return this.productsService.addItemToBasket(userId, product_id);
  }
}
