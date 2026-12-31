'use strict';

// Small presentation-only metadata for each dish: an emoji "image" and a
// display rating. This intentionally does NOT duplicate price, platform,
// or delivery-time data — those still come straight from src/providers/*.js.
// Add a dish here (matching a key used in a provider's `pricing` table) and
// it will automatically get an icon + rating on the Best Sellers and
// Marketplace pages.
const DISH_META = {
  pizza: { icon: '🍕', name: 'Pizza', rating: 4.8 },
  biryani: { icon: '🍛', name: 'Biryani', rating: 4.6 },
  burger: { icon: '🍔', name: 'Burger', rating: 4.3 },
  idli: { icon: '🥥', name: 'Idli', rating: 4.1, isVegetarian: true },
  samosa: { icon: '🥟', name: 'Samosa', rating: 4.2, isVegetarian: true },
  tacos: { icon: '🌮', name: 'Tacos', rating: 4.5 },
  lasagna: { icon: '🍝', name: 'Lasagna', rating: 4.4 },
  paneer: { icon: '🍛', name: 'Paneer Tikka', rating: 4.7, isVegetarian: true },
  icecream: { icon: '🍨', name: 'Ice Cream', rating: 4.6 },
  ramen: { icon: '🍜', name: 'Ramen', rating: 4.3 },
  poha: { icon: '🍚', name: 'Poha', rating: 3.9, isVegetarian: true },
  pavbhaji: { icon: '🍛', name: 'Pav Bhaji', rating: 4.4, isVegetarian: true },
  cholebhature: { icon: '🫓', name: 'Chole Bhature', rating: 4.8, isVegetarian: true },
  dosa: { icon: '🥞', name: 'Dosa', rating: 4.5, isVegetarian: true },
  noodles: { icon: '🍜', name: 'Noodles', rating: 4.0 },
  sandwich: { icon: '🥪', name: 'Sandwich', rating: 3.8 },
  fries: { icon: '🍟', name: 'Fries', rating: 3.7, isVegetarian: true },
  cake: { icon: '🍰', name: 'Cake', rating: 4.6 },
  chai: { icon: '☕', name: 'Chai', rating: 4.9, isVegetarian: true },
  coffee: { icon: '☕', name: 'Coffee', rating: 4.4, isVegetarian: true },
  thali: { icon: '🍱', name: 'Thali', rating: 4.7 },
  momo: { icon: '🥟', name: 'Momos', rating: 4.2 },
  kebab: { icon: '🍢', name: 'Kebab', rating: 4.1 },
  pasta: { icon: '🍝', name: 'Pasta', rating: 4.5 },
  sushi: { icon: '🍣', name: 'Sushi', rating: 4.8 },
  softdrink: { icon: '🥤', name: 'Soft Drink', rating: 3.0, isVegetarian: true },
  chefSpecial: { icon: '🍽️', name: 'Chef Special', rating: 5.0 },
  default: { icon: '🍽️', name: 'Chef Special', rating: 3.5 }
};

module.exports = { DISH_META };
