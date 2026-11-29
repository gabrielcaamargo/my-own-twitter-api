import 'dotenv/config';

const FALLBACK_URL = 'postgresql://root:root@localhost:5432/mot_test';

/**
 * E2E tests truncate tables, so they must never touch the development
 * database. Uses TEST_DATABASE_URL when set, otherwise DATABASE_URL with
 * `_test` appended to the database name.
 */
export function getTestDatabaseUrl(): string {
	const raw =
		process.env.TEST_DATABASE_URL ??
		(process.env.DATABASE_URL
			? withTestSuffix(process.env.DATABASE_URL)
			: FALLBACK_URL);

	const dbName = new URL(raw).pathname.slice(1);
	if (!dbName.endsWith('_test')) {
		throw new Error(
			`Refusing to run e2e tests against "${dbName}": the database name must end with "_test".`,
		);
	}
	return raw;
}

function withTestSuffix(url: string): string {
	const parsed = new URL(url);
	const dbName = parsed.pathname.slice(1);
	if (!dbName.endsWith('_test')) parsed.pathname = `/${dbName}_test`;
	return parsed.toString();
}
