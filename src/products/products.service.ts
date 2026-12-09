import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { BookmarkProduct } from './entities/product-bookmark.entity.js';

import { UsersService } from '../users/users.service.js';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    @InjectRepository(BookmarkProduct)
    private readonly bookmarkProductRepository: Repository<BookmarkProduct>,

    private readonly usersService: UsersService,

    private redisService: RedisService,
  ) {}

  // Create a new product
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const { title, price, description, stock, categoryIds } = createProductDto;

    const product = this.productsRepository.create({
      title,
      price,
      description,
      stock,
    });

    if (categoryIds !== undefined) {
      const categories = await this.categoryRepository.findBy({
        id: In(categoryIds),
      });

      if (categories.length !== new Set(categoryIds).size) {
        throw new BadRequestException('One or more category IDs are invalid');
      }

      product.categories = categories;
    }

    const savedProduct = await this.productsRepository.save(product);

    // Invalidate product list cache
    await this.redisService.deleteByPattern('getList:product:*');

    return savedProduct;
  }

  // Get all products with pagination
  async findAll(page: number = 1, limit: number = 10): Promise<Product[]> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException('Page must be a positive integer');
    }

    if (!Number.isInteger(limit) || limit < 1) {
      throw new BadRequestException('Limit must be a positive integer');
    }

    const productPattern = `getList:product:page:${page}:limit:${limit}`;

    const getProductFromCache = await this.redisService.get(productPattern);

    if (getProductFromCache) {
      return JSON.parse(getProductFromCache) as Product[];
    }

    const products = await this.productsRepository.find({
      relations: {
        categories: true,
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    await this.redisService.set(productPattern, JSON.stringify(products), 1800);

    return products;
  }

  // Get a product by ID
  async findOne(id: number): Promise<Product> {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Product ID must be a positive integer');
    }

    const product = await this.productsRepository.findOne({
      where: { id },
      relations: {
        categories: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  // Update an existing product
  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const { title, price, description, stock, categoryIds } = updateProductDto;

    const product = await this.findOne(id);

    if (title !== undefined) {
      product.title = title;
    }

    if (price !== undefined) {
      product.price = price;
    }

    if (description !== undefined) {
      product.description = description;
    }

    if (stock !== undefined) {
      product.stock = stock;
    }

    if (categoryIds !== undefined) {
      const categories = await this.categoryRepository.findBy({
        id: In(categoryIds),
      });

      if (categories.length !== new Set(categoryIds).size) {
        throw new BadRequestException('One or more category IDs are invalid');
      }

      product.categories = categories;
    }

    await this.productsRepository.save(product);

    return this.findOne(id);
  }

  // Delete a product
  async remove(id: number): Promise<void> {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Product ID must be a positive integer');
    }

    const result = await this.productsRepository.delete(id);

    if (!result.affected) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
  }

  // Toggle bookmark for a product by a user
  async toggleBookmark(
    userId: number,
    productId: number,
  ): Promise<BookmarkProduct | null> {
    if (
      !Number.isInteger(userId) ||
      userId < 1 ||
      !Number.isInteger(productId) ||
      productId < 1
    ) {
      throw new BadRequestException(
        'User ID and Product ID must be positive integers',
      );
    }

    const user = await this.usersService.findOne(userId);

    const product = await this.productsRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const existingBookmark = await this.bookmarkProductRepository.findOne({
      where: {
        user: { id: userId },
        product: { id: productId },
      },
    });

    if (existingBookmark) {
      await this.bookmarkProductRepository.remove(existingBookmark);

      return null;
    }

    const newBookmark = this.bookmarkProductRepository.create({
      user,
      product,
    });

    return this.bookmarkProductRepository.save(newBookmark);
  }

  // Add a product to the user's shopping basket
  async addItemToBasket(userId: number, productId: number) {
    if (
      !Number.isInteger(userId) ||
      userId < 1 ||
      !Number.isInteger(productId) ||
      productId < 1
    ) {
      throw new BadRequestException(
        'User ID and Product ID must be positive integers',
      );
    }

    const product = await this.productsRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.usersService.addProductToBasket(userId, product);
  }

  // Remove a product from the user's shopping basket
  async removeProductFromBasket(
    userId: number,
    productId: number,
  ): Promise<void> {
    if (
      !Number.isInteger(userId) ||
      userId < 1 ||
      !Number.isInteger(productId) ||
      productId < 1
    ) {
      throw new BadRequestException(
        'User ID and Product ID must be positive integers',
      );
    }

    const product = await this.productsRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.usersService.removeProductFromBasket(userId, product);
  }
  
}
