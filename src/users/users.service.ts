
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  HttpException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import Role from './enums/Role.js';
import { Role as RoleEntity } from '../auth/entities/role.entity.js';
import { Permission as PermissionEntity } from '../auth/entities/permission.entity.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
  ) {}

  // Remove password from user response
  private sanitizeUser(user: User) {
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const alreadyUser = await this.findOneByMobile(
        createUserDto.mobile,
        true,
      );
      if (!alreadyUser) {
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

        const newUser = this.UserRepository.create({
          display_name: createUserDto.display_name,
          password: hashedPassword,
          mobile: createUserDto.mobile,
          role: createUserDto.role,
        });

        const savedUser = await this.UserRepository.save(newUser);
        return this.sanitizeUser(savedUser) as User;
      } else {
        throw new BadRequestException(
          'User with this mobile number already existed',
        );
      }
    } catch (error) {
      throw error;
    }
  }

  async findAll(role: Role, limit: number = 10, page: number = 1) {
    try {
      const query = this.UserRepository.createQueryBuilder('users');

      if (role) {
        query.where('role = :role', { role });
      }
      query.skip((page - 1) * limit).take(limit);

      const users = await query.getMany();
      return users.map((user) => this.sanitizeUser(user));
    } catch (error) {
      throw new BadRequestException('Error retrieving data');
    }
  }

  async findOneUserByPermission(userId: number): Promise<User> {
    try {
      const user = await this.UserRepository.findOne({
        where: { id: userId },
        relations: {
          roles: {
            permissions: true,
          },
          permissions: true,
        },
      });
      if (!user) {
        throw new BadRequestException('User not found');
      }

      return user;
    } catch (error) {
      throw new BadRequestException('Error retrieving user');
    }
  }

  async findOne(id: number): Promise<User> {
    try {
      const user = await this.UserRepository.findOneBy({ id });
      if (!user) {
        throw new BadRequestException('User not found');
      }

      return this.sanitizeUser(user) as User;
    } catch (error) {
      throw new BadRequestException('Error retrieving user');
    }
  }

  async findOneByMobile(mobile: string, checkExist: boolean = false) {
    const user = await this.UserRepository.findOneBy({ mobile });

    if (!user && !checkExist) {
      throw new NotFoundException('User not found');
    }

    return user;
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

  async addProductToBasket(userId: number, product: any) {
    try {
      const user = await this.UserRepository.findOne({
        where: { id: userId },
        relations: { basket_items: true },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.basket_items.push(product);

      const updatedUser = await this.UserRepository.save(user);
      return this.sanitizeUser(updatedUser) as User;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Error adding data');
    }
  }

  async removeProductFromBasket(userId: number, product: any) {
    try {
      const user = await this.UserRepository.findOne({
        where: { id: userId },
        relations: { basket_items: true },
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      const productIndex = user.basket_items.findIndex(
        (item) => item.id === product.id,
      );
      if (productIndex === -1) {
        throw new NotFoundException('Product not found in the basket');
      }

      user.basket_items.splice(productIndex, 1);

      const updatedUser = await this.UserRepository.save(user);
      return this.sanitizeUser(updatedUser) as User;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Error adding data');
    }
  }

  async addRole(userId: number, role: RoleEntity) {
    const user = await this.UserRepository.findOne({
      where: { id: userId },
      relations: { roles: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user?.roles.push(role);

    const updatedUser = await this.UserRepository.save(user);
    return this.sanitizeUser(updatedUser);
  }

  async addPermission(userId: number, permission: PermissionEntity) {
    const user = await this.UserRepository.findOne({
      where: { id: userId },
      relations: { permissions: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user?.permissions.push(permission);

    const updatedUser = await this.UserRepository.save(user);
    return this.sanitizeUser(updatedUser);
  }

  async removeRole(userId: number, roleId: number) {
    const user = await this.UserRepository.findOne({
      where: { id: userId },
      relations: { roles: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.roles = user.roles.filter((ro) => ro.id !== roleId);

    const updatedUser = await this.UserRepository.save(user);
    return this.sanitizeUser(updatedUser);
  }

  async removePermission(userId: number, permissionId: number) {
    const user = await this.UserRepository.findOne({
      where: { id: userId },
      relations: { permissions: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.permissions = user.permissions.filter(
      (per) => per.id !== permissionId,
    );

    const updatedUser = await this.UserRepository.save(user);
    return this.sanitizeUser(updatedUser);
  }
}
