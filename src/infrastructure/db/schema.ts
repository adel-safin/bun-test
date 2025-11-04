import { pgTable, varchar, text, timestamp } from 'drizzle-orm/pg-core'

export const tasks = pgTable('tasks', {
	id: varchar('id', { length: 64 }).primaryKey(),
	title: varchar('title', { length: 255 }).notNull(),
	description: text('description'),
	dueDate: timestamp('due_date', { withTimezone: true }),
	status: varchar('status', { length: 16 }).notNull().default('pending'),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull()
})


