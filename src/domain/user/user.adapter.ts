import {UserDrizzle} from 'src/database/schema/users.schema';
import {PublicUser, User} from './user.types';

function fromDrizzleToUser(drizzleUser: UserDrizzle): User {
	return {
		id: drizzleUser.id || '',
		email: drizzleUser.email,
		firstName: drizzleUser.firstName,
		lastName: drizzleUser.lastName,
		userName: drizzleUser.userName,
		password: drizzleUser.password,
		createdAt: drizzleUser.createdAt || new Date(),
		updatedAt: drizzleUser.updatedAt || new Date(),
	};
}

function toPublicUser(user: User): PublicUser {
	return {
		id: user.id || '',
		email: user.email,
		firstName: user.firstName,
		lastName: user.lastName,
		userName: user.userName,
		createdAt: user.createdAt || new Date(),
		updatedAt: user.updatedAt || new Date(),
	};
}

export const userAdapter = {
	fromDrizzleToUser,
	toPublicUser,
};
