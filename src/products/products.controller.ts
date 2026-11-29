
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
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';

import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { BookmarkProductDto } from './dto/bookmark-product.dto.js';

import type { Response } from 'express';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import Role from '../users/enums/Role.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';


@Permissions('product.create')
@ApiBearerAuth()
@ApiTags('Product Management')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  // Create a new product
  @Post()
  
  @Roles(Role.admin, Role.Moderator)
  @ApiOperation({
    summary: 'Create a new product',
    description: 'Creates a new product in the store.',
  })
  @ApiBody({
    type: CreateProductDto,
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Product created successfully.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid product data.',
  })
  async create(
    @Body() createProductDto: CreateProductDto,
    @Res() res: Response,
  ) {
    const product = await this.productsService.create(
      createProductDto,
    );

    return res.status(HttpStatus.CREATED).json({
      message: 'Product created successfully',
      data: product,
    });
  }

  // Get all products with pagination
  @Get()
  @ApiOperation({
    summary: 'Get all products',
    description: 'Returns a paginated list of products.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Number of products per page',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Products retrieved successfully.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid pagination parameters.',
  })
  async findAll(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,

    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,

    @Res() res: Response,
  ) {
    const products = await this.productsService.findAll(
      page,
      limit,
    );

    return res.status(HttpStatus.OK).json({
      message: 'Products retrieved successfully',
      data: products,
    });
  }

  // Get a product by ID
  @Get(':id')
  @ApiOperation({
    summary: 'Get a product by ID',
    description: 'Returns details of a specific product.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Product ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product retrieved successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found.',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const product = await this.productsService.findOne(id);

    return res.status(HttpStatus.OK).json({
      message: 'Product retrieved successfully',
      data: product,
    });
  }

  // Update a product
  @Patch(':id')
  @Roles(Role.admin, Role.Moderator)
  @ApiOperation({
    summary: 'Update a product',
    description: 'Updates the information of an existing product.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Product ID',
  })
  @ApiBody({
    type: UpdateProductDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product updated successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid product data.',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @Res() res: Response,
  ) {
    const product = await this.productsService.update(
      id,
      updateProductDto,
    );

    return res.status(HttpStatus.OK).json({
      message: 'Product updated successfully',
      data: product,
    });
  }

  // Remove a product from the shopping basket
  @Delete('remove-basket')
  @Roles(Role.admin, Role.Moderator)
  @ApiOperation({
    summary: 'Remove a product from the shopping basket',
    description:
      "Removes the specified product from the user's shopping basket.",
  })
  @ApiBody({
    type: BookmarkProductDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product removed from basket successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product or user not found.',
  })
  async removeItemFromBasket(
    @Body() bookmarkProductDto: BookmarkProductDto,
    @Res() res: Response,
  ) {
    const { user_id, product_id } = bookmarkProductDto;

    await this.productsService.removeProductFromBasket(
      user_id,
      product_id,
    );

    return res.status(HttpStatus.OK).json({
      message: 'Product removed from basket successfully',
    });
  }

  // Delete a product
  @Delete(':id')
  @Roles(Role.admin, Role.Moderator)
  @ApiOperation({
    summary: 'Delete a product',
    description: 'Deletes a product from the store.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Product ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product deleted successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found.',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    await this.productsService.remove(id);

    return res.status(HttpStatus.OK).json({
      message: 'Product deleted successfully',
    });
  }

  // Toggle bookmark for a product
  @Post('bookmark-product')
  @ApiOperation({
    summary: 'Bookmark or unbookmark a product',
    description:
      "Adds or removes a product from the user's bookmarks.",
  })
  @ApiBody({
    type: BookmarkProductDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bookmark operation completed successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or product not found.',
  })
  async bookmarkProduct(
    @Body() bookmarkProductDto: BookmarkProductDto,
    @Res() res: Response,
  ) {
    const { user_id, product_id } = bookmarkProductDto;

    const result = await this.productsService.toggleBookmark(
      user_id,
      product_id,
    );

    return res.status(HttpStatus.OK).json({
      message: result
        ? 'Product bookmarked successfully'
        : 'Product removed from bookmarks successfully',
      data: result,
    });
  }

  // Add a product to the shopping basket
  @Post('add-basket')
  @ApiOperation({
    summary: 'Add a product to the shopping basket',
    description:
      "Adds the specified product to the user's shopping basket.",
  })
  @ApiBody({
    type: BookmarkProductDto,
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Product added to basket successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product or user not found.',
  })
  async addItemToBasket(
    @Body() bookmarkProductDto: BookmarkProductDto,
    @Res() res: Response,
  ) {
    const { user_id, product_id } = bookmarkProductDto;

    const result = await this.productsService.addItemToBasket(
      user_id,
      product_id,
    );

    return res.status(HttpStatus.CREATED).json({
      message: 'Product added to basket successfully',
      data: result,
    });
  }
}
