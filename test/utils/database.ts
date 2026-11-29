import {sql} from 'drizzle-orm';
import type {Database} from 'src/database/database.provider';

export async function truncateAll(db: Database) {
	await db.execute(sql`TRUNCATE TABLE users, posts RESTART IDENTITY CASCADE`);
}
