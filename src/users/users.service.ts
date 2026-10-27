import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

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

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
