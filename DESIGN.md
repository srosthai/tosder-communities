# Design System

## World

**Woven Routes** is a contemporary Cambodian travel atlas. The interface takes its structure from raw silk, loom threads, and the tidy route passes travelers keep in their bags. It is not a tropical postcard site, a cream travel blog, or a card kit with a palm-tree icon.

The product idea is visible on the first viewport: real routes with real budgets, not a list of attractions.

## Color

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Background | `sand` | `#FAF9F6` | Page field |
| Secondary field | `sand-deep` | `#F3F0E9` | Recessed panels, rails, skeletons |
| Surface | `card` | `#FFFFFF` | Route cards, forms, route pass |
| Primary | `gold` | `#C9A227` | Main CTA, active step, ranking detail |
| Primary hover | `gold-dark` | `#B08A1E` | Primary hover |
| Gold ink | `gold-ink` | `#7C5E10` | Small gold text on light fields |
| Gold wash | `gold-wash` | `#F7F0D9` | Selected cover, rank badge, day number |
| Ink | `ink` | `#1C1917` | Headings, primary copy, dark buttons |
| Warm gray | `stone` | `#6F6862` | Secondary copy, metadata, footer |
| Border | `line` | `#E7E5E4` | Hairlines, inputs, card edges |
| Teal | `teal` | `#0D7377` | Links, active filters, secondary actions |
| Teal deep | `teal-deep` | `#0A5C5F` | Teal hover |
| Teal soft | `teal-soft` | `#E8F1F0` | Filter chips, quiet selected states |
| Sage | `sage` | `#5F8A8B` | Optical accent, mark detail |
| Destructive | `destructive` | `#B42318` | Validation and removal |

Gold is a field, not a text color on light grounds. Small gold copy uses `gold-ink`. Gold buttons pair with ink text; deep teal pairs with white. Secondary text was darkened from the source palette to clear WCAG AA at 4.5:1 on sand, white, footer, and teal-soft fields.

## Typography

- **Display:** Gloock, 400. Used for page titles, section titles, route titles, and the largest numbers. Line-height 0.98–1.08, tracking -0.02em.
- **Body and UI:** Hanken Grotesk. Used for navigation, buttons, labels, metadata, body copy, forms, and card titles. Weights 400–600.
- **Khmer accent:** Kantumruy Pro. Used only for `សួស្តី` and province names in the province index. It is a cultural accent, not a decorative pattern.

Type scale is fluid only on public display headings (`clamp`); product headings use stable rem steps. Body measure stays below 75ch.

## Layout

- Max content width: 1240px.
- Desktop gutters: 32px. Mobile gutters: 20px.
- Home hero: 12-column split, 6/6. The photo is a 4:5 media frame; the route pass overlaps its lower-left edge.
- Explore: 250px sticky filter column plus a two-column route grid at desktop, one column on mobile.
- Detail: content column plus a 340px sticky route pass; the action bar becomes fixed on mobile.
- Create: form column plus a 340px live preview; both collapse to one column below 1024px.
- Spacing rhythm: 64–96px between major public sections, 32–48px inside app surfaces. More space above a heading than below it.
- Radii: 16px for cards and panels; 24px for large media frames; pills only for small controls. Shadows are reserved for floating route passes, overlays, and hover; standard cards use a hairline border.

## Components

- **Wordmark / Loom mark:** interlocking diamonds with a central thread. The mark is the only recurring ornament.
- **Primary button:** gold field, ink text, pill, 44–48px tall.
- **Secondary button:** teal outline on transparent or white, pill.
- **Route card:** white surface, 16px radius, hairline border, 4:3 image, white province chip, save action, days/budget chips, creator row, like/save counts. Hover lifts 1px and introduces the soft shadow.
- **Featured route card:** 16:10 image, larger title, two-line summary.
- **Compact route card:** horizontal image and text used in the home rail.
- **Route pass:** white card with a dashed tear line, tabular figures, budget, duration, style, stops, used count, and the two primary actions. This is the signature metadata treatment.
- **Itinerary:** gold day number, teal thread, white stop surfaces, time chip, duration, cost, practical note, maps link.
- **Filter panel:** no enclosing card; groups separated by spacing and labels, with teal-filled inactive-to-active chips and a clear-all link. On mobile it becomes a bottom sheet.
- **Creator card:** white surface with rank badge, avatar, location, score/routes/saves strip, and specialties.
- **Forms:** sand-tinted fields, 44px inputs, visible labels, inline errors, focus ring in teal.
- **Tabs:** line variant, ink active state, warm gray inactive state.

## Motion

- One page-load moment: the hero copy rises in a short stagger and the photograph settles from 1.02 to a very slow 1.07 scale.
- The itinerary thread draws down the route once.
- Route cards settle subtly on hover; images scale 3–3.5%.
- Toasts use Sonner defaults, restyled to the white/ink palette.
- All entrance motion and image pans are removed under `prefers-reduced-motion`; smooth scrolling becomes instantaneous.

## Voice

Plain, specific, practical. Sentence case. Costs are labeled as estimates, not promises. A control names the action it performs ("Save this route", "I used this template", "Publish route"). Empty states explain how to recover. Demo limitations are stated in the interface rather than disguised.

## Accessibility

- WCAG 2.1 AA audit passes on `/`, `/explore`, `/template/[id]`, `/create`, `/profile`, `/login`, and `/credits` (axe-core, WCAG A/AA rulesets).
- Every field has a visible label or an accessible label; sliders expose their names to the native range input.
- Keyboard focus is visible and uses the teal token.
- Touch targets are 44px or larger for primary actions.
- Photography that carries text has a scrim; text never sits on raw image detail.
- Decorative marks are `aria-hidden`; route and province images have descriptive alt text.
- The mobile route action bar remains reachable while the itinerary scrolls.

## Photography and provenance

Documentary photography is sourced from Wikimedia Commons and resized to WebP. Each shipping raster is listed with source, author, and license in `ASSET_CREDITS.md` and linked from the in-app credits page. Avatars are placeholder portraits and are labeled as such. Route, creator, price, and popularity data are synthetic demo material.
