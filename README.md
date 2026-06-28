# Probly

Probly is a non-monetized crowd expectation information platform.

Users make Yes / No judgments on future verifiable events, then use daily free confidence points to express how strongly they hold that judgment. Probly focuses on what people expect before facts are verified, and how those expectations are later confirmed or contradicted.

## Product Positioning

Probly is designed as an information platform, not a financial or prize-driven product. Confidence points are only an expression tool:

- They are free.
- They express judgment strength.
- They do not represent assets, cash value, rights, or user-to-user value transfer.
- They are used to calculate community probability and support lightweight forecast quality signals.

The core product loop is:

```text
Future event -> user judgment -> community probability -> verification -> result reflection
```

## Current MVP Scope

The current Web MVP includes:

- Home page with active future events and community expectation signals.
- Event list with category, status, and sorting controls.
- Event detail page with background, deadline, resolution rule, resolution source, community probability, reason summaries, and prediction submission.
- My Predictions page grouped by active, waiting verification, resolved, and invalid events.
- Leaderboard and user profile pages backed by forecast quality data.
- About page explaining the product boundary.
- Admin event management for creating, editing, closing, verifying, and invalidating events.
- Prisma + SQLite local data persistence.
- Server Actions for predictions and admin event lifecycle changes.
- Internal forecast scoring that updates after event verification.
- App Router error and not-found states for key routes.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- SQLite for local development

## Local Development

Install dependencies:

```powershell
npm.cmd install
```

Create the local environment file:

```powershell
Copy-Item .env.example .env
```

Initialize and seed the local SQLite database:

```powershell
npm.cmd run db:reset
```

Start the development server:

```powershell
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

## Useful Scripts

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run db:reset
npm.cmd run db:studio
```

`db:reset` recreates the local SQLite database and seeds the MVP sample data.

## Core Routes

- `/`
- `/events`
- `/events/[id]`
- `/me/predictions`
- `/leaderboard`
- `/users/[id]`
- `/about`
- `/admin/events`

## Data Notes

The local database stores:

- Users and profile scoring fields.
- Future events, categories, deadlines, resolution rules, and verified outcomes.
- Predictions with choice, confidence points, reason, and community probability at submission.
- Community probability snapshots.
- Confidence point records for local auditability.

## V1 Readiness Checklist

Before tagging or pushing a v1 checkpoint, run:

```powershell
npm.cmd run db:reset
npm.cmd run lint
npm.cmd run build
```

Then manually verify:

- Home page and event list show active future events.
- Event detail allows one Yes / No prediction for the current local user.
- The submitted prediction appears on My Predictions.
- Admin can create, edit, close, verify, and invalidate an event.
- Resolved events update result cards and forecast quality displays.
- Product copy stays within the non-monetized crowd expectation positioning.

## Current Limitations

- Authentication is not implemented; the MVP uses a fixed local user.
- Admin access is not protected by a full permission system.
- SQLite is intended for local development and can later be replaced with PostgreSQL.
- Event verification is entered manually by an admin.
- Forecast scoring is intentionally summarized in the UI; the full formula is not exposed.

