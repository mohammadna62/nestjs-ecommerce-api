
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Res,
  HttpStatus,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';

import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';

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
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import Role from '../users/enums/Role.js';

@ApiBearerAuth()
@ApiTags('Categories Management')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // Create a new category
  @Post()
  @Roles(Role.admin, Role.Moderator)
  @Permissions('category:create')
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    const category = await this.categoriesService.create(createCategoryDto);
    return category;
  }

  // Get all categories
  @Get()
  @Public()
  async findAll(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    const categories = await this.categoriesService.findAll(limit, page);
    return categories;
  }

  // Get a category by ID
  @Get(':id')
  @Public()
  async findOne(@Param('id') id: string) {
    const category = await this.categoriesService.findOne(+id);
    return category;
  }

  // Delete a category
  @Delete(':id')
  @Roles(Role.admin, Role.Moderator)
  @Permissions('category:delete')
  async remove(@Param('id') id: string) {
    await this.categoriesService.remove(+id);
    return null;
  }
}
