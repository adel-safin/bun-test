## Task Service (Bun + Elysia + Drizzle + Redis)

### Стек
- Runtime: Bun
- HTTP: Elysia.js
- ORM: Drizzle ORM (postgres-js)
- DB: PostgreSQL
- Очередь: Redis (ioredis)
- Архитектура: DDD + Clean Architecture (Domain / Application / Infrastructure)

### Запуск (Docker)
1. Скопируйте переменные окружения:
   - Локально: создайте `.env` по примеру из `.env.example` (или используйте значения в compose)
2. Старт:
```bash
docker compose up --build
```
- Сервер: http://localhost:3000
- Redis worker пишет уведомления в файл `notifications.log` (в корне проекта, если запущен в compose монтируется в `/app`).

### API
- POST `/tasks`
  - body: `{ title: string, description?: string | null, dueDate?: string | null (ISO) }`
- GET `/tasks?status=pending|completed`
- GET `/tasks/:id`
- PUT `/tasks/:id`
  - body: `{ title?, description?, dueDate?, status?: 'pending'|'completed' }`
- DELETE `/tasks/:id`

Если `dueDate` в ближайшие `NOTIFICATION_WINDOW_HOURS` (по умолчанию 24 часа), создаётся уведомление в Redis и воркер записывает его в лог.

### Переменные окружения
- `DATABASE_URL` — подключение к Postgres (пример: `postgres://postgres:postgres@db:5432/tasks`)
- `REDIS_URL` — url к Redis (пример: `redis://default:redis@redis:6379`)
- `PORT` — порт HTTP сервера (по умолчанию 3000)
- `NOTIFICATION_WINDOW_HOURS` — окно для уведомлений (по умолчанию 24)
- `NOTIFICATION_LOG_PATH` — путь к файлу лога уведомлений для воркера (по умолчанию `./notifications.log`)

### Структура каталогов
```
src/
  domain/
    common/Errors.ts
    task/
      Task.ts
      TaskRepository.ts
  application/
    ports/TaskNotificationPort.ts
    tasks/TaskService.ts
  infrastructure/
    db/
      client.ts
      schema.ts
    repositories/DrizzleTaskRepository.ts
    queue/
      RedisNotifier.ts
      worker.ts
    http/
      server.ts
```

### Разработка локально (без Docker)
1. Установить Bun, Postgres, Redis
2. Настроить `.env`
3. Установить зависимости:
```bash
bun install
```
4. Запустить сервер:
```bash
bun run dev
```
5. Запустить воркер:
```bash
bun run worker
```

> При старте сервер создаёт таблицу `tasks` при необходимости (упрощённая миграция).


