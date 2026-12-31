'use strict';

// Marketplace app — can plausibly deliver any dish from some restaurant on it.
module.exports = {
  key: 'swiggy',
  label: 'Swiggy',
  supports: 'any',
  homepage: 'https://www.swiggy.com/',
  pricing: {
    pizza:   { price: 349, was: 499, mins: 28 },
    idli:    { price: 89,  was: 129, mins: 22 },
    tacos:   { price: 229, was: 299, mins: 32 },
    chefSpecial: { price: 249, was: 329, mins: 30 },
    sushi:   { price: 299, was: 399, mins: 35 },
    biryani: { price: 279, was: 399, mins: 32 },
    burger:  { price: 159, was: 229, mins: 22 },
    momo:    { price: 129, was: 179, mins: 20 },
    kebab:   { price: 219, was: 319, mins: 30 },
    icecream: { price: 129, was: 179, mins: 25 },
    softdrink:{ price: 69,  was: 89,  mins: 20 },
    ramen:   { price: 229, was: 299, mins: 35 },
    poha:    { price: 79,  was: 109, mins: 25 },
    pavbhaji:{ price: 119, was: 159, mins: 28 },
    cholebhature:{ price: 139, was: 189, mins: 30 },
    dosa:    { price: 129, was: 179, mins: 30 },
    pasta:   { price: 189, was: 249, mins: 30 },
    noodles: { price: 159, was: 219, mins: 28 },
    sandwich:{ price: 129, was: 179, mins: 25 },
    fries:   { price: 99,  was: 139, mins: 22 },
    cake:    { price: 299, was: 399, mins: 40 },
    chai:    { price: 49,  was: 69,  mins: 20 },
    coffee:  { price: 99,  was: 139, mins: 20 },
    thali:   { price: 199, was: 269, mins: 35 },
    default: { price: 249, was: 349, mins: 30 }
  }
};
