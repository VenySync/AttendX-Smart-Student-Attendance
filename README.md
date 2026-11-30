# AttendX – Smart Student Attendance & Project Management System

A full-stack web application for automating student attendance tracking and project management, built for modern educational institutions.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| Backend    | Node.js, Express.js, TypeScript         |
| Database   | PostgreSQL, Prisma ORM                  |
| Auth       | JWT (Phase 02)                          |

---

## Project Structure

```
AttendX/
├── frontend/        # Next.js application (port 3000)
├── backend/         # Express.js API server (port 5000)
├── database/        # Prisma schema and migrations
├── docs/            # Architecture docs and API specs
├── .gitignore
├── .env.example     # Root-level env reference (see sub-folders for specifics)
└── README.md
```

---

## Prerequisites

Make sure the following are installed before proceeding:

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher
- [PostgreSQL](https://www.postgresql.org/) v14 or higher (required from Phase 02 onward)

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
# Edit .env and fill in your values (DB credentials, JWT secret, etc.)
npm install
```

### 3. Set up the Frontend

```bash
cd ../frontend
cp .env.example .env.local
# Edit .env.local if your backend runs on a different port
npm install
```

---

## Running the Application

Open **two terminal windows**.

### Terminal 1 — Start the Backend (port 5000)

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

### Terminal 2 — Start the Frontend (port 3000)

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

## API Endpoints (Phase 01)

| Method | Endpoint       | Description              |
|--------|----------------|--------------------------|
| GET    | /api/health    | Server health check      |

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

### backend/.env

| Variable       | Description                        | Default                     |
|----------------|------------------------------------|-----------------------------|
| PORT           | API server port                    | 5000                        |
| NODE_ENV       | Runtime environment                | development                 |
| FRONTEND_URL   | Allowed CORS origin                | http://localhost:3000       |
| DATABASE_URL   | PostgreSQL connection string       | —                           |
| JWT_SECRET     | Secret key for JWT signing         | —                           |

### frontend/.env.local

| Variable              | Description            | Default                |
|-----------------------|------------------------|------------------------|
| NEXT_PUBLIC_API_URL   | Backend API base URL   | http://localhost:5000  |

---

## Development Phases

| Phase | Scope                                               | Status       |
|-------|-----------------------------------------------------|--------------|
| 01    | Project initialization, landing page, health API    | ✅ Complete  |
| 02    | Authentication (JWT), user roles, login/register    | 🔜 Upcoming  |
| 03    | Attendance module (mark, view, reports)             | 🔜 Upcoming  |
| 04    | Project management module                           | 🔜 Upcoming  |
| 05    | Analytics dashboard, notifications                  | 🔜 Upcoming  |
| 06    | Deployment, CI/CD                                   | 🔜 Upcoming  |

---

## License

MIT © AttendX
