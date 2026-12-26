# User control

Full-stack user management application with authentication, email verification, password recovery, and an administrative user panel.

**Live demo:** https://user-control-flionx.vercel.app

## Features

- User registration and authentication with HttpOnly cookies.
- Email verification with token expiration and resend functionality.
- Password recovery via email.
- User control dashboard.
- Server-side sorting by columns.

## Stack

| Frontend        | Backend     |
| --------------- | ----------- |
| Next.js 16      | Node.js     |
| React 19        | Express 5   |
| TypeScript      | TypeScript  |
| TanStack Query  | PostgreSQL  |
| TanStack Table  | Drizzle ORM |
| React Hook Form | Zustand     |
| Zod             | JWT         |
| Tailwind CSS    | bcrypt      |

## Getting started

### Prerequisites

Node.js 22+, pnpm (version pinned in `package.json` via `packageManager`), PostgreSQL

### 1. Installation

```bash
git clone https://github.com/flionx/user-control.git
cd user-control
pnpm install
```

### 2. Configure environment variables

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Configure the API environment:

| Variable           | Description                                            |
| ------------------ | ------------------------------------------------------ |
| `NODE_ENV`         | Application environment                                |
| `PORT`             | API server port                                        |
| `JWT_SECRET`       | JWT signing secret (minimum 32 characters)             |
| `DATABASE_URL`     | PostgreSQL connection string                           |
| `DATABASE_CA_CERT` | PostgreSQL SSL CA certificate (required in production) |
| `BREVO_API_KEY`    | Brevo API key                                          |
| `EMAIL_FROM`       | Verified sender email address                          |
| `WEB_URL`          | Frontend origin used in email links                    |
| `CORS_ORIGINS`     | Comma-separated allowed frontend origins               |

Configure the API environment:

| Variable  | Description        |
| --------- | ------------------ |
| `API_URL` | Backend API origin |

### 3. Run database migrations

Make sure PostgreSQL is running and DATABASE_URL is configured.

```bash
pnpm --filter @app/api db:migrate
```

### 4. Start development servers

From the repository root:

```bash
pnpm dev
```

The applications will be available at:

- Frontend: http://localhost:3000
- API: http://localhost:4000

### Scripts

| Command                              | Description                        |
| ------------------------------------ | ---------------------------------- |
| `pnpm dev`                           | Start frontend and API in dev mode |
| `pnpm build`                         | Production build                   |
| `pnpm --filter @app/api build`       | Build the API                      |
| `pnpm --filter @app/api start`       | Start the built API                |
| `pnpm --filter @app/api db:generate` | Generate database migrations       |
| `pnpm --filter @app/api db:migrate`  | Apply database migrations          |
| `pnpm --filter @app/web build`       | Build the frontend                 |

## Project structure

```
user-control/
├── apps/
│   ├── api/              # Express API
│   └── web/              # Next.js frontend
├── packages/
│   └── shared/           # Shared schemas and types
├── package.json
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

## License

This project is licensed under the [MIT License](./LICENSE).
