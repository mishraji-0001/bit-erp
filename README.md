# BIT Unified ERP

A unified, multi-tenant ERP and public portal for **all seven BIT campuses** —
Mesra, Jaipur, Patna, Deoghar, Lalpur, Noida and University Polytechnic — replacing the
fragmented stack of MasterSoft, BirlaSoft, BitAcademia, Google Forms and seven separate
CMS sites with a single platform.

> This is a working **demo build**. It is not an official BIT website.

## What's inside

| Area | Stack |
|---|---|
| Web app | Next.js 14 (App Router) + TypeScript + Tailwind CSS |
| API | NestJS 10 modular monolith + JWT auth + role-based access |
| Database | Prisma ORM — SQLite locally, PostgreSQL in production |
| Monorepo | pnpm workspaces |

### Modules implemented

- **Public portal** — home, campuses (+ per-campus pages), programs, admissions, notices,
  events, placements, research grants.
- **Auth** — email/password login, JWT, roles (student, faculty, COE, accounts, placement,
  campus admin, registrar, superadmin).
- **Student workspace** — profile, registered courses, results/CGPA, attendance with the
  75% exam-eligibility gate, fee invoices, hall tickets.
- **Faculty workspace** — assigned offerings, class lists, attendance %, mid/assignment/end marks.
- **Administration** — institute KPIs, finance summary (billed/collected/pending), invoices,
  examination schedule.

## Data model (28+ entities)

Tenancy (Campus, Department, Session) · Academics (Program, ProgramVersion, Course,
CourseOffering, TimetableSlot) · Identity (User, StudentProfile, FacultyProfile, Guardian) ·
Registration & Attendance (Enrollment, AttendanceRecord) · Admissions (AdmissionRound,
Applicant, Application, SeatAllotment) · Finance (FeeStructure, FeeInvoice, Payment, Refund,
Scholarship, ScholarshipApplication) · Examinations (ExamSchedule, ExamRegistration, Mark,
Result) · Content (Notice, Event) · Placements (Recruiter, Drive, Offer) · Research (Grant) ·
Audit (AuditLog).

## Quick start (local, SQLite — no Docker needed)

```bash
# 1. Install dependencies
pnpm install

# 2. Generate Prisma client + push schema + build the db package
pnpm db:generate
pnpm db:push
pnpm --filter @bit/db build

# 3. Seed demo data (100+ records per module)
pnpm db:seed

# 4. Run API (http://localhost:4000/api) and Web (http://localhost:3000)
pnpm dev:api      # terminal 1
pnpm dev:web      # terminal 2
```

Verify seeded counts any time:

```bash
pnpm db:verify
```

### Demo accounts

Password for **all** accounts: `Bit@2026`

| Role | Email |
|---|---|
| Student | student@bit.ac.in |
| Faculty | anil.kumar@bit.ac.in |
| COE | coe@bit.ac.in |
| Accounts | accounts@bit.ac.in |
| Placement | placement@bit.ac.in |
| Campus Admin | admin.jpr@bit.ac.in |
| Super Admin | superadmin@bit.ac.in |

## Seeded data (example counts)

```
Campuses 7 · Departments 91 · Programs 18 · Courses 119
Users 324 · Faculty 126 · Students 184
Offerings 285 · Enrollments 1223 · Attendance 7338
Marks 1223 · Results 1223 · Invoices 184 · Payments 184
Notices 120 · Events 40 · Applicants 120 · Offers 150 · Grants 40 · AuditLog 200
```

## Production path (PostgreSQL + Docker)

The app runs on SQLite for zero-setup local dev. To move to the production-shaped stack:

1. Start infrastructure:
   ```bash
   docker compose -f docker/docker-compose.yml up -d postgres redis minio keycloak
   ```
2. In `packages/db/.env` set:
   ```
   DATABASE_URL="postgresql://bit:bit@localhost:5432/bit_erp?schema=public"
   ```
3. Push schema and seed:
   ```bash
   pnpm db:push && pnpm db:seed
   ```

Docker images for the API and web app are provided in `docker/`.

## Project layout

```
bit-erp/
├── apps/
│   ├── api/                 # NestJS API
│   │   └── src/
│   │       ├── auth/        # login, JWT guard, roles guard
│   │       ├── common/      # roles, decorators
│   │       ├── prisma/      # PrismaService (global)
│   │       ├── public/      # campuses, programs, notices, events, placements, admissions, stats
│   │       └── portal/      # student, faculty, exams, finance
│   └── web/                 # Next.js portal
│       └── src/
│           ├── app/         # routes (public, login, dashboard/*)
│           ├── components/  # Nav, Footer, ui primitives
│           └── lib/         # api client, auth hook, formatters
├── packages/
│   └── db/                  # Prisma schema, client, seeds, verify script
├── docker/                  # docker-compose + Dockerfiles
└── .github/workflows/       # CI
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev:api` | Start API in watch mode |
| `pnpm dev:web` | Start web app |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema to DB |
| `pnpm db:seed` | Seed demo data (idempotent — wipes then seeds) |
| `pnpm db:reset` | Force-reset schema and re-seed |
| `pnpm db:verify` | Print record counts per module |
| `pnpm build` | Build all packages |
| `pnpm typecheck` | Typecheck all packages |
| `pnpm test:smoke` | Auth smoke test (needs API running) |
| `pnpm test:rbac` | Role-based access-control checks (needs API running) |

## Roadmap (from the master plan)

Payment gateway depth (Razorpay webhooks, settlement reconciliation, late-fee slabs),
DigiLocker/ABC integration, NEP credit bank, PhD lifecycle, labs & batches, NBA
attainment, procurement/tenders, fund accounting, discipline cases, faculty appraisal,
SMS/WhatsApp notifications, and migration/cutover from the legacy systems.
