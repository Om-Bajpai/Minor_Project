(function(){
  const $ = (sel, ctx) => (ctx||document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx||document).querySelectorAll(sel));

  // ---- ticker content (duplicated for seamless loop) ----
  const platforms = [
    {n:'Swiggy', c:'var(--swiggy)'}, {n:'Zomato', c:'var(--zomato)'},
    {n:"Domino's", c:'var(--dominos)'}, {n:'Pizza Hut', c:'var(--pizzahut)'}, {n:"McDonald's", c:'var(--mcdonalds)'}
  ];
  const track = $('#tickerTrack');
  for(let r=0;r<2;r++){
    platforms.forEach(p=>{
      const item = document.createElement('span');
      item.className='ticker-item';
      item.innerHTML = `<span class="dot" style="background:${p.c}"></span>${p.n} — checked live`;
      track.appendChild(item);
    });
  }

  // ---- state / page flow ----
  const queryInput = $('#query');
  const searchStall = $('.search-stall');
  const suggestionsBox = document.createElement('div');
  suggestionsBox.id = 'searchSuggestions';
  suggestionsBox.className = 'search-suggestions';
  suggestionsBox.setAttribute('role', 'listbox');
  suggestionsBox.hidden = true;
  searchStall.insertAdjacentElement('afterend', suggestionsBox);
  let suggestionItems = [];
  let activeSuggestion = -1;
  let lastParsedSearch = null;
  let suggestionTimer = null;
  let suggestionRequest = null;
  const heroSection = $('#stage-hero');
  const filtersSection = $('#stage-filters');
  const scanSection = $('#stage-scan');
  const redirectStage = $('#stage-redirect');
  const stages = [heroSection, filtersSection, scanSection, redirectStage];

  function showStage(nextStage, {scroll = true} = {}){
    stages.forEach(stage => {
      if(stage !== nextStage) stage.classList.remove('active');
    });
    // Let the browser commit the hidden state before starting the entrance animation.
    requestAnimationFrame(() => {
      nextStage.classList.add('active');
      if(scroll) window.scrollTo({top:0, behavior:'auto'});
    });
  }

  function revealFilters(parsed){
    const q = queryInput.value.trim() || 'pizza';
    $('#filterQueryLabel').textContent = q;
    $('#scanQueryLabel').textContent = q;
    rebuildTypeChips(q, parsed || lastParsedSearch);
  }

  async function understandSearch(q){
    try{
      const res = await fetch('/api/suggestions?q=' + encodeURIComponent(q), { cache: 'no-store' });
      if(!res.ok) throw new Error('Suggestion request failed');
      return await res.json();
    }catch(err){
      return { ok:false, parsed:null, suggestions:[] };
    }
  }

  async function goToFilters(){
    const q = queryInput.value.trim();
    if(!q){
      queryInput.focus();
      queryInput.classList.remove('input-error');
      void queryInput.offsetWidth;
      queryInput.classList.add('input-error');
      return;
    }
    hideSuggestions();
    rebuildTypeChips(q);
    const understood = await understandSearch(q);
    lastParsedSearch = understood.parsed || null;
    revealFilters(lastParsedSearch);
    showStage(filtersSection);
  }

  function hideSuggestions(){
    suggestionsBox.hidden = true;
    suggestionsBox.innerHTML = '';
    suggestionItems = [];
    activeSuggestion = -1;
  }

  function chooseSuggestion(item){
    if(!item) return;
    queryInput.value = item.text;
    hideSuggestions();
    goToFilters();
  }

  function renderSuggestions(items){
    suggestionItems = items || [];
    activeSuggestion = -1;
    suggestionsBox.innerHTML = '';
    if(!suggestionItems.length){
      hideSuggestions();
      return;
    }
    suggestionItems.forEach((item, index)=>{
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'search-suggestion';
      button.setAttribute('role', 'option');
      button.dataset.index = String(index);
      const icon = item.type === 'food' ? '🍽️' : item.type === 'variant' ? '✨' : '🔎';
      button.innerHTML = `<span class="suggestion-icon">${icon}</span><span><strong>${item.text}</strong><small>${item.type === 'food' ? 'Food item' : item.type === 'variant' ? 'Food variation' : 'Search'}</small></span>`;
      button.addEventListener('mousedown', (e)=>e.preventDefault());
      button.addEventListener('click', ()=>chooseSuggestion(item));
      suggestionsBox.appendChild(button);
    });
    suggestionsBox.hidden = false;
  }

  async function updateSuggestions(){
    const q = queryInput.value.trim();
    if(!q){ hideSuggestions(); return; }
    if(suggestionRequest) suggestionRequest.abort();
    suggestionRequest = new AbortController();
    try{
      const res = await fetch('/api/suggestions?q=' + encodeURIComponent(q), {
        cache: 'no-store', signal: suggestionRequest.signal
      });
      if(!res.ok) throw new Error('Suggestion request failed');
      const data = await res.json();
      renderSuggestions(data.suggestions || []);
    }catch(err){
      if(err.name !== 'AbortError') hideSuggestions();
    }
  }

  queryInput.addEventListener('input', ()=>{
    clearTimeout(suggestionTimer);
    suggestionTimer = setTimeout(updateSuggestions, 120);
  });

  queryInput.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowDown' && suggestionItems.length){
      e.preventDefault();
      activeSuggestion = (activeSuggestion + 1) % suggestionItems.length;
      $$('.search-suggestion', suggestionsBox).forEach((el, i)=>el.classList.toggle('active', i === activeSuggestion));
      return;
    }
    if(e.key === 'ArrowUp' && suggestionItems.length){
      e.preventDefault();
      activeSuggestion = (activeSuggestion - 1 + suggestionItems.length) % suggestionItems.length;
      $$('.search-suggestion', suggestionsBox).forEach((el, i)=>el.classList.toggle('active', i === activeSuggestion));
      return;
    }
    if(e.key === 'Escape'){ hideSuggestions(); return; }
    if(e.key === 'Enter'){
      if(activeSuggestion >= 0 && suggestionItems[activeSuggestion]){
        e.preventDefault();
        chooseSuggestion(suggestionItems[activeSuggestion]);
      } else {
        goToFilters();
      }
    }
  });

  document.addEventListener('click', (e)=>{
    if(!searchStall.contains(e.target) && !suggestionsBox.contains(e.target)) hideSuggestions();
  });

  $$('.quick-chip').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      queryInput.value = btn.dataset.fill;
      goToFilters();
    });
  });

  // ---- filter widgets ----
  const priceRange = $('#priceRange');
  const priceVal = $('#priceVal');
  priceRange.addEventListener('input', ()=>{ priceVal.textContent = '₹'+priceRange.value; });

  // ---- dish-aware food type + flavour filters ----
  // Every searchable food has its own meaningful variants. There are no
  // generic "Chef's Special / Combo / Family Pack" fallbacks.
  const dishTypes = {
    pizza: {
      label: 'pizza',
      types: ['Margherita', 'Farmhouse', 'Peppy Paneer', 'BBQ Chicken', 'Cheese Burst', 'Thin Crust', 'Stuffed Crust'],
      flavors: ['Cheesy', 'Spicy', 'Smoky BBQ', 'Garlic', 'Tandoori', 'Herby']
    },
    biryani: {
      label: 'biryani',
      types: ['Chicken Biryani', 'Mutton Biryani', 'Veg Biryani', 'Egg Biryani', 'Hyderabadi Dum', 'Lucknowi', 'Kolkata'],
      flavors: ['Spicy', 'Aromatic', 'Smoky', 'Saffron', 'Minty', 'Mild']
    },
    burger: {
      label: 'burger',
      types: ['Classic Veg', 'Chicken Burger', 'Zinger', 'Cheese Burger', 'Double Patty', 'Paneer Tikka', 'Crispy Chicken'],
      flavors: ['Cheesy', 'Spicy', 'Smoky', 'Peri Peri', 'BBQ', 'Tangy']
    },
    momo: {
      label: 'momos',
      types: ['Steamed Veg', 'Steamed Chicken', 'Fried Momos', 'Tandoori Momos', 'Kurkure Momos', 'Paneer Momos', 'Jhol Momos'],
      flavors: ['Spicy', 'Cheesy', 'Garlic', 'Schezwan', 'Tandoori', 'Tangy']
    },
    kebab: {
      label: 'kebab',
      types: ['Seekh Kebab', 'Chicken Tikka', 'Reshmi Kebab', 'Paneer Kebab', 'Galouti Kebab', 'Shami Kebab', 'Tangdi Kebab'],
      flavors: ['Smoky', 'Spicy', 'Creamy', 'Malai', 'Tandoori', 'Herby']
    },
    icecream: {
      label: 'ice cream',
      aliases: ['ice cream', 'icecream', 'ice-cream'],
      types: ['Cup', 'Cone', 'Sundae', 'Ice Cream Sandwich', 'Ice Cream Roll', 'Kulfi', 'Soft Serve'],
      flavors: ['Vanilla', 'Chocolate', 'Strawberry', 'Mango', 'Butterscotch', 'Pista', 'Black Currant', 'Cookies & Cream']
    },
    softdrink: {
      label: 'soft drink',
      aliases: ['soft drink', 'softdrink', 'cold drink', 'soda', 'fizzy drink'],
      types: ['Cola', 'Lemon-Lime', 'Orange', 'Ginger Ale', 'Tonic', 'Club Soda', 'Sparkling Water'],
      flavors: ['Classic', 'Lemon', 'Orange', 'Ginger', 'Berry', 'Mango', 'Apple', 'Zero Sugar']
    },
    ramen: {
      label: 'ramen',
      types: ['Shoyu Ramen', 'Miso Ramen', 'Tonkotsu Ramen', 'Shio Ramen', 'Tantanmen', 'Spicy Ramen', 'Veg Ramen'],
      flavors: ['Spicy', 'Garlic', 'Sesame', 'Umami', 'Miso', 'Smoky', 'Creamy']
    },
    poha: {
      label: 'poha',
      types: ['Kanda Poha', 'Indori Poha', 'Batata Poha', 'Tari Poha', 'Dadpe Poha', 'Nagpuri Poha'],
      flavors: ['Lemon', 'Spicy', 'Peanut', 'Coriander', 'Sweet & Tangy', 'Extra Masala']
    },
    pavbhaji: {
      label: 'pav bhaji',
      aliases: ['pav bhaji', 'pavbhaji'],
      types: ['Mumbai Pav Bhaji', 'Butter Pav Bhaji', 'Cheese Pav Bhaji', 'Khada Pav Bhaji', 'Jain Pav Bhaji', 'Masala Pav'],
      flavors: ['Buttery', 'Spicy', 'Tangy', 'Garlicky', 'Cheesy', 'Extra Masala']
    },
    cholebhature: {
      label: 'chole bhature',
      aliases: ['chole bhature', 'cholebhature', 'chhole bhature'],
      types: ['Punjabi Chole Bhature', 'Amritsari', 'Pindi Chole', 'Masala Bhature', 'Cheese Bhature', 'Mini Bhature'],
      flavors: ['Spicy', 'Tangy', 'Masala', 'Buttery', 'Amritsari', 'Mild']
    },
    dosa: {
      label: 'dosa',
      types: ['Plain Dosa', 'Masala Dosa', 'Mysore Masala', 'Rava Dosa', 'Cheese Dosa', 'Set Dosa', 'Paper Dosa'],
      flavors: ['Crispy', 'Spicy', 'Cheesy', 'Masala', 'Ghee Roasted', 'Tangy']
    },
    pasta: {
      label: 'pasta',
      types: ['Penne', 'Spaghetti', 'Fusilli', 'Macaroni', 'Lasagna', 'Ravioli', 'Fettuccine'],
      flavors: ['Arrabbiata', 'Alfredo', 'Pesto', 'Aglio e Olio', 'Cheesy', 'Spicy']
    },
    noodles: {
      label: 'noodles',
      types: ['Hakka Noodles', 'Chow Mein', 'Schezwan Noodles', 'Chilli Garlic Noodles', 'Singapore Noodles', 'Veg Noodles', 'Chicken Noodles'],
      flavors: ['Spicy', 'Garlic', 'Schezwan', 'Smoky', 'Tangy', 'Chilli']
    },
    sandwich: {
      label: 'sandwich',
      types: ['Veg Grilled', 'Cheese Sandwich', 'Club Sandwich', 'Paneer Sandwich', 'Chicken Sandwich', 'Sub', 'Open Sandwich'],
      flavors: ['Cheesy', 'Spicy', 'Smoky', 'Minty', 'Tangy', 'Creamy']
    },
    fries: {
      label: 'fries',
      types: ['Classic Fries', 'Peri Peri Fries', 'Cheese Fries', 'Masala Fries', 'Loaded Fries', 'Curly Fries', 'Wedges'],
      flavors: ['Salty', 'Spicy', 'Cheesy', 'Peri Peri', 'Masala', 'Garlic']
    },
    cake: {
      label: 'cake',
      types: ['Chocolate Cake', 'Black Forest', 'Red Velvet', 'Butterscotch Cake', 'Pineapple Cake', 'Cheesecake', 'Photo Cake'],
      flavors: ['Chocolate', 'Vanilla', 'Strawberry', 'Butterscotch', 'Coffee', 'Hazelnut', 'Mango']
    },
    chai: {
      label: 'chai',
      types: ['Masala Chai', 'Ginger Tea', 'Cardamom Tea', 'Cutting Chai', 'Kulhad Chai', 'Lemon Tea'],
      flavors: ['Masala', 'Ginger', 'Cardamom', 'Lemon', 'Elaichi', 'Strong']
    },
    coffee: {
      label: 'coffee',
      types: ['Espresso', 'Americano', 'Cappuccino', 'Latte', 'Mocha', 'Cold Coffee', 'Frappé'],
      flavors: ['Classic', 'Chocolate', 'Caramel', 'Hazelnut', 'Vanilla', 'Mocha']
    },
    thali: {
      label: 'thali',
      types: ['North Indian Thali', 'South Indian Thali', 'Punjabi Thali', 'Gujarati Thali', 'Rajasthani Thali', 'Jain Thali'],
      flavors: ['Spicy', 'Mild', 'Tangy', 'Buttery', 'Traditional', 'Sweet & Savoury']
    }
  };

  function normalizeDishKey(rawQuery){
    const q = String(rawQuery || '').toLowerCase().trim();
    return Object.keys(dishTypes).find(key => {
      const d = dishTypes[key];
      return q.includes(key) || (d.aliases || []).some(alias => q.includes(alias));
    }) || null;
  }

  function detectDish(rawQuery){
    const key = normalizeDishKey(rawQuery);
    if(key) {
      const d = dishTypes[key];
      return {
        key,
        label: d.label,
        types: d.types,
        flavors: d.flavors
      };
    }

    // For an unknown food, derive useful type/flavour chips from the query
    // instead of showing generic promotional filters.
    const cleanQuery = String(rawQuery || '').trim() || 'dish';
    return {
      key: null,
      label: cleanQuery.toLowerCase(),
      types: ['Veg', 'Chicken', 'Mutton', 'Egg', 'Paneer', 'Fried', 'Grilled'],
      flavors: ['Spicy', 'Mild', 'Tangy', 'Smoky', 'Cheesy', 'Garlic']
    };
  }

  const typeChipsEl = $('#typeChips');
  const typeLabelEl = $('#typeLabel');
  const flavorChipsEl = $('#flavorChips');
  const flavorLabelEl = $('#flavorLabel');

  function renderFilterChips(container, options){
    container.innerHTML = '';
    options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      btn.dataset.value = opt;
      btn.textContent = opt;
      container.appendChild(btn);
    });
  }

  function rebuildTypeChips(rawQuery, parsed){
    const dish = detectDish(rawQuery);
    typeLabelEl.textContent = 'Food types for ' + dish.label;
    flavorLabelEl.textContent = 'Flavours for ' + dish.label;
    renderFilterChips(typeChipsEl, dish.types);
    renderFilterChips(flavorChipsEl, dish.flavors);
    applyParsedFilters(parsed);
  }

  function applyParsedFilters(parsed){
    if(!parsed) return;

    const variantTerms = (parsed.variantTerms || []).map(v => String(v).toLowerCase());
    const flavourTerms = (parsed.flavourTerms || []).map(v => String(v).toLowerCase());

    function matches(text, terms){
      const value = String(text || '').toLowerCase();
      return terms.some(term => value.includes(term) || term.includes(value));
    }

    const typeButtons = $$('.chip', typeChipsEl);
    const flavorButtons = $$('.chip', flavorChipsEl);

    // If the query explicitly specifies a variant, clear the default first
    // chip and select only the relevant existing chips. Otherwise preserve
    // the project's original first-chip default.
    if(variantTerms.length){
      typeButtons.forEach(btn => btn.setAttribute('aria-pressed', matches(btn.dataset.value, variantTerms) ? 'true' : 'false'));
    }
    if(flavourTerms.length){
      flavorButtons.forEach(btn => btn.setAttribute('aria-pressed', matches(btn.dataset.value, flavourTerms) ? 'true' : 'false'));
    }

    // An explicit query price becomes the starting price cap, while still
    // remaining editable by the user on the existing slider.
    if(Number.isFinite(Number(parsed.priceLimit))){
      const value = Math.min(Number(priceRange.max), Math.max(Number(priceRange.min), Number(parsed.priceLimit)));
      priceRange.value = String(value);
      priceVal.textContent = '₹' + value;
    }
  }

  function selectedChipValues(container){
    return $$('.chip[aria-pressed="true"]', container).map(chip => chip.dataset.value);
  }

  [typeChipsEl, flavorChipsEl].forEach(container => {
    container.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if(!chip) return;
      const pressed = chip.getAttribute('aria-pressed') === 'true';
      chip.setAttribute('aria-pressed', String(!pressed));
    });
  });

  // ---- talking to the real backend ----
  const COLORS = {
    swiggy: 'var(--swiggy)', zomato: 'var(--zomato)', dominos: 'var(--dominos)',
    pizzahut: 'var(--pizzahut)', mcdonalds: 'var(--mcdonalds)'
  };

  function selectedPlatformKeys(){
    return $$('#platformToggles input[type=checkbox]:checked').map(cb => cb.dataset.platform);
  }

  async function fetchDeal(query, filters){
    const res = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, filters })
    });
    if(!res.ok) throw new Error('Server responded with ' + res.status);
    return res.json();
  }

  function buildBars(container, data, valueKey, suffix){
    container.innerHTML = '';
    const maxVal = Math.max(...data.map(d => d[valueKey])) * 1.15;
    data.forEach(d=>{
      const color = COLORS[d.key] || 'var(--mango)';
      const row = document.createElement('div');
      row.className = 'bar-row';
      const val = d[valueKey];
      row.innerHTML = `
        <span class="bar-label">${d.label}</span>
        <span class="bar-track"><span class="bar-fill" style="background:${color}"></span></span>
        <span class="bar-val">${suffix==='min' ? val+' min' : '₹'+val}</span>
      `;
      container.appendChild(row);
      requestAnimationFrame(()=>{
        setTimeout(()=>{
          const fill = row.querySelector('.bar-fill');
          fill.style.width = Math.round((val/maxVal)*100) + '%';
        }, 60);
      });
    });
  }

  const statuses = [
    'Peeking into Swiggy\u2019s cart…',
    'Haggling for coupons on Zomato…',
    'Checking Domino\u2019s ovens…',
    'Asking Pizza Hut about combo offers…',
    'Checking McDelivery wait times…',
    'Cross-checking delivery windows…',
    'Counting the rupees you\u2019ll save…'
  ];

  let scanTimers = [];
  function clearScanTimers(){ scanTimers.forEach(t=>clearInterval(t) || clearTimeout(t)); scanTimers = []; }

  const ringProgress = $('#ringProgress');
  const ringNum = $('#ringNum');
  const statusLine = $('#statusLine');
  const winnerCard = $('#winnerCard');
  const scanAnim = $('#scanAnim');
  const confetti = $('#confetti');
  const redirectBanner = $('#redirectBanner');
  const countdownNum = $('#countdownNum');

  const CIRC = 169.6;

  async function startHunt(){
    showStage(scanSection);
    scanAnim.style.display = 'block';
    winnerCard.classList.remove('show');
    $('#scanErrorCard').classList.remove('show');
    confetti.classList.remove('go');
    redirectBanner.classList.remove('show');
    redirectStage.classList.remove('active');
    $('#statDelivery').classList.remove('show');
    $('#statPrice').classList.remove('show');
    $('#statSaved').classList.remove('show');
    window.scrollTo({top:0, behavior:'auto'});

    ringProgress.style.transition = 'none';
    ringProgress.style.strokeDashoffset = CIRC;
    void ringProgress.offsetWidth;
    ringProgress.style.transition = `stroke-dashoffset 10s linear`;
    requestAnimationFrame(()=> ringProgress.style.strokeDashoffset = 0);

    let secondsLeft = 10;
    ringNum.textContent = secondsLeft;
    const secTimer = setInterval(()=>{
      secondsLeft = Math.max(0, secondsLeft-1);
      ringNum.textContent = secondsLeft;
      if(secondsLeft===0) clearInterval(secTimer);
    }, 1000);
    scanTimers.push(secTimer);

    let statusIdx = 0;
    statusLine.textContent = statuses[0];
    const statusTimer = setInterval(()=>{
      statusIdx = (statusIdx+1) % statuses.length;
      statusLine.style.opacity = 0;
      setTimeout(()=>{ statusLine.textContent = statuses[statusIdx]; statusLine.style.opacity = 1; }, 150);
    }, 1400);
    scanTimers.push(statusTimer);
    statusLine.style.transition = 'opacity .15s ease';

    const query = queryInput.value.trim() || 'pizza';
    const filters = {
      platforms: selectedPlatformKeys(),
      maxPrice: Number($('#priceRange').value),
      deliveryTime: $('#deliveryTime').value,
      foodTypes: selectedChipValues(typeChipsEl),
      flavours: selectedChipValues(flavorChipsEl)
    };

    let dealData;
    try{
      dealData = await fetchDeal(query, filters);
    }catch(err){
      dealData = { ok:false, reason:'network', detail: String(err && err.message || err) };
    }

    if(!dealData.ok){
      clearScanTimers();
      showScanError(dealData);
      return;
    }

    scanTimers.push(setTimeout(()=>{
      buildBars($('#deliveryBars'), dealData.results, 'mins', 'min');
      $('#statDelivery').classList.add('show');
    }, 2200));

    scanTimers.push(setTimeout(()=>{
      buildBars($('#priceBars'), dealData.results, 'price', 'price');
      $('#statPrice').classList.add('show');
      $('#saveRupees').textContent = '₹' + dealData.savingsRupees;
      $('#saveMinutes').textContent = '~' + dealData.timeSavedMin + ' min';
    }, 5200));

    scanTimers.push(setTimeout(()=>{
      $('#statSaved').classList.add('show');
    }, 8200));

    scanTimers.push(setTimeout(()=> revealWinner(dealData), 10000));
  }

  function showScanError(dealData){
    scanAnim.style.display = 'none';
    const isNoMatch = dealData.reason === 'no-match';
    $('#errorTitle').textContent = isNoMatch ? 'No deals matched your filters' : "Couldn't reach the bazaar backend";
    $('#errorSub').textContent = isNoMatch
      ? 'Try raising the price cap, allowing more delivery time, or picking another platform.'
      : 'Make sure the server is running (node server.js) and try again.';
    $('#scanErrorCard').classList.add('show');
  }

  function spawnConfetti(){
    confetti.innerHTML = '';
    const colors = ['var(--chili)','var(--mango)','var(--curry-light)','#fff'];
    for(let i=0;i<20;i++){
      const s = document.createElement('span');
      s.style.left = Math.random()*100+'%';
      s.style.background = colors[i%colors.length];
      s.style.animationDelay = (Math.random()*0.3)+'s';
      s.style.top = (-10 - Math.random()*30)+'px';
      confetti.appendChild(s);
    }
    confetti.classList.add('go');
  }

  function fillWinnerCard(winner, dishLabel){
    $('#ticketDot').style.background = winner.color;
    $('#ticketPlatformName').textContent = winner.label;
    $('#ticketPrice').textContent = winner.price;
    $('#ticketWas').textContent = winner.was;
    const off = Math.round((1 - winner.price/winner.was) * 100);
    $('#ticketDiscount').textContent = off + '% off on ' + winner.label;
    $('#ticketMins').textContent = winner.mins + ' min';
    $('#ticketItem').textContent = dishLabel;
    $('#ticketSaved').textContent = '₹' + (winner.was - winner.price) + ' vs full price';
    $('#dealLink').href = winner.url;
  }

  let lastWinner = null;

  function revealWinner(dealData){
    clearInterval(scanTimers[0]);
    const winner = Object.assign({}, dealData.winner, { color: COLORS[dealData.winner.key] || 'var(--mango)' });
    lastWinner = winner;
    const baseDish = queryInput.value.trim() || 'pizza';
    const chosenTypes = selectedChipValues(typeChipsEl);
    const chosenFlavours = selectedChipValues(flavorChipsEl);
    const variantLabel = [
      baseDish,
      chosenTypes.length ? chosenTypes.join(', ') : '',
      chosenFlavours.length ? chosenFlavours.join(' + ') : ''
    ].filter(Boolean).join(' · ');
    fillWinnerCard(winner, variantLabel);
    scanAnim.style.display = 'none';
    winnerCard.classList.add('show');
    spawnConfetti();
    startRedirectCountdown(winner);
  }

  function startRedirectCountdown(winner){
    $('#redirectPlatformName').textContent = winner.label;
    redirectBanner.classList.add('show');
    let n = 3;
    countdownNum.textContent = n;
    const t = setInterval(()=>{
      n -= 1;
      if(n<=0){
        clearInterval(t);
        goToRedirectStage(winner);
      } else {
        countdownNum.textContent = n;
      }
    }, 1000);
    scanTimers.push(t);
  }

  function goToRedirectStage(winner){
    $('#arriveBadge').style.background = winner.color;
    $('#arriveBadge').textContent = winner.label[0];
    $('#arrivePlatformName').textContent = winner.label;
    $('#manualRedirectBtn').href = winner.url;
    $('#protoNote').textContent = 'Prototype demo — this sends you to ' + winner.label + '\u2019s real homepage. The price shown earlier is illustrative, not a live deal.';

    showStage(redirectStage);

    // Auto-continue straight to the deal — same tab, no extra click needed.
    scanTimers.push(setTimeout(()=>{ window.location.href = winner.url; }, 900));
  }

  function resetAll(){
    clearScanTimers();
    showStage(heroSection, {scroll:false});
    queryInput.value = '';
    lastParsedSearch = null;
    hideSuggestions();
    queryInput.focus();
    window.scrollTo({top:0, behavior:'auto'});
  }

  $('#huntBtn').addEventListener('click', goToFilters);
  // Deep link from Nova.bot / other pages: /foodnova.html?q=pizza starts the hunt
  (function(){ const pq=new URLSearchParams(location.search).get('q'); if(pq){ queryInput.value=pq.slice(0,60); goToFilters(); } })();
  $('#confirmFiltersBtn').addEventListener('click', startHunt);
  $('#backToSearchBtn').addEventListener('click', ()=>{
    clearScanTimers();
    showStage(heroSection);
    queryInput.focus();
  });
  $('#errorBackBtn').addEventListener('click', ()=>{
    clearScanTimers();
    revealFilters();
    showStage(filtersSection);
  });
  $('#cancelScan').addEventListener('click', ()=>{
    clearScanTimers();
    revealFilters();
    showStage(filtersSection);
  });
  $('#stayHereBtn').addEventListener('click', ()=>{
    clearScanTimers();
    redirectBanner.classList.remove('show');
  });
  $('#huntAgainBtn').addEventListener('click', resetAll);

})();
