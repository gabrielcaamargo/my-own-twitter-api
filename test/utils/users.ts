import type {CreateUserData} from 'src/domain/user/user.types';

let sequence = 0;

/** Valid signup payload with unique email and userName on every call. */
export function buildUserData(
	overrides: Partial<CreateUserData> = {},
): CreateUserData {
	sequence += 1;
	return {
		firstName: 'Jane',
		lastName: 'Doe',
		userName: `jane${sequence}`,
		email: `jane${sequence}@example.com`,
		password: 'SuperSecret!',
		...overrides,
	};
}
