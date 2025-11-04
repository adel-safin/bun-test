import { eq } from 'drizzle-orm'
import { db } from '@infrastructure/db/client'
import { tasks } from '@infrastructure/db/schema'
import { Task, TaskStatus } from '@domain/task/Task'
import { TaskFilter, TaskRepository } from '@domain/task/TaskRepository'

function toDomain(row: typeof tasks.$inferSelect): Task {
	return Task.fromPersistence({
		id: row.id,
		title: row.title,
		description: row.description ?? null,
		dueDate: row.dueDate ?? null,
		status: row.status as TaskStatus,
		createdAt: row.createdAt,
		updatedAt: row.updatedAt
	})
}

export class DrizzleTaskRepository implements TaskRepository {
	async create(task: Task): Promise<Task> {
		const dto = task.toJSON()
		await db.insert(tasks).values({
			id: dto.id,
			title: dto.title,
			description: dto.description ?? null,
			dueDate: dto.dueDate ?? null,
			status: dto.status,
			createdAt: dto.createdAt,
			updatedAt: dto.updatedAt
		})
		return task
	}

	async findById(id: string): Promise<Task | null> {
		const rows = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1)
		if (rows.length === 0) return null
		return toDomain(rows[0])
	}

	async findAll(filter?: TaskFilter): Promise<Task[]> {
		let rows: typeof tasks.$inferSelect[]
		if (filter?.status) {
			rows = await db.select().from(tasks).where(eq(tasks.status, filter.status))
		} else {
			rows = await db.select().from(tasks)
		}
		return rows.map(toDomain)
	}

	async update(task: Task): Promise<Task> {
		const dto = task.toJSON()
		await db.update(tasks)
			.set({
				title: dto.title,
				description: dto.description ?? null,
				dueDate: dto.dueDate ?? null,
				status: dto.status,
				updatedAt: dto.updatedAt
			})
			.where(eq(tasks.id, dto.id))
		return task
	}

	async delete(id: string): Promise<void> {
		await db.delete(tasks).where(eq(tasks.id, id))
	}
}


