# Change summary

| Feature | Status | Files changed | Testing result |
|---|---|---|---|
| Menu inventory search | Done (searches FoodNova's stored catalogue; live platform menus NOT connected) | `public/menu.html`, `public/js/modules.js`, `public/css/modules.css`, `server.js`, new `src/routes/menuSearch.js`, `src/lib/menuSearch.js`, `src/providers/adapters.js` | Passed (Chromium, automated) |
| Relevant dish results | Done | `src/lib/menuSearch.js` | Passed: variant, case/space, no-match, empty-input, loading and error states |
| Cart no longer opens automatically | Done (root cause: `location.href='/cart.html'` in Add to Cart handlers) | `public/js/modules.js`, `public/js/site.js` | Passed |
| Cart calculations preserved | Unchanged logic | none (totals code untouched) | Passed: quantity +/-, remove, total, checkout |
| Homepage scooter animations | Done (CSS-only, original brand-inspired SVG, text labels, no official logos) | `public/index.html`, new `public/css/scooters.css`, `public/js/scooters.js` | Passed: 5 variants, click-through, reduced-motion, mobile, low-power |
| Responsive design | Done for new UI | `public/css/modules.css`, `public/css/scooters.css` | Passed at 1280px and 390px (no horizontal scroll) |
| Existing functionality regression tests | Done | - | All 11 pages load without new console errors |

Not performed / limits: no live Zomato/Swiggy/McDonald's/Pizza Hut/Domino's data (needs authorised APIs); no real database,
login backend or payment in this project (all demo/localStorage); reference image used for colour/mood only; not tested in
Safari/Firefox or on physical devices.

## Hero background slideshow
New: public/css/hero-slideshow.css, public/js/hero-slideshow.js, public/images/hero/.
Edited: public/index.html (3 insertions: stylesheet link, .hero-bg div, script tag).
Scooter files (scooters.css/js, scooter SVG markup) are untouched.
