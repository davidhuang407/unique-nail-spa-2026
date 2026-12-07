# Project context

Unique Nail Spa is a Next.js App Router site for a Brightwaters, NY salon. The treatment menu is in [constant/constant.ts](../constant/constant.ts) and business details are in [constant/salon.ts](../constant/salon.ts). Start the site with `npm run dev` and check types with `npm run typecheck`. See the [README](../README.md) for setup.

## Appointments

The public form is at `/book` and the owner list is at `/owner`. [Scheduling rules](../lib/appointments/schedule.ts) use the salon's posted Eastern Time hours. [SQLite storage](../lib/appointments/store.ts) owns versioned schema, overlap checks, and creation events. Production needs a persistent private disk or a later hosted database adapter for Vercel. The [README](../README.md) covers configuration, assumptions, and backups.
