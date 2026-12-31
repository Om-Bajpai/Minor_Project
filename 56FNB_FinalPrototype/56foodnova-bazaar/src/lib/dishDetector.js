'use strict';

/**
 * Search vocabulary used by the comparison engine.
 * Keep this list broad enough that common Indian and international foods
 * are treated as real food searches instead of falling back to "default".
 */
const DISH_KEYWORDS = {
  pizza: ['pizza'],
  biryani: ['biryani'],
  burger: ['burger', 'burgers'],
  momo: ['momo', 'momos'],
  kebab: ['kebab', 'kebabs'],
  icecream: ['ice cream', 'icecream', 'ice-cream'],
  softdrink: ['soft drink', 'softdrink', 'cold drink', 'soda', 'fizzy drink'],
  ramen: ['ramen'],
  poha: ['poha'],
  pavbhaji: ['pav bhaji', 'pavbhaji'],
  cholebhature: ['chole bhature', 'cholebhature', 'chhole bhature'],
  dosa: ['dosa', 'dosas'],
  pasta: ['pasta'],
  noodles: ['noodles', 'noodle'],
  sandwich: ['sandwich', 'sandwiches'],
  fries: ['fries', 'french fries'],
  cake: ['cake', 'cakes'],
  chai: ['chai', 'tea'],
  coffee: ['coffee'],
  thali: ['thali']
};

function detectDish(rawQuery) {
  const q = String(rawQuery || '').toLowerCase();
  for (const [key, aliases] of Object.entries(DISH_KEYWORDS)) {
    if (aliases.some(alias => q.includes(alias))) return key;
  }
  return null;
}

module.exports = { detectDish };
