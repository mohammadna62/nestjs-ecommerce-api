import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service.js';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from '../../address/entities/address.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    private reflector: Reflector,
    private authService: AuthService,
  ) {}
  async canActivate(context: ExecutionContext) {
    // get Permissions in Metadata
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getClass(), context.getHandler()],
    );
    if (!requiredPermissions) return true;

    // Get User Data
    const request = context.switchToHttp().getRequest();
    const userId = request.user.userId;

    // Get User Permission
    const userPermission = await this.authService.getUserAllPermissions(userId);

    const hasPermissions = requiredPermissions.every((permission) =>
      userPermission.includes(this.cleanOwn(permission)),
    );

    if (!hasPermissions)
      throw new ForbiddenException(
        'You do not have permission for this action',
      );

    // Check Resource Own
    for (const permission of requiredPermissions) {
      if (permission.endsWith(':own')) {
        const [resource, action] = permission.split(':');
        const paramId = request.params['id'];

        const isOwner = await this.checkOwnership(resource, userId, paramId);
        if (isOwner) {
          return true;
        } else
          throw new ForbiddenException(
            'You do not have permission for this action or You are not owner',
          );
      }
    }

    return true;
  }

  private cleanOwn(str: string) {
    if (str.endsWith(':own')) {
      return str.slice(0, -4);
    }
    return str;
  }

  private async checkOwnership(
    resource: string,
    userId: number,
    resourceId: number,
  ) {
    if (resource === 'address') {
      const address = await this.addressRepository.findOne({
        where: { id: resourceId },
        relations: { user: true },
      });
      if (!address) {
        throw new NotFoundException('Address not found');
      }
      return address?.user.id === userId;
    }
    return false;
  }
}
