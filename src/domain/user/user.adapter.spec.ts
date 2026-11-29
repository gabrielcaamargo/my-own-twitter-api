import type {UserDrizzle} from 'src/database/schema/users.schema';
import {userAdapter} from './user.adapter';
import type {User} from './user.types';

const createdAt = new Date('2026-01-01T00:00:00.000Z');
const updatedAt = new Date('2026-01-02T00:00:00.000Z');

const user: User = {
	id: '7d1c1a52-5f1e-4c4e-9a0e-4c1f3a6b9a10',
	firstName: 'Jane',
	lastName: 'Doe',
	userName: 'janedoe',
	email: 'jane.doe@example.com',
	password: 'hashed-password',
	createdAt,
	updatedAt,
};

describe('userAdapter', () => {
	describe('toPublicUser', () => {
		it('removes the password', () => {
			const publicUser = userAdapter.toPublicUser(user);

			expect(publicUser).not.toHaveProperty('password');
		});

		it('keeps every other field', () => {
			expect(userAdapter.toPublicUser(user)).toEqual({
				id: user.id,
				firstName: user.firstName,
				lastName: user.lastName,
				userName: user.userName,
				email: user.email,
				createdAt,
				updatedAt,
			});
		});
	});

	describe('fromDrizzleToUser', () => {
		it('maps a complete row to a User', () => {
			const row: UserDrizzle = {...user};

			expect(userAdapter.fromDrizzleToUser(row)).toEqual(user);
		});

		it('fills missing id and timestamps with defaults', () => {
			const row: UserDrizzle = {
				firstName: user.firstName,
				lastName: user.lastName,
				userName: user.userName,
				email: user.email,
				password: user.password,
			};

			const result = userAdapter.fromDrizzleToUser(row);

			expect(result.id).toBe('');
			expect(result.createdAt).toBeInstanceOf(Date);
			expect(result.updatedAt).toBeInstanceOf(Date);
		});
	});
});
