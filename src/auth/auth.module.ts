import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AuthService } from './dto/auth.service.js';


@Module({
    imports:[UsersModule],
    providers:[AuthService]
})
export class AuthModule {}
