import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from '../auth/entities/role.entity.js';
import { Repository } from 'typeorm';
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
      // Product Permission
      'product:create',
      'product:read',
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
      'admin',
      'manager',
      'user',
    ];
  }
}
