import Redis from 'ioredis'
import { Task } from '@domain/task/Task'
import { TaskNotificationPort } from '@application/ports/TaskNotificationPort'

const redisUrlRaw = process.env.REDIS_URL ?? Bun.env.REDIS_URL
if (!redisUrlRaw) {
	throw new Error('REDIS_URL is not set')
}
const redisUrl: string = redisUrlRaw

export class RedisNotifier implements TaskNotificationPort {
	private readonly client: Redis

	constructor(private readonly queueName: string = 'task_notifications') {
		this.client = new Redis(redisUrl)
	}

	async notifyDueSoon(task: Task): Promise<void> {
		const payload = JSON.stringify({
			event: 'TASK_DUE_SOON',
			data: {
				id: task.id,
				title: task.title,
				dueDate: task.dueDate?.toISOString() ?? null
			},
			timestamp: new Date().toISOString()
		})
		await this.client.rpush(this.queueName, payload)
	}
}


