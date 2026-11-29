import {CreateUserData, UpdateUserData, User} from 'src/domain/user/user.types';

export abstract class UsersRepository {
	abstract findById(id: string): Promise<User | null>;
	abstract findByUnique(email: string, username: string): Promise<User | null>;
	abstract create(data: CreateUserData): Promise<User>;
	abstract update(id: string, data: UpdateUserData): Promise<User | null>;
}
