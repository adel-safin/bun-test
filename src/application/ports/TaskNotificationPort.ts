import { Task } from '@domain/task/Task'

export interface TaskNotificationPort {
	notifyDueSoon(task: Task): Promise<void>
}


