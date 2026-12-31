# PingNest

One-to-one real-time chat, written in TypeScript.

> Status: sign up, login, password reset, profiles and the user list work. Messaging and real-time features are in progress.

## Stack

React, Vite, Tailwind CSS, Express, Socket.IO (planned), Supabase (planned), Drizzle (planned).

## Structure

| Path              | Contents                                                      |
| ----------------- | ------------------------------------------------------------- |
| `apps/web`        | React client                                                  |
| `apps/api`        | Express API                                                   |
| `packages/shared` | Constants, schemas and event names used by both               |
| `docs`            | [High-level](docs/HLD.md) and [low-level](docs/LLD.md) design |

## Getting started

Requires Node 24.

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
npm run dev:api   # http://localhost:8080
npm run dev:web   # http://localhost:5173
```

## Scripts

`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run format`
