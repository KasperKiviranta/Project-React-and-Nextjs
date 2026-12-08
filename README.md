# Acme Financial Dashboard

A full-stack financial dashboard built with the **Next.js App Router**, **React 19**, **TypeScript**, **Tailwind CSS**, and **SQLite**. It provides a secure workspace to track revenue, browse customer balances, and create, edit, search, sort, and delete invoices.

## Features

- **Public Home Page (`/`)**: Landing page introducing the financial workspace with links to login and the dashboard.
- **Authentication & Protected Routes (`/login`, `/dashboard/*`)**:
  - Email and password login backed by `scrypt` password hashing and signed HTTP-only JWT session cookies (`jose`).
  - Route protection via Next.js 16 `proxy.ts` and server-side `verifySession()` checks in data queries and Server Actions.
- **Dashboard Overview (`/dashboard`)**:
  - Streaming KPI summary cards (Collected, Pending, Total Invoices, Total Customers), 12-month Revenue chart, and Latest Invoices feed behind React `<Suspense>` boundaries.
- **Invoices Management (`/dashboard/invoices`)**:
  - Full CRUD (create, edit, delete) using Next.js Server Actions with `zod` validation and error/404 boundaries.
  - Debounced URL-synced search, server-side pagination, and reversible sorting by **Amount**, **Date**, and **Status**.
- **Customers Directory (`/dashboard/customers`)**:
  - Customer billing summaries (total invoices, pending, and paid) with debounced search and reversible sorting by **Name**, **Total Invoices**, **Total Pending**, and **Total Paid**.
- **Auto-Seeding Database (SQLite locally, PostgreSQL on Vercel)**:
  - Uses PostgreSQL (`postgres`) automatically when `POSTGRES_URL` or `DATABASE_URL` is set, and falls back to local `node:sqlite` (`data/acme.db`) during local development.
  - Automatically creates tables and seeds sample users, customers, invoices, and revenue data on first run.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Server Components, Server Actions, Cache Components / PPR, `proxy.ts`)
- **UI & Styling**: React 19, Tailwind CSS 4, Heroicons, `clsx`, Google Fonts (`Inter`, `Lusitana`)
- **Database**: PostgreSQL (`postgres`) for production/Vercel and SQLite (`node:sqlite`) for local development
- **Auth & Validation**: `jose` (JWT sessions), `node:crypto` (`scrypt`), `zod`
- **Tooling**: TypeScript, ESLint, `use-debounce`, `server-only`

## Getting Started

### Prerequisites

- Node.js 22.5+ (for built-in `node:sqlite`)
- npm

### Installation & Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the project root with a session secret:

```env
AUTH_SECRET=your-random-secret-here
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Deploying to Vercel

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com/new).
2. Add a hosted PostgreSQL database (for example, **Neon** from the Vercel Marketplace), which sets `POSTGRES_URL` / `DATABASE_URL`.
3. Add `AUTH_SECRET` in Vercel **Environment Variables**.
4. Deploy—tables and demo seed data are created automatically on first request.

### Demo Credentials

The local SQLite database (`data/acme.db`) is initialized and seeded automatically on first access with a demo account:

- **Email**: `user@nextmail.com`
- **Password**: `123456`

## Available Scripts

- `npm run dev` — Start the development server
- `npm run build` — Create an optimized production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint checks

## Project Structure

```text
├── app/
│   ├── dashboard/
│   │   ├── customers/          # Customers list, search, and sorting
│   │   ├── invoices/           # Invoices list, create, edit, error & 404 boundaries
│   │   ├── layout.tsx          # Shared dashboard sidebar layout
│   │   ├── loading.tsx         # Dashboard loading skeleton
│   │   └── page.tsx            # Overview cards, revenue chart, latest invoices
│   ├── lib/
│   │   ├── actions.ts          # Server Actions (auth & invoice CRUD)
│   │   ├── data.ts             # Authenticated server-only SQLite queries
│   │   ├── db.ts               # SQLite connection, schema init, and auto-seeding
│   │   ├── definitions.ts      # Shared TypeScript types
│   │   ├── placeholder-data.ts # Initial seed data
│   │   ├── session.ts          # Cookie session helpers
│   │   ├── session-token.ts    # JWT sign/verify helpers
│   │   └── utils.ts            # Currency, date, chart, and pagination utilities
│   ├── login/                  # Login page
│   ├── ui/                     # Reusable UI components & skeletons
│   ├── globals.css
│   ├── layout.tsx              # Root layout & metadata template
│   └── page.tsx                # Public landing page
├── proxy.ts                    # Next.js 16 route protection proxy
└── next.config.ts              # Next.js configuration
```
