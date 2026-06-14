# Tokenly

Tokenly is a working MVP for a digital carnival credit wallet built with Next.js App Router, Prisma, PostgreSQL, Tailwind CSS, and cookie-based authentication.

## Features

- Customer phone number and password registration/login
- Staff, manager, and owner business roles
- Server-only wallet mutations for add, redeem, refund, and adjustment flows
- Transaction audit trail on every balance change
- Business dashboard with basic daily stats
- Seeded demo users and sample transactions

## Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL / Supabase Postgres
- bcrypt password hashing
- Signed HTTP-only cookie sessions using `jose`

## Environment variables

Copy `.env.example` to `.env` and fill these values:

- `DATABASE_URL`
- `DIRECT_URL`
- `SESSION_SECRET`
- `NEXT_PUBLIC_APP_URL`
- `ALLOW_STAFF_TOP_UPS` optional, defaults to `false`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Generate Prisma client:

```bash
npm run prisma:generate
```

3. Run migrations:

```bash
npm run prisma:migrate
```

For production or Prisma Compute deployment:

```bash
npm run prisma:deploy
```

4. Seed demo data:

```bash
npm run prisma:seed
```

5. Start the app:

```bash
npm run dev
```

## Demo credentials

- Owner: `+6590000001` / `password12345`
- Staff: `+6590000002` / `password12345`
- Customer: `+6590000003` / `password12345`

## Important routes

- `/`
- `/customer/auth`
- `/customer/dashboard`
- `/staff/login`
- `/staff/dashboard`

## Security notes

- Frontend never writes wallet balances directly.
- All wallet mutations use Prisma transactions.
- Negative balances are blocked in code and constrained in the database.
- Passwords are hashed with bcrypt.
- Sessions are stored in HTTP-only cookies.
- Login attempts are recorded and basic lockout is applied after repeated failures.
- Customer wallet page checks ownership before returning data.
- Staff actions require business membership and role checks.

## Known prototype limitations

- No QR image renderer yet; the wallet public code is shown as the scan/share token.
- No SMS or password reset flow.
- No camera scanning UI for wallet lookup.
- Team member removal UI is not implemented yet; role assignment and updates are implemented.
- The manual checklist is provided instead of a full automated integration test suite.

## Manual checklist

Run:

```bash
npm run test:checklist
```

This prints the verification flow for the MVP.
