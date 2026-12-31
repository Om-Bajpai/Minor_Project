'use strict';

const { PLATFORMS } = require('../providers');
const { parseSearch } = require('./searchIntelligence');

function normalizeFilterList(value) {
  if (value === null || value === undefined || value === '') return [];
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => String(item).split(/\s*,\s*|\s*;\s*/))
      .filter((item) => item !== null && item !== undefined && item !== '')
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  return String(value)
    .split(/\s*,\s*|\s*;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function deliveryThresholdMinutes(label) {
  switch (label) {
    case 'Less than 30 min': return 29;
    case '30 min': return 30;
    case '1 hr': return 60;
    case '2 hrs': return 120;
    default: return 120;
  }
}

// small deterministic-ish jitter so repeated searches don't look frozen,
// without the demo feeling random/untrustworthy
function jitter(value, pct) {
  const delta = value * pct * (Math.random() * 2 - 1);
  return Math.round(value + delta);
}

/**
 * @param {Object} req
 * @param {string} req.query           raw search text, e.g. "pizza"
 * @param {Object} req.filters
 * @param {string[]} [req.filters.platforms]   platform keys to include; all if omitted/empty
 * @param {number} [req.filters.maxPrice]      rupee ceiling from the price slider
 * @param {string} [req.filters.deliveryTime]  one of the delivery <select> labels
 */
function buildComparison(req) {
  const query = (req && req.query) || '';
  const filters = (req && req.filters) || {};

  const parsed = parseSearch(query);
  const dishKey = parsed.dishKey;
  const pricingKey = dishKey || 'default';

  const platformNames = normalizeFilterList(filters.platforms);
  const selectedKeys = platformNames.length ? platformNames : Object.keys(PLATFORMS);
  const selectedFoodTypes = normalizeFilterList(filters.foodTypes);
  const selectedFlavours = normalizeFilterList(filters.flavours);

  const explicitMaxPrice = Number.isFinite(Number(filters.maxPrice)) ? Number(filters.maxPrice) : Infinity;
  const queryMaxPrice = Number.isFinite(parsed.priceLimit) ? parsed.priceLimit : Infinity;
  const maxPrice = Math.min(explicitMaxPrice, queryMaxPrice);
  const maxMins = deliveryThresholdMinutes(filters.deliveryTime);

  const results = [];
  const skipped = [];

  selectedKeys.forEach((key) => {
    const platform = PLATFORMS[key];
    if (!platform) return;

    const dishSupported = platform.supports === 'any' || (dishKey && platform.supports.includes(dishKey));
    if (!dishSupported) {
      skipped.push({ key: platform.key, label: platform.label, reason: 'not-on-menu' });
      return;
    }

    const base = platform.pricing[pricingKey] || (platform.supports === 'any' ? platform.pricing.default : null);
    if (!base) {
      skipped.push({ key: platform.key, label: platform.label, reason: 'not-on-menu' });
      return;
    }

    const price = jitter(base.price, 0.03);
    const mins = Math.max(10, jitter(base.mins, 0.08));

    if (price > maxPrice) { skipped.push({ key: platform.key, label: platform.label, reason: 'over-budget' }); return; }
    if (mins > maxMins) { skipped.push({ key: platform.key, label: platform.label, reason: 'too-slow' }); return; }

    results.push({
      key: platform.key,
      label: platform.label,
      price,
      was: base.was,
      mins,
      url: platform.homepage
    });
  });

  const appliedFilters = {
    platforms: selectedKeys,
    foodTypes: selectedFoodTypes,
    flavours: selectedFlavours,
    maxPrice,
    deliveryTime: filters.deliveryTime || null
  };

  if (results.length === 0) {
    return { ok: false, reason: 'no-match', dish: dishKey || query, parsed, appliedFilters, skipped };
  }

  const winner = results.slice().sort((a, b) => (a.price - b.price) || (a.mins - b.mins))[0];
  const savingsRupees = Math.max(0, winner.was - winner.price);
  const timeSavedMin = 5 + Math.round(Math.random() * 3); // 5–8 min, illustrative

  return {
    ok: true,
    dish: dishKey || query || 'dish',
    parsed,
    appliedFilters,
    results,
    winner,
    savingsRupees,
    timeSavedMin,
    skipped
  };
}

module.exports = { buildComparison, deliveryThresholdMinutes };
