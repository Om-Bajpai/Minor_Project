'use strict';

// Single-brand app — only ever sells its own menu, so it should only ever
// appear for dishes listed in `pricing` below.
module.exports = {
  key: 'dominos',
  label: "Domino's",
  supports: ['pizza'],
  homepage: 'https://www.dominos.co.in/',
  pricing: {
    chefSpecial: { price: 299, was: 399, mins: 35 },
    pizza: { price: 399, was: 499, mins: 40 }
  }
};
