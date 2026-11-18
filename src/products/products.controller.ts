import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import type { Response } from 'express';
import { BookmarkProductDto } from './dto/bookmark-product.dto.js';
import { ApiTags } from '@nestjs/swagger';



@ApiTags("Product Management")
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  async create(
    @Body() createProductDto: CreateProductDto,
    @Res() res: Response,
  ) {
    const newProduct = await this.productsService.create(createProductDto);
    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: newProduct,
      message: 'New Product created successfully',
    });
  }

  @Get()
  async findAll(
    @Query('limit') limit: number = 10,
    @Query('page') page: number = 1,
    @Res() res: Response,
  ) {
    const products = await this.productsService.findAll(page, limit);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: products,
      message: 'Product data retrieved successfully',
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const product = await this.productsService.findOne(+id);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: product,
      message: 'Product retrieved successfully',
    });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @Res() res: Response,
  ) {
    const product = await this.productsService.update(+id, updateProductDto);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: product,
      message: 'Product updated successfully',
    });
  }
  @Delete('remove-basket')
  async removeItemFromBasket(
    @Body() bookmarkProductDto: BookmarkProductDto,
    @Res() res: Response,
  ) {
     await this.productsService.removeProductFromBasket(
      bookmarkProductDto.user_id,
      bookmarkProductDto.product_id,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: null,
      message: 'Items deleted to basket successfully',
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    await this.productsService.remove(+id);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: null,
      message: 'Product deleted Successfully',
    });
  }

  @Post('bookmark-product')
  async bookmarkProduct(
    @Body() bookmarkProductDto: BookmarkProductDto,
    @Res() res: Response,
  ) {
    const bookmarkProduct = await this.productsService.toggleBookmark(
      bookmarkProductDto.user_id,
      bookmarkProductDto.product_id,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: bookmarkProduct,
      message: 'Toggled bookmark successfully ',
    });
  }

  @Post('add-basket')
  async addItemToBasket(
    @Body() bookmarkProductDto: BookmarkProductDto,
    @Res() res: Response,
  ) {
    const newBasket = await this.productsService.addItemToBasket(
      bookmarkProductDto.user_id,
      bookmarkProductDto.product_id,
    );
    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: newBasket,
      message: 'Items added to basket successfully',
    });
  }
}
