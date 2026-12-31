'use strict';

// Lightweight, domain-specific search understanding for FoodNova.
// It deliberately avoids location lookup: phrases such as "near me" are
// treated as natural-language noise/intent, not as a request for GPS data.

const FOOD_ALIASES = {
  pizza: ['pizza', 'pizzas'],
  biryani: ['biryani', 'biriyani', 'briyani', 'biriyani'],
  burger: ['burger', 'burgers', 'hamburger'],
  momo: ['momo', 'momos', 'dumpling', 'dumplings'],
  kebab: ['kebab', 'kebabs', 'kabab'],
  icecream: ['ice cream', 'icecream', 'ice-cream', 'icecream'],
  softdrink: ['soft drink', 'softdrink', 'cold drink', 'soda', 'fizzy drink'],
  ramen: ['ramen'],
  poha: ['poha'],
  pavbhaji: ['pav bhaji', 'pavbhaji'],
  cholebhature: ['chole bhature', 'cholebhature', 'chhole bhature'],
  dosa: ['dosa', 'dosas'],
  pasta: ['pasta'],
  noodles: ['noodles', 'noodle'],
  sandwich: ['sandwich', 'sandwiches', 'sub'],
  fries: ['fries', 'french fries'],
  cake: ['cake', 'cakes'],
  chai: ['chai', 'tea'],
  coffee: ['coffee'],
  thali: ['thali', 'meal thali']
};

const DISH_LABELS = {
  pizza: 'Pizza', biryani: 'Biryani', burger: 'Burger', momo: 'Momos', kebab: 'Kebab',
  icecream: 'Ice Cream', softdrink: 'Soft Drink', ramen: 'Ramen', poha: 'Poha',
  pavbhaji: 'Pav Bhaji', cholebhature: 'Chole Bhature', dosa: 'Dosa', pasta: 'Pasta',
  noodles: 'Noodles', sandwich: 'Sandwich', fries: 'Fries', cake: 'Cake', chai: 'Chai',
  coffee: 'Coffee', thali: 'Thali'
};

// These terms are intentionally broad. They are used to select an existing
// filter chip rather than inventing a new food category.
const VARIANT_TERMS = [
  'chicken', 'chikan', 'mutton', 'lamb', 'egg', 'veg', 'vegetarian', 'paneer', 'paniir', 'cheese',
  'margherita', 'farmhouse', 'peppy paneer', 'bbq chicken', 'cheese burst', 'thin crust',
  'stuffed crust', 'classic', 'zinger', 'double patty', 'crispy chicken', 'steamed',
  'fried', 'tandoori', 'kurkure', 'jhol', 'seekh', 'tikka', 'reshmi', 'galouti', 'shami',
  'tangdi', 'cup', 'cone', 'sundae', 'sandwich', 'kulfi', 'soft serve', 'cola', 'orange',
  'lemon-lime', 'ginger ale', 'tonic', 'club soda', 'sparkling water', 'shoyu', 'miso',
  'tonkotsu', 'shio', 'tantanmen', 'spicy ramen', 'kanda', 'indori', 'batata', 'tari',
  'dadpe', 'nagpuri', 'mumbai', 'butter', 'cheese pav bhaji', 'khada', 'jain', 'punjabi',
  'amritsari', 'pindi', 'masala', 'mini', 'plain', 'mysore', 'rava', 'paper', 'penne',
  'spaghetti', 'fusilli', 'macaroni', 'lasagna', 'ravioli', 'fettuccine', 'hakka', 'chow mein',
  'schezwan', 'chilli garlic', 'singapore', 'grilled', 'club', 'open', 'sub', 'peri peri',
  'loaded', 'curly', 'wedges', 'black forest', 'red velvet', 'butterscotch', 'pineapple',
  'cheesecake', 'photo cake', 'espresso', 'americano', 'cappuccino', 'latte', 'mocha',
  'cold coffee', 'frappe', 'north indian', 'south indian', 'gujarati', 'rajasthani'
];

const FLAVOUR_TERMS = [
  'cheesy', 'cheese', 'spicy', 'smoky', 'garlic', 'tandoori', 'herby', 'aromatic', 'saffron',
  'minty', 'mild', 'peri peri', 'bbq', 'tangy', 'creamy', 'malai', 'schezwan', 'classic',
  'lemon', 'orange', 'ginger', 'berry', 'mango', 'apple', 'zero sugar', 'sesame', 'umami',
  'buttery', 'garlicky', 'extra masala', 'peanut', 'coriander', 'sweet & tangy', 'crispy',
  'ghee roasted', 'arrabbiata', 'alfredo', 'pesto', 'aglio e olio', 'chilli', 'salty',
  'vanilla', 'strawberry', 'butterscotch', 'pista', 'black currant', 'cookies & cream',
  'chocolate', 'coffee', 'hazelnut', 'caramel', 'traditional', 'sweet & savoury', 'strong'
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'some', 'please', 'give', 'get', 'want', 'find', 'show', 'me', 'for',
  'from', 'with', 'and', 'or', 'near', 'me', 'best', 'good', 'great', 'top', 'please',
  'order', 'food', 'item', 'items', 'outlet', 'outlets', 'restaurant', 'restaurants',
  'under', 'below', 'less', 'than', 'within', 'around', 'rs', 'inr', 'rupees', 'wala', 'wali',
  'walla', 'nearby', 'around', 'deliver', 'delivery'
]);

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[₹$]/g, ' ')
    .replace(/[–—]/g, '-')
    .replace(/[^a-z0-9&+\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findFood(query) {
  const q = normalize(query);
  let best = null;
  for (const [key, aliases] of Object.entries(FOOD_ALIASES)) {
    for (const alias of aliases) {
      if (!q.includes(alias)) continue;
      if (!best || alias.length > best.alias.length) best = { key, alias };
    }
  }
  return best;
}

function extractPrice(query) {
  const q = normalize(query);
  const patterns = [
    /(?:under|below|less than|within|upto|up to|max(?:imum)?|around)\s*(?:rs|inr)?\s*(\d{2,5})\b/,
    /(?:rs|inr)\s*(\d{2,5})\b/,
    /\b(\d{2,5})\s*(?:rs|rupees)\b/
  ];
  for (const pattern of patterns) {
    const match = q.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

function cleanTerms(query) {
  return normalize(query)
    .split(' ')
    .filter(Boolean)
    .filter(word => !STOP_WORDS.has(word));
}

function containsTerm(text, term) {
  const value = normalize(text);
  const target = normalize(term);
  if (!target) return false;
  if (target.includes(' ')) return value.includes(target);
  return new RegExp('(?:^|\\s)' + target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|\\s)').test(value);
}

function parseSearch(query) {
  const raw = String(query || '').trim();
  const normalized = normalize(raw);
  const food = findFood(normalized);
  const priceLimit = extractPrice(normalized);
  const nearMe = /\bnear\s+me\b|\bnearby\b|\bclosest\b|\bnearest\b/.test(normalized);
  const bestIntent = /\b(best|top|good|great|recommended|popular)\b/.test(normalized);
  const terms = cleanTerms(normalized);

  const variantTerms = VARIANT_TERMS
    .filter(term => containsTerm(normalized, term))
    .sort((a, b) => b.length - a.length);
  const flavourTerms = FLAVOUR_TERMS
    .filter(term => containsTerm(normalized, term))
    .sort((a, b) => b.length - a.length);

  // Preserve the user's language as the display label while extracting the
  // searchable food entity separately.
  return {
    raw,
    normalized,
    dishKey: food ? food.key : null,
    dishLabel: food ? DISH_LABELS[food.key] : (terms.join(' ') || 'Dish'),
    dishAlias: food ? food.alias : null,
    variantTerms,
    flavourTerms,
    priceLimit,
    nearMe,
    bestIntent,
    ignoredLocation: nearMe,
    terms
  };
}

function scoreAlias(query, alias) {
  const q = normalize(query);
  const a = normalize(alias);
  if (!a) return 0;
  if (q === a) return 100;
  if (a.startsWith(q)) return 95;
  if (a.includes(q)) return 85;
  const tokens = a.split(' ');
  const matched = tokens.filter(token => q.includes(token)).length;
  return matched ? 50 + matched * 5 : 0;
}

function getSuggestions(query, limit = 8) {
  const q = normalize(query);
  if (!q) {
    return Object.entries(DISH_LABELS).slice(0, limit).map(([key, label]) => ({
      text: label,
      label,
      key,
      type: 'food'
    }));
  }

  const suggestions = [];
  const matchedFood = findFood(q);
  for (const [key, label] of Object.entries(DISH_LABELS)) {
    const aliases = FOOD_ALIASES[key] || [];
    const score = Math.max(scoreAlias(q, label), ...aliases.map(alias => scoreAlias(q, alias)));
    if (score > 0) {
      suggestions.push({ text: label, label, key, type: 'food', score });
    }

    // Once a food is recognizable, surface useful variants as suggestions too.
    const variants = {
      pizza: ['Margherita Pizza', 'Chicken Pizza', 'Paneer Pizza'],
      biryani: ['Chicken Biryani', 'Mutton Biryani', 'Veg Biryani'],
      burger: ['Chicken Burger', 'Cheese Burger', 'Veg Burger'],
      icecream: ['Chocolate Ice Cream', 'Vanilla Ice Cream', 'Butterscotch Ice Cream'],
      cake: ['Chocolate Cake', 'Black Forest Cake', 'Red Velvet Cake'],
      dosa: ['Masala Dosa', 'Plain Dosa', 'Cheese Dosa'],
      pasta: ['White Sauce Pasta', 'Red Sauce Pasta', 'Pesto Pasta'],
      noodles: ['Hakka Noodles', 'Schezwan Noodles', 'Chilli Garlic Noodles'],
      momo: ['Steamed Momos', 'Tandoori Momos', 'Fried Momos'],
      coffee: ['Cold Coffee', 'Cappuccino', 'Latte']
    }[key] || [];
    if (!matchedFood || key !== matchedFood.key) continue;
    variants.forEach(text => {
      const variantScore = scoreAlias(q, text);
      const foodTokens = new Set(normalize(label).split(' ').filter(Boolean));
      const relevantToken = normalize(text).split(' ').some(token =>
        token.length > 2 && !foodTokens.has(token) && containsTerm(q, token)
      );
      const exactVariant = normalize(q).includes(normalize(text));
      if (exactVariant || relevantToken) {
        suggestions.push({ text, label, key, type: 'variant', score: exactVariant ? 98 : 90 });
      }
    });
  }

  // Useful natural-language completions, without introducing location logic.
  if (matchedFood) {
    const label = DISH_LABELS[matchedFood.key];
    suggestions.push(
      { text: `Best ${label}`, label, key: matchedFood.key, type: 'search', score: 72 },
      { text: `${label} near me`, label, key: matchedFood.key, type: 'search', score: 71 },
      { text: `${label} under ₹300`, label, key: matchedFood.key, type: 'search', score: 70 }
    );
  }

  const seen = new Set();
  return suggestions
    .sort((a, b) => b.score - a.score || a.text.length - b.text.length)
    .filter(item => {
      const key = item.text.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit)
    .map(({ score, ...item }) => item);
}

module.exports = { parseSearch, getSuggestions, DISH_LABELS, FOOD_ALIASES };
