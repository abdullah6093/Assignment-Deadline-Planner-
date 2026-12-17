# DeadlineIQ – Assignment 3 (Full-Stack MERN Application)

> **Topic #12 – Assignment Deadline Planner**  
> Stack: **MongoDB · Express.js · React 18 (Vite) · Node.js**

## Architecture & Stage Retention
This repository preserves all three assignment stages:
- **Assignment 1 (Client-Side Prototype):** Root `index.html`, `css/`, `js/` (Tag: `assignment-1`)
- **Assignment 2 (PHP + PDO SQLite + Fetch):** Root `api/`, `database/`, `tests/` (Tag: `assignment-2`)
- **Assignment 3 (Full-Stack MERN):** `mern/server/` + `mern/client/` (Tag: `assignment-3`)

---

## PHP Data Model → MongoDB Collections Mapping

| PHP / SQLite (`tasks` table) | MongoDB Collection & Document Schema |
|---|---|
| `tasks` table (single flat table) | **`users`** collection + **`tasks`** collection (`owner` ObjectId references `users._id`) |
| `id` (INTEGER AUTOINCREMENT) | `_id` (ObjectId, serialized as `id` in JSON) |
| `course`, `title`, `due_date`, `priority`, `progress`, `status`, `recurring`, `notes` | Mapped 1:1 to `Task` fields (`dueDate` stored as native BSON `Date`) |
| *(New in A3)* User accounts & sessions | **`users`** collection (`name`, `email`, `passwordHash` via bcrypt, `role`: `student` \| `admin`, `preferences`) |
| *(New in A3)* Study Milestones & Effort | Embedded `subtasks: [{ title, completed }]` subdocuments + `estimatedHours` (Number) on `Task` |
| `created_at`, `updated_at` (TEXT) | Mongoose `{ timestamps: true }` (`createdAt`, `updatedAt` BSON Dates) |

---

## Documented Express REST API

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new `student` account (`201 Created`, `409 Conflict` on duplicate email)
- `POST /api/auth/login` — Authenticate with email/password, returns JWT (`200 OK`, `401 Unauthorized` on bad credentials)
- `GET /api/auth/me` — Fetch current authenticated user profile (`200 OK`, `401` if unauthenticated)
- `PATCH /api/auth/preferences` — Save theme/accent/alert preferences (`200 OK`)

### Assignments (`/api/tasks`, Protected via `Bearer` JWT)
- `GET /api/tasks` — List tasks (Students see own tasks; Admins see all tasks). Supports `?course=`, `?priority=`, `?status=`, `?search=`, `?sort=` (`200 OK`)
- `GET /api/tasks/analytics` — Server-aggregated workload, completion rate, and remaining study hours (`200 OK`)
- `GET /api/tasks/admin/overview` — Admin-only multi-student workload report (`200 OK` for `admin`, `403 Forbidden` for `student`)
- `POST /api/tasks` — Create assignment with optional `subtasks` milestones and `recurring` generation (`201 Created`, `400 Bad Request` on invalid input)
- `GET /api/tasks/:id` — Fetch single task (`200 OK`, `403 Forbidden` if not owner/admin, `404` if missing)
- `PUT /api/tasks/:id` — Update assignment (`200 OK`, `403 Forbidden` if not owner/admin)
- `PATCH /api/tasks/:id/subtasks/:subId` — Toggle a Study Milestone and auto-recalculate progress/status (`200 OK`)
- `DELETE /api/tasks/:id` — Delete assignment (`200 OK`, `403 Forbidden` if not owner/admin)
- `POST /api/tasks/seed` — Admin-only demo data reset (`200 OK` / `403 Forbidden`)

---

## Local Setup & Running

### 1. Configure Environment Variables
```bash
cd mern/server
copy .env.example .env
```
Edit `mern/server/.env` and set a strong `JWT_SECRET` and `MONGODB_URI` (or set `USE_MEMORY_DB=true` for zero-install local MongoDB).

### 2. Install & Run Backend API
```bash
cd mern/server
npm install
npm run seed      # Optional: manually seed demo users & 8 core tasks
npm start         # Runs Express API on http://localhost:5000
```

### 3. Install & Run React Frontend
```bash
cd mern/client
npm install
npm run dev       # Runs Vite React dev server on http://localhost:5173
```

### 4. Run Automated Tests (Normal & Unauthorized Cases)
```bash
cd mern/server
npm test
```

### Demo Accounts (Seeded)
- **Student A:** `abdullah@deadlineiq.edu` / `Student@123` (owns 6 tasks)
- **Student B:** `sarah@deadlineiq.edu` / `Student@123` (owns 2 tasks)
- **Instructor / Admin:** `instructor@deadlineiq.edu` / `Admin@123` (can view/manage all tasks + Admin Overview)
