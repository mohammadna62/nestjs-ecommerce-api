import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { BookmarkProduct } from './entities/product-bookmark.entity.js';
import { UsersService } from '../users/users.service.js';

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
      product.categories = categories;
    }

    return this.productsRepository.save(product);
  }

  async findAll(page: number = 1, limit: number = 10): Promise<Product[]> {
    const products = await this.productsRepository.find({
      relations: { categories: true },
      skip: (page - 1) * limit,
      take: limit,
    });

    return products;
  }

  async findOne(id: number): Promise<Product> {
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

  async update(id: number, updateProductDto: UpdateProductDto) {
    const { title, price, description, stock, categoryIds } = updateProductDto;
    const product = await this.findOne(id);

    if (title) product.title = title;
    if (price) product.price = price;
    if (description) product.description = description;
    if (stock) product.stock = stock;
    if (categoryIds) {
      const categories = await this.categoryRepository.findBy({
        id: In(categoryIds),
      });
      product.categories = categories;
    }

    await this.productsRepository.save(product);

    const productUpdated = await this.findOne(id);

    return productUpdated;
  }

  async remove(id: number): Promise<void> {
    const result = await this.productsRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`User with ID:${id} not found`);
    }
  }
  /**
   * Toggle bookmark for a product by a user.
   * - If bookmark exists -> remove it (unBookmark).
   * - If bookmark does not exist -> create it (bookmark).
   */
  async toggleBookmark(
    userId: number,
    productId: number,
  ): Promise<BookmarkProduct | void> {
    const user = await this.usersService.findOne(userId);
    const product = await this.productsRepository.findOne({
      where: { id: productId },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    if (!userId || !productId) {
      throw new BadRequestException('User ID and Product ID are required');
    }

    const existingBookmark = await this.bookmarkProductRepository.findOne({
      where: {
        user: { id: userId },
        product: { id: productId },
      },
    });

    if (existingBookmark) {
      await this.bookmarkProductRepository.remove(existingBookmark);
    } else {
      const newBookmark = this.bookmarkProductRepository.create({
        user,
        product,
      });
      return this.bookmarkProductRepository.save(newBookmark);
    }
  }
  async addItemToBasket(userId: number, productId: number) {
    const product = await this.productsRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return await this.usersService.addProductToBasket(userId, product);
  }

  async removeProductFromBasket(userId: number, productId: number) :Promise<void>{
      const product = await this.productsRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

     await this.usersService.removeProductFromBasket(userId, product);
  }
}
