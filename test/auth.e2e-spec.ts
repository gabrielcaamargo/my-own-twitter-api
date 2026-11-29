import {type INestApplication, ValidationPipe} from '@nestjs/common';
import {Test} from '@nestjs/testing';
import {compare} from 'bcrypt';
import request from 'supertest';
import type {App} from 'supertest/types';
import {AppModule} from 'src/app.module';
import {DATABASE_PROVIDER, type Database} from 'src/database/database.provider';
import {truncateAll} from './utils/database';
import {buildUserData} from './utils/users';

describe('Auth (e2e)', () => {
	let app: INestApplication<App>;
	let db: Database;

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({
			imports: [AppModule],
		}).compile();

		app = moduleRef.createNestApplication();
		// Mirror main.ts
		app.useGlobalPipes(new ValidationPipe());
		app.enableShutdownHooks();
		await app.init();

		db = app.get(DATABASE_PROVIDER);
		jest.spyOn(console, 'log').mockImplementation(() => undefined);
	});

	beforeEach(async () => {
		await truncateAll(db);
	});

	afterAll(async () => {
		jest.restoreAllMocks();
		await app.close();
	});

	describe('POST /auth/signup', () => {
		it('creates the user and returns it without the password', async () => {
			const payload = buildUserData();

			const response = await request(app.getHttpServer())
				.post('/auth/signup')
				.send(payload)
				.expect(201);

			const body = response.body as Record<string, unknown>;
			expect(Object.keys(body).sort()).toEqual(
				[
					'createdAt',
					'email',
					'firstName',
					'id',
					'lastName',
					'updatedAt',
					'userName',
				].sort(),
			);
			expect(body).toMatchObject({
				firstName: payload.firstName,
				lastName: payload.lastName,
				userName: payload.userName,
				email: payload.email,
			});
			expect(typeof body.id).toBe('string');
		});

		it('persists a hashed password', async () => {
			const payload = buildUserData();

			await request(app.getHttpServer())
				.post('/auth/signup')
				.send(payload)
				.expect(201);

			const stored = await db.query.users.findFirst({
				where: {email: payload.email},
			});
			expect(stored).toBeDefined();
			expect(stored!.password).not.toBe(payload.password);
			await expect(compare(payload.password, stored!.password)).resolves.toBe(
				true,
			);
		});

		it('returns 400 with validation messages for an invalid body', async () => {
			const response = await request(app.getHttpServer())
				.post('/auth/signup')
				.send({
					...buildUserData(),
					email: 'not-an-email',
					userName: 'abc',
					password: 'weak',
				})
				.expect(400);

			const body = response.body as {message: string[]};
			expect(body.message).toEqual(
				expect.arrayContaining([
					'email must be an email',
					'userName must be longer than or equal to 4 characters',
					'password must be at least 8 characters and include an uppercase letter, a lowercase letter and a symbol',
				]),
			);
		});

		it('returns 400 for an empty body', async () => {
			await request(app.getHttpServer())
				.post('/auth/signup')
				.send({})
				.expect(400);
		});

		it('does not create a second user with a taken email', async () => {
			const first = buildUserData();
			await request(app.getHttpServer()).post('/auth/signup').send(first);

			await request(app.getHttpServer())
				.post('/auth/signup')
				.send(buildUserData({email: first.email}));

			const rows = await db.query.users.findMany();
			expect(rows).toHaveLength(1);
		});

		it('returns 409 when the email is taken', async () => {
			const first = buildUserData();
			await request(app.getHttpServer()).post('/auth/signup').send(first);

			await request(app.getHttpServer())
				.post('/auth/signup')
				.send(buildUserData({email: first.email}))
				.expect(409);
		});

		it('returns 409 when the userName is taken', async () => {
			const first = buildUserData();
			await request(app.getHttpServer()).post('/auth/signup').send(first);

			await request(app.getHttpServer())
				.post('/auth/signup')
				.send(buildUserData({userName: first.userName}))
				.expect(409);
		});
	});
});
