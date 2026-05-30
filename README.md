# Task Manager

Full-stack task manager with JWT authentication, projects and a drag-and-drop
Kanban board. Built as a portfolio project with a hand-rolled auth layer (no
auth-as-a-service) and a fully tested backend.

## Stack

**Backend** (`server/`)
- Node + Express + TypeScript
- Prisma ORM (PostgreSQL)
- JWT access/refresh tokens, bcrypt password hashing
- Zod request validation
- Vitest (16 unit tests)

**Frontend** (`client/`)
- React 18 + TypeScript + Vite
- React Router
- Tailwind CSS
- `@dnd-kit` drag-and-drop Kanban
- `lucide-react` icons

## Features

- Email/password sign-up and login with hashed passwords
- Access + refresh token flow
- Projects and tasks CRUD
- Kanban board with drag-and-drop status changes

## Running locally

### Server

```bash
cd server
cp .env.example .env        # fill in DATABASE_URL and JWT secrets
npm install
npm run prisma:migrate      # create the database schema
npm run dev                 # http://localhost:4000
npm test                    # run the test suite
```

### Client

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
npm run build               # production build
```

The client reads the API base URL from `VITE_API_URL` (defaults to
`http://localhost:4000`).

## Project layout

```
task-manager/
├── server/   # Express + Prisma REST API
│   ├── src/
│   │   ├── auth/        # password hashing, JWT tokens, middleware
│   │   ├── routes/      # auth, projects, tasks
│   │   ├── services/    # business logic
│   │   └── validators.ts
│   └── tests/           # Vitest unit tests
└── client/   # React + Vite SPA
    └── src/
        ├── api/         # fetch wrapper + auth token handling
        ├── auth/        # auth context
        ├── components/  # Kanban board, cards
        └── pages/
```
