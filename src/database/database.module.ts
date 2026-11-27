import {Global, Module} from '@nestjs/common';
import {DrizzleModule} from '@nestjs/drizzle';
import {drizzle} from 'drizzle-orm/node-postgres';
import {relations} from './schema/relations';

@Global()
@Module({
	imports: [
		DrizzleModule.forRoot({
			drizzle,
			connection: process.env.DATABASE_URL as string,
			relations,
		}),
	],
})
export class DatabaseModule {}
