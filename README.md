# TosDer

TosDer is a community atlas of real Cambodia travel routes. Travelers publish the trip they actually took — the day-by-day stops, the budget, the small practical notes — and other travelers can find it, save it, and make it their own.

This repository is the high-fidelity MVP front end: six working screens built with Next.js, TypeScript, Tailwind CSS, and shadcn/ui.

## Screens

| Route | What it does |
| --- | --- |
| `/` | Brand home: hero, featured route, creator ranking, latest templates, province index. |
| `/explore` | Search plus province, trip length, budget, and travel-style filters, with sorting and empty states. |
| `/template/[id]` | Full route: cover, creator, cost and pace, day-by-day itinerary, maps links, save/like/share, "I used this template", related routes. |
| `/create` | Three-step builder: basics, itinerary days and stops, live card preview, demo publish flow. |
| `/profile` | Creator profile with stats, routes and saved tabs, and a local edit-profile dialog. |
| `/user/[id]` | Public creator profiles with follow state. |
| `/login` | Email OTP and Google demo sign-in, with validation and an "already signed in" state. |
| `/credits` | Source, author, and license for every photograph. |

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # eslint
npx tsc --noEmit
```

## Demo behavior

- Data is seeded in `lib/data.ts`. There is no database or API.
- Saves, likes, follows, and used-route marks are stored in `localStorage` and persist across pages in the same browser.
- Login accepts any valid-looking email and the demo code `123456`. The Google button signs in the demo creator directly. No account is created and no email is sent.
- Publishing a route shows the complete flow but does not store the route on a server. The interface labels this clearly.
- The route pass, budget, and creator stats are synthetic. Photography is real and credited.

## Stack

- Next.js 16 App Router with Cache Components
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui on Base UI
- Lucide icons
- Sonner toasts
- Google Fonts via `next/font`: Gloock, Hanken Grotesk, Kantumruy Pro

## Design notes

The visual direction is **Woven Routes**: a contemporary Cambodian atlas built from raw-silk off-white, white route surfaces, soft gold thread, deep teal ink, fine rules, and documentary photography. An interlocking-diamond loom mark and a route-pass treatment for trip metadata carry the textile idea without turning the interface into a costume.

- Background: `#FAF9F6`
- Surface: `#FFFFFF`
- Primary gold: `#C9A227`
- Deep teal: `#0D7377`
- Muted teal: `#5F8A8B`
- Ink: `#1C1917`
- Warm gray: `#6F6862`
- Border: `#E7E5E4`

The home page is Persuade; the app screens are Operate. Cards keep a 16px radius and rely on a hairline border, with shadow reserved for floating elements, overlays, and hover. Motion is limited to one authored hero entrance, a slow image settle, and the itinerary thread drawing in; all of it is removed under `prefers-reduced-motion`.

See [DESIGN.md](./DESIGN.md) for the full system.

## Assets

Demo photography comes from Wikimedia Commons. Source links, authors, and licenses are in [ASSET_CREDITS.md](./ASSET_CREDITS.md) and on the in-app `/credits` page. Avatars are placeholder portraits from pravatar.cc and do not depict the named creators.

## Project map

```text
app/
  (site)/           public shell, home, explore, template, create, profile, credits
  (auth)/login      focused authentication screen
  layout.tsx        fonts, metadata, providers
components/
  ui/               shadcn primitives
  brand/            loom mark and wordmark
  site/             navbar and footer
  explore/          filterable atlas
  detail/           route detail and itinerary
  create/           route builder
  profile/          creator profile and saved routes
  auth/             OTP and social sign-in
  template-card.tsx shared route card
lib/data.ts         demo creators, provinces, routes, itineraries
public/images/      credited travel photography
```

## Status

This is an MVP front end. The next engineering step is replacing the seeded data and local session state with a real database, authentication, image uploads, and server-side publishing.
