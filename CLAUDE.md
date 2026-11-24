# Mensi's Dairy Bar — demo site (pitch, on spec)

Mensi's Dairy Bar, 162 Washington St, Collierville, TN 38017 · (901) 853-2161. Not the shop's official site;
the owner has not approved anything. Design: "Town Square dairy bar" (user's call, Nov 23 2026), built
from the shop's real letterboard + storefront: letterboard black #1A1A1A ink, board red #D21F2E (small text #A3141F),
cream paper #F5EEDF / #FFFCF5, Square-park green #1F5A3E (About chapter, heritage drip), mustard #E9B23A accents.
Type: Roboto Slab (headlines, 800-900), Yellowtail red sign script for <em> accents in h1/h2, Oswald letterboard caps
for kickers/labels/tabs/nav/stickers, DM Sans body. Textures: scalloped red/cream awning under the nav, slow sunburst
behind the hero cone, letterboard marquee + menu, striped section tops (.stripe-top), diner checker strip at the bottom.
Tactile ink edges + offset shadows kept from the boba site. Theme overrides live at the bottom of src/styles.css.
Old-school pass (user: "more old school, since that's what's been quoted"): hero name on a roadside sign with chasing
bulbs + ribbon, starburst stickers (Burst in Hero.jsx), "On the record" band (Record.jsx) of the three verbatim press
quotes that all say "old-school" (TNVacation, StyleBlueprint, I Love Memphis) as newspaper clippings; heritage cards as
typed index cards (Special Elite), gallery as snapshot prints, ticket as a paper slip with a PAY AT COUNTER stamp,
halftone print on the showcase floods, aged-paper vignette, star-flanked letterboard kickers.

## Rules
- Never invent menu items, prices, hours or claims. Unknowns stay null in `src/data.js` and render "Owner to confirm".
  The top 3, the About copy (pitch copy) and gallery stand-ins are unconfirmed.
- MENU/FLAVORS/ADDONS in data.js were transcribed from the user's menu-board photo (Nov 23 2026). Flagged readings: the
  ice cream column headings (read as "Vanilla · chocolate · swirl" vs "New flavors"), the cut-off heading over the 10
  shake flavors ("J" read as jumbo), the nuts +50¢ (partly cut off), quart new-flavor price (blank = Ask at counter).
  Snow cone flavors aren't on the board. Coke/Sprite poster items are an ad with no prices: not on the menu.
- Keep `<meta name="robots" content="noindex, nofollow">` until the owner approves. Don't publish or deploy, and
  don't publish as a claude.ai Artifact (it would look like the real business).
- Lean: no sound, no checkout, no online payment. The Dairy Lab (user asked for it Nov 23 2026) builds a counter pass
  that sends nothing; totals are before tax.

## Filling in real content (all in src/data.js)
- `TOP3[n].name / note`, `MENU[c].items` (`{ name, note, price? }`; no price = "Ask at counter"), category titles.
- `HOURS` (24h, America/Chicago, 0 = Sunday) turns on the live open/closed pill and the footer table.
- `GALLERY_PHOTOS`: file names in `public/photos/` replace the illustrated stand-ins.
- `STORY`: replace the pitch copy with the owner's words, then drop the "Pitch copy" kicker.

## Sections
Hero (interactive cone + orbit) · marquee · Most popular (pinned scroll showcase) · Menu (tabs from the board) ·
Dairy Lab (`DairyLab.jsx`: all 9 items as 3D models: softcone/cup/tub/sundae/cake/split/shake/float/frosty/snowcone/
slushie; flavor, size, add-ons, live price, pass, `Ticket.jsx`) · About · Heritage · Gallery · Footer.
Menu rows call `labPick(id)` (ui.jsx bus) and scroll to #lab.

## Stack
React 18.3 + Vite 5 + Tailwind 3.4 + three 0.169 / R3F 8.17 / drei 9.117 (no GSAP). `npm run dev` (port 5191),
`npm run build` → `dist/` (`base: "./"`). 3D lives in `src/three/Treats.jsx` (lazy chunk, ~247 KB gzip): models
cone / shake / sundae, drag to spin (inertia), tap or Enter = squish + sprinkle burst + orbit fling, cursor lean on
desktop; pauses off-screen; no auto-motion under reduced motion. The hero and the pinned scroll-driven Most popular
section (`Showcase.jsx`, 3 slots, flood + odometer + scroll marquee + progress rail) each use one stage.
Heritage (`HERITAGE` in data.js) uses only sourced facts: the Town of Collierville Morton Museum exhibit
"Collierville the Dairy Town" and I Love Memphis (June 28, 2010) quote. A web page naming a founder was low quality
and was NOT used. Founding year CONFLICTS: TNVacation (state tourism, sponsored, Aug 2025) says "Since the 1960s";
directory listings say 1974 or 1991. The site shows "1960s?" as unconfirmed; never state a year as fact.
Town Square section (`Square.jsx`, data.js SQUARE/PRESS): illustrated map, NOT to scale; facts verbatim from TNVacation
(walk-up/to-go only, bandstand gazebo, 1940s depot, 1940s red caboose), Wikipedia (National Register; Parade 2014 "Best
Main Street"; town laid out 1836), StyleBlueprint Nov 2025 quote, I Love Memphis 2010 quote. colliervilletn.gov blocks
automated reads (403), so nothing from it beyond the museum exhibit title. Listings mention burgers/fries/corn dogs/
funnel cakes, but they're NOT on the board photo, so they're not on the menu (ask the owner).
