# DealBite

One search. Every food app compared. A front-end-only prototype that
searches Swiggy, Zomato, Domino's, Pizza Hut and McDonald's (using
sample data) and ranks the results by price, delivery time, rating and
offers based on what you care about most.

## Running it

There is **no build step and no install required.**

**Option A — just double-click**
Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
That's it — the whole app runs from that one file plus
`data/providers.js`.

**Option B — use the run scripts**
- Windows: double-click `run.bat`
- Mac/Linux: run `sh run.sh` (or double-click if your file manager
  allows executing it)

Both scripts just open `index.html` in your default browser — they
don't start a server or install anything.

**Option C — optional dev server**
If you'd rather serve it over `http://localhost` (useful once you wire
up real APIs that require a proper origin), `package.json` has a single
optional script:

```bash
npm run start
```

This uses Node's built-in `npx serve` — nothing is installed
permanently, and the app works identically without it.

## Project structure

```
dealbite/
├── index.html          the whole app: HTML, CSS and JS
├── data/
│   └── providers.js     sample data + one adapter per food app
├── README.md            this file
├── package.json         optional dev-server script only
├── run.bat              Windows launcher
└── run.sh               Mac/Linux launcher
```

## How the app works

1. **Landing** — you type a query (or tap a quick chip) and a pincode.
2. **Filters** — budget, delivery time, veg-only, minimum rating, pizza
   size, crust, which apps to include, and a priority (best overall /
   cheapest / fastest / top rated / best offer).
3. **Searching** — each provider "adapter" is called with an artificial
   delay so you can see live status per app, using
   `Promise.allSettled` so one failing/slow provider never blocks the
   others.
4. **Results** — a savings summary, the single best deal for your
   priority, and every matching deal in card or table view. A
   **redirect modal** with a 5-second countdown ring simulates handing
   you off to the provider's app/site.

### Ranking logic

Every result is scored with weighted, normalized fields:

```
score = w.price  * (1 - norm(total))
      + w.eta    * (1 - norm(etaMin))
      + w.rating *      norm(rating)
      + w.offer  *      norm(discount / base)
```

The weights change depending on the priority you pick (see
`WEIGHTS` in `index.html`). Results are sorted by score, descending.

## Plugging in real APIs

Everything you need to change lives in **`data/providers.js`**. Each
entry in the `PROVIDERS` object looks like this:

```js
swiggy: {
  id: 'swiggy',
  name: 'Swiggy',
  color: '#FC8019',
  logo: 'S',
  latency: 1450,
  async search(query, ctx) {
    // REAL IMPLEMENTATION:
    // const r = await fetch(`/api/swiggy/search?q=${encodeURIComponent(query)}&lat=${ctx.lat}&lng=${ctx.lng}`);
    // if (!r.ok) throw new Error('Swiggy search failed');
    // return (await r.json()).items;
    return SAMPLE_DATA.swiggy;
  }
}
```

To go live:

1. Stand up a small backend proxy per provider (Swiggy/Zomato/Domino's/
   Pizza Hut/McDonald's don't expose public, CORS-friendly search APIs,
   so a thin server-side proxy is the normal approach — it also lets
   you keep any API keys off the client).
2. Replace the body of each `search()` method with a real `fetch()`
   call to your proxy, returning an array shaped like the objects in
   `SAMPLE_DATA` in the same file:

   ```js
   {
     restaurant, item, size, crust, veg, rating,
     base, delivery, taxes, packaging, discount,
     etaMin, etaMax, offers: [...], tags: [...], link
   }
   ```
3. Nothing else needs to change — the normalizer, filters, ranking,
   searching animation and results/redirect UI all consume this same
   shape regardless of where it came from.
4. If a provider's real API can genuinely fail (rate limit, timeout,
   auth), just `throw` inside `search()` — the searching view already
   shows a "⚠ failed" state for that row and the rest of the search
   continues normally.

## Notes

- All data is local/sample; no network calls are made by default.
- McDonald's is wired to always return an empty array, to demonstrate
  the "no matching items on this app" empty state.
- User-facing strings are HTML-escaped before being inserted into the
  page.
