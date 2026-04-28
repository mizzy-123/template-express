# Express TypeScript Template

A production-ready REST API starter template built with **Express.js 5**, **TypeScript**, and **TypeORM** — featuring JWT authentication, Zod validation, Winston logging, and a clean layered architecture.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js 5 |
| Language | TypeScript |
| Database | MySQL (via TypeORM 0.3) |
| Authentication | JWT (Access Token + Refresh Token) |
| Validation | Zod |
| Password Hashing | bcryptjs |
| Logging | Winston + Daily Rotate File |
| Rate Limiting | express-rate-limit |
| Linting | ESLint + TypeScript ESLint |

---

## Project Structure

```
src/
├── application/
│   ├── logging.ts          # Winston logger configuration
│   └── web.ts              # Express app setup (CORS, middleware, routing)
├── controller/
│   └── user.controller.ts  # Request handlers
├── database/
│   ├── entity/             # TypeORM entities
│   ├── migration/          # Database migrations
│   └── seeder/             # Database seeders
├── error/
│   └── response.error.ts   # Custom error class
├── middleware/
│   ├── auth.middleware.ts   # JWT authentication guard
│   ├── error.middleware.ts  # Global error handler
│   └── notfound.middleware.ts
├── model/
│   └── user.model.ts       # Request/Response types
├── request/
│   └── auth.request.ts     # Authenticated request type
├── route/
│   ├── index.ts            # Root router
│   ├── public.route.ts     # Unauthenticated routes
│   └── api.ts              # Authenticated routes (add your routes here)
├── service/
│   └── user.service.ts     # Business logic
├── util/
│   └── jwt.ts              # JWT helpers
├── validation/
│   ├── user.validation.ts  # Zod schemas for user
│   └── validation.ts       # Generic Zod validator runner
├── data-source.ts          # TypeORM DataSource config
└── index.ts                # Application entry point
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- MySQL database (e.g. via [Laragon](https://laragon.org/), XAMPP, or Docker)

### 1. Clone & Install

```bash
git clone <repo-url>
cd template-express
npm install
```

### 2. Configure Environment

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_NAME=your_database_name

# JWT
JWT_SECRET=your_super_secret_key
JWT_REFRESH_SECRET=your_super_refresh_secret_key

# CORS (comma-separated origins)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3. Run Database Migration

```bash
npm run migration:run
```

### 4. Start Development Server

```bash
npm run dev
```

The server will be available at `http://localhost:3000`.

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server with hot-reload (nodemon) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run the compiled production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Run ESLint and auto-fix issues |
| `npm run check-types` | TypeScript type checking (no emit) |
| `npm run migration:generate` | Generate a new migration from entity changes |
| `npm run migration:run` | Run all pending migrations |
| `npm run migration:revert` | Revert the last executed migration |
| `npm run migration:show` | Show migration status |
| `npm run migration:create` | Create a blank migration file |
| `npm run schema:sync` | Sync database schema directly from entities (dev only) |
| `npm run db:seed` | Run database seeder |

---

## API Endpoints

Base URL: `/api`

### Authentication (Public)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/register` | Register a new user |
| `POST` | `/api/login` | Login and get access token |
| `POST` | `/api/refresh-token` | Refresh access token using refresh token cookie |

Protected routes should be added in `src/route/api.ts` and use the `authMiddleware`.

### Register

**POST** `/api/register`

```json
{
  "username": "johndoe",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

**Response** `201`

```json
{
  "code": 201,
  "message": "Register successfull",
  "data": {
    "username": "johndoe",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Login

**POST** `/api/login`

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** `200`

```json
{
  "code": 200,
  "message": "Login successfull",
  "data": {
    "username": "johndoe",
    "name": "John Doe",
    "email": "john@example.com",
    "access_token": "<jwt_access_token>"
  }
}
```

> A `refreshToken` cookie (`httpOnly`) is also set automatically on login.

### Refresh Token

**POST** `/api/refresh-token`

Requires the `refreshToken` cookie to be present (set automatically on login).

**Response** `200`

```json
{
  "code": 200,
  "message": "Token refreshed successfully",
  "data": {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe",
    "accessToken": "<new_jwt_access_token>"
  }
}
```

---

## Authentication Flow

This template uses a **dual-token** strategy:

1. **Access Token** — short-lived (3 hours), sent in the `Authorization: Bearer <token>` header.
2. **Refresh Token** — long-lived (7 days), stored in an `httpOnly` cookie to prevent XSS access.

To protect a route, add `authMiddleware` to it:

```typescript
import { authMiddleware } from "../middleware/auth.middleware";

apiRouter.get("/profile", authMiddleware, UserController.getProfile);
```

The authenticated user payload is accessible via `req.user` inside the handler.

---

## Error Handling

All errors are handled globally by `errorMiddleware`. The response format is consistent:

**Validation Error (400)**

```json
{
  "code": 400,
  "message": "email Invalid email",
  "error": [
    { "field": "email", "message": "Invalid email" }
  ]
}
```

**Application Error**

```json
{
  "code": 401,
  "message": "Unauthorized: Refresh token not found"
}
```

---

## Adding a New Feature

1. **Create the entity** in `src/database/entity/`
2. **Generate a migration** — `npm run migration:generate`
3. **Run the migration** — `npm run migration:run`
4. **Add the model types** in `src/model/`
5. **Add Zod schemas** in `src/validation/`
6. **Write business logic** in `src/service/`
7. **Create the controller** in `src/controller/`
8. **Register the route** in `src/route/api.ts` (protected) or `src/route/public.route.ts` (public)

---

## Logging

Logs are written to `./logs/app-YYYY-MM-DD.log` and rotated daily.

- Files older than **14 days** are automatically deleted
- Log files larger than **1MB** are compressed (gzip)
- All logs are also printed to the console in development

---

## License

MIT
