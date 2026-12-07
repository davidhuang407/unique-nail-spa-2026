This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## First-party appointments

Appointments use the existing Next.js and React app, TypeScript, and Node's built-in SQLite driver. Use Node.js 22.13 or newer.

For local development, create `.env.local` and set `APPOINTMENTS_OWNER_PASSWORD` to a unique password of at least 16 characters. Run `npm run dev`, then visit `/book` to book or `/owner` to sign in. The local database defaults to `.data/appointments.sqlite`. To test without touching an existing database, set `APPOINTMENTS_DB_PATH` to a new absolute path outside the source tree before starting Next.js.

The initial online menu accepts Manicure (30 minutes), Color Gel (45 minutes), and Regular Pedicure (45 minutes). Customers can select a time during published Eastern Time hours up to 29 days ahead. The online calendar has one shared capacity and cannot see appointments taken by phone. Confirm durations, staffing, and how phone reservations will be coordinated before enabling public booking.

### Storage and hosting

- `appointments` stores the service identifier and label, scheduled local day, time zone and start/end minutes, booking time, customer contact, and a hash of the private link. The scheduled interval captures the original duration. SQLite prevents overlapping reservations.
- `appointment_events` records the initial creation event in the same transaction as the appointment. The event records the schedule, actor, and UTC timestamp. Future booking changes can add events while preserving the original record.
- `owner_sessions` holds hashed sessions with expiry. `owner_sign_in_attempts` supports a short retry limit. The schema is versioned through SQLite's `user_version`.

For production on a Node host, configure `APPOINTMENTS_DB_PATH` on a persistent, private volume and set the owner password. Use HTTPS. A database file on that volume survives process restarts and deployments that reuse the volume. Back up the file with SQLite's backup facilities and retain it independently of the app. Treat customer links as private and configure hosting request logs accordingly. Vercel Functions use an ephemeral filesystem, so booking on Vercel requires a hosted database adapter. The site shows a call-to-book fallback on Vercel and when the production database path is absent.
