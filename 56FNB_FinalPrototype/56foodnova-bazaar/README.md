# 56FoodNova Bazzar

A food deals aggregator prototype: type a dish, set filters, watch a 10-second
"search everywhere at once" animation, and get sent to the platform with the
best price for that dish — Swiggy, Zomato, Domino's, Pizza Hut, or McDonald's.

## Run it

No dependencies, no `npm install` needed.

```
node server.js
```

Then open **http://localhost:3000**.

## What's real vs. mocked

- **Real:** the server, the `/api/search` endpoint, the winner-selection logic,
  the filtering (price cap, delivery time, which platforms you picked), the
  redirect (it sends you to each platform's actual homepage).
- **Mocked:** the prices themselves. None of these five platforms publish a
  public API for menu prices, so `providers/index.js` uses a hand-written
  pricing table with a small random jitter per search, instead of live data.

## How the backend decides a winner

`POST /api/search` with:

```json
{
  "query": "pizza",
  "filters": { "platforms": ["swiggy","zomato"], "maxPrice": 500, "deliveryTime": "1 hr" }
}
```

returns the cheapest available deal among whichever platforms you selected,
**after** dropping any platform that:
- doesn't actually sell that dish (McDonald's is skipped for a "pizza" search,
  Domino's/Pizza Hut are skipped for "burger"),
- is over your price cap, or
- is slower than your delivery-time filter.

If nothing survives that filtering, it returns `{ "ok": false, "reason": "no-match" }`
and the frontend shows an inline "nothing matched" state instead of faking a
result.

## Wiring in a real platform later

Each file in `src/providers/` is self-contained — a `homepage` URL and a
`pricing` table keyed by dish. To connect a real data source for one
platform:

1. Get an official partner/affiliate API key from that platform (there's no
   way around this — scraping violates their Terms of Service), **or** stand
   up your own scraper if you've confirmed that's permitted for your use case.
2. Replace that platform's static `pricing` object with a function that calls
   the real API/scraper and returns `{ price, was, mins }` for the given dish.
3. Everything downstream — filtering, winner selection, the frontend — keeps
   working unchanged, since it only depends on that shape.

To add a brand-new platform, create `src/providers/<name>.js` following the
same shape as the others, then register it in `src/providers/index.js`.
Nothing else needs to change.

## Project layout

```
server.js                  → entry point: wires routes to the HTTP server
src/
  routes/
    search.js              → POST /api/search — runs a comparison, returns JSON
    platforms.js           → GET  /api/platforms — lists available platforms
  lib/
    compare.js             → winner-selection + filtering logic
    dishDetector.js        → maps a free-text query to a known dish
    staticServer.js        → serves files from public/
    readBody.js            → reads/parses a JSON request body
  providers/
    index.js               → combines the platform files into one registry
    swiggy.js, zomato.js, dominos.js, pizzahut.js, mcdonalds.js
                            → one file per platform: pricing + which dishes it sells
public/
  index.html                → markup only
  css/styles.css            → all styling
  js/app.js                 → all frontend behaviour (search, filters, scan
                               animation, calls to /api/search, redirect)
```


### Dish-aware filters update
FoodNova now generates filters from the searched food rather than using generic promotional filters. Searches such as ice cream, soft drink, ramen, poha, pav bhaji and chole bhature show food-specific **types** and **flavours**, alongside the existing pizza, biryani, burger, momo and kebab filters. The selected type/flavour is also carried into the comparison request and displayed on the result ticket.


## Multi-page structure
The frontend is split into separate routes/pages: `/` (which opens `/login.html` by default), `/index.html` (Home), `/marketplace.html`, `/foodnova.html`, `/track-order.html`, and `/login.html`. The Marketplace shows Indian and continental dish listings plus Chef Specials, with search, category filters, minimum-rating and vegetarian filters, and low-to-high or high-to-low price sorting. The Login navigation opens the standalone sign-in page and returns users to the page they came from after the demo sign-in. Shared navigation, theme, chatbot, and page-specific loading remain in the existing client-side architecture.

## Menu dish search, cart behaviour and Home scooters (update)

- **Menu search** (`/menu.html`): search a dish and see matching results per platform. Backed by `GET /api/menu-search?q=...`
  (`src/routes/menuSearch.js`, `src/lib/menuSearch.js`). Results come from FoodNova's own stored catalogue and are labelled
  *demo data, not live*; the five platforms' live menus are **not** connected. Nothing is invented: fields with no data
  (image, description, variants, availability) are omitted or shown as "not verified".
- **Connecting a real platform**: add `src/providers/live/<key>.js` (keys: swiggy, zomato, dominos, pizzahut, mcdonalds)
  exporting `search(params)`; see the header of `src/providers/adapters.js`. Credentials must come from environment variables.
- **Cart**: Add to Cart no longer redirects to `/cart.html`. It updates the cart, shows a toast and a header cart badge
  (`js/site.js`, `js/modules.js`). The cart opens only from the cart icon / "View Cart" / toast link.
- **Home scooters**: decorative, CSS-only animation (`css/scooters.css`, `js/scooters.js`, markup in `index.html`).
  Disabled under `prefers-reduced-motion`; fewer scooters on small/low-power devices.
