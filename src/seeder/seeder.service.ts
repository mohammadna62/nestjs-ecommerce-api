import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from '../auth/entities/role.entity.js';
import { In, Repository } from 'typeorm';
import { Permission } from '../auth/entities/permission.entity.js';

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}
  async onApplicationBootstrap() {
    await this.seedPermissionAndRole();
  }

  async seedPermissionAndRole() {
    //Step 1 Create permissions
    const permissions = [
      // Auth Permission
      'permission:read',
      'permission:create',
      'permission:all',
      'role:create',
      'role:all',

      // User Permission
      'user:create',
      'user:read',
      'user:edit',
      'user:delete',
      'user:report',

      // Address Permission
      'address:create',
      'address:read',
      'address:delete',
      'address:all',

      // Category Permission
      'category:create',
      'category:read',
      'category:update',
      'category:delete',

      // Product Permission
      'product:create',
      'product:read',
      'product:update',
      'product:delete',
    ];
    for (const perName of permissions) {
      let permission = await this.permissionRepository.findOne({
        where: { name: perName },
      });
      if (!permission) {
        let per = await this.permissionRepository.create({ name: perName });
        await this.permissionRepository.save(per);
      }
    }

    //Step 2 Create Role
    const roles = [
      // User Roles
      { name: 'admin', permissions: permissions },
      { name: 'manager', permissions: [] },
      { name: 'user', permissions: [] },
    ];
    for (const roleObj of roles) {
      let role = await this.roleRepository.findOne({
        where: { name: roleObj.name },
      });
      const permissions_data = await this.permissionRepository.findBy({
        name: In(roleObj.permissions),
      });

      if (!role) {
        let role = this.roleRepository.create({
          name: roleObj.name,
          permissions: permissions_data,
        });
        await this.roleRepository.save(role);
      } else {
        role.permissions = permissions_data;
        await this.roleRepository.save(role);
      }
    }
  }
}
