# AttendX – Database Design

**Phase 02 | ORM: Prisma 8 | Database: PostgreSQL 18**

---

## Entity Relationship Diagram (ERD)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         ATTENDX – DATABASE ERD                               │
└──────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐         ┌─────────────────┐
│    User     │ 1 ───── 1│    Student      │
│─────────────│         │─────────────────│
│ id (PK)     │         │ id (PK)         │
│ email       │◄────────│ userId (FK)     │
│ passwordHash│         │ registerNo      │
│ name        │         │ department      │
│ role (enum) │         │ year            │
│ isActive    │         │ section         │
│ createdAt   │         │ phoneNumber     │
│ updatedAt   │         │ createdAt       │
└─────────────┘         │ updatedAt       │
      │                 └─────────────────┘
      │ 1                       │ 1
      │                         │
      ▼ N                       ▼ N
┌─────────────┐         ┌─────────────────┐
│    Group    │         │   GroupMember   │
│─────────────│ 1 ─── N │─────────────────│
│ id (PK)     │◄────────│ id (PK)         │
│ leaderId(FK)│         │ groupId (FK)    │
│ name        │         │ studentId (FK)  │
│ description │         │ isActive        │
│ batchYear   │         │ joinedAt        │
│ department  │         │ updatedAt       │
│ isActive    │         └─────────────────┘
│ createdAt   │
│ updatedAt   │
└─────────────┘
      │ 1
      │
      ▼ 1
┌─────────────┐         ┌─────────────────┐
│   Project   │ 1 ─── N │    Abstract     │
│─────────────│◄────────│─────────────────│
│ id (PK)     │         │ id (PK)         │
│ groupId (FK)│         │ projectId (FK)  │
│ title       │         │ title           │
│ description │         │ content         │
│ domain      │         │ fileUrl         │
│ startDate   │         │ version         │
│ endDate     │         │ status (enum)   │
│ isCompleted │         │ reviewNote      │
│ createdAt   │         │ submittedAt     │
│ updatedAt   │         │ updatedAt       │
└─────────────┘         └─────────────────┘
      │ 1
      │
      ▼ N
┌─────────────┐
│    Task     │
│─────────────│
│ id (PK)     │
│ projectId(FK│
│ assigneeId  │──────────────► Student
│ title       │   (FK, NULL)
│ description │
│ status(enum)│
│ priority    │
│ dueDate     │
│ completedAt │
│ createdAt   │
│ updatedAt   │
└─────────────┘

┌──────────────────┐         ┌──────────────────┐
│ AttendanceSession│ 1 ─── N │   Attendance     │
│──────────────────│◄────────│──────────────────│
│ id (PK)          │         │ id (PK)          │
│ subject          │         │ sessionId (FK)   │
│ sessionDate      │         │ studentId (FK)   │──► Student
│ startTime        │         │ status (enum)    │
│ endTime          │         │ remarks          │
│ department       │         │ markedAt         │
│ year             │         │ updatedAt        │
│ section          │         └──────────────────┘
│ conductedBy      │
│ createdAt        │
│ updatedAt        │
└──────────────────┘

┌─────────────┐
│Notification │
│─────────────│
│ id (PK)     │
│ userId (FK) │──────────────────────────────► User
│ type (enum) │
│ title       │
│ message     │
│ isRead      │
│ metadata    │
│ createdAt   │
│ updatedAt   │
└─────────────┘
```

---

## Relationship Summary

| From             | To               | Type        | Via              | Cascade Rule   |
|------------------|------------------|-------------|------------------|----------------|
| User             | Student          | 1 : 1       | Student.userId   | Cascade Delete |
| User             | Group            | 1 : N       | Group.leaderId   | Restrict       |
| User             | Notification     | 1 : N       | Notification.userId | Cascade Delete |
| Group            | GroupMember      | 1 : N       | GroupMember.groupId | Cascade Delete |
| Student          | GroupMember      | 1 : N       | GroupMember.studentId | Cascade Delete |
| Group            | Project          | 1 : 1       | Project.groupId  | Cascade Delete |
| Project          | Abstract         | 1 : N       | Abstract.projectId | Cascade Delete |
| Project          | Task             | 1 : N       | Task.projectId   | Cascade Delete |
| Student          | Task             | 1 : N       | Task.assigneeId  | Set Null       |
| AttendanceSession| Attendance       | 1 : N       | Attendance.sessionId | Cascade Delete |
| Student          | Attendance       | 1 : N       | Attendance.studentId | Cascade Delete |

---

## Enums

| Enum              | Values                                               |
|-------------------|------------------------------------------------------|
| `Role`            | ADMIN, GROUP_LEADER, STUDENT                         |
| `AbstractStatus`  | PENDING, APPROVED, REJECTED, REVISION_REQUESTED      |
| `TaskStatus`      | TODO, IN_PROGRESS, COMPLETED, OVERDUE                |
| `TaskPriority`    | LOW, MEDIUM, HIGH                                    |
| `AttendanceStatus`| PRESENT, ABSENT, LATE, EXCUSED                       |
| `NotificationType`| ATTENDANCE_ALERT, PROJECT_UPDATE, TASK_ASSIGNED, ABSTRACT_STATUS, GENERAL |

---

## Constraints & Indexes

| Table              | Constraint / Index                              | Type           |
|--------------------|-------------------------------------------------|----------------|
| User               | email                                           | UNIQUE         |
| User               | role                                            | INDEX          |
| Student            | registerNo                                      | UNIQUE         |
| Student            | userId                                          | UNIQUE         |
| Student            | department                                      | INDEX          |
| Student            | (year, section)                                 | INDEX          |
| Group              | (name, department, batchYear)                   | UNIQUE         |
| Group              | department, batchYear                           | INDEX          |
| GroupMember        | (groupId, studentId)                            | UNIQUE         |
| Project            | groupId                                         | UNIQUE         |
| Project            | isCompleted, domain                             | INDEX          |
| Abstract           | (projectId), status                             | INDEX          |
| AttendanceSession  | sessionDate, subject, (department, year)        | INDEX          |
| Attendance         | (studentId, sessionId)                          | UNIQUE         |
| Attendance         | studentId, sessionId, status                    | INDEX          |
| Task               | projectId, assigneeId, status, dueDate          | INDEX          |
| Notification       | userId, isRead, type                            | INDEX          |

---

## Migration

| Migration Name                        | Operations | Status  |
|---------------------------------------|------------|---------|
| 20261130T0701_initial_attendx_schema  | 54         | ✅ Applied |

---

## Schema File

```
backend/
├── src/
│   └── prisma/
│       ├── contract.prisma   ← PSL schema (source of truth)
│       ├── contract.json     ← emitted contract (generated)
│       ├── contract.d.ts     ← TypeScript types (generated)
│       └── db.ts             ← Prisma client singleton
├── migrations/
│   └── app/
│       └── 20261130T0701_initial_attendx_schema/
└── prisma.config.ts          ← Prisma 8 configuration
```
