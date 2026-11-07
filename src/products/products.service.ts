import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const { title, price, description, stock, categoryIds } = createProductDto;
    const product = await this.productsRepository.create({
      title,
      price,
      description,
      stock,
    });

    if (categoryIds) {
      const categories = await this.categoryRepository.findBy({
        id: In(categoryIds),
      });
      product.categories = categories
    }

    return this.categoryRepository.save(product);
  }

  async findAll() {
    const products = await this.productsRepository.find()

    return products
  }

  async findOne(id: number) {
    const product = await this.productsRepository.findOneOrFail(
      {
        where:  {id},
        relations:{
          categories:true
        }
      })
      if(!product){
        throw new NotFoundException("Product not found")
      }
    return product
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.findOne(id);

      await this.productsRepository.update(id, {
       title : updateProductDto.title,
        price:updateProductDto.price,
      description:updateProductDto.description,
      stock:updateProductDto.stock,
      });
      const productUpdated = await this.findOne(id);

      return productUpdated;
  }

  async remove(id: number):Promise<void> {
    const result = await this.productsRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`User with ID:${id} not found`);
      }
  }
}
