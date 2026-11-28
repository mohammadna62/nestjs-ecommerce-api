import {
  BadRequestException,
  Injectable,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import RoleEnum from './../users/enums/Role.js'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectRepository(Role)
    private readonly roleRepository : Repository<Role>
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
  async getUserPermission(userId: number):Promise<string[]> {
    const user = await this.usersService.findOneUserByPermission(userId);

    // Create a Set type constant
    const permissions = new Set<string>();
    // Add all permission and role permission to Set constant (permissions)
    user?.roles.forEach((role) => {
      role.permission?.forEach((per) => {
        permissions.add(per.name);
      });
    });

    user.permissions?.forEach((per) => {
      permissions.add(per.name);
    });

    // Convert Set to Array and return
    return Array.from(permissions);
  }

  @Post()
  async createRole(name:string){
     const role = await this.roleRepository.create({name});

     return this.roleRepository.save(role)
  }

}
