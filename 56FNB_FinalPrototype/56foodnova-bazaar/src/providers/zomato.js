'use strict';

// Marketplace app — can plausibly deliver any dish from some restaurant on it.
module.exports = {
  key: 'zomato',
  label: 'Zomato',
  supports: 'any',
  homepage: 'https://www.zomato.com/',
  pricing: {
    pizza:   { price: 329, was: 499, mins: 35 },
    samosa:  { price: 69,  was: 99,  mins: 20 },
    lasagna: { price: 249, was: 329, mins: 35 },
    paneer:  { price: 229, was: 299, mins: 32 },
    chefSpecial: { price: 239, was: 319, mins: 32 },
    sushi:   { price: 279, was: 399, mins: 32 },
    biryani: { price: 259, was: 399, mins: 30 },
    burger:  { price: 149, was: 229, mins: 25 },
    momo:    { price: 119, was: 179, mins: 24 },
    kebab:   { price: 209, was: 319, mins: 33 },
    icecream: { price: 119, was: 169, mins: 25 },
    softdrink:{ price: 59,  was: 79,  mins: 20 },
    ramen:   { price: 219, was: 289, mins: 35 },
    poha:    { price: 69,  was: 99, mins: 25 },
    pavbhaji:{ price: 109, was: 149, mins: 28 },
    cholebhature:{ price: 119, was: 169, mins: 30 },
    dosa:    { price: 119, was: 169, mins: 30 },
    pasta:   { price: 179, was: 239, mins: 30 },
    noodles: { price: 149, was: 209, mins: 28 },
    sandwich:{ price: 129, was: 179, mins: 25 },
    fries:   { price: 89,  was: 129, mins: 22 },
    cake:    { price: 289, was: 389, mins: 40 },
    chai:    { price: 39,  was: 59,  mins: 20 },
    coffee:  { price: 89, was: 129, mins: 20 },
    thali:   { price: 189, was: 259, mins: 35 },
    default: { price: 239, was: 349, mins: 32 }
  }
};
