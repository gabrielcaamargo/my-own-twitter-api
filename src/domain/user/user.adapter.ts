import {UserDrizzle} from 'src/database/schema/users.schema';
import {User} from './user.types';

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

export const userAdapter = {
	fromDrizzleToUser,
};
