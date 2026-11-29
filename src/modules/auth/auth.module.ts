import {Module} from '@nestjs/common';
import {AuthService} from './auth.service';
import {AuthController} from './auth.controller';
import {UsersRepository} from '../users/repositories/users.repository';
import {DrizzleUsersRepository} from '../users/repositories/drizzle-users.repository';

@Module({
	controllers: [AuthController],
	providers: [
		{provide: UsersRepository, useClass: DrizzleUsersRepository},
		AuthService,
	],
})
export class AuthModule {}
