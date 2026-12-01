# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 App Router with TypeScript strict mode, React 19, Tailwind CSS v4, shadcn/ui, Clerk, Neon PostgreSQL, Drizzle ORM, Zod, pnpm, and Vercel-ready deployment.

## Users

Independent travelers planning a trip to Cambodia, especially first-time visitors and people building a short Southeast Asia route. They need a trustworthy plan they can copy and adapt quickly. A second audience is local and visiting travelers who publish itineraries and want recognition for routes that other people actually use.

## Product Purpose

TosDer is a community-driven travel discovery and itinerary-sharing platform for Cambodia. It makes real trips reusable: a traveler can find a destination, read a day-by-day plan with costs and practical notes, copy it into their own editable trip, and publish their own version for the next traveler.

Success means a visitor can move from inspiration to a usable, personalized plan without leaving the product, and a creator can see that their route was genuinely used.

## Positioning

Not a booking marketplace and not another attraction list. TosDer’s mechanism is the reusable itinerary template, backed by real qualified usage. Every template carries structured days, activities, times, locations, estimated costs, creator attribution, likes, saves, and a usage count. Copying a template creates an independent personal trip snapshot, so the original remains intact.

## Operating Context

Travelers browse on phones while planning and on desktop while comparing options. Creators build routes incrementally, save drafts, publish, and then track views, likes, saves, and qualified uses. The MVP runs on a single Next.js application with server-side data access, Clerk sessions, and a Neon database. Cover images are URLs in this iteration. There is no booking, payment, prize, payout, or reward system.

## Capabilities and Constraints

- Public: home, destination discovery and detail, template discovery and detail, creator profiles, leaderboard, credits.
- Authenticated: create, edit, publish, delete owned templates; copy templates; edit personal trips; manage saved templates; view creator dashboard.
- Likes and saves persist per user with database uniqueness constraints.
- Views are informational and do not influence ranking.
- Qualified usage events are written in a database transaction when a different traveler copies a template. The event is unique per template, user, and Asia/Phnom_Penh calendar month.
- Creators are ranked by qualified uses, then total likes, then creator ID.
- Draft templates are private; personal trips are visible only to their owner.
- The MVP stores personal itinerary snapshots as JSONB for simplicity.
- No admin dashboard, comments, following, uploads, payments, or booking flow in this iteration.
- Demo routes, creators, engagement, and rankings are seeded synthetic data and are labeled as demonstration material.

## Brand Commitments

Product name: TosDer. Tagline: “Discover Cambodia. Travel Together.” Confirmed palette: navy `#12345A`, travel blue `#168BDB`, accent orange `#F28C28`, white, `#F8FAFC`, `#0F172A`, `#64748B`, and `#E2E8F0`. Typography is Geist or Inter. The interface must be modern, minimal, premium, youthful, and friendly. Orange is a meaningful accent, not decoration. Avoid excessive gradients, glassmorphism, oversized rounded cards, unnecessary shadows, random emoji icons, and generic AI marketing copy.

## Evidence on Hand

The user supplied the full-stack MVP brief and the 60-minute challenge constraints. Seeded destinations and routes are based on real Cambodian places. Photography is sourced from Wikimedia Commons with full credits. All engagement counts and creator standings in this iteration are demonstration data. There are no real customer quotes, partnerships, bookings, or financial claims.

## Product Principles

1. A route must be legible before it is decorative: province, days, budget, pace, and creator must be readable at a glance.
2. Copying must feel safe and reversible: personal trips are independent snapshots and never modify the source.
3. Use earned signals: likes, saves, and qualified copies, not follower vanity or fabricated live activity.
4. Keep the interface calm enough to plan in; let photography and precise details carry personality.
5. Enforce authorization and data integrity on the server, not in the UI.
6. Label demonstration data honestly.

## Accessibility & Inclusion

Target WCAG 2.1 AA. Visible focus states, labeled controls, keyboard navigation, 44px primary touch targets, text-safe image scrims, reduced-motion support, and no horizontal overflow at 390px or 1440px. Standard Cambodian place names and English-first UI copy; Khmer is not required in this iteration.
