import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Category } from './entities/category.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoryRepository.create(createCategoryDto);
    return await this.categoryRepository.save(category);
  }

  async findAll(limit: number = 10, page: number = 1): Promise<Category[]> {
    const categories = await this.categoryRepository.find({
      relations: { products: true },
      skip: (page - 1) * limit,
      take: limit,
    });
    return categories;
  }
  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: {
        products: true,
      },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async remove(id: number) {
    const category: Category = await this.findOne(id);

    //* delete product related to this category and also delete automatically from product_category table by TypeOrm
    category.products = [];
    await this.categoryRepository.save(category);

    // delete category
    await this.categoryRepository.remove(category);
  }
}

