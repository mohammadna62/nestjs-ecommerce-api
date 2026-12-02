import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Public } from './decorators/public.decorator.js';
import { RoleDto } from './dto/role.dto.js';
import { RoleToUserDto } from './dto/role-to-user.dto.js';
import { CreatePermissionDto } from './dto/permission.dto.js';
import { PermissionToRoleDto } from './dto/permission-to-role.dto.js';
import { PermissionToUserDto } from './dto/permission-to-user.dto.js';
import { Permissions } from './decorators/permissions.decorator.js';
import { LoggingInterceptor } from '../interceptors/logging.interceptor.js';
import { ResponseFormatInterceptor } from '../interceptors/response-formatter.interceptor.js';

@ApiTags('Authentication Management')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}
  @Post('register')
  @Public()
  @ApiOperation({
    summary: 'Register a new user',
    description:
      'Creates a new user account using mobile number, password, and display name.',
  })
  @ApiBody({
    type: RegisterDto,
  })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data or mobile number already exists',
  })
  async register(@Body() registerDto: RegisterDto) {
    const register = await this.authService.register(
      registerDto.mobile,
      registerDto.password,
      registerDto.display_name,
    );

    return register;
  }

  @Post('login')
  @Public()
  @ApiOperation({
    summary: 'Authenticate a user',
    description:
      'Authenticates a user using mobile number and password and returns a JWT access token.',
  })
  @ApiBody({
    type: LoginDto,
  })
  @ApiResponse({
    status: 200,
    description: 'User authenticated successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid mobile number or password',
  })
  async login(@Body() loginDto: LoginDto) {
    const login = await this.authService.login(
      loginDto.mobile,
      loginDto.password,
    );

    return login;
  }

  @Get('get-user-all-Permissions/:user_id')
  @Permissions('permission:read')
  @ApiBearerAuth()
  async getUserAllPermission(@Param('user_id') userId: number) {
    const permissions = await this.authService.getUserAllPermissions(userId);

    return permissions;
  }
  @Post('role')
  @Permissions('role:create')
  @ApiBearerAuth()
  async createRole(@Body() createRoleDto: RoleDto) {
    const role = await this.authService.createRole(createRoleDto?.name);
    return role;
  }

  @Post('role/append-to-user')
  @Permissions('users:create')
  @ApiBearerAuth()
  async addRoleToUser(@Body() roleToUser: RoleToUserDto) {
    const role = await this.authService.addRoleToUser(
      roleToUser.userId,
      roleToUser.roleId,
    );
    return role;
  }
  @Post('role/remove-to-user')
  @Permissions('users:create')
  @ApiBearerAuth()
  async removeRoleFromUser(@Body() roleToUser: RoleToUserDto) {
    const role = await this.authService.removeRoleFromUser(
      roleToUser.userId,
      roleToUser.roleId,
    );
    return role;
  }
  @Get('role/get-user-roles/:user_id')
  @Permissions('role:all')
  @ApiBearerAuth()
  async getUserRoles(@Param('user_id') user_id: number) {
    const role = await this.authService.getUserRoles(user_id);
    return role;
  }

  @Get('role/get-role-permissions/:role_id')
  @Permissions('role:all')
  @ApiBearerAuth()
  async getRolePermission(@Param('role_id') role_id: number) {
    const role = await this.authService.getRolePermission(role_id);
    return role;
  }
  @Post('permission')
  @Permissions('permission:create')
  @ApiBearerAuth()
  async createPermission(@Body() createPermissionDto: CreatePermissionDto) {
    const permissionNames = Array.isArray(createPermissionDto.name)
      ? createPermissionDto.name
      : [createPermissionDto.name];

    const permissions = await Promise.all(
      permissionNames.map((name) => this.authService.createPermission(name)),
    );

    return permissions;
  }
  @Post('permission/append-to-role')
  @Permissions('permission:all')
  @ApiBearerAuth()
  async addPermissionToRole(@Body() permissionToRoleDto: PermissionToRoleDto) {
    const role = await this.authService.addPermissionToRole(
      permissionToRoleDto.permissionId,
      permissionToRoleDto.roleId,
    );
    return role;
  }
  @Post('permission/append-to-user')
  @Permissions('permission:all')
  @ApiBearerAuth()
  async addPermissionToUser(@Body() permissionToUserDto: PermissionToUserDto) {
    const role = await this.authService.addPermissionToUser(
      permissionToUserDto.userId,
      permissionToUserDto.permissionId,
    );
    return role;
  }
  @Post('permission/remove-from-role')
  @Permissions('permission:all')
  @ApiBearerAuth()
  async removePermissionFromRole(
    @Body() permissionFromRoleDto: PermissionToRoleDto,
  ) {
    const role = await this.authService.removePermissionFromRole(
      permissionFromRoleDto.roleId,
      permissionFromRoleDto.permissionId,
    );
    return role;
  }
  @Post('permission/remove-from-user')
  @Permissions('permission:all')
  @ApiBearerAuth()
  async removePermissionFromUser(
    @Body() permissionFromUserDto: PermissionToUserDto,
  ) {
    const role = await this.authService.removePermissionFromUser(
      permissionFromUserDto.userId,
      permissionFromUserDto.permissionId,
    );
    return role;
  }
}
