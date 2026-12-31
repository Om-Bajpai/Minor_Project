'use strict';

const { PLATFORMS } = require('../providers');
const { searchLive } = require('../providers/adapters');
const { buildCatalog } = require('./catalog');
const { parseSearch } = require('./searchIntelligence');

const NON_VEG_TERMS = new Set(['chicken', 'chikan', 'mutton', 'lamb', 'egg']);
const GENERIC_ENTRIES = new Set(['chefSpecial', 'default']);

function normalizeQuery(raw) {
  return String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim().slice(0, 100);
}

function tokenMatch(text, token) {
  return new RegExp('(?:^|[^a-z0-9])' + token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[^a-z0-9])').test(text);
}

/**
 * Searches FoodNova's stored catalogue. Only real dish entries are returned
 * (the generic "Chef Special" placeholder is never a search result).
 */
function searchInventory(parsed) {
  const catalog = buildCatalog().filter(
    (item) => item.platform !== 'foodnova' && !GENERIC_ENTRIES.has(item.dish)
  );

  let matches;
  if (parsed.dishKey) {
    matches = catalog.filter((item) => item.dish === parsed.dishKey);
  } else {
    // Unknown dish word: only accept literal matches on a dish name.
    const tokens = parsed.terms.filter((t) => t.length > 2);
    matches = tokens.length
      ? catalog.filter((item) => tokens.every((t) => tokenMatch(item.name.toLowerCase(), t)))
      : [];
  }

  const wantsNonVeg = parsed.variantTerms.some((t) => NON_VEG_TERMS.has(t));
  if (wantsNonVeg) matches = matches.filter((item) => item.isVegetarian !== true);
  if (parsed.priceLimit) matches = matches.filter((item) => item.price <= parsed.priceLimit);

  const requested = [...new Set([...parsed.variantTerms, ...parsed.flavourTerms])]
    .filter((t) => t !== parsed.dishAlias)
    .slice(0, 3);

  return matches
    .map((item) => ({
      id: item.id,
      dish: item.dish,
      name: item.name,
      icon: item.icon,
      image: null,
      description: null,
      platform: item.platform,
      platformLabel: item.platformLabel,
      price: item.price,
      was: item.was,
      discountPct: item.discountPct,
      mins: item.mins,
      rating: item.rating,
      isVegetarian: item.isVegetarian,
      url: item.url,
      variants: null,
      requestedVariant: requested.length ? requested.join(', ') : null,
      available: null,
      sourceType: 'foodnova_inventory'
    }))
    .sort((a, b) => a.price - b.price);
}

async function menuSearch(rawQuery) {
  const query = normalizeQuery(rawQuery);
  if (!query) return { ok: false, reason: 'empty-query', query, results: [], sources: [] };

  const parsed = parseSearch(query);
  const sources = [];
  const results = [];

  // 1. Authorised live integrations (none are connected by default).
  const liveRuns = await Promise.all(
    Object.values(PLATFORMS).map(async (platform) => {
      const run = await searchLive(platform.key, {
        query,
        dishKey: parsed.dishKey,
        variantTerms: parsed.variantTerms,
        flavourTerms: parsed.flavourTerms
      });
      return { platform, run };
    })
  );
  liveRuns.forEach(({ platform, run }) => {
    sources.push({
      platform: platform.key,
      label: platform.label,
      live: run.status,
      message: run.message
    });
    run.items.forEach((entry, i) => {
      if (entry == null || !Number.isFinite(Number(entry.price))) return; // never accept an unpriced live item
      results.push({
        id: platform.key + '-live-' + i,
        dish: parsed.dishKey,
        name: String(entry.name || query),
        icon: null,
        image: entry.image || null,
        description: entry.description || null,
        platform: platform.key,
        platformLabel: platform.label,
        price: Number(entry.price),
        was: Number(entry.was) || Number(entry.price),
        discountPct: 0,
        mins: entry.mins || null,
        rating: entry.rating || null,
        variants: Array.isArray(entry.variants) ? entry.variants : null,
        offers: Array.isArray(entry.offers) ? entry.offers : null,
        requestedVariant: null,
        available: typeof entry.available === 'boolean' ? entry.available : null,
        url: entry.url || platform.homepage,
        sourceType: 'live_integration'
      });
    });
  });

  // 2. FoodNova's stored catalogue.
  const stored = searchInventory(parsed);
  stored.forEach((item) => results.push(item));

  return {
    ok: true,
    query,
    parsed: {
      dish: parsed.dishKey,
      variants: parsed.variantTerms,
      flavours: parsed.flavourTerms,
      priceLimit: parsed.priceLimit
    },
    count: results.length,
    results,
    sources
  };
}

module.exports = { menuSearch, normalizeQuery };
