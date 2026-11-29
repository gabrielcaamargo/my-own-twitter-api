import {ConflictException} from '@nestjs/common';
import {Test} from '@nestjs/testing';
import {compare} from 'bcrypt';
import type {CreateUserData, User} from 'src/domain/user/user.types';
import {UsersRepository} from '../users/repositories/users.repository';
import {AuthService} from './auth.service';

const input: CreateUserData = {
	firstName: 'Jane',
	lastName: 'Doe',
	userName: 'janedoe',
	password: 'SuperSecret!',
	email: 'jane.doe@example.com',
};

function persisted(data: CreateUserData): User {
	return {
		...data,
		id: '7d1c1a52-5f1e-4c4e-9a0e-4c1f3a6b9a10',
		createdAt: new Date('2026-01-01T00:00:00.000Z'),
		updatedAt: new Date('2026-01-01T00:00:00.000Z'),
	};
}

describe('AuthService', () => {
	let service: AuthService;
	const findByUnique = jest.fn<Promise<User | null>, [string, string]>();
	const create = jest.fn<Promise<User>, [CreateUserData]>();
	const usersRepository: UsersRepository = {
		findById: jest.fn(),
		findByUnique,
		create,
		update: jest.fn(),
	};

	beforeEach(async () => {
		jest.resetAllMocks();
		jest.spyOn(console, 'log').mockImplementation(() => undefined);

		const moduleRef = await Test.createTestingModule({
			providers: [
				AuthService,
				{provide: UsersRepository, useValue: usersRepository},
			],
		}).compile();

		service = moduleRef.get(AuthService);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('signup', () => {
		beforeEach(() => {
			findByUnique.mockResolvedValue(null);
			create.mockImplementation((data) => Promise.resolve(persisted(data)));
		});

		it('checks uniqueness by email and userName', async () => {
			await service.signup(input);

			expect(findByUnique).toHaveBeenCalledWith(input.email, input.userName);
		});

		it('stores a bcrypt hash instead of the plain password', async () => {
			await service.signup(input);

			const [stored] = create.mock.calls[0];
			expect(stored.password).not.toBe(input.password);
			await expect(compare(input.password, stored.password)).resolves.toBe(
				true,
			);
		});

		it('passes the other fields through unchanged', async () => {
			await service.signup(input);

			const [stored] = create.mock.calls[0];
			expect({...stored, password: input.password}).toEqual(input);
		});

		it('returns the created user without the password', async () => {
			const result = await service.signup(input);

			expect(result).not.toHaveProperty('password');
			expect(result).toEqual({
				id: '7d1c1a52-5f1e-4c4e-9a0e-4c1f3a6b9a10',
				firstName: input.firstName,
				lastName: input.lastName,
				userName: input.userName,
				email: input.email,
				createdAt: new Date('2026-01-01T00:00:00.000Z'),
				updatedAt: new Date('2026-01-01T00:00:00.000Z'),
			});
		});

		describe('when the email or userName is already taken', () => {
			beforeEach(() => {
				findByUnique.mockResolvedValue(persisted(input));
			});

			it('does not create a user', async () => {
				await service.signup(input).catch(() => undefined);

				expect(create).not.toHaveBeenCalled();
			});

			it('rejects with ConflictException', async () => {
				await expect(service.signup(input)).rejects.toBeInstanceOf(
					ConflictException,
				);
			});
		});

		it('propagates repository errors', async () => {
			create.mockRejectedValue(new Error('db down'));

			await expect(service.signup(input)).rejects.toThrow('db down');
		});
	});
});
