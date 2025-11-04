import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'

const databaseUrl = process.env.DATABASE_URL || Bun.env.DATABASE_URL
if (!databaseUrl) {
	throw new Error('DATABASE_URL is not set')
}

export const pg = postgres(databaseUrl, {
	prepare: true,
	max: 10
})

export const db = drizzle(pg)

export async function ensureSchema(): Promise<void> {
	await pg`
		CREATE TABLE IF NOT EXISTS tasks (
			id varchar(64) PRIMARY KEY,
			title varchar(255) NOT NULL,
			description text,
			due_date timestamptz,
			status varchar(16) NOT NULL DEFAULT 'pending',
			created_at timestamptz NOT NULL,
			updated_at timestamptz NOT NULL
		)
	`
}


