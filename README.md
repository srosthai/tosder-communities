# TosDer

**Discover Cambodia. Travel Together.**

TosDer is a community-driven travel discovery and itinerary-sharing platform focused on Cambodia. Travelers can explore destinations, read real day-by-day itineraries, copy a route into their own editable trip, and publish their own templates for the next traveler.

No bookings. No payments. No prize pools. The product is built around useful travel plans and community recognition.

## Stack

- Next.js 16 App Router with TypeScript strict mode
- React 19
- Tailwind CSS v4 + shadcn/ui components on Base UI
- Clerk authentication
- Neon PostgreSQL
- Drizzle ORM + Drizzle Kit
- Zod validation
- Lucide React icons
- Sonner toasts
- pnpm
- Deployable to Vercel

## Routes

### Public

| Route | Purpose |
| --- | --- |
| `/` | GSAP-animated editorial homepage with the atlas bento, destination search, trending poster routes, creators, and how it works. |
| `/explore` | 12-column destination bento with search, province, and category filters. Empty and filtered states keep a balanced grid. |
| `/destinations/[slug]` | Destination detail plus published routes through the province. |
| `/templates` | Poster-style template discovery with province, category, duration, budget, and sorting filters. |
| `/templates/[slug]` | Shared image hero, creator bar, Itinerary / Map / Gallery tabs, Route Pass, real engagement, sharing, and Use Template. |
| `/leaderboard` | Monthly and all-time creator rankings from qualified usage events. |
| `/creators/[id]` | Public creator profile and published routes. |
| `/credits` | Photo sources, authors, and licenses. |
| `/sign-in`, `/sign-up` | Branded Clerk authentication with a forest/lime editorial panel. |

### Protected

| Route | Purpose |
| --- | --- |
| `/templates/create` | Trip Studio: four-step builder with visual cover picker, day/activity editor, budget review, draft save, and publish. |
| `/templates/[slug]/edit` | Owner-only template editing and deletion. |
| `/my-trips` | Personal trips, saved templates, and the user's templates. |
| `/my-trips/[id]` | Personal trip workspace with itinerary, map, budget, notes, and per-activity status tracking. |
| `/dashboard` | Real creator analytics from the database. |
| `/suspended` | Friendly notice for accounts restricted by a SuperAdmin. |

### SuperAdmin portal

| Route | Purpose |
| --- | --- |
| `/admin/sign-in` | Dedicated staff sign-in. Members are rejected after authentication. |
| `/admin` | Live platform counts, recent members and routes, top creators, and audit activity. |
| `/admin/users` | Search, filter, inspect, suspend, reactivate, promote, and demote accounts. |
| `/admin/destinations` | Create, edit, publish, feature, archive, and delete destinations. |
| `/admin/templates` | Moderate community routes. Unpublishing requires a written reason. |
| `/admin/settings` | Public identity, contact details, publishing, rankings, and maintenance controls. |
| `/admin/activity-logs` | Read-only audit trail for sensitive administrative actions. |

Access is decided from the `profiles.role` and `profiles.status` columns in Neon, not from Clerk metadata or client state. The public site never trusts a role sent by the browser.

## Getting started

```bash
pnpm install
cp .env.example .env.local
```

Fill in `.env.local`:

```env
DATABASE_URL=postgresql://...
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use the Neon **pooled** connection string (the host containing `-pooler`) for serverless/Vercel, with `sslmode=require`.

If you do not have Clerk keys, use the accountless Clerk development flow:

```bash
pnpm dlx clerk@latest init --accountless --framework next --pm pnpm --no-skills
```

Then apply the schema and seed:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## SuperAdmin bootstrap

The first SuperAdmin is granted from a verified Clerk user ID. The script checks the user with Clerk, then upserts the Neon profile and writes an audit entry.

```bash
pnpm admin:grant user_xxxxxxxxxxxxxxxxx
```

Use the Clerk user ID, never an email address. After promotion, sign in at `/admin/sign-in`. To remove access, demote the account in `/admin/users` or in the database; signing out and back in is not required.

Suspending a member keeps public browsing intact but blocks publishing, liking, saving, and using templates. Suspended members are redirected to `/suspended` inside protected flows and see an access-denied screen at `/admin`.

## Database

The Drizzle schema lives in `src/db/schema.ts`; migrations are in `drizzle/`.

```bash
pnpm db:generate   # create a migration from schema changes
pnpm db:migrate    # apply migrations
pnpm db:seed       # seed demo destinations, templates, creators, and engagement
pnpm db:studio     # inspect the database
```

The seed is intentionally safe to repeat: if templates already exist, it exits without inserting duplicates.

### Seed data

- 8 Cambodian destinations
- 6 published travel templates
- 6 demo creators
- Day-by-day activities, costs, likes, saves, views, personal trips, and usage events
- Seeded engagement and creator standings are demonstration data and are labeled as such in the interface

## Core product flow

1. A visitor browses destinations, templates, creators, and the leaderboard without signing in.
2. A template detail page shows the entire day-by-day plan and its creator.
3. A signed-in user selects **Use this template**.
4. A database transaction creates a private personal trip and deep-copies the itinerary snapshot.
5. A qualified `template_usage_event` is recorded with the Asia/Phnom_Penh month key, unless the user is the original creator.
6. The user edits their own copy in `/my-trips/[id]`; the original template is untouched.
7. The creator leaderboard is recalculated from real usage events.

## Security and data rules

- Clerk is the only authentication provider.
- All protected pages and mutations call server-side auth helpers.
- User IDs are never accepted from the client for authorization.
- Ownership is checked on template edit/delete and trip edit/delete.
- Zod validates every mutating payload.
- Likes, saves, and monthly qualified uses are protected by database uniqueness constraints.
- Draft templates are excluded from public queries.
- Personal trips are scoped to the current user and never exposed on public routes.
- No secrets are committed; `.env.local` is ignored.
- Basic security headers are configured in `next.config.ts`.
- Admin pages and admin APIs re-check `super_admin` + `active` on the server for every request.
- Suspended accounts are blocked on the server for mutations as well as in the UI.
- Sensitive admin actions write to `admin_activity_logs` with the actor, resource, and before/after values.
- Image uploads go through `/api/media` backed by Cloudflare R2 (with server-side credentials) or external image URLs.
- The SuperAdmin portal uses a scoped `.admin-theme`; public brand tokens are unaffected.

## Demo checklist

- Browse the homepage, Explore, Templates, and Leaderboard as a guest.
- Scroll the homepage to see the GSAP section reveals and use the Back to top button.
- Open a template and switch between Itinerary, Map, and Gallery; browser back/forward preserves the tab.
- Select a map marker and a carousel stop; the selection stays in sync and Directions opens external navigation.
- Open the gallery lightbox and move through images with the keyboard or swipe.
- Sign up or sign in with Clerk.
- Like and save a template.
- Use a template and edit the copied trip.
- Create a draft, publish it, then edit or delete it.
- Open the creator dashboard and leaderboard.

## Scripts

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm typecheck
pnpm typecheck:lowmem
pnpm typecheck:full
pnpm verify
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm db:provinces
pnpm db:studio
pnpm admin:grant
pnpm admin:seed
```

## Deploying to Vercel

1. Import the repository in Vercel and use the pnpm lockfile. Build command: `pnpm build`.
2. Add these Environment Variables for **Production and Preview**:

| Key | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** Postgres URL (host contains `-pooler`), with `sslmode=require` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk production publishable key (`pk_live_...`) |
| `CLERK_SECRET_KEY` | Clerk production secret key (`sk_live_...`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/` |
| `NEXT_PUBLIC_APP_URL` | The public production URL, e.g. `https://tosder.vercel.app` |

3. In Clerk, add the Vercel production and preview domains to the allowed origins. Development keys will not work reliably in production.
4. Apply the committed Drizzle migrations to the production Neon database: `pnpm db:migrate` with the production `DATABASE_URL`, then run `pnpm db:seed` only if you want demo data.
5. Grant the first production SuperAdmin with `pnpm admin:grant user_...` using a production Clerk user ID.
6. No map or image-upload key is required: the Leaflet basemaps use keyless OSM/Esri tiles, and there is no upload service in this MVP. There is no `ORS_API_KEY` integration; routes are labeled as approximate straight-line connections.

## Known gaps

- Vercel deployment requires real production Clerk keys and a production Neon project; it was not deployed during this build.
- Comments, creator following, and direct image uploads are outside this MVP. Light and dark themes are supported.
- Personal-trip actual-expense logging and packing checklists are not persisted; the Budget and Notes tabs use the existing estimated costs and notes snapshot.
- Rate limiting, CAPTCHA, and a formal content moderation policy are future production work.
- Seeded activity is demonstration data, not live user activity.
- The SuperAdmin portal is intentionally small: it covers members, destinations, template visibility, site settings, and audit history, not a full CMS.
- Map markers exist only for activities with real destination coordinates. Stops without coordinates are counted and labeled on the detail page rather than placed at invented locations.
- Without a routing provider key, the map shows approximate straight-line connections and labels them as such. It does not invent road distances or travel times.
- The map uses a public tile style with attribution for this MVP. A production deployment should pin a tile provider plan or self-host tiles.
- Report/flag queues, email notifications, and scheduled maintenance windows are not included; reporting is a settings-level toggle only.

## Assets

Travel photography is sourced from Wikimedia Commons with full attribution in [ASSET_CREDITS.md](./ASSET_CREDITS.md) and on `/credits`. Avatars are placeholder portraits from pravatar.cc and do not depict the named creators.

### Brand assets

- Source logo, mark, favicon, and social-collage artwork lives in `public/`.
- Optimized, transparent derivatives used by the interface are in `public/brand/`:
  - `tosder-logo-light.png` for white/cream surfaces
  - `tosder-logo-dark.png` for the forest footer
  - `tosder-mark.png` for compact brand use
- Next.js metadata files provide the favicon and social preview automatically:
  - `src/app/icon.png` and `src/app/apple-icon.png`
  - `src/app/opengraph-image.jpg` and `src/app/twitter-image.jpg`
  - `public/favicon.ico` for legacy browser requests
- The Open Graph image is generated from the supplied “Go somewhere. Share something.” collage and cropped to 1200×630.

Brand mark, interface, and copy are original to this project.
