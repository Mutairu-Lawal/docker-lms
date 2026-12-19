# Learnspace LMS

A full-stack Learning Management System built with React, Vite, TypeScript, Express, Prisma, PostgreSQL, and Docker.

The app includes a demo student, course browsing, enrollment, lesson progress tracking, a student dashboard, and a development-only admin interface.

## Technology

- Frontend: React 19, Vite 6, TypeScript, React Router, Tailwind CSS 4
- Backend: Express 5, TypeScript, Zod
- Database: PostgreSQL 16 with Prisma 6
- Container runtime: Docker Compose
- Demo student: Alex Morgan (`student@demo.local`)

## Architecture

```text
Browser
   |
   | Docker: http://localhost:8081
   v
Nginx (frontend container)
   | /api reverse proxy
   v
Express API (backend container, port 3000)
   |
   v
Prisma -> PostgreSQL (db container, port 5432 internally)
```

PostgreSQL data is stored in the Compose volume `c2c40439f8054df571254b6c378e3a18d36f47deadab2297468b66ab5b870d3d`. For Docker, `db` is the database hostname; `localhost` refers to the current container and must not be used there.

## Run with Docker

### Prerequisites

- Docker Desktop or Docker Engine
- Docker Compose

### Start

From the repository root:

```powershell
Copy-Item .env.example .env
docker volume create c2c40439f8054df571254b6c378e3a18d36f47deadab2297468b66ab5b870d3d
docker compose up --build
```

Open:

- Application: http://localhost:8081
- API health: http://localhost:8081/api/health

The Compose backend automatically:

1. Applies Prisma migrations.
2. Seeds the demo student and courses.
3. Starts the Express API.

### Docker environment

The root `.env` file is required by `compose.yml`:

```dotenv
POSTGRES_PASSWORD=postgres
DATABASE_URL=postgresql://postgres:postgres@db:5432/docker_lms?schema=public
FRONTEND_URL=http://localhost:8081
```

Use a strong password and keep the password consistent in `POSTGRES_PASSWORD` and `DATABASE_URL` for any shared deployment.

### Docker persistence

Course, enrollment, and lesson-progress records persist in the named PostgreSQL volume.

```powershell
# Stop containers but keep database data
docker compose down

# Start the existing database again
docker compose up

# Remove containers and data (destructive)
docker compose down -v
```

Do not use `docker compose down -v` unless you want to erase all LMS data.

### Rebuild after code changes

```powershell
docker compose up --build
```

## Run locally

### Prerequisites

- Node.js 24 (recommended)
- npm
- PostgreSQL 14 or newer
- Git (optional)

### 1. Create the local database

Start PostgreSQL and create the database:

```sql
CREATE DATABASE docker_lms;
```

### 2. Configure and start the backend

```powershell
cd backend
Copy-Item .env.example .env
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

The default backend URL is http://localhost:5000.

The backend `.env` example contains:

```dotenv
PORT=5000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/docker_lms?schema=public
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Adjust `DATABASE_URL` if PostgreSQL uses different credentials or port settings.

### 3. Start the frontend

In another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` to http://localhost:5000, so `VITE_API_URL` is not required for the standard setup.

## Features

- Browse and search published courses.
- View course details and ordered lesson content.
- Enroll the demo student in a course.
- Prevent duplicate student/course enrollments.
- Complete or reopen lessons and calculate dashboard progress.
- Create, edit, and delete courses through the admin page.
- Create, edit, and delete course lessons.
- Preserve progress and enrollment data in PostgreSQL.
- Apply cascading database constraints for deleted courses and lessons.

## API reference

All endpoints are prefixed with `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check API and database connectivity |
| GET | `/students/demo` | Get the seeded demo student |
| GET | `/courses` | List published courses |
| GET | `/courses/:id` | Get a course and ordered lessons |
| POST | `/courses` | Create a course |
| PATCH | `/courses/:id` | Update a course |
| DELETE | `/courses/:id` | Delete a course and dependent records |
| GET | `/courses/:courseId/lessons` | List ordered course lessons |
| POST | `/courses/:courseId/lessons` | Create a lesson |
| GET | `/lessons/:id` | Get a lesson |
| PATCH | `/lessons/:id` | Update a lesson |
| DELETE | `/lessons/:id` | Delete a lesson and lesson progress |
| GET | `/students/:studentId/enrollments` | List student enrollments |
| POST | `/enrollments` | Enroll a student in a course |
| GET | `/students/:studentId/progress/:courseId` | Get course progress |
| PATCH | `/students/:studentId/lessons/:lessonId/progress` | Set lesson completion |

### API examples

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/courses
curl http://localhost:5000/api/students/demo
```

Create a course:

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js Basics","description":"Learn server-side JavaScript.","category":"Development"}'
```

Enrollment and progress require IDs returned by the API:

```bash
curl -X POST http://localhost:5000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":"STUDENT_ID","courseId":"COURSE_ID"}'

curl -X PATCH http://localhost:5000/api/students/STUDENT_ID/lessons/LESSON_ID/progress \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

Docker API calls use the same `/api` paths through port 8081:

```bash
curl http://localhost:8081/api/courses
```

## Database workflows

Generate the Prisma client:

```powershell
cd backend
npm run db:generate
```

Apply migrations locally:

```powershell
npm run db:migrate
```

Seed demo records locally:

```powershell
npm run db:seed
```

Open Prisma Studio:

```powershell
npx prisma studio
```

For a schema change:

```powershell
cd backend
npx prisma migrate dev --name describe_your_change
npm run db:generate
git add prisma
git commit -m "Update Prisma schema"
```

For production or Docker migrations, use `npx prisma migrate deploy`. It applies checked-in migrations without generating a new migration.

## npm scripts

### Backend

| Script | Description |
|---|---|
| `npm run dev` | Run Express with `tsx watch` |
| `npm run build` | Generate Prisma client and compile TypeScript |
| `npm start` | Run compiled Express server |
| `npm run typecheck` | Type-check without emitting files |
| `npm run db:migrate` | Run development migrations |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:seed` | Seed the demo student and courses |

### Frontend

| Script | Description |
|---|---|
| `npm run dev` | Start Vite on port 5173 |
| `npm run build` | Type-check and build `dist/` |
| `npm run preview` | Preview the production bundle |
| `npm run typecheck` | Run frontend TypeScript type-checking |

## Persistence check

1. Start the app and open `/dashboard`.
2. Enroll the demo student in a course.
3. Complete one or more lessons.
4. Refresh the page and confirm progress remains.
5. Stop and restart the containers or backend.
6. Confirm enrollment and progress still appear.

In Docker, verify database records from the PostgreSQL container:

```powershell
docker compose exec db psql -U postgres -d docker_lms -c 'SELECT * FROM "Student";'
docker compose exec db psql -U postgres -d docker_lms -c 'SELECT * FROM "Enrollment";'
docker compose exec db psql -U postgres -d docker_lms -c 'SELECT * FROM "LessonProgress";'
```

## Security and deployment notes

- The app has no authentication or authorization.
- The `/admin` interface and course/lesson mutation API are development-only.
- Do not expose this Compose setup as an internet-facing production deployment without adding authentication, authorization, HTTPS, rate limiting, and deployment-grade secrets management.
- The backend CORS origin must match the browser origin. Local development uses `http://localhost:5173`; Docker uses `http://localhost:8081`.
- Environment files and passwords must not be committed.

## Troubleshooting

### Docker: database password or URL mismatch

Keep `POSTGRES_PASSWORD` and the password in `DATABASE_URL` identical. Recreate `.env` from `.env.example` and rebuild:

```powershell
docker compose down
docker compose up --build
```

### Docker: migration or seed failure

Check logs:

```powershell
docker compose logs backend
docker compose logs db
docker compose ps
```

Ensure the database container is healthy and `DATABASE_URL` uses host `db`.

### Local: `P1001` cannot reach database

Verify PostgreSQL is running, accepts connections on port 5432, and `DATABASE_URL` contains the correct host and credentials.

### Local: `P1003` database does not exist

Create `docker_lms`, then rerun:

```powershell
npm run db:migrate
npm run db:seed
```

### Browser shows CORS errors

Confirm `FRONTEND_URL` matches the exact origin used in the browser:

- Local: `http://localhost:5173`
- Docker: `http://localhost:8081`

Restart the backend after changing its environment.

### Frontend cannot reach the API

For local development, confirm Express is running on port 5000 and Vite is proxying `/api` to that port. For Docker, access the app through port 8081 and use `/api` endpoints through Nginx.

### Port already in use

Stop the conflicting process or change the relevant local port and related environment/CORS settings:

- Backend: `PORT`
- Vite: update `vite.config.ts` server configuration
- Docker web: update the `8081:80` mapping in `compose.yml`
