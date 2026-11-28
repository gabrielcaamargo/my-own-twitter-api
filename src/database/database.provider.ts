import {Inject, type Provider} from '@nestjs/common';
import {ConfigService} from '@nestjs/config';
import {drizzle, type NodePgDatabase} from 'drizzle-orm/node-postgres';
import {Pool} from 'pg';
import {relations} from './schema/relations';

export const DATABASE_PROVIDER = Symbol('DATABASE_PROVIDER');

export type Database = NodePgDatabase<typeof relations> & {$client: Pool};

export const databaseProvider: Provider = {
	provide: DATABASE_PROVIDER,
	inject: [ConfigService],
	useFactory: (config: ConfigService): Database => {
		const pool = new Pool({
			connectionString: config.getOrThrow<string>('DATABASE_URL'),
		});
		return drizzle({client: pool, relations});
	},
};

export const InjectDatabase = () => Inject(DATABASE_PROVIDER);
