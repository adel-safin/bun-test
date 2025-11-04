import Redis from 'ioredis'
import { appendFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const redisUrlRaw = process.env.REDIS_URL ?? Bun.env.REDIS_URL
if (!redisUrlRaw) {
	throw new Error('REDIS_URL is not set')
}
const redisUrl: string = redisUrlRaw

const logPath = process.env.NOTIFICATION_LOG_PATH || Bun.env.NOTIFICATION_LOG_PATH || resolve(process.cwd(), 'notifications.log')
const queueName = 'task_notifications'

async function main() {
	const redis = new Redis(redisUrl)
	// eslint-disable-next-line no-constant-condition
	while (true) {
		try {
			const res = await redis.blpop(queueName, 0)
			if (!res) continue
			const [, message] = res
			await appendFile(logPath, message + '\n')
			console.log('Notification processed:', message)
		} catch (e) {
			console.error('Worker error', e)
			await new Promise((r) => setTimeout(r, 1000))
		}
	}
}

main().catch((e) => {
	console.error('Worker fatal error', e)
	process.exit(1)
})


