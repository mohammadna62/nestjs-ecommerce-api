import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../../users/users.service.js';
import UserRoleEnum from '../../users/enums/userRoleEnum.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(mobile: string, password: string, display_name: string) {
    const hashedPassword: string = await bcrypt.hash(password, 10);
    return this.usersService.create({
      mobile,
      password:hashedPassword,
      display_name,
      role: UserRoleEnum.NormalUser,
    });
  }
}
