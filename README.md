# ABMock (MVP)

Mock admin with dark theme, real-time editing (SSE), Monaco Editor, Prisma + PostgreSQL, and a mock engine with Handlebars templates.

## Stack

- Next.js 14 (App Router) + TypeScript
- Prisma + PostgreSQL (with SQLite option for local development)
- Tailwind (dark)
- SSE for realtime (ready to swap for Redis Pub/Sub)

## Screenshots

> Adjust file names if they differ. All paths are relative to this README.

![Login](docs/images/login.png)  
Login using Github.

![Initial dashboard](docs/images/dashboard.png)  
Main screen listing mocks and a quick button to add a New mock.

![Create new mock](docs/images/many-rules.png)  
You can create multiple rules for a route, including slow and failure scenarios, and enable/disable them easily.

### Steps

You will define specific rules that matter, such as authorization, identifiers, etc.

![Multiple rules](docs/images/step-1-complex-rules.png)

You will define what to return when that rule matches.

![Responses](docs/images/step-2-return.png)

With the rule defined, a cURL will be generated to test that specific scenario.

![cURL](docs/images/step-2-tab-curl.png)

- Monaco Editor with persistent state (Zustand)

## Github authentication

Environment variables:

```
GITHUB_ID=your_github_client_id
GITHUB_SECRET=your_github_client_secret
```

## Quick setup

### Option 1: PostgreSQL (Recommended for Production)

1. Start PostgreSQL with Docker:

```bash
docker compose up -d
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Install dependencies and setup database:

```bash
pnpm i
pnpm prisma:push
pnpm seed           # creates Default Workspace and envs: dev/staging/prod
pnpm dev            # http://localhost:3000
```

### Option 2: SQLite (Local Development)

1. Update `prisma/schema.prisma` to use SQLite:

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

2. Setup the project:

```bash
pnpm i
pnpm prisma:push
pnpm seed
pnpm dev
```

> If you use npm/yarn, adjust the commands.

## How to use

1. Open the dashboard at `/`.
2. Select the env (dev/staging/prod).
3. Click **New mock** and edit method, path, status, headers (JSON), and body (Handlebars).
4. Use **Ctrl/Cmd+S** inside the editor to save.
5. Test by calling: `GET /mock/hello?env=dev` (or the path you created).

## Handlebars templates

- `{{params.id}}` — route parameters (e.g., `/users/:id`).
- `{{now}}` — current ISO datetime.
- `{{json query}}` — serializes the `query` object (query string).
- Available context:
  ```json
  {
    "params": { "id": "42" },
    "query": { "foo": "bar" },
    "now": "2025-08-09T00:00:00.000Z",
    "request": { "headers": { ... }, "method": "GET" },
    "body": { ... } // json, parsed form-data, or text
  }
  ```
  ```json
  {
    "params": { "id": "42" },
    "query": { "foo": "bar" },
    "now": "2025-08-09T00:00:00.000Z",
    "request": { "headers": { ... }, "method": "GET" },
    "body": { ... } // json, parsed form-data, or text
  }
  ```

## Concurrency notes

- Updates use ETag/If-Match with an integer `version` field.
- In case of 409 (conflict), the frontend reloads the data.

## Horizontal scaling

- Replace `lib/events.ts` with a Redis Pub/Sub adapter.
- SSE remains the same for clients.

## Tailwind

- Already configured with class-based dark mode on `<html class="dark">`.

## Database Configuration

### PostgreSQL (Default)

The project uses PostgreSQL by default. Environment variables:

```bash
DATABASE_URL="postgresql://abmock_user:abmock_password@localhost:5432/abmock_db?schema=public"
```

### SQLite (Local Development Alternative)

For local development, you can switch to SQLite by updating the `prisma/schema.prisma` file:

```prisma
// Comment out the PostgreSQL datasource
// datasource db {
//   provider = "postgresql"
//   url      = env("DATABASE_URL")
// }

// Uncomment the SQLite datasource
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

## Switching to Postgres

- The project now uses PostgreSQL by default.
- Use `docker compose up -d` to start a local PostgreSQL instance.
- Set the database environment variables in your `.env` file.
- Run `pnpm prisma:push`.

## How to test

```
pnpm test
```

## Migrate

```
pnpm prisma:push
pnpm seed
```

## License

MIT (educational example/MVP).
