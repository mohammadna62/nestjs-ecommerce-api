import { Injectable, OnApplicationBootstrap } from '@nestjs/common';

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  async onApplicationBootstrap() {
    await this.seedPermissionAndRole();
  }

  async seedPermissionAndRole() {
    const rolesData = [
      // User Roles
      'admin',
      'manager',
      'user',
    ];
    const permission = [
      // User Permission
      'user:create',
      'user:read',
      'user:edit',
      'user:delete',
      // Address Permission
      'address:create',
      'address:read',
      'address:delete',
      // Product Permission
      'product:create',
      'product:read',
      'product:delete',
    ];
     console.log(' Running Seeder...');
     
  }
}
