# PingNest: High-Level Design

## Goal

A one-to-one real-time chat application, rebuilt in TypeScript.

## Scope (v1)

- Sign up, log in, log out
- User list and one-to-one conversations
- Real-time message delivery and online status
- Message history with pagination

Out of scope for v1: group chat, file attachments, push notifications, read receipts.

## Architecture

```mermaid
flowchart LR
    W[Web: React + Vite] -->|sign up / log in| A[Supabase Auth]
    W -->|REST + access token| S[API: Express]
    W <-->|Socket.IO + access token| S
    S -->|verify token with public keys| A
    S -->|SQL via Drizzle| D[(Supabase Postgres)]
```

## Components

| Component         | Responsibility                                              |
| ----------------- | ----------------------------------------------------------- |
| Web               | UI, session handling, live updates                          |
| API               | Authorization, validation, business rules, real-time events |
| Supabase Auth     | Credentials and token issuing                               |
| Supabase Postgres | Profiles, conversations, messages                           |
| Shared package    | Types, validation schemas, event names, limits              |

## Key decisions

| Decision                                                | Reason                                      |
| ------------------------------------------------------- | ------------------------------------------- |
| Supabase Auth instead of custom password handling       | No password storage in our code             |
| Messages are sent over REST, then pushed over Socket.IO | One validated write path, easy to test      |
| Only the API reads and writes tables                    | Business rules live in one place            |
| Row Level Security enabled with no public policies      | The browser key cannot read tables directly |
| Monorepo with npm workspaces                            | Web and API share one contract              |

## Security

- The user ID always comes from a verified token, for both HTTP and sockets.
- All input is validated with Zod.
- Rate limiting, Helmet headers and an explicit CORS allow list.
- Secrets live in environment variables; only `.env.example` is committed.

## Deployment

- Web: static hosting (Netlify or Firebase Hosting).
- API: a Docker container on a host that supports long-lived WebSocket connections. Provider to be chosen.
- Database and auth: Supabase.

## Limitation

Online status is held in memory, so v1 runs as a single API instance. Scaling out needs a Socket.IO adapter backed by a shared store.
