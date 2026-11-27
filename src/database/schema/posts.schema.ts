import {integer, pgTable, uuid, timestamp, varchar} from 'drizzle-orm/pg-core';

export const posts = pgTable('posts', {
	id: uuid().primaryKey().defaultRandom(),
	postBody: varchar('post_body').notNull(),
	likesCount: integer('likes_count').default(0),
	createdAt: timestamp('created_at').defaultNow(),
	updatedAt: timestamp('updated_at')
		.defaultNow()
		.$onUpdate(() => new Date()),
});
