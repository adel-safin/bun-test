import { Elysia, t } from 'elysia'
import { ensureSchema } from '@infrastructure/db/client'
import { DrizzleTaskRepository } from '@infrastructure/repositories/DrizzleTaskRepository'
import { RedisNotifier } from '@infrastructure/queue/RedisNotifier'
import { TaskService } from '@application/tasks/TaskService'
import { NotFoundError, ValidationError } from '@domain/common/Errors'
import { TaskStatus } from '@domain/task/Task'

const port = Number(process.env.PORT || Bun.env.PORT || 3000)
const notificationWindowHours = Number(process.env.NOTIFICATION_WINDOW_HOURS || Bun.env.NOTIFICATION_WINDOW_HOURS || 24)

await ensureSchema()

const repo = new DrizzleTaskRepository()
const notifier = new RedisNotifier()
const service = new TaskService(repo, notifier, notificationWindowHours)

const app = new Elysia()
	.onError(({ error, set }) => {
		if (error instanceof ValidationError) {
			set.status = 400
			return { error: error.message }
		}
		if (error instanceof NotFoundError) {
			set.status = 404
			return { error: error.message }
		}
		console.error('Unhandled error:', error)
		set.status = 500
		return { error: 'Internal Server Error' }
	})
	.get('/health', () => ({ status: 'ok' }))
	.post('/tasks', async ({ body }) => {
		const created = await service.createTask(body)
		return created.toJSON()
	}, {
		body: t.Object({
			title: t.String(),
			description: t.Optional(t.Union([t.String(), t.Null()])),
			dueDate: t.Optional(t.Union([t.String(), t.Null()]))
		})
	})
	.get('/tasks', async ({ query }) => {
		const status = query.status as TaskStatus | undefined
		const list = await service.listTasks(status)
		return list.map((t) => t.toJSON())
	}, {
		query: t.Object({ status: t.Optional(t.Union([t.Literal('pending'), t.Literal('completed')])) })
	})
	.get('/tasks/:id', async ({ params }) => {
		const task = await service.getTaskById(params.id)
		return task.toJSON()
	}, {
		params: t.Object({ id: t.String() })
	})
	.put('/tasks/:id', async ({ params, body }) => {
		const task = await service.updateTask(params.id, body)
		return task.toJSON()
	}, {
		params: t.Object({ id: t.String() }),
		body: t.Object({
			title: t.Optional(t.String()),
			description: t.Optional(t.Union([t.String(), t.Null()])),
			dueDate: t.Optional(t.Union([t.String(), t.Null()])),
			status: t.Optional(t.Union([t.Literal('pending'), t.Literal('completed')]))
		})
	})
	.delete('/tasks/:id', async ({ params, set }) => {
		await service.deleteTask(params.id)
		set.status = 204
		return null
	}, {
		params: t.Object({ id: t.String() })
	})

app.listen(port)

console.log(`HTTP server is running on http://localhost:${port}`)


