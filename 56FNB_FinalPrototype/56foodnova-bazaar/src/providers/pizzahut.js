'use strict';

// Single-brand app — only ever sells its own menu, so it should only ever
// appear for dishes listed in `pricing` below.
module.exports = {
  key: 'pizzahut',
  label: 'Pizza Hut',
  supports: ['pizza'],
  homepage: 'https://www.pizzahut.co.in/',
  pricing: {
    chefSpecial: { price: 289, was: 379, mins: 34 },
    pizza: { price: 379, was: 499, mins: 38 }
  }
};
