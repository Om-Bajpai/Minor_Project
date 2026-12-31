/* ============================================================
   DealBite — data/providers.js
   ============================================================
   This file contains:
     ==== 2. SAMPLE DATA ====
     ==== 3. PROVIDER ADAPTERS ====

   To go live, you only need to edit the `search()` method of each
   adapter in PROVIDERS below — everything else (normalizer, ranking,
   UI) stays the same. See the "REAL IMPLEMENTATION" comment in each
   adapter.
   ============================================================ */

// ==== 2. SAMPLE DATA ====
// Raw shape (per item), before normalization:
// {
//   restaurant, item, size, crust, veg, rating,
//   base, delivery, taxes, packaging, discount,
//   etaMin, etaMax, offers[], tags[], link
// }

const SAMPLE_DATA = {
  swiggy: [
    {
      restaurant: "La Pino'z Pizza",
      item: "Margherita",
      size: "Medium",
      crust: "Hand Tossed",
      veg: true,
      rating: 4.2,
      base: 249,
      delivery: 29,
      taxes: 18,
      packaging: 15,
      discount: 80,
      etaMin: 28,
      etaMax: 38,
      offers: ["50% off up to ₹80", "Free delivery above ₹299"],
      tags: ["pizza", "veg", "cheese", "margherita"],
      link: "https://www.swiggy.com/search?q=margherita+pizza"
    },
    {
      restaurant: "Ovenstory Pizza",
      item: "Peppy Paneer",
      size: "Large",
      crust: "Cheese Burst",
      veg: true,
      rating: 4.4,
      base: 449,
      delivery: 0,
      taxes: 27,
      packaging: 20,
      discount: 120,
      etaMin: 34,
      etaMax: 46,
      offers: ["Flat ₹120 off", "Free delivery"],
      tags: ["pizza", "veg", "cheese", "paneer"],
      link: "https://www.swiggy.com/search?q=peppy+paneer+pizza"
    },
    {
      restaurant: "Chicago Pizza",
      item: "Chicken Tikka",
      size: "Medium",
      crust: "Pan",
      veg: false,
      rating: 4.0,
      base: 329,
      delivery: 35,
      taxes: 21,
      packaging: 15,
      discount: 50,
      etaMin: 25,
      etaMax: 35,
      offers: ["₹50 off on orders above ₹300"],
      tags: ["pizza", "non-veg", "chicken"],
      link: "https://www.swiggy.com/search?q=chicken+tikka+pizza"
    },
    {
      restaurant: "Mojo Pizza",
      item: "Farmhouse",
      size: "Regular",
      crust: "Thin Crust",
      veg: true,
      rating: 4.3,
      base: 179,
      delivery: 25,
      taxes: 12,
      packaging: 10,
      discount: 40,
      etaMin: 22,
      etaMax: 30,
      offers: ["Buy 1 Get 1 Free"],
      tags: ["pizza", "veg", "farmhouse"],
      link: "https://www.swiggy.com/search?q=farmhouse+pizza"
    }
  ],

  zomato: [
    {
      restaurant: "Nomad Pizza",
      item: "Margherita",
      size: "Regular",
      crust: "Thin Crust",
      veg: true,
      rating: 4.1,
      base: 199,
      delivery: 30,
      taxes: 14,
      packaging: 12,
      discount: 60,
      etaMin: 30,
      etaMax: 40,
      offers: ["Flat 30% off"],
      tags: ["pizza", "veg", "cheese", "margherita"],
      link: "https://www.zomato.com/search?q=margherita+pizza"
    },
    {
      restaurant: "Pizza Bakery",
      item: "BBQ Chicken",
      size: "Large",
      crust: "Pan",
      veg: false,
      rating: 4.5,
      base: 499,
      delivery: 0,
      taxes: 30,
      packaging: 20,
      discount: 150,
      etaMin: 38,
      etaMax: 48,
      offers: ["₹150 off", "Free delivery above ₹399"],
      tags: ["pizza", "non-veg", "bbq", "chicken"],
      link: "https://www.zomato.com/search?q=bbq+chicken+pizza"
    },
    {
      restaurant: "La Pino'z Pizza",
      item: "Cheese Burst",
      size: "Medium",
      crust: "Cheese Burst",
      veg: true,
      rating: 4.3,
      base: 359,
      delivery: 20,
      taxes: 22,
      packaging: 15,
      discount: 90,
      etaMin: 26,
      etaMax: 34,
      offers: ["25% off up to ₹90"],
      tags: ["pizza", "veg", "cheese"],
      link: "https://www.zomato.com/search?q=cheese+burst+pizza"
    },
    {
      restaurant: "Oven Story",
      item: "Chicken Sausage",
      size: "Regular",
      crust: "Hand Tossed",
      veg: false,
      rating: 4.0,
      base: 229,
      delivery: 28,
      taxes: 16,
      packaging: 10,
      discount: 30,
      etaMin: 24,
      etaMax: 32,
      offers: ["₹30 off"],
      tags: ["pizza", "non-veg", "chicken", "sausage"],
      link: "https://www.zomato.com/search?q=chicken+sausage+pizza"
    }
  ],

  dominos: [
    {
      restaurant: "Domino's Pizza",
      item: "Margherita",
      size: "Regular",
      crust: "Classic Hand Tossed",
      veg: true,
      rating: 4.2,
      base: 169,
      delivery: 0,
      taxes: 12,
      packaging: 10,
      discount: 40,
      etaMin: 20,
      etaMax: 28,
      offers: ["Buy 1 Get 1 Free", "Free delivery"],
      tags: ["pizza", "veg", "cheese", "margherita"],
      link: "https://www.dominos.co.in/menu/margherita"
    },
    {
      restaurant: "Domino's Pizza",
      item: "Peppy Paneer",
      size: "Medium",
      crust: "Cheese Burst",
      veg: true,
      rating: 4.4,
      base: 379,
      delivery: 0,
      taxes: 23,
      packaging: 15,
      discount: 100,
      etaMin: 22,
      etaMax: 30,
      offers: ["Flat ₹100 off", "Free delivery"],
      tags: ["pizza", "veg", "cheese", "paneer"],
      link: "https://www.dominos.co.in/menu/peppy-paneer"
    },
    {
      restaurant: "Domino's Pizza",
      item: "Chicken Dominator",
      size: "Large",
      crust: "Pan",
      veg: false,
      rating: 4.6,
      base: 589,
      delivery: 0,
      taxes: 35,
      packaging: 20,
      discount: 180,
      etaMin: 26,
      etaMax: 36,
      offers: ["₹180 off", "Free delivery"],
      tags: ["pizza", "non-veg", "chicken"],
      link: "https://www.dominos.co.in/menu/chicken-dominator"
    },
    {
      restaurant: "Domino's Pizza",
      item: "Veggie Paradise",
      size: "Medium",
      crust: "Thin Crust",
      veg: true,
      rating: 4.1,
      base: 299,
      delivery: 0,
      taxes: 18,
      packaging: 12,
      discount: 60,
      etaMin: 21,
      etaMax: 29,
      offers: ["20% off", "Free delivery"],
      tags: ["pizza", "veg", "veggie"],
      link: "https://www.dominos.co.in/menu/veggie-paradise"
    }
  ],

  pizzahut: [
    {
      restaurant: "Pizza Hut",
      item: "Margherita",
      size: "Medium",
      crust: "Pan",
      veg: true,
      rating: 4.0,
      base: 259,
      delivery: 25,
      taxes: 16,
      packaging: 12,
      discount: 70,
      etaMin: 32,
      etaMax: 42,
      offers: ["Flat 40% off"],
      tags: ["pizza", "veg", "cheese", "margherita"],
      link: "https://www.pizzahut.co.in/menu/margherita"
    },
    {
      restaurant: "Pizza Hut",
      item: "Chicken Supreme",
      size: "Large",
      crust: "Cheese Burst",
      veg: false,
      rating: 4.3,
      base: 599,
      delivery: 0,
      taxes: 36,
      packaging: 20,
      discount: 200,
      etaMin: 36,
      etaMax: 48,
      offers: ["₹200 off", "Free delivery above ₹499"],
      tags: ["pizza", "non-veg", "chicken", "supreme"],
      link: "https://www.pizzahut.co.in/menu/chicken-supreme"
    },
    {
      restaurant: "Pizza Hut",
      item: "Veggie Lover's",
      size: "Regular",
      crust: "Thin Crust",
      veg: true,
      rating: 3.9,
      base: 189,
      delivery: 30,
      taxes: 13,
      packaging: 10,
      discount: 30,
      etaMin: 27,
      etaMax: 37,
      offers: ["₹30 off"],
      tags: ["pizza", "veg", "veggie"],
      link: "https://www.pizzahut.co.in/menu/veggie-lovers"
    },
    {
      restaurant: "Pizza Hut",
      item: "Pepper Barbecue Chicken",
      size: "Medium",
      crust: "Hand Tossed",
      veg: false,
      rating: 4.2,
      base: 369,
      delivery: 20,
      taxes: 22,
      packaging: 15,
      discount: 90,
      etaMin: 30,
      etaMax: 40,
      offers: ["25% off"],
      tags: ["pizza", "non-veg", "bbq", "chicken"],
      link: "https://www.pizzahut.co.in/menu/pepper-bbq-chicken"
    }
  ],

  // McDonald's intentionally returns no items — this demonstrates the
  // "no matching items on this app" state in the results view.
  mcdonalds: []
};

// ==== 3. PROVIDER ADAPTERS ====
// Each adapter has: id, name, color, logo (single letter), latency (ms,
// used for the searching-view animation) and an async search() method.
//
// To connect a real backend, replace the body of search() — keep the
// same return shape (array of raw items, see SAMPLE_DATA above).

const PROVIDERS = {
  swiggy: {
    id: 'swiggy',
    name: 'Swiggy',
    color: '#FC8019',
    logo: 'S',
    latency: 1450,
    async search(query, ctx) {
      // REAL IMPLEMENTATION:
      // const r = await fetch(`/api/swiggy/search?q=${encodeURIComponent(query)}&lat=${ctx.lat}&lng=${ctx.lng}`);
      // if (!r.ok) throw new Error('Swiggy search failed');
      // return (await r.json()).items;
      return SAMPLE_DATA.swiggy;
    }
  },

  zomato: {
    id: 'zomato',
    name: 'Zomato',
    color: '#E23744',
    logo: 'Z',
    latency: 1200,
    async search(query, ctx) {
      // REAL IMPLEMENTATION:
      // const r = await fetch(`/api/zomato/search?q=${encodeURIComponent(query)}&lat=${ctx.lat}&lng=${ctx.lng}`);
      // if (!r.ok) throw new Error('Zomato search failed');
      // return (await r.json()).items;
      return SAMPLE_DATA.zomato;
    }
  },

  dominos: {
    id: 'dominos',
    name: "Domino's",
    color: '#006491',
    logo: 'D',
    latency: 900,
    async search(query, ctx) {
      // REAL IMPLEMENTATION:
      // const r = await fetch(`/api/dominos/search?q=${encodeURIComponent(query)}&pincode=${ctx.pincode}`);
      // if (!r.ok) throw new Error("Domino's search failed");
      // return (await r.json()).items;
      return SAMPLE_DATA.dominos;
    }
  },

  pizzahut: {
    id: 'pizzahut',
    name: 'Pizza Hut',
    color: '#EE3831',
    logo: 'P',
    latency: 1700,
    async search(query, ctx) {
      // REAL IMPLEMENTATION:
      // const r = await fetch(`/api/pizzahut/search?q=${encodeURIComponent(query)}&pincode=${ctx.pincode}`);
      // if (!r.ok) throw new Error('Pizza Hut search failed');
      // return (await r.json()).items;
      return SAMPLE_DATA.pizzahut;
    }
  },

  mcdonalds: {
    id: 'mcdonalds',
    name: "McDonald's",
    color: '#FFC72C',
    logo: 'M',
    latency: 600,
    async search(query, ctx) {
      // REAL IMPLEMENTATION:
      // const r = await fetch(`/api/mcdonalds/search?q=${encodeURIComponent(query)}&pincode=${ctx.pincode}`);
      // if (!r.ok) throw new Error("McDonald's search failed");
      // return (await r.json()).items;
      return SAMPLE_DATA.mcdonalds; // intentionally empty
    }
  }
};
