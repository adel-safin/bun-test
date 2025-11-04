import { Task, TaskStatus } from './Task'

export interface TaskFilter {
	status?: TaskStatus
}

export interface TaskRepository {
	create(task: Task): Promise<Task>
	findById(id: string): Promise<Task | null>
	findAll(filter?: TaskFilter): Promise<Task[]>
	update(task: Task): Promise<Task>
	delete(id: string): Promise<void>
}


