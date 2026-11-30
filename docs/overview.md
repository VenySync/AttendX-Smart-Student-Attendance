# AttendX – Architecture Overview

## System Design

```
Browser (Next.js :3000)
        │
        │  HTTP / REST
        ▼
Express API (:5000)
        │
        │  Prisma ORM
        ▼
  PostgreSQL DB
```

## Folder Responsibilities

- **frontend/** — UI, pages, components, API calls
- **backend/** — REST API, business logic, auth, DB queries
- **database/** — Prisma schema, seed data, migrations
- **docs/**     — Architecture notes, API specs, ER diagrams
