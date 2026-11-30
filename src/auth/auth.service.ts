import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import RoleEnum from './../users/enums/Role.js';
import { Permission } from './entities/permission.entity.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async register(mobile: string, password: string, display_name: string) {
    return this.usersService.create({
      mobile,
      password,
      display_name,
      role: RoleEnum.NormalUser,
    });
  }

  async login(mobile: string, password: string) {
    const user = await this.usersService.findOneByMobile(mobile);
    if (!user) {
      throw new BadRequestException('Invalid mobile or password');
    }

    if (!(await bcrypt.compare(password, user.password)))
      throw new UnauthorizedException('Insert correct data');
    const payload = {
      mobile: user.mobile,
      sub: user.id,
      display_name: user.display_name,
      role: user.role,
    };
    const token = this.jwtService.sign(payload);

    return {
      accessToken: token,
    };
  }
  async getUserAllPermissions(userId: number): Promise<string[]> {
    const user = await this.usersService.findOneUserByPermission(userId);

    // Create a Set type constant
    const permissions = new Set<string>();
    // Add all permission and role permission to Set constant (permissions)
    user?.roles.forEach((role) => {
      role.permissions?.forEach((per) => {
        permissions.add(per.name);
      });
    });

    user.permissions?.forEach((per) => {
      permissions.add(per.name);
    });

    // Convert Set to Array and return
    return Array.from(permissions);
  }

  async createRole(name: string) {
    const role = await this.roleRepository.create({ name });

    return this.roleRepository.save(role);
  }
  async addRoleToUser(userId: number, roleId: number) {
    const user = await this.usersService.findOneUserByPermission(userId);
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (!user.roles.find((ro) => ro.id === role.id)) {
      return await this.usersService.addRole(userId, role);
    }
    throw new BadRequestException('This role already exist for user');
  }
  async removeRoleFromUser(userId: number, roleId: number) {
    const user = await this.usersService.findOneUserByPermission(userId);
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (user.roles.find((ro) => ro.id === role.id)) {
      return await this.usersService.removeRole(userId, roleId);
    }
    throw new BadRequestException('This role not exist for user');
  }
  async getUserRoles(userId: number) {
    const user = await this.usersService.findOneUserByPermission(userId);
    return user.roles;
  }
  async createPermission(name: string) {
  try {
    const permission = this.permissionRepository.create({ name });

    return await this.permissionRepository.save(permission);
  } catch (error: any) {
    if (error?.driverError?.code === 'ER_DUP_ENTRY') {
      throw new ConflictException(
        `Permission "${name}" already exists`,
      );
    }

    throw error;
  }
}
  async findOneRoleByPermission(roleId: number): Promise<Role> {
    try {
      const role = await this.roleRepository.findOne({
        where: { id: roleId },
        relations: {
          permissions: true,
        },
      });
      if (!role) {
        throw new BadRequestException('User not found');
      }

      return role;
    } catch (error) {
      throw new BadRequestException('Error retrieving user');
    }
  }
  async addPermissionToRole(permissionId: number, roleId: number) {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: { permissions: true },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    if (!role.permissions.find((per) => per.id === permissionId)) {
      const permission = await this.permissionRepository.findOne({
        where: {
          id: permissionId,
        },
      });

      if (!permission) {
        throw new NotFoundException('Permission not found');
      }
      role.permissions.push(permission);
    } else {
      throw new BadRequestException('This Permission already exist');
    }
    return this.roleRepository.save(role);
  }
  async getRolePermission(roleId: number) {
    const role = await this.findOneRoleByPermission(roleId);
    return role.permissions;
  }
  async addPermissionToUser(userId: number, permissionId: number) {
    const user = await this.usersService.findOneUserByPermission(userId);
    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    if (!user.permissions.find((per) => per.id === permissionId)) {
      let assignWithRole = false;
      user.roles.forEach((ro) => {
        ro.permissions.forEach((per) => {
          if (per.id === permissionId) {
            assignWithRole = true;
          }
        });
      });
      if (assignWithRole) {
        throw new BadRequestException('This Permission already exist for user');
      }
      return await this.usersService.addPermission(userId, permission);
    }
    throw new BadRequestException('This Permission already exist for user');
  }
  async removePermissionFromRole(roleId: number, permissionId: number) {
    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations:{permissions:true}
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    role.permissions = role.permissions.filter(
      (per) => per.id !== permissionId,
    );

    return this.roleRepository.save(role);
  }
  async removePermissionFromUser(userId: number, permissionId: number) {
    const user = await this.usersService.findOneUserByPermission(userId);
    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    if (user.permissions.find((per) => per.id === permissionId)) {
      return await this.usersService.removePermission(userId, permissionId);
    }
    throw new BadRequestException('This role not exist for user');
  }

}
