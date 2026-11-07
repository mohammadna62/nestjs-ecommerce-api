import { Injectable } from '@nestjs/common';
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

  async remove(id: number) {
    const category = await this.categoryRepository.findOneByOrFail({ id });

    await this.categoryRepository.remove(category);
  }
}
