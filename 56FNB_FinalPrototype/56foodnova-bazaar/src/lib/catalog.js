'use strict';

const { PLATFORMS } = require('../providers');
const { DISH_META } = require('./catalogMeta');

function displayPrice(price) {
  const sourceMin = 39;
  const sourceMax = 399;
  const displayMin = 49;
  const displayMax = 950;
  const boundedPrice = Math.min(sourceMax, Math.max(sourceMin, price));

  return Math.round(
    displayMin + ((boundedPrice - sourceMin) / (sourceMax - sourceMin)) * (displayMax - displayMin)
  );
}

/**
 * Flattens every platform's `pricing` table (src/providers/*.js) into one
 * list of browsable "deal" cards for the Best Sellers and Marketplace UI.
 * Provider prices are scaled for the marketplace display; dish ratings and
 * vegetarian flags come from catalogMeta.js. One local FoodNova Chef Special
 * is also listed as the sixth demo marketplace platform.
 */
function buildCatalog() {
  const items = [];

  Object.values(PLATFORMS).forEach((platform) => {
    Object.keys(platform.pricing).forEach((dishKey) => {
      if (dishKey === 'default') return; // generic fallback, not a real menu item

      const entry = platform.pricing[dishKey];
      const meta = DISH_META[dishKey] || DISH_META.default;
      const price = displayPrice(entry.price);
      const was = Math.max(price, displayPrice(entry.was));
      const discountPct = Math.max(0, Math.round((1 - price / was) * 100));

      items.push({
        id: platform.key + '-' + dishKey,
        dish: dishKey,
        name: meta.name,
        icon: meta.icon,
        rating: meta.rating,
        isVegetarian: meta.isVegetarian === true,
        platform: platform.key,
        platformLabel: platform.label,
        price,
        was,
        mins: entry.mins,
        discountPct: discountPct,
        url: platform.homepage
      });
    });
  });

  const foodnova = {
    key: 'foodnova',
    label: 'FoodNova',
    price: displayPrice(199),
    was: displayPrice(279),
    mins: 25,
    homepage: '/foodnova.html'
  };
  const chefSpecial = DISH_META.chefSpecial;
  items.push({
    id: 'foodnova-chefSpecial',
    dish: 'chefSpecial',
    name: chefSpecial.name,
    icon: chefSpecial.icon,
    rating: chefSpecial.rating,
    isVegetarian: chefSpecial.isVegetarian === true,
    platform: foodnova.key,
    platformLabel: foodnova.label,
    price: foodnova.price,
    was: foodnova.was,
    mins: foodnova.mins,
    discountPct: Math.max(0, Math.round((1 - foodnova.price / foodnova.was) * 100)),
    url: foodnova.homepage
  });

  return items;
}

// The demo provider data does not contain real sales-volume statistics, so
// Best Sellers is curated to the requested dishes available on each platform.
const BEST_SELLER_DISHES = new Set([
  'pizza',
  'burger',
  'pasta',
  'biryani',
  'kebab',
  'momo',
  'sushi',
  'softdrink'
]);

function buildBestSellers() {
  return buildCatalog().filter((item) => BEST_SELLER_DISHES.has(item.dish));
}

module.exports = { buildCatalog, buildBestSellers };
