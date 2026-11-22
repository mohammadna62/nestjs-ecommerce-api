import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import Role from '../../users/enums/Role.js';
import { ExceptionsHandler } from '@nestjs/core/exceptions/exceptions-handler.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Get roles from Metadata
    const requireRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getClass(),
      context.getHandler(),
    ]);
    if (!requireRoles) {
      return true;
    }

    // Get user data from jwt
    const { user } = context.switchToHttp().getRequest();

    //check access role
    const hasRole = requireRoles.includes(user.role);

    if (!hasRole) {
      throw new ForbiddenException('You do not have permission');
    }
    return true;
  }
}
