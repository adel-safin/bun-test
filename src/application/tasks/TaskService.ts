import { z } from 'zod'
import { Task, TaskStatus } from '@domain/task/Task'
import { TaskRepository } from '@domain/task/TaskRepository'
import { NotFoundError, ValidationError } from '@domain/common/Errors'
import { TaskNotificationPort } from '@application/ports/TaskNotificationPort'

const createSchema = z.object({
	title: z.string().min(1),
	description: z.string().optional().nullable(),
	dueDate: z.string().datetime().optional().nullable()
})

const updateSchema = z.object({
	title: z.string().min(1).optional(),
	description: z.string().optional().nullable(),
	dueDate: z.string().datetime().optional().nullable(),
	status: z.enum(['pending', 'completed']).optional()
})

export class TaskService {
	constructor(
		private readonly repo: TaskRepository,
		private readonly notifier: TaskNotificationPort,
		private readonly notificationWindowHours: number
	) {}

	async createTask(input: unknown): Promise<Task> {
		const parsed = createSchema.parse(input)
		const now = new Date()
		const id = crypto.randomUUID()
		const task = Task.create(
			{
				title: parsed.title,
				description: parsed.description ?? null,
				dueDate: parsed.dueDate ? new Date(parsed.dueDate) : null
			},
			now,
			id
		)
		const created = await this.repo.create(task)
		if (created.isDueSoon(this.notificationWindowHours, now)) {
			await this.notifier.notifyDueSoon(created)
		}
		return created
	}

	async getTaskById(id: string): Promise<Task> {
		const found = await this.repo.findById(id)
		if (!found) throw new NotFoundError('Task not found')
		return found
	}

	async listTasks(status?: TaskStatus): Promise<Task[]> {
		return this.repo.findAll({ status })
	}

	async updateTask(id: string, input: unknown): Promise<Task> {
		const parsed = updateSchema.parse(input)
		const existing = await this.repo.findById(id)
		if (!existing) throw new NotFoundError('Task not found')
		const now = new Date()
		existing.update(
			{
				title: parsed.title,
				description: parsed.description ?? undefined,
				dueDate: parsed.dueDate ? new Date(parsed.dueDate) : parsed.dueDate === null ? null : undefined,
				status: parsed.status
			},
			now
		)
		const updated = await this.repo.update(existing)
		if (updated.isDueSoon(this.notificationWindowHours, now)) {
			await this.notifier.notifyDueSoon(updated)
		}
		return updated
	}

	async deleteTask(id: string): Promise<void> {
		await this.repo.delete(id)
	}
}


