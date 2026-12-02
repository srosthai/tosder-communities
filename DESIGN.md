# Design System

## Direction

**TosDer is a community-built travel atlas with an editorial point of view.** The public site should feel like a young Cambodian travel magazine: forest-green ink, lime highlights, generous photography, oversized type, and asymmetric compositions. It is playful but practical. Every route, count, and price on screen is real data from the product.

The design avoids generic SaaS dashboards. Public discovery uses poster-like cards, bento grids, and image-led storytelling. The member portal stays functional and calm. The SuperAdmin portal is a separate, denser workspace using its own scoped theme.

## Color

| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Forest | `forest` | `#18251D` | Primary text, dark surfaces, active nav, Route Pass |
| Deep forest | `forest-deep` | `#101A13` | Hover on forest buttons |
| Lime | `lime` | `#C5F36B` | Primary accent, highlights, key actions |
| Deep lime | `lime-deep` | `#B1E454` | Hover on lime |
| Soft lime | `lime-soft` | `#EFF9D7` | Selected or tinted states |
| Page background | `background` | `#FFFFFF` | Main content field |
| Secondary field | `cream` | `#F5F5EF` | Recessed sections, tab bars, auth panel |
| Sand | `sand` | `#EAE9DC` | Borders and quiet fills |
| Lavender | `lavender` | `#C8B9F2` | Editorial accent tiles only |
| Lavender soft | `lavender-soft` | `#F1EDFC` | Tinted backgrounds |
| Coral | `coral` | `#FF6940` | Small expressive accents, likes |
| Coral ink | `coral-ink` | `#A8391A` | Coral text on light grounds |
| Muted text | `muted-foreground` | `#5F685C` | Secondary copy |
| Border | `border` | `#E3E4D7` | Hairlines, cards, inputs |
| Success | `success` | `#2F6B4F` | Positive state with text or icon |

Rules:
- Lime is a field or accent, never light text on white. Forest or white text sits on lime.
- White text on coral does not meet contrast; use forest text on coral.
- Do not use low-opacity text below 55% on forest or 65% on white/cream for readable copy.
- The admin portal overrides these tokens inside `.admin-theme`; public tokens must not leak into it.

## Typography

- **Display and headings:** Space Grotesk, weights 600–700, tight tracking (−0.04em to −0.06em).
- **Body and UI:** Geist Sans.
- **Khmer accents:** Kantumruy Pro.
- **Numerals:** Geist Mono where the interface benefits from tabular figures.
- Public page titles use fluid `clamp()` sizes. Body copy stays at normal tracking with a measure below 75 characters.
- Micro-labels are uppercase, 0.6–0.7rem, bold, with 0.12–0.18em tracking. Keep them short.
- No display serif. No extra font families.

## Layout

- Public content width: 1320px, 20px mobile gutters, 32px desktop gutters.
- The floating navbar is 64px tall inside a rounded white shell with a centered cream pill.
- Home hero: two-column editorial split at large widths; stacked on mobile with a photo collage.
- Discovery pages: hero + overlapping filter panel + 12-column bento grid.
- Template listing: 4-column poster bento; the first poster spans 2×2 only when at least 5 results exist.
- Explore: 4-column bento with a 2×2 featured destination, a lavender route-library tile, and no empty cells at any result count.
- Template detail: shared panoramic hero, creator bar, segmented tabs, then three distinct layouts:
  - Itinerary: timeline / map / Route Pass at roughly 38 / 37 / 25.
  - Map: map-first with Route Pass, stop carousel, and summary.
  - Gallery: bento gallery with Route Pass.
- Auth: split editorial photo panel + focused form panel; single column on mobile.
- Cards use 16–20px radii; the hero uses 24px; pills are reserved for controls and status chips.
- Shadows are soft and low-contrast. Borders do most of the structure.

## Components

- **Wordmark:** supplied lime tile + “tosder.” wordmark. Light version on white/cream, dark version on forest. Navbar 38px high, footer 42px.
- **Navbar:** floating rounded shell, centered pill nav, forest active state, lime hover, search/save/create/profile actions. Signed-in state is server-provided so the header never flashes empty.
- **Buttons:** forest primary, lime key action, outline secondary, ghost tertiary. Standard public controls are 44px; navbar controls 40px; compact itinerary controls 36px. Buttons in the same row share a height.
- **Poster cards:** full-bleed photography, cream category pill, working save button, province/duration/budget chips, title over the photo, creator/likes/uses in the footer, lime arrow orb.
- **Destination cards:** numbered image cards with category, province, route count, and arrow. Grid spans control width; never let an aspect ratio override the grid.
- **Route Pass:** dark forest panel with a large lime budget, duration, activities, approximate distance when available, qualified uses, Use Template, Save, and the copying disclaimer.
- **Tabs:** cream segmented control, forest active pill, white active text, icon + label, equal widths on mobile.
- **Filters:** white floating panel with search, province, category, duration, budget, sort, and clear. All state is URL-driven.
- **Itinerary timeline:** continuous lime rail, numbered stops, photo/category block, time, title, location, cost, notes, directions arrow. Connectors show distances only when real coordinates exist.
- **Gallery:** asymmetric bento, large featured image, 2×2 supporting grid, captions, expand control, fullscreen lightbox.
- **Map:** MapLibre GL, muted base map, numbered forest markers, lime selected state, route line, attribution, zoom/fit/fullscreen controls, carousel and marker synchronization.
- **Admin:** sidebar shell, dense tables, status badges, audit trail, scoped lime theme.

## Motion

- One hero entrance timeline: headline lines, copy, actions, stats, photo collage, and search settle in sequence.
- ScrollTrigger reveals section headings, bento cards, category tiles, ranking rows, steps, and the final CTA. Content is set to its hidden start state before the trigger, then animated in; there is no visible flash.
- Photo cards scale ~3% and may rotate <1deg on hover. Arrow orbs rotate 45deg.
- Map camera moves and selected-marker states are eased; gallery lightbox and mobile sheet use short transitions.
- Ordinary UI transitions are 150–250ms. No scroll-jacking, no page-wide pinning, no heavy animation libraries beyond GSAP.
- All motion is removed under `prefers-reduced-motion`; content renders at its final state.

## Voice

Short, direct, specific. Sentence case in body copy; expressive display headings may be uppercase. Controls name their action: “Use this template,” “Save,” “Get directions.” Costs are estimates, not bookings. Empty states teach the next move. Demonstration engagement is labeled as such. No invented community numbers, fake urgency, or commercial claims.

## Accessibility

- WCAG 2.1 A/AA axe audits pass on public routes at desktop and mobile widths.
- Visible lime/forest focus rings. Icon-only controls have accessible names.
- Every form field has a visible label or accessible name.
- Text on photography sits on a scrim; status never relies on color alone.
- Touch targets are at least 44px for primary controls.
- No horizontal overflow at 390px or 1440px in checked routes.
- Map attribution remains visible. Directions open external navigation; the product does not claim turn-by-turn guidance.
- Auth flows keep Clerk’s labels and error messaging intact.

## Data Honesty

- Template counts, likes, saves, uses, budgets, and rankings come from Neon.
- Map markers exist only for activities with real coordinates. Stops without coordinates are labeled as unmapped.
- Without a routing key, the map shows approximate straight-line connections and labels them as such. Travel times and road distances are never invented.
- Gallery images come from the template and its destination records; missing photos get an intentional empty state, not unrelated stock imagery.
