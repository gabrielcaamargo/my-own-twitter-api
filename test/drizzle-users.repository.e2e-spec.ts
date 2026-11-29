import {ConfigModule} from '@nestjs/config';
import {Test, type TestingModule} from '@nestjs/testing';
import {DATABASE_PROVIDER, type Database} from 'src/database/database.provider';
import {DatabaseModule} from 'src/database/database.module';
import {DrizzleUsersRepository} from 'src/modules/users/repositories/drizzle-users.repository';
import {truncateAll} from './utils/database';
import {buildUserData} from './utils/users';

describe('DrizzleUsersRepository (integration)', () => {
	let moduleRef: TestingModule;
	let db: Database;
	let repository: DrizzleUsersRepository;

	beforeAll(async () => {
		moduleRef = await Test.createTestingModule({
			imports: [ConfigModule.forRoot({isGlobal: true}), DatabaseModule],
			providers: [DrizzleUsersRepository],
		}).compile();
		moduleRef.enableShutdownHooks();
		await moduleRef.init();

		db = moduleRef.get(DATABASE_PROVIDER);
		repository = moduleRef.get(DrizzleUsersRepository);
		jest.spyOn(console, 'log').mockImplementation(() => undefined);
	});

	beforeEach(async () => {
		await truncateAll(db);
	});

	afterAll(async () => {
		jest.restoreAllMocks();
		await moduleRef.close();
	});

	describe('create', () => {
		it('inserts the user and returns the row with generated fields', async () => {
			const data = buildUserData();

			const user = await repository.create(data);

			expect(user).toMatchObject(data);
			expect(user.id).toMatch(
				/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
			);
			expect(user.createdAt).toBeInstanceOf(Date);
			expect(user.updatedAt).toBeInstanceOf(Date);
		});

		it('rejects a duplicate email', async () => {
			const first = await repository.create(buildUserData());

			await expect(
				repository.create(buildUserData({email: first.email})),
			).rejects.toThrow();
		});

		it('rejects a duplicate userName', async () => {
			const first = await repository.create(buildUserData());

			await expect(
				repository.create(buildUserData({userName: first.userName})),
			).rejects.toThrow();
		});
	});

	describe('findById', () => {
		it('returns the user', async () => {
			const created = await repository.create(buildUserData());

			await expect(repository.findById(created.id)).resolves.toEqual(created);
		});

		it('returns null for an unknown id', async () => {
			await expect(
				repository.findById('00000000-0000-0000-0000-000000000000'),
			).resolves.toBeNull();
		});
	});

	describe('findByUnique', () => {
		it('finds a user by email', async () => {
			const created = await repository.create(buildUserData());

			await expect(
				repository.findByUnique(created.email, 'someone-else'),
			).resolves.toEqual(created);
		});

		it('finds a user by userName', async () => {
			const created = await repository.create(buildUserData());

			await expect(
				repository.findByUnique('nobody@example.com', created.userName),
			).resolves.toEqual(created);
		});

		it('returns null when neither matches', async () => {
			await repository.create(buildUserData());

			await expect(
				repository.findByUnique('nobody@example.com', 'nobody'),
			).resolves.toBeNull();
		});
	});

	describe('update', () => {
		it('updates the given fields and bumps updatedAt', async () => {
			const created = await repository.create(buildUserData());

			const updated = await repository.update(created.id, {
				firstName: 'Janet',
			});

			expect(updated).toMatchObject({
				id: created.id,
				firstName: 'Janet',
				lastName: created.lastName,
				email: created.email,
			});
			expect(updated!.updatedAt.getTime()).toBeGreaterThan(
				created.updatedAt.getTime(),
			);
			await expect(repository.findById(created.id)).resolves.toEqual(updated);
		});

		it('returns null for an unknown id', async () => {
			await expect(
				repository.update('00000000-0000-0000-0000-000000000000', {
					firstName: 'Ghost',
				}),
			).resolves.toBeNull();
		});
	});
});
