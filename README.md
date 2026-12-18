# Learnspace LMS — TypeScript full-stack learning project

A small Learning Management System built with React + Vite + TypeScript, Express + TypeScript, PostgreSQL, Prisma, and Zod. It deliberately has **no authentication** and is intended for local development and later Docker practice.

## Architecture

```text
Browser (React / Vite :5173)
        | Fetch REST API
        v
Express API (:5000) ---- Prisma ORM
                              |
                              v
                       PostgreSQL (:5432)
```

`frontend/` and `backend/` are independent npm applications. PostgreSQL is a separate local service. The frontend never connects directly to the database.

## Requirements

- Node.js 20.19+ (or 22.12+ recommended)
- npm 10+
- PostgreSQL 14+
- Git (optional)

## 1. Create the database

Start PostgreSQL locally, then create a database named `docker_lms`.

Using `psql`:

```sql
CREATE DATABASE docker_lms;
```

The default development connection string is:

```text
postgresql://postgres:postgres@localhost:5432/docker_lms?schema=public
```

Change the username/password/host to match your local PostgreSQL installation.

## 2. Configure and start the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and edit `DATABASE_URL` if required. PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Apply the checked-in migration, generate the Prisma client, and seed the demo data:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

The API is available at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

Demo student: **Alex Morgan** (`student@demo.local`). The frontend obtains the seeded student's database ID from `GET /api/students/demo`; do not hardcode IDs.

## 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` (default `VITE_API_URL=http://localhost:5000`):

```powershell
Copy-Item .env.example .env
```

or `cp .env.example .env` on macOS/Linux.

Then run:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Features

- Browse and search published courses; view course and lesson content.
- Enroll the demo student in a course; duplicate enrollment is rejected with HTTP 409.
- Mark lessons complete or incomplete. Progress is stored in PostgreSQL and the dashboard calculates completion percentage from persisted records.
- Development-only admin UI to create, edit, and delete courses, and create/delete lessons. Lesson position is assigned automatically when a new lesson is created.
- Relational constraints and cascading deletion for course lessons/enrollments/progress.

## API reference

All endpoints are prefixed with `/api` and use JSON unless noted.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API + database health |
| GET | `/students/demo` | Get seeded demo student |
| GET | `/courses` | List published courses |
| GET | `/courses/:id` | Course details, ordered lessons |
| POST | `/courses` | Create course |
| PATCH | `/courses/:id` | Update course fields |
| DELETE | `/courses/:id` | Delete course and dependent records |
| GET | `/courses/:courseId/lessons` | List ordered lessons |
| POST | `/courses/:courseId/lessons` | Add lesson (optional positive `position`) |
| GET | `/lessons/:id` | Get lesson and course |
| PATCH | `/lessons/:id` | Update lesson title/content/position |
| DELETE | `/lessons/:id` | Delete lesson and its progress |
| GET | `/students/:studentId/enrollments` | List student's enrollments |
| POST | `/enrollments` | Enroll `{ "studentId": "...", "courseId": "..." }` |
| GET | `/students/:studentId/progress/:courseId` | Course progress and per-lesson status |
| PATCH | `/students/:studentId/lessons/:lessonId/progress` | Set `{ "completed": true }` or false |

### Example requests

```bash
# Health
curl http://localhost:5000/api/health

# Browse courses
curl http://localhost:5000/api/courses

# Get demo student ID
curl http://localhost:5000/api/students/demo

# Create a course
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js Basics","description":"Learn server-side JavaScript with Node.js.","category":"Development"}'
```

For enrollment and progress, first copy the student and course IDs returned by the API:

```bash
curl -X POST http://localhost:5000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":"STUDENT_ID","courseId":"COURSE_ID"}'

curl -X PATCH http://localhost:5000/api/students/STUDENT_ID/lessons/LESSON_ID/progress \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

## Database persistence checks

1. Enroll the demo student and complete one or more lessons in the browser.
2. Refresh the page; the dashboard reads enrollment and progress from the API/database.
3. Stop the backend and frontend. Do **not** delete or recreate the PostgreSQL database.
4. Start them again and revisit `/dashboard`; enrollment and progress should remain.
5. Inspect records using `psql`:

```sql
SELECT * FROM "Student";
SELECT * FROM "Course";
SELECT * FROM "Enrollment";
SELECT * FROM "LessonProgress";
```

Prisma Studio is also useful for learning:

```bash
cd backend
npx prisma studio
```

## Scripts

### Backend

| Script | Description |
|---|---|
| `npm run dev` | Run TypeScript with `tsx watch` |
| `npm run build` | Generate Prisma Client and compile TypeScript into `dist/` |
| `npm start` | Run compiled JavaScript (`node dist/server.js`) |
| `npm run typecheck` | Type-check without emitting files |
| `npm run db:migrate` | Run Prisma development migrations |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:seed` | Seed demo student and courses |

### Frontend

| Script | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and create production bundle in `dist/` |
| `npm run preview` | Preview production frontend build |
| `npm run typecheck` | Run TypeScript project type-check |

## Migrations and schema changes

Edit `backend/prisma/schema.prisma`, then run:

```bash
cd backend
npx prisma migrate dev --name describe_your_change
npm run db:generate
```

Commit the generated migration directory. For a production deployment, apply committed migrations with `npx prisma migrate deploy` (not `migrate dev`).

The initial migration is checked into `prisma/migrations/20261218000000_init/`. `npm run db:migrate` creates the database schema from it.

## Type safety and design notes

- Both applications enable TypeScript strict mode; application source files are `.ts` or `.tsx`.
- Zod validates request bodies at runtime; TypeScript types are inferred/derived where practical, and Prisma supplies database model types.
- Express 5 forwards rejected async route-handler promises to centralized error middleware.
- Errors use a consistent `{ "error": "..." }` response; validation errors also include `details`.
- The database enforces unique student email, unique enrollment per student/course, unique progress per student/lesson, and unique lesson order per course.
- Deleting a course cascades to lessons and enrollments; deleting lessons cascades to associated progress.
- The admin API itself is not protected. It is unsafe to publish this app as-is to the internet.

## Troubleshooting

**`P1001: Can't reach database server`** — Ensure PostgreSQL is running, port 5432 is reachable, and `DATABASE_URL` has the correct host, port, username, password, and database name.

**`P1003: Database does not exist`** — Create `docker_lms` in PostgreSQL, then rerun `npm run db:migrate`.

**Prisma Client not generated / missing generated client** — Run `npm run db:generate` in `backend/` after installing dependencies or changing the schema.

**Demo student not found** — Run `npm run db:seed` in `backend/` and refresh the frontend.

**Browser CORS error** — Confirm backend `FRONTEND_URL=http://localhost:5173` exactly matches the URL used by Vite. Restart the backend after changing `.env`.

**Frontend cannot connect** — Confirm the backend is running on port 5000 and `frontend/.env` has the correct `VITE_API_URL`. Restart Vite after editing frontend environment variables.

**Port already in use** — Stop the other process or change `PORT` in backend `.env`. If you change the backend port, update `VITE_API_URL` too.

**Migration drift or local data issues** — Do not use `prisma migrate reset` unless you are happy to drop all local data. It deletes the database contents.

## Preparing for Docker later (not implemented here)

The separation is intentional: build the frontend independently, compile the backend independently, and configure the backend database host through `DATABASE_URL`. In a future Compose network, the backend's database hostname will be the PostgreSQL service name (for example `postgres`), not `localhost`. A container's `localhost` refers to that same container. Use a named PostgreSQL volume in Compose to preserve database files across container replacement. Keep secrets in runtime environment variables and run `prisma migrate deploy` as a controlled deployment step.

No Dockerfile or Compose file is included, as requested.
