import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service.js';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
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
    requiredPermissions.forEach((permission) => {
      if (permission.endsWith(':own')) {
        const [resource, action] = permission.split(':');
        const paramId = request.params['id'];

      }
    });

    return true;
  }

  private cleanOwn(str: string) {
    if (str.endsWith(':own')) {
      return str.slice(0, -4);
    }
    return str;
  }

  private async checkOwnership(resource : string , userId:number , resourceID:number){

  }
}
