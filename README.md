# Hotel Reservation System

Full-stack DBMS project built with Next.js 14 + Supabase + JWT Auth.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** Supabase (PostgreSQL) with Row Level Security
- **Auth:** Supabase Auth + Custom JWT middleware + httpOnly cookies
- **Styling:** Tailwind CSS + shadcn/ui
- **State:** React Query v5 (server) + Zustand (UI/auth)
- **Payments:** Stripe (Payment Intents + Webhooks)
- **Email:** Resend API
- **Validation:** React Hook Form + Zod
- **PDF:** @react-pdf/renderer

## Prerequisites

- Node.js 18+
- Supabase account (free tier)
- Stripe account (test mode)
- Resend account (free tier)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run `supabase/migrations/001_schema.sql`
3. Then run `supabase/seed.sql`
4. Copy your project URL, anon key, and service role key from Settings > API

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in all values in `.env.local`.

### 4. Run the development server

```bash
npm run dev
```

### 5. Set up Stripe webhooks (optional, for payments)

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Test Accounts

| Email | Password | Role |
|---|---|---|
| admin@hotel.pk | Admin@12345 | admin |
| reception@hotel.pk | Staff@12345 | receptionist |
| house@hotel.pk | Staff@12345 | housekeeping |
| guest1@test.pk | Guest@12345 | guest (has history) |
| guest2@test.pk | Guest@12345 | guest (unpaid invoice) |

## Project Structure

```
src/
  app/
    api/          # Route Handlers (backend)
      auth/       # Login, register, logout, refresh
      rooms/      # Room CRUD + availability
      reservations/ # Booking engine + check-in/out/cancel
      invoices/   # Billing + payments
      housekeeping/ # Task management
      reports/    # Occupancy + revenue reports
      webhooks/   # Stripe webhook handler
    guest/        # Guest portal pages
    staff/        # Receptionist portal pages
    housekeeping/ # Housekeeping portal pages
    admin/        # Admin portal pages
    rooms/        # Public room listing
    login/        # Login page
    register/     # Register page
  components/
    ui/           # shadcn/ui components
    layout/       # Sidebar, Navbar, AppShell
    tables/       # DataTable component
  lib/
    supabase/     # Client + server Supabase clients
    auth/         # JWT verification middleware
    stripe/       # Stripe client
    email/        # Resend email templates
    validations/  # Zod schemas
  stores/         # Zustand stores
  hooks/          # Custom React hooks
  types/          # TypeScript type definitions
middleware.ts     # Edge middleware (route protection)
```

## API Routes

All protected routes require JWT authentication via `Authorization: Bearer <token>` header or `hrs_access_token` cookie. Role-based access control is enforced on each route.

## Database

17 tables with full RLS, 5 database triggers, 5 RPC functions. See `supabase/migrations/001_schema.sql` for details.
