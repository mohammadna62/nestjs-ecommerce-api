import { Body, Controller, HttpStatus, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { Response } from 'express';
import { ApiTags } from '@nestjs/swagger';


@ApiTags("Authentication Management")
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto, @Res() res: Response) {
    const register = await this.authService.register(
      registerDto.mobile,
      registerDto.password,
      registerDto.display_name,
    );

    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: register,
      message: 'New User created successfully',
    });
  }

  @Post('login')
  async login(@Body() LoginDto: LoginDto, @Res() res: Response) {
    const login = await this.authService.login(
      LoginDto.mobile,
      LoginDto.password,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: login,
      message: 'User login successfully',
    });
  }
}
