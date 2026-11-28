# AURA Brew — The Machine That Makes the Café

A premium home espresso-machine product landing page. Original rebuild, written
from scratch in React + TypeScript + Vite + Tailwind v4.

## Source (honest note)

This site is an original rebuild based only on the **cover frame** of reel 27
("THE WEBSITE THAT MAKES COFFEE", 61k views) from the Umair Web app developer
Facebook page. The video itself was not watchable (Facebook login wall), so the
layout, copy and interactions are our own interpretation of a dark/gold coffee
machine site — no code, text or assets were copied from anyone.

## What it does

- **Hero + machine visual** — hand-drawn SVG espresso machine (body, group
  head, portafilter, cup, steam wand, pressure gauge) with animated steam.
- **Interactive hotspots** — 4 clickable dots on the machine (15-bar pump,
  conical burr grinder, steam wand, PID temperature control). Clicking one
  highlights the part on the SVG and shows its spec in a side panel.
- **Color selector** — Onyx Black / Cream / Copper recolours the machine SVG live.
- **Models comparison** — AURA One $449 / AURA Pro $699 / AURA Barista $949,
  spec table (pressure, grinder, boiler, milk system, warranty). Selecting a
  model drives the hero-adjacent buy section.
- **Brew Lab (demo)** — pick beans (Ethiopian Yirgacheffe / Colombian Huila /
  Brazilian Cerrado) + strength (Mild / Balanced / Bold), press Brew, and watch
  an animated grind → tamp → extract sequence with a filling cup and timer,
  ending in a taste profile (flavour notes + Acidity / Body / Sweetness bars
  that depend on bean + strength). Clearly labelled a simulated demo.
- **Buy + cart** — quantity selector, add-to-cart, slide-in cart drawer with
  line items, qty +/−, remove, subtotal, and a demo checkout that shows a
  confirmation with an order number. No payment is taken.
- **Reviews strip** — 3 short demo reviews with star ratings.
- **Bilingual** — full EN/AR with RTL, language toggle in the header,
  persisted in localStorage (`coffee-maker-site-lang`). Cart also persists
  (`coffee-maker-site-cart`).

## Demo labelling

All products, prices, reviews and orders are fictional demonstrations. The
footer, Brew Lab and checkout all say so explicitly. No real purchases are
possible.

## How it differs from Brewsmith (coffee-machine-site, reel 21)

Brewsmith is an animated machine *demo*: a grind → pour → steam animation with
a live timer, four drink recipes with check-off steps, a strength selector, and
a store selling bean bags ($12–$28). AURA Brew is a **product landing page for
the machine itself**: clickable part hotspots with specs, a finish colour
selector, a three-model comparison table that drives the buy section, and a
Brew Lab tasting simulator. Different brand, layout, copy and features —
no shared code beyond the common project scaffold.

## Run

```bash
npm run build   # tsc + vite; outputs dist/
npm run dev     # local dev server
```

`node_modules` is a symlink to the shared template
(`~/workspace/code-chill-copies/template/node_modules`); no install needed.
