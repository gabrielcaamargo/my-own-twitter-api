import {join} from 'node:path';
import {drizzle} from 'drizzle-orm/node-postgres';
import {migrate} from 'drizzle-orm/node-postgres/migrator';
import {Client, Pool} from 'pg';
import {getTestDatabaseUrl} from './test-database-url';

async function createDatabaseIfMissing(url: string) {
	const target = new URL(url);
	const dbName = target.pathname.slice(1);
	const admin = new URL(url);
	admin.pathname = '/postgres';

	const client = new Client({connectionString: admin.toString()});
	await client.connect();
	try {
		const {rowCount} = await client.query(
			'SELECT 1 FROM pg_database WHERE datname = $1',
			[dbName],
		);
		if (!rowCount) {
			await client.query(`CREATE DATABASE "${dbName}"`);
		}
	} finally {
		await client.end();
	}
}

export default async function globalSetup() {
	const url = getTestDatabaseUrl();
	await createDatabaseIfMissing(url);

	const pool = new Pool({connectionString: url});
	try {
		await migrate(drizzle({client: pool}), {
			migrationsFolder: join(__dirname, '..', '..', 'drizzle'),
		});
	} finally {
		await pool.end();
	}
}
