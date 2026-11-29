import {ConflictException, Injectable} from '@nestjs/common';
import {UsersRepository} from '../users/repositories/users.repository';
import {CreateUserData} from 'src/domain/user/user.types';
import {hash} from 'bcrypt';
import {userAdapter} from 'src/domain/user/user.adapter';
const HASH_SALT = 10;

@Injectable()
export class AuthService {
	constructor(private readonly usersRepository: UsersRepository) {}

	async signup(user: CreateUserData) {
		try {
			const userExists = await this.usersRepository.findByUnique(
				user.email,
				user.userName,
			);

			if (userExists) {
				throw new ConflictException();
			}

			const encryptedPassword = await hash(user.password, HASH_SALT);

			const newUser = await this.usersRepository.create({
				...user,
				password: encryptedPassword,
			});

			return userAdapter.toPublicUser(newUser);
		} catch (error) {
			console.log(error);
		}
	}
}
