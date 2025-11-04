export type TaskStatus = 'pending' | 'completed'

export interface CreateTaskInput {
	title: string
	description?: string | null
	dueDate?: Date | null
}

export interface UpdateTaskInput {
	title?: string
	description?: string | null
	dueDate?: Date | null
	status?: TaskStatus
}

export interface TaskProps {
	id: string
	title: string
	description: string | null
	dueDate: Date | null
	status: TaskStatus
	createdAt: Date
	updatedAt: Date
}

export class Task {
	private props: TaskProps

	private constructor(props: TaskProps) {
		this.props = props
	}

	static create(input: CreateTaskInput, now: Date, id: string): Task {
		if (!input.title || input.title.trim().length === 0) {
			throw new Error('Title is required')
		}
		const base: TaskProps = {
			id,
			title: input.title.trim(),
			description: input.description ?? null,
			dueDate: input.dueDate ?? null,
			status: 'pending',
			createdAt: now,
			updatedAt: now
		}
		return new Task(base)
	}

	static fromPersistence(props: TaskProps): Task {
		return new Task(props)
	}

	update(input: UpdateTaskInput, now: Date): void {
		if (input.title !== undefined) {
			const trimmed = input.title.trim()
			if (trimmed.length === 0) throw new Error('Title cannot be empty')
			this.props.title = trimmed
		}
		if (input.description !== undefined) this.props.description = input.description
		if (input.dueDate !== undefined) this.props.dueDate = input.dueDate
		if (input.status !== undefined) this.props.status = input.status
		this.props.updatedAt = now
	}

	isDueSoon(windowHours: number, now: Date): boolean {
		if (!this.props.dueDate) return false
		const msWindow = windowHours * 60 * 60 * 1000
		const diff = this.props.dueDate.getTime() - now.getTime()
		return diff > 0 && diff <= msWindow
	}

	get id() { return this.props.id }
	get title() { return this.props.title }
	get description() { return this.props.description }
	get dueDate() { return this.props.dueDate }
	get status() { return this.props.status }
	get createdAt() { return this.props.createdAt }
	get updatedAt() { return this.props.updatedAt }

	toJSON(): TaskProps {
		return { ...this.props }
	}
}


