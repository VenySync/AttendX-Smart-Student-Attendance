# AttendX – Smart Student Attendance & Project Management System

A full-stack web application for automating student attendance tracking and project management, built for modern educational institutions.

---

## Tech Stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Frontend   | Next.js 16, React 19, TypeScript, Tailwind CSS v4       |
| Backend    | Node.js, Express.js, TypeScript, tsx                    |
| Database   | PostgreSQL 18, Prisma 8 ORM                             |
| Auth       | JWT (Phase 03)                                          |

---

## Project Structure

```
AttendX/
├── frontend/              # Next.js application (port 3000)
│   └── app/               # App Router pages and layouts
├── backend/               # Express.js API server (port 5000)
│   ├── src/
│   │   ├── prisma/        # Prisma contract, client, generated types
│   │   ├── routes/        # Express route handlers
│   │   └── middleware/    # Error handler, auth (future)
│   ├── migrations/        # Prisma 8 migration packages
│   └── prisma.config.ts   # Prisma 8 configuration
├── docs/                  # Architecture docs, ERD, API specs
│   ├── overview.md
│   └── database.md
├── .gitignore
└── README.md
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher
- [PostgreSQL](https://www.postgresql.org/) v14 or higher

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/VenySync/AttendX-Smart-Student-Attendance.git
cd "AttendX – Smart Student Attendance"
```

### 2. Set up the Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set DATABASE_URL with your PostgreSQL credentials
npm install
```

### 3. Set up the Frontend

```bash
cd ../frontend
cp .env.example .env.local
npm install
```

---

## Database Setup (PostgreSQL + Prisma 8)

### 1. Create the database

Connect to PostgreSQL and create the database:

```bash
psql -U postgres
```

```sql
CREATE DATABASE attendx_db;
\q
```

### 2. Configure DATABASE_URL

Edit `backend/.env` and set:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/attendx_db
```

### 3. Apply migrations

Run from inside the `backend/` directory:

```bash
cd backend

# Compile the PSL contract → generates contract.json and TypeScript types
npx prisma contract emit

# Apply all pending migrations to the database
npx prisma db migrate

# Verify the database schema matches the contract
npx prisma db verify
```

### 4. Plan a new migration (after schema changes)

```bash
# Edit src/prisma/contract.prisma, then:
npx prisma contract emit
npx prisma migration plan --name "describe_your_change"
npx prisma db migrate
```

---

## Running the Application

Open **two terminal windows**.

### Terminal 1 — Backend (port 5000)

```bash
cd backend
npm run dev
```

Expected output:
```
🚀 AttendX API running at http://localhost:5000
📋 Health check: http://localhost:5000/api/health
🌍 Environment: development
```

### Terminal 2 — Frontend (port 3000)

```bash
cd frontend
npm run dev
```

Expected output:
```
▲ Next.js 16.x.x
- Local: http://localhost:3000
```

---

## API Endpoints

| Phase | Method | Endpoint      | Description          |
|-------|--------|---------------|----------------------|
| 01    | GET    | /api/health   | Server health check  |

### Sample Health Response

```json
{
  "status": "ok",
  "service": "AttendX API",
  "version": "1.0.0",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "uptime": 42,
  "environment": "development"
}
```

---

## Environment Variables

### `backend/.env`

| Variable       | Description                               | Example                                           |
|----------------|-------------------------------------------|---------------------------------------------------|
| PORT           | API server port                           | 5000                                              |
| NODE_ENV       | Runtime environment                       | development                                       |
| FRONTEND_URL   | Allowed CORS origin                       | http://localhost:3000                             |
| DATABASE_URL   | PostgreSQL connection string              | postgresql://postgres:pass@localhost:5432/attendx_db |
| JWT_SECRET     | Secret key for JWT signing (Phase 03)     | your_secret_min_32_chars                          |

### `frontend/.env.local`

| Variable              | Description          | Example               |
|-----------------------|----------------------|-----------------------|
| NEXT_PUBLIC_API_URL   | Backend API base URL | http://localhost:5000 |

---

## Database Models

| Model              | Description                                      |
|--------------------|--------------------------------------------------|
| User               | Authentication entity with role (ADMIN / GROUP_LEADER / STUDENT) |
| Student            | Extended profile linked 1:1 to User              |
| Group              | Project group with a designated leader           |
| GroupMember        | Join table between Group and Student             |
| Project            | One project per group                            |
| Abstract           | Versioned abstract submissions for a Project     |
| AttendanceSession  | A single class/lab session                       |
| Attendance         | Individual attendance record per student per session |
| Task               | A task inside a Project assigned to a Student    |
| Notification       | System notifications sent to Users               |

See [`docs/database.md`](./docs/database.md) for the full ERD and relationship table.

---

## Development Phases

| Phase | Scope                                                  | Status        |
|-------|--------------------------------------------------------|---------------|
| 01    | Project initialization, landing page, health API       | ✅ Complete   |
| 02    | Database design — PostgreSQL schema, Prisma ORM        | ✅ Complete   |
| 03    | Authentication — JWT, login/register, role-based auth  | 🔜 Upcoming   |
| 04    | Attendance module — mark, view, reports                | 🔜 Upcoming   |
| 05    | Project management module                              | 🔜 Upcoming   |
| 06    | Analytics dashboard, notifications                     | 🔜 Upcoming   |
| 07    | Deployment, CI/CD                                      | 🔜 Upcoming   |

---

## License

MIT © AttendX
