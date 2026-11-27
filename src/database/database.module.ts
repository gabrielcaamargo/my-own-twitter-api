import {Global, Module} from '@nestjs/common';
import {DrizzleModule} from '@nestjs/drizzle';
import {drizzle} from 'drizzle-orm/node-postgres';

@Global()
@Module({
	imports: [
		DrizzleModule.forRoot({
			drizzle,
			connection: process.env.DATABASE_URL as string,
		}),
	],
})
export class DatabaseModule {}
