import {plainToInstance} from 'class-transformer';
import {validate} from 'class-validator';
import {CreateUserDTO} from './create-user.dto';

const validPayload = {
	firstName: 'Jane',
	lastName: 'Doe',
	userName: 'janedoe',
	password: 'SuperSecret!',
	email: 'jane.doe@example.com',
};

async function failedFields(payload: Record<string, unknown>) {
	const errors = await validate(plainToInstance(CreateUserDTO, payload));
	return errors.map((error) => error.property);
}

describe('CreateUserDTO', () => {
	it('accepts a valid payload', async () => {
		expect(await failedFields(validPayload)).toEqual([]);
	});

	it.each(['firstName', 'lastName', 'userName', 'password', 'email'])(
		'rejects a missing %s',
		async (field) => {
			const payload: Record<string, unknown> = {...validPayload};
			delete payload[field];

			expect(await failedFields(payload)).toEqual([field]);
		},
	);

	it('rejects a non-string firstName', async () => {
		expect(await failedFields({...validPayload, firstName: 123})).toEqual([
			'firstName',
		]);
	});

	describe('userName', () => {
		it.each([
			['shorter than 4 characters', 'abc'],
			['longer than 16 characters', 'a'.repeat(17)],
		])('rejects one %s', async (_case, userName) => {
			expect(await failedFields({...validPayload, userName})).toEqual([
				'userName',
			]);
		});

		it.each([
			['exactly 4 characters', 'abcd'],
			['exactly 16 characters', 'a'.repeat(16)],
		])('accepts one with %s', async (_case, userName) => {
			expect(await failedFields({...validPayload, userName})).toEqual([]);
		});
	});

	describe('password', () => {
		it.each([
			['shorter than 8 characters', 'Sh0rt!'],
			['without an uppercase letter', 'supersecret!'],
			['without a lowercase letter', 'SUPERSECRET!'],
			['without a symbol', 'SuperSecret'],
		])('rejects one %s', async (_case, password) => {
			expect(await failedFields({...validPayload, password})).toEqual([
				'password',
			]);
		});

		it('does not require a number', async () => {
			expect(
				await failedFields({...validPayload, password: 'NoNumbers!'}),
			).toEqual([]);
		});

		it('returns the custom error message', async () => {
			const [error] = await validate(
				plainToInstance(CreateUserDTO, {...validPayload, password: 'weak'}),
			);

			expect(Object.values(error.constraints ?? {})).toContain(
				'password must be at least 8 characters and include an uppercase letter, a lowercase letter and a symbol',
			);
		});
	});

	it('rejects an invalid email', async () => {
		expect(
			await failedFields({...validPayload, email: 'not-an-email'}),
		).toEqual(['email']);
	});
});
