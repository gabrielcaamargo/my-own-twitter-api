import {
	Global,
	Inject,
	Module,
	type OnApplicationShutdown,
} from '@nestjs/common';
import {
	DATABASE_PROVIDER,
	databaseProvider,
	type Database,
} from './database.provider';

@Global()
@Module({
	providers: [databaseProvider],
	exports: [DATABASE_PROVIDER],
})
export class DatabaseModule implements OnApplicationShutdown {
	constructor(@Inject(DATABASE_PROVIDER) private readonly db: Database) {}

	async onApplicationShutdown() {
		await this.db.$client.end();
	}
}
