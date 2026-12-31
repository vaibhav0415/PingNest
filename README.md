# PingNest

One-to-one real-time chat, written in TypeScript.

> Live: https://pingnest-66dcb.web.app

## Features

- Email sign up, log in and password reset
- Profiles with a unique username, editable at any time
- One-to-one real-time messaging with paged history
- Online status and typing indicator
- Unread counts (for the current session) and people search
- Light and dark theme, works on phones

Not included yet: group chat, attachments, push notifications, read receipts.

## Stack

React, Vite, Tailwind CSS, Express, Socket.IO, Supabase, Drizzle.

## Structure

| Path              | Contents                                                      |
| ----------------- | ------------------------------------------------------------- |
| `apps/web`        | React client                                                  |
| `apps/api`        | Express API                                                   |
| `packages/shared` | Constants, schemas and event names used by both               |
| `docs`            | [High-level](docs/HLD.md) and [low-level](docs/LLD.md) design |

## Deployment

- **API:** Railway builds the `Dockerfile` on every push to `main`. It needs `SUPABASE_URL`, `DATABASE_URL`, `WEB_ORIGIN` and `PORT`.
- **Web:** Firebase Hosting, deployed by hand:
  `npm run build -w @chat/web && npx firebase-tools deploy --only hosting`
  (the build reads `VITE_API_URL` from `apps/web/.env.production.local`).

## Getting started

Requires Node 24.

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
npm run db:migrate -w @chat/api   # once, creates the tables
npm run dev:api   # http://localhost:8080
npm run dev:web   # http://localhost:5173
```

## Scripts

`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run format`
