# Yash Pansuriya | Developer Portfolio

**Live Website:** [yash-pansuriya-portfolio.vercel.app](https://yash-pansuriya-portfolio.vercel.app)

A full-stack, animated personal developer portfolio built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Motion**, and **Supabase**. Includes a public showcase with case study pages and an owner-protected `/admin` dashboard for managing all content without redeployment.

## Key Features

- **Public Portfolio (`/` & `/projects/[slug]`):**
  - Seven sticky navigation sections (`Home`, `About`, `Technologies`, `Experience`, `Education`, `Projects`, `Contact`) with active section tracking and accessible mobile navigation.
  - Custom `YP` monogram, orbital hero portrait stage, animated role rotator, constellation particle canvas, and reduced-motion support.
  - Categorized technology showcase with interactive domain filters, horizontal stack marquee, and direct links to matching projects.
  - Chronological experience timeline, featured project spotlight carousel, architecture schematics, and shareable `/projects/[slug]` case studies.
  - Validated contact form with honeypot protection, persistent IP rate limiting, and durable storage in Supabase.
- **Protected Admin Dashboard (`/admin`):**
  - Owner-only authentication (`ADMIN_USER_ID` enforced in middleware, server actions, and Supabase RLS). Public registration is disabled.
  - Full CRUD, reordering, draft vs. publish snapshot isolation, private draft preview (`/admin/preview`), and on-demand cache revalidation (`revalidateTag`).
  - Media gallery management, PDF résumé upload/activation, contact inbox (`unread` / `read` / `archived` / delete), section visibility toggles, and SEO settings.
- **SEO & Quality:**
  - Dynamic OpenGraph/Twitter metadata, canonical URLs, `Person` JSON-LD, `sitemap.xml`, and `robots.txt` (excluding `/admin` and drafts).
  - ESLint, strict TypeScript, Vitest unit tests, Playwright E2E tests, and GitHub Actions CI.

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Motion, Lucide React, React Hook Form, Zod
- **Backend & Persistence:** Next.js Server Actions & Route Handlers, Supabase PostgreSQL, Supabase Auth, Supabase Storage
- **Testing & Tooling:** ESLint, Prettier, Vitest, Playwright, pnpm, GitHub Actions

## Project Structure

```text
├── .github/workflows/ci.yml
├── public/images/
├── src/
│   ├── app/
│   │   ├── admin/                # Owner dashboard, login, preview, actions
│   │   ├── api/contact/          # Contact submission + rate limiting endpoint
│   │   ├── projects/[slug]/      # Dynamic case study pages
│   │   ├── layout.tsx            # Root layout, fonts, metadata
│   │   ├── page.tsx              # Public homepage + Person JSON-LD
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── admin/                # Admin shell, editors, confirm dialogs
│   │   ├── layout/               # Navbar, footer, monogram, canvas, cursor
│   │   ├── motion/               # Reduced-motion reveal & stagger wrappers
│   │   └── portfolio/            # Public sections & project schematics
│   ├── lib/
│   │   ├── constants/
│   │   ├── data/                 # Typed initial seed records
│   │   ├── schemas/              # Shared Zod schemas & TypeScript types
│   │   ├── services/             # Public & admin Supabase data services
│   │   └── supabase/             # Browser, server, admin clients & auth guards
│   ├── middleware.ts             # /admin route protection & session refresh
│   └── tests/                    # Vitest unit & schema tests
├── supabase/
│   ├── migrations/0001_initial_schema.sql
│   └── seed.ts                   # Explicit idempotent seed script
└── tests/e2e/                    # Playwright E2E & responsive tests
```

## Local Development Setup

### Prerequisites

- **Node.js** 22 LTS
- **pnpm** 10+
- A **Supabase** project

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and provide your Supabase and site values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
SUPABASE_SECRET_KEY=your-supabase-secret-key
ADMIN_USER_ID=your-owner-auth-user-uuid
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Provision Owner Account & Run Migration

1. In Supabase **Authentication -> Users**, create a single owner user (auto-confirm enabled) and copy its **User UID** to `ADMIN_USER_ID`.
2. Run [supabase/migrations/0001_initial_schema.sql](supabase/migrations/0001_initial_schema.sql) in the Supabase SQL Editor (or via Supabase CLI).

### 4. Seed Initial Data (Idempotent)

Load `.env.local` and run the explicit seed script. It inserts missing records only and never overwrites manually edited production data:

```bash
set -a && source .env.local && set +a
pnpm db:seed
```

### 5. Run the Development Server

```bash
pnpm dev
```

Open `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the owner dashboard.

## Available Scripts

| Script | Description |
| --- | --- |
| `pnpm dev` | Start Next.js development server with Turbopack |
| `pnpm build` | Build production bundle |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript compiler (`tsc --noEmit`) |
| `pnpm format:check` | Check Prettier formatting |
| `pnpm test` | Run Vitest unit tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm db:seed` | Run idempotent Supabase seed script |

## Git Workflow

- `main`: Production-ready branch
- `develop`: Integration branch
- `feature/*`: Phase and feature branches using Conventional Commits

## Vercel Deployment

1. Import the repository into Vercel and select `pnpm` as the package manager.
2. Add the environment variables from `.env.example` in Vercel Project Settings (use an isolated Supabase project for Preview deployments so preview tests never mutate production data).
3. Deploy. Publishing changes from `/admin` updates public routes via Next.js cache revalidation without requiring a new deployment.

## Security Considerations

- Row Level Security (RLS) is enabled on all tables with deny-by-default policies.
- `contact_messages` and `contact_rate_limits` are inaccessible to anonymous clients.
- `SUPABASE_SECRET_KEY` and `ADMIN_USER_ID` remain server-only.
- Public admin registration is disabled; all `/admin` routes and Server Actions verify `user.id === ADMIN_USER_ID`.

## Author

**Yash Pansuriya** — Software Development Engineer II  
- LinkedIn: https://www.linkedin.com/in/yashpansuriya/  
- GitHub: https://github.com/Ya5h02
