# PingNest: Low-Level Design

## Folder structure

```
apps/
  api/src/
    config/        env loading and validation
    constants/
    db/            Drizzle schema, client, migrations
    middleware/    auth, validation, errors, rate limit
    modules/
      users/       routes, controller, service, repository
      messages/    routes, controller, service, repository
    realtime/      socket server, socket auth, presence
    utils/
    app.ts
    server.ts
  web/src/
    app/           router, providers
    features/
      auth/        components, hooks, api
      chat/        components, hooks, api
    components/    shared UI
    constants/
    lib/           http client, supabase, socket
    stores/
    utils/
packages/
  shared/src/      types, schemas, events, constants
docs/
.github/workflows/ci.yml
```

## Layers (API)

`route -> controller -> service -> repository -> database`

Controllers handle HTTP, services hold business rules, repositories hold queries.

## Data model

```mermaid
erDiagram
    PROFILES ||--o{ CONVERSATIONS : joins
    CONVERSATIONS ||--o{ MESSAGES : contains
    PROFILES ||--o{ MESSAGES : sends
    PROFILES {
        uuid id PK "same as auth user id"
        text username UK
        text full_name
        text avatar_url
        timestamptz created_at
    }
    CONVERSATIONS {
        uuid id PK
        uuid user_a FK
        uuid user_b FK
        timestamptz created_at
    }
    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text body
        timestamptz created_at
    }
```

- `user_a < user_b` with a unique constraint gives one conversation per pair.
- Index on `messages (conversation_id, created_at, id)` for pagination.

## REST API (`/api/v1`)

| Method | Path                                     | Purpose                      |
| ------ | ---------------------------------------- | ---------------------------- |
| GET    | `/health`                                | Health check (no auth)       |
| PUT    | `/me`                                    | Create or update own profile |
| GET    | `/me`                                    | Own profile                  |
| GET    | `/users`                                 | Other users                  |
| GET    | `/users/:userId/messages?cursor=&limit=` | Conversation history         |
| POST   | `/users/:userId/messages`                | Send a message               |

Errors use one shape: `{ "error": { "code": "...", "message": "..." } }`.

## Socket events (server to client)

| Event             | Payload         |
| ----------------- | --------------- |
| `message:new`     | Message         |
| `presence:update` | Online user IDs |

The token is sent in the handshake `auth` field. Presence maps each user ID to a set of socket IDs, so multiple tabs work.

## Web state

- Server data: TanStack Query
- UI state (selected user, online users): React state

## Testing and CI

- Vitest for services, utilities and API routes.
- GitHub Actions on every push and pull request: install, lint, type check, test, build.

## Versions

Node 24, TypeScript 6.0 (typescript-eslint does not yet support 7.x), React 19, Vite 8, Express 5, Socket.IO 4, Drizzle, Zod 4, Tailwind 4.
