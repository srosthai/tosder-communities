# TosDer — 60-Minute Vibe-Code MVP

A realistic, demo-ready cut of the full TosDer platform for a one-hour build challenge.

---

## 1. What the full site actually is

The current repository is a full-stack travel community:

- **26 pages**, **10 API routes**, **12 database tables**, **197 source files**
- Clerk auth, Neon PostgreSQL, Drizzle, SuperAdmin portal
- Home, Explore, destination detail, Templates, template detail with Itinerary/Map/Gallery, creator profiles, leaderboard
- Trip Studio (four-step template builder), personal trip workspace, activity statuses, budget/notes, themes, command search
- This is **not** a 60-minute build.

### 60-minute MVP rule

> Build the **public discovery experience** only. Use local mock data. No auth, no database, no admin, no builder, no payments. Make every visible button work.

---

## 2. The one-line pitch

**TosDer is a Gen Z Cambodian travel community where you discover real places, borrow real itineraries, and make them yours.**

Visual identity: forest-green ink, electric lime, cream, huge editorial type, real Cambodian photography, asymmetric bento layouts, floating pill navigation.

---

## 3. What ships in 60 minutes

### P0 — must be finished

- `/` editorial home
  - floating pill navbar
  - “CAMBODIA IS MADE TO BE EXPLORED.” hero + photo collage
  - destination bento (6 places)
  - community template section
  - “Travel your way” dark feature strip
  - lime CTA + scenic footer
- `/explore`
  - search by name
  - province filter
  - category filter
  - filtered result count
  - responsive destination grid
  - empty state with Clear filters
- `/templates/[slug]`
  - shared template hero
  - creator row
  - “Save” toggle persisted in `localStorage`
  - “Use template” button that stores a copy in `localStorage` and shows a confirmation dialog
  - Itinerary / Gallery tabs
  - day-by-day itinerary
  - gallery lightbox with arrows, Escape and thumbnails
  - Route Pass
  - related templates
- Fully responsive at 390 and 1440
- No horizontal overflow
- No console/build errors
- Deployed to Vercel

### P1 — only if ahead

- Command search modal (⌘K)
- Dark mode
- Small route map using Leaflet
- A `/my-trips` page that lists the localStorage copies
- A basic “create template” local form

### Explicitly out

Clerk, Neon, Drizzle, SuperAdmin, template builder, personal trip workspace, actual expenses, payments, bookings, real map routing, image uploads, notifications, comments, rewards.

---

## 4. Stack

- Next.js App Router + TypeScript
- Tailwind CSS v4
- Lucide React
- `next/image`, `next/font`
- Local mock data
- `localStorage` for save/copy state
- No extra UI library, no animation library, no database

---

## 5. Pre-flight setup (do this before the 60-minute timer)

### 5.1 Create the app

```bash
pnpm create next-app@latest tosder-60 \
  --ts --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --use-pnpm
cd tosder-60
pnpm add lucide-react
```

Open it once and confirm `http://localhost:3000` works.

### 5.2 Copy the assets

From this repository:

```bash
SRC=/home/dev/Artifact-UI/Tosder-UI
mkdir -p public/images public/images/footer public/brand public/avatars
cp "$SRC"/public/images/*.webp public/images/
cp "$SRC"/public/images/footer/*.webp public/images/footer/
cp "$SRC"/public/brand/* public/brand/
cp "$SRC"/public/avatars/* public/avatars/
```

Assets you will use:

- Hero: `angkor-dawn.webp`, `koh-rong.webp`, `phnom-penh.webp`
- Destinations: `angkor-dawn.webp`, `kampot.webp`, `koh-rong.webp`, `phnom-penh.webp`, `kep.webp`, `mondulkiri.webp`
- Template posters: `angkor-hero.webp`, `bayon.webp`, `ta-prohm.webp`, `pub-street.webp`
- Footer: `images/footer/cambodia-footer-light.webp`
- Logo: `brand/tosder-logo-light.png`
- Avatars: `avatars/creator-1.jpg` … `creator-4.jpg`

### 5.3 Fonts

Use `next/font/google` in `src/app/layout.tsx`:

- Space Grotesk → headings
- Geist → body
- Kantumruy Pro → one Khmer accent line only

### 5.4 Design tokens

Put this in `src/app/globals.css`:

```css
@import "tailwindcss";

@theme inline {
  --color-forest: #18251d;
  --color-forest-deep: #101a13;
  --color-lime: #c5f36b;
  --color-lime-deep: #b1e454;
  --color-cream: #f5f5ef;
  --color-sand: #eae9dc;
  --color-lavender: #c8b9f2;
  --color-coral: #ff896b;
  --color-ink: #18251d;
  --color-muted: #687665;
  --color-line: #e0e4da;
  --font-heading: var(--font-space);
  --font-sans: var(--font-geist);
}
```

Page background is white. Cream is for recessed sections. Lime is an accent, never small text on white.

### 5.5 Create the data file

Create `src/lib/data.ts` with **6 destinations, 4 templates, and one detailed template**. Use real photos from the copied assets. Example shape:

```ts
export type Destination = {
  slug: string;
  name: string;
  province: string;
  category: "Temples" | "Beaches" | "Mountains" | "Food" | "Culture";
  description: string;
  image: string;
  templateCount: number;
};

export type Activity = {
  time: string;
  title: string;
  type: string;
  location: string;
  cost: number;
  note: string;
  image?: string;
};

export type Template = {
  slug: string;
  title: string;
  province: string;
  category: string;
  description: string;
  cover: string;
  days: number;
  budget: number;
  likes: number;
  uses: number;
  creator: { name: string; avatar: string };
  itinerary: { day: number; title: string; activities: Activity[] }[];
  gallery: { src: string; place: string; caption: string }[];
};
```

Suggested content:

| Destination | Province | Category | Image |
|---|---|---|---|
| Angkor Wat | Siem Reap | Temples | `angkor-dawn.webp` |
| Koh Rong | Preah Sihanouk | Beaches | `koh-rong.webp` |
| Kampot | Kampot | Food | `kampot.webp` |
| Phnom Penh | Phnom Penh | Culture | `phnom-penh.webp` |
| Kep | Kep | Food | `kep.webp` |
| Mondulkiri | Mondulkiri | Mountains | `mondulkiri.webp` |

Featured template:

- **One Perfect Day in Siem Reap**
- 1 day · 6 stops · $48
- Creator: Dara Lim
- 5:00 Angkor Wat sunrise / 7:30 Local breakfast / 9:00 Bayon Temple / 12:00 Khmer lunch / 14:00 Ta Prohm / 18:30 Pub Street
- Use the real times, locations, costs and notes from the current site.
- Gallery: Angkor, Bayon, Ta Prohm, Pub Street.

Other templates can share the same shape with 2–3 stops; do not fabricate extra detail pages.

### 5.6 Create the folder skeleton

```text
src/
  app/
    layout.tsx
    page.tsx
    explore/page.tsx
    templates/[slug]/page.tsx
    globals.css
  components/
    site-nav.tsx
    site-footer.tsx
    destination-card.tsx
    template-card.tsx
    save-button.tsx
    template-tabs.tsx
    gallery-lightbox.tsx
  lib/
    data.ts
```

### 5.7 Git + deploy ready

```bash
git init
git add .
git commit -m "chore: preflight"

pnpm dev
```

Have a Vercel account ready. The final deploy needs no environment variables.

---

## 6. Copy-paste AI build prompt

Paste this into your coding agent after pre-flight. Do not ask it to plan; tell it to implement.

```text
Build the TosDer public discovery MVP in this Next.js App Router + TypeScript + Tailwind app. Work directly in the repo. Use the existing copied assets in public/. Do not install a database, auth, shadcn, GSAP, Leaflet, or any new dependency except lucide-react (already installed).

GOAL
A polished, responsive 3-route travel-community demo:
1. `/` — editorial home
2. `/explore` — destination discovery with filters
3. `/templates/[slug]` — itinerary + gallery detail

Use local mock data from `src/lib/data.ts`. Do not add Clerk, Neon, Drizzle, admin, builder, payments, bookings, fake live stats, or dead buttons. Every visible control must work.

BRAND
Forest #18251D, lime #C5F36B, white, cream #F5F5EF, lavender #C8B9F2, coral #FF896B, line #E0E4DA.
Space Grotesk headings, Geist body, Kantumruy Pro for one Khmer accent.
Oversized editorial type, outlined keywords, pill controls, 16–24px card radii, subtle borders, minimal shadows. White page background; cream only for selected sections.

GLOBAL
- Floating pill navbar with logo, Explore, Routes (`#routes`), Community (`#community`), and a search icon that links to `/explore`.
- Add real `id="routes"` and `id="community"` sections on the home page so those anchors work.
- On mobile use a functional menu sheet/dialog.
- Footer: use `/images/footer/cambodia-footer-light.webp` as a full-width banner above a forest footer with logo, description, links and “Demo data” note.
- All internal links must resolve.

HOME
- Two-column hero:
  - “CAMBODIA IS MADE TO BE EXPLORED.” with “EXPLORED.” outlined.
  - Description: “Find places, follow community travel plans, and create your own route across Cambodia.”
  - Primary “Start exploring” → `/explore`; secondary “Browse routes” → `#routes`.
  - Right collage: Angkor large, Koh Rong small, Phnom Penh small; white borders, slight rotation, lavender blob, lime doodle.
  - Small community proof: 3–4 real avatars and “Demo community” wording; do not invent 8.2K users.
- Destination section “START YOUR JOURNEY.” with one large Angkor card, two medium cards and three small cards. Use the real destination data and link each card to `/explore?province=...` or a template detail.
- Community section “REAL TRIPS, REAL PEOPLE.”: one split featured template card + three compact rows. Save buttons must work.
- Dark forest “TRAVEL YOUR WAY.” strip with three steps: Explore, Customize, Share. Lime icons and dotted connectors.
- Lime CTA “YOUR ROUTE BELONGS HERE.” with a photo circle.
- No dead “Create template” button; either omit it or make it a working `mailto:`/waitlist dialog. Prefer omit.

EXPLORE
- Mobile-first heading “START WITH A PLACE.”
- Search input, province select, category select, result count, Clear filters.
- Filter state in the URL (`?q=&province=&category=`) so refresh/back works.
- Responsive ranked grid of destinations: featured first, then equal cards; no empty holes.
- Empty state: “No places found” + Clear filters.

TEMPLATE DETAIL
- Hero using template cover, dark overlay, province, title, description, 1 day / 6 stops / $48.
- Creator row with avatar, name, likes, uses, Save button and Use template.
- Tabs: Itinerary and Gallery. No Map tab in the MVP.
- Itinerary: numbered lime timeline, compact cards with photo/icon, time, type, title, location, cost, note, directions arrow. Use the real six stops.
- Gallery: 4-image asymmetric bento, captions, click to open a fullscreen lightbox with prev/next, Escape and focus handling.
- Route Pass: forest panel, $48, duration, stops, uses, lime “Use this template” and Save.
- Use template: add a copy to localStorage under `tosder:trips`, then show a dialog “Copied to your trips” with the itinerary summary. Do not navigate to a page that does not exist.
- Save: toggle localStorage under `tosder:saved`, update the button label/state; safe on first render.
- Related templates: 2 real cards, no duplicates.

FUNCTIONALITY RULES
- No fake buttons. No `alert()`; use a small inline toast/dialog.
- No invented distances, travel times, transport modes, live stats, or map coordinates.
- Use `next/image` for all photos with real alt text.
- Save/copy state must survive reload.
- Use CSS transitions only, 150–250ms; respect prefers-reduced-motion.
- 44px touch targets; visible focus rings; no horizontal overflow at 390/1440.
- Use only existing dependencies.
- Do not create extra routes.
- Keep components under 200 lines where practical.
- Add a root metadata title/description and an OG image if `public/opengraph-image.jpg` exists.

VERIFY
Run `pnpm build`; fix all errors. Check `/`, `/explore`, one template detail at 1440 and 390. Test filters, save, copy dialog, tabs, lightbox, back/forward and no console errors. Report files and any missing asset.
```

---

## 7. 60-minute runbook

| Time | Do this |
|---|---|
| **Before** | Pre-flight setup above. Have the app running, assets copied, data file ready. |
| 0–5 | Global CSS tokens, fonts, layout metadata, navbar/footer shell. |
| 5–15 | Home hero + photo collage. |
| 15–22 | Destination bento + community template section. |
| 22–28 | Dark “Travel your way” + lime CTA + footer banner. |
| 28–38 | Explore page: filters, URL state, responsive grid, empty state. |
| 38–50 | Template detail: hero, creator row, tabs, itinerary, gallery, route pass, save/copy. |
| 50–55 | Mobile fixes, keyboard/focus, lightbox, hover polish. |
| 55–58 | `pnpm build`, browser smoke test, fix only blockers. |
| 58–60 | Deploy to Vercel, open the live URL. |

Commit at 20, 40 and 55 minutes:
`feat: home`, `feat: explore`, `feat: template detail`, `chore: polish`.

---

## 8. Acceptance checklist

- [ ] `/`, `/explore`, `/templates/one-perfect-day-in-siem-reap` return 200
- [ ] Navbar links/menu work on desktop and mobile
- [ ] Home hero has no overflow or clipped text
- [ ] All 6 destination cards link somewhere real
- [ ] Save persists after reload
- [ ] Use template shows the copy dialog and stores a copy
- [ ] Explore filters update the grid and URL; Clear works
- [ ] Tabs render different content
- [ ] Gallery lightbox opens, arrows work, Escape closes
- [ ] No console errors, no dead buttons
- [ ] `pnpm build` passes
- [ ] Live Vercel URL works

---

## 9. 60-second demo script

1. Open home. Point out the hero and photography.
2. Scroll the destination bento; open Explore.
3. Filter to **Siem Reap + Temples**; show the URL and result count.
4. Open “One Perfect Day in Siem Reap.”
5. Switch Itinerary → Gallery; open a photo, arrow next, Escape.
6. Save the template, reload, show it is still saved.
7. Click Use template; show the copied-trip dialog.
8. Show the mobile layout and the footer.
9. Open the live URL.

---

## 10. Common 60-minute traps

- **Do not install Clerk or a database.** The setup alone can eat the hour.
- **Do not build admin/builder.** It is invisible in a 3-minute demo.
- **Do not add a map unless you are 35 minutes ahead.** A bad map is worse than no map.
- **Do not use remote images.** Network stalls look like app bugs.
- **Do not spend more than 3 minutes on one visual bug.** Commit, move on.
- **Do not add buttons you cannot finish.** Cut the button, not the quality.
- **Do not claim live community stats.** Label mock data as demo.
- **Do not let AI rewrite working files.** Scope each follow-up to one component/page.
- **Always run `pnpm build` before deploying.**

---

## 11. Stretch goals if you have time

1. Command search overlay: ⌘K / Ctrl+K, filter destinations + templates, Enter navigates.
2. Dark mode toggle (Sun/Moon), persisted; update tokens with a `.dark` class.
3. `/my-trips` page reading `localStorage` copies.
4. Leaflet map on the template detail with 4 destination markers and a straight-line route; label it approximate.
5. A basic local template form that saves to `localStorage` and appears in a “My routes” list.

---

## 12. Deploy

```bash
pnpm build
pnpm dlx vercel --prod
```

Or push to GitHub and import the repo in Vercel. No environment variables are required for this mock MVP.

If deploying from the existing TosDer repo instead of a fresh app, use a **new branch** and do not overwrite the full platform.

---

## 13. What to say if judges ask “is this real?”

> “This is the 60-minute public MVP: real photography, real route content and working discovery interactions. The full build adds Clerk accounts, Neon persistence, Trip Studio, personal trip tracking and SuperAdmin moderation.”

That is honest, and it keeps the demo focused on what is visibly working.
