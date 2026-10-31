import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import UserRoleEnum from './enums/userRoleEnum.js';
import { HttpException } from '@nestjs/common';
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
  ) {}
  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const newUser = this.UserRepository.create(createUserDto);
      return await this.UserRepository.save(newUser);
    } catch (error) {
      throw new BadRequestException('Error creating User');
    }
  }

  async findAll(role: UserRoleEnum, limit: number = 10, page: number = 1) {
    try {
      const query = this.UserRepository.createQueryBuilder('users');

      if (role) {
        query.where('role = :role', { role });
      }
      query.skip((page - 1) * limit).take(limit);

      return await query.getMany();
    } catch (error) {
      throw new BadRequestException('Error retrieving data');
    }
  }

  async findOne(id: number) {
    try {
      const user = await this.UserRepository.findOneBy({ id });
      if (!user) {
        throw new BadRequestException('User not found');
      }

      return user;
    } catch (error) {
      throw new BadRequestException('Error retrieving data');
    }
  }
  async findOneByMobile(mobile: string) {
    try {
      const user = await this.UserRepository.findOneBy({ mobile });
      if (!user) {
        throw new BadRequestException('User not found');
      }

      return user;
    } catch (error) {
      throw new BadRequestException('Error retrieving data');
    }
  }
  async update(id: number, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.findOne(id);

      await this.UserRepository.update(id, {
        display_name: updateUserDto.display_name,
        role: updateUserDto.role,
      });
      const userUpdated = await this.findOne(id);

      return userUpdated;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Error updating data');
    }
  }

  async remove(id: number) {
    try {
      const result = await this.UserRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`User with ID:${id} not found`);
      }
    } catch (error) {
      throw new BadRequestException('Error deleting data');
    }
  }
}
