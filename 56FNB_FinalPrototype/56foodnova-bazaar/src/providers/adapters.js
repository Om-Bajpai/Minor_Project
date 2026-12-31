'use strict';

/**
 * Provider-adapter layer for dish search.
 *
 * Every platform can be served by two kinds of source:
 *
 *   1. "foodnova_inventory" – FoodNova's own stored catalogue (the pricing
 *      tables in src/providers/<platform>.js, exposed through lib/catalog.js).
 *      This is demo/illustrative data. It is NOT a live feed.
 *   2. "live" – an authorised integration (partner API, affiliate feed, ...).
 *      To connect one, drop a file at src/providers/live/<platformKey>.js
 *      exporting:
 *
 *          module.exports = {
 *            async search({ query, dishKey, variantTerms, flavourTerms, signal }) {
 *              // return [{ name, description, image, price, was, mins,
 *              //           available, variants: [...], offers: [...], url }]
 *            }
 *          };
 *
 *      Credentials must come from environment variables, never from source.
 *      Results from a live adapter are tagged "live_integration" and shown
 *      separately from the stored catalogue.
 *
 * No scraping and no attempts to bypass platform authentication or terms.
 */

const path = require('path');

function loadLiveAdapter(platformKey) {
  try {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const adapter = require(path.join(__dirname, 'live', platformKey));
    return adapter && typeof adapter.search === 'function' ? adapter : null;
  } catch (err) {
    if (err && err.code === 'MODULE_NOT_FOUND') return null;
    throw err;
  }
}

/**
 * Runs the live adapter for one platform, if present.
 * Always resolves to { status, items, message } and never throws.
 *   status: 'live' | 'unavailable' | 'error'
 */
async function searchLive(platformKey, params) {
  let adapter;
  try {
    adapter = loadLiveAdapter(platformKey);
  } catch (err) {
    return { status: 'error', items: [], message: 'Live integration failed to load.' };
  }
  if (!adapter) {
    return {
      status: 'unavailable',
      items: [],
      message: 'No authorised live integration is connected for this platform.'
    };
  }
  try {
    const items = await adapter.search(params);
    return { status: 'live', items: Array.isArray(items) ? items : [], message: '' };
  } catch (err) {
    return { status: 'error', items: [], message: 'Live source did not respond.' };
  }
}

module.exports = { searchLive };
