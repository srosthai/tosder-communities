# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 App Router, TypeScript, Tailwind CSS v4, and shadcn/ui. Build path: code-first.

## Users

Independent travelers planning a trip to Cambodia, especially first-time visitors and people building a short Southeast Asia route. They need a believable plan they can copy, adjust, and trust in a few minutes. A second audience is local and visiting travelers who publish itineraries, earn recognition, and want their practical knowledge to be reused.

## Product Purpose

TosDer is a marketplace for real Cambodia travel itineraries. It turns a traveler's day-by-day route, costs, and field notes into a template another person can discover, save, and actually follow. Success means a visitor can find a relevant route, understand the real budget and pace, and leave with a plan they can use.

## Positioning

The value is not another list of attractions. Every template is a structured route with day-by-day stops, time of day, estimated cost, travel style, and creator attribution. Creator rankings, likes, saves, and "I used this template" signals make the usefulness of a route visible before someone commits to it.

## Operating Context

Travelers browse on phones while planning and on desktop while comparing options. They evaluate province, duration, budget, travel style, and the shape of each day. Creators build itineraries incrementally, save drafts, preview the public card, and publish. The MVP uses seeded demo content; authentication, persistent storage, and real publishing are not yet connected.

## Capabilities and Constraints

- Home: hero, top creators, latest templates, popular provinces.
- Explore: search plus province, duration, budget, and travel-style filters with clear-all and result count.
- Template detail: creator, metadata, like/save/share actions, day-by-day itinerary with stop costs and map links, sticky trip summary, "I used this template", related templates.
- Create: three-step flow with basic info, an itinerary builder that adds days and stops, and a preview/publish step.
- Profile: identity header, creator stats, My Templates and Saved Templates tabs.
- Login/register: email OTP flow and Google entry presented as a demo state.
- Data is mocked in the client; no backend or real OAuth. Interactions must still behave coherently and keep state during a session.
- Content is English-first with Khmer accents used sparingly.

## Brand Commitments

Product name: TosDer. Confirmed palette: warm off-white background `#FAF9F6`, white surfaces `#FFFFFF`, soft gold primary `#C9A227`, charcoal text `#1C1917`, warm gray secondary text `#78716C`, light beige border `#E7E5E4`, and muted teal accent `#5F8A8B` with deep teal `#0D7377` available for high-contrast links. The interface must stay minimal, generous with white space, soft-shadowed, and rounded without becoming a generic card kit.

## Evidence on Hand

The user supplied the MVP screen specification and palette. All creator names, routes, prices, counts, and testimonials in this build are synthetic demo material. No real user data, partnerships, reviews, or performance claims exist. Photography is sourced from Wikimedia Commons and must retain its provenance file.

## Product Principles

1. A route must be legible before it is decorative: province, days, budget, and pace should be readable at a glance.
2. Show practical proof, not travel hype: costs, stops, time of day, and creator experience.
3. Make copying a trip feel easy and confident, while leaving room to adapt it.
4. Reward creators with visible craft and standing, not gamified noise.
5. Keep the interface calm enough to plan in; personality comes from typography, imagery, and small Khmer-inflected details.

## Accessibility & Inclusion

Target WCAG 2.1 AA for text and controls. All interactive elements need visible keyboard focus, meaningful labels, and touch targets of at least 44px. Motion must respect reduced-motion preferences. Photography needs text-safe treatments for overlaid copy.
