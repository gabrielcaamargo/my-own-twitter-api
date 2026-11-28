import {pgTable, timestamp, uuid, varchar} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
	id: uuid().primaryKey().defaultRandom(),
	firstName: varchar('first_name').notNull(),
	lastName: varchar('last_name').notNull(),
	userName: varchar('user_name').notNull().unique(),
	password: varchar().notNull(),
	email: varchar().notNull().unique(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at')
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
});

export type UserDrizzle = typeof users.$inferInsert;
