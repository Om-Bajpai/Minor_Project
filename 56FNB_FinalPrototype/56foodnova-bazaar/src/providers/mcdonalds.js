'use strict';

// Single-brand app — only ever sells its own menu, so it should only ever
// appear for dishes listed in `pricing` below.
module.exports = {
  key: 'mcdonalds',
  label: "McDonald's",
  supports: ['burger'],
  homepage: 'https://www.mcdelivery.co.in/',
  pricing: {
    chefSpecial: { price: 169, was: 229, mins: 22 },
    burger: { price: 139, was: 229, mins: 20 }
  }
};
