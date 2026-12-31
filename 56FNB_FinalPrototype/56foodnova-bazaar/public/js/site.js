(function(){
  const $ = (sel, ctx) => (ctx||document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx||document).querySelectorAll(sel));
  const currentPage = location.pathname === '/' || location.pathname === '/index.html' ? 'home'
    : location.pathname.includes('marketplace') ? 'marketplace'
    : location.pathname.includes('foodnova') ? 'foodnova'
    : location.pathname.includes('chatbot') ? 'chatbot'
    : location.pathname.includes('track-order') ? 'trackorder' : 'home';

  // Internal page links: real URLs now replace the old single-page section switching.
  $$('[data-href]').forEach(el => el.addEventListener('click', () => { location.href = el.dataset.href; }));

  // Mobile hamburger menu
  const navToggle=$('#navToggle'), navLinksEl=$('#navLinks');
  if(navToggle && navLinksEl){ navToggle.addEventListener('click',()=>{
    const open=navLinksEl.classList.toggle('open'); navToggle.setAttribute('aria-expanded',String(open));
  }); }
  $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>navLinksEl&&navLinksEl.classList.remove('open')));

  // Theme
  const THEME_KEY='fnb-theme', htmlEl=document.documentElement, themeToggle=$('#themeToggle'), themeIcon=$('#themeIcon');
  function applyTheme(theme){ htmlEl.setAttribute('data-theme',theme); if(themeIcon) themeIcon.textContent=theme==='dark'?'🌙':'☀️'; try{localStorage.setItem(THEME_KEY,theme)}catch(e){} }
  let savedTheme=null; try{savedTheme=localStorage.getItem(THEME_KEY)}catch(e){} applyTheme(savedTheme==='light'?'light':'dark');
  if(themeToggle) themeToggle.addEventListener('click',()=>applyTheme(htmlEl.getAttribute('data-theme')==='dark'?'light':'dark'));

  // "Bazaar" in the logo cycles through languages of India (only that word changes)
  (function(){
    const ems=$$('.nav-logo em'); if(!ems.length) return;
    const LANGS=[
      {t:'Bazaar',  l:'en', n:'English',   f:null},
      {t:'बाज़ार',   l:'hi', n:'Hindi',     f:'Noto Sans Devanagari'},
      {t:'বাজার',   l:'bn', n:'Bengali',   f:'Noto Sans Bengali'},
      {t:'பஜார்',   l:'ta', n:'Tamil',     f:'Noto Sans Tamil'},
      {t:'బజార్',    l:'te', n:'Telugu',    f:'Noto Sans Telugu'},
      {t:'બજાર',    l:'gu', n:'Gujarati',  f:'Noto Sans Gujarati'},
      {t:'ಬಜಾರ್',   l:'kn', n:'Kannada',   f:'Noto Sans Kannada'},
      {t:'ബസാർ',   l:'ml', n:'Malayalam', f:'Noto Sans Malayalam'},
      {t:'ਬਾਜ਼ਾਰ',  l:'pa', n:'Punjabi',   f:'Noto Sans Gurmukhi'},
      {t:'बाजार',   l:'mr', n:'Marathi',   f:'Noto Sans Devanagari'},
      {t:'ବଜାର',    l:'or', n:'Odia',      f:'Noto Sans Oriya'},
      {t:'بازار',   l:'ur', n:'Urdu',      f:'Noto Nastaliq Urdu'}
    ];
    // fonts for the Indic scripts + styles (injected once so no HTML needs editing)
    const fam=[...new Set(LANGS.map(x=>x.f).filter(Boolean))].map(f=>'family='+f.replace(/ /g,'+')+':wght@700').join('&');
    const lk=document.createElement('link'); lk.rel='stylesheet'; lk.href='https://fonts.googleapis.com/css2?'+fam+'&display=swap'; document.head.appendChild(lk);
    const st=document.createElement('style');
    st.textContent='.nav-logo em[data-lang]{display:inline-block;transition:opacity .28s ease,transform .28s ease,filter .28s ease}'
      +'.nav-logo em.bz-out{opacity:0;transform:translateY(-6px);filter:blur(3px)}'
      +LANGS.filter(x=>x.f).map(x=>'.nav-logo em[data-lang="'+x.l+'"]{font-family:"'+x.f+'",sans-serif;font-style:normal;font-weight:700}').join('')
      +'.nav-logo em[data-lang="ur"]{line-height:1.6}';
    document.head.appendChild(st);
    // the link keeps a stable accessible name while the visible word changes
    ems.forEach(em=>{ em.dataset.lang='en'; em.setAttribute('aria-hidden','true'); const a=em.closest('.nav-logo'); if(a&&!a.getAttribute('aria-label')) a.setAttribute('aria-label','FoodNova Bazaar'); });
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i=0;
    function swap(){
      if(document.hidden) return;
      i=(i+1)%LANGS.length; const L=LANGS[i];
      ems.forEach(em=>em.classList.add('bz-out'));
      setTimeout(()=>{ ems.forEach(em=>{ em.textContent=L.t; em.setAttribute('lang',L.l); em.dataset.lang=L.l; em.title=L.n; em.classList.remove('bz-out'); }); },290);
    }
    setInterval(swap,2600);
  })();

  // Best sellers (Home)
  function dealCardHTML(item, showPrice=true, roundDiscount=false){ const discountPct=roundDiscount?Math.round(item.discountPct/10)*10:item.discountPct; return `<div class="deal-card"><div class="deal-card-media"><span class="deal-card-badge">🔥 ${discountPct}% OFF</span><span aria-hidden="true">${item.icon}</span></div><div class="deal-card-body"><span class="deal-card-platform">${item.platformLabel}</span><span class="deal-card-name">${item.name}</span><div class="deal-card-meta"><span>⭐ ${item.rating}</span><span>🚚 ${item.mins} min</span></div>${showPrice?`<div class="deal-card-price"><span class="now">₹${item.price}</span><span class="was">₹${item.was}</span></div>`:''}<a class="deal-card-btn" href="${item.url}" target="_blank" rel="noopener">🎯 Grab Deal</a></div></div>`; }
  async function loadBestSellers(){
    const row=$('#bestsellerRow'); if(!row) return;
    try{const res=await fetch('/api/bestsellers'); if(!res.ok) throw Error(); const items=await res.json(); items.sort((a,b)=>b.discountPct-a.discountPct); row.innerHTML=items.map(item=>dealCardHTML(item,false,true)).join('');}
    catch(e){row.innerHTML='<p class="empty-state">Couldn’t load Best Sellers — make sure the server is running (node server.js).</p>';}
  }
  if(currentPage==='home') loadBestSellers();

  // Marketplace
  let marketplaceCatalog=[], activeCategory='all';
  async function loadMarketplace(){
    const grid=$('#marketplaceGrid'); if(!grid) return;
    try{
      const res=await fetch('/api/marketplace');
      if(!res.ok) throw Error();
      marketplaceCatalog=await res.json();
      const chips=$('#marketplaceCategoryChips');
      const categories=['all',...new Set(marketplaceCatalog.map(i=>i.dish))];
      chips.innerHTML=categories.map(cat=>{const label=cat==='all'?'All':(marketplaceCatalog.find(i=>i.dish===cat)||{}).name||cat;return `<button type="button" class="chip" data-cat="${cat}" aria-pressed="${cat==='all'}">${label}</button>`}).join('');
      function render(){
        const q=$('#marketplaceSearch').value.trim().toLowerCase();
        const minRating=Number($('#marketplaceRating').value);
        const vegetarianOnly=$('#marketplaceVegetarian').checked;
        const filtered=marketplaceCatalog.filter(i=>
          (activeCategory==='all'||i.dish===activeCategory)&&
          (!q||i.name.toLowerCase().includes(q)||i.platformLabel.toLowerCase().includes(q))&&
          i.rating>=minRating&&
          (!vegetarianOnly||i.isVegetarian)
        );
        filtered.sort((a,b)=>$('#marketplaceSort').value==='desc'?b.price-a.price:a.price-b.price);
        grid.innerHTML=filtered.length?filtered.map(item=>dealCardHTML(item)).join(''):'<p class="empty-state">No deals match that search/filter.</p>';
      }
      chips.addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;activeCategory=c.dataset.cat;$$('.chip',chips).forEach(x=>x.setAttribute('aria-pressed',String(x===c)));render();});
      const preQ=new URLSearchParams(location.search).get('q'); if(preQ) $('#marketplaceSearch').value=preQ;
      $('#marketplaceSearch').addEventListener('input',render);
      $('#marketplaceSort').addEventListener('change',render);
      $('#marketplaceRating').addEventListener('change',render);
      $('#marketplaceVegetarian').addEventListener('change',render);
      render();
    }catch(e){grid.innerHTML='<p class="empty-state">Couldn’t load the Marketplace — make sure the server is running (node server.js).</p>';}
  }
  if(currentPage==='marketplace') loadMarketplace();

  // Track order
  const trackerSteps=$$('.tracker-step'), trackNote=$('#trackNote'), trackBtn=$('#trackOrderBtn'); let trackTimer=null;
  if(trackBtn) trackBtn.addEventListener('click',()=>{const id=$('#trackOrderId').value.trim();trackerSteps.forEach(s=>s.classList.remove('done'));if(trackTimer)clearInterval(trackTimer);if(!id){trackNote.textContent='Enter an order ID first.';return;}trackNote.textContent='Tracking order '+id+'… (simulated demo)';let step=0;trackerSteps[0].classList.add('done');trackTimer=setInterval(()=>{step++;if(step>=trackerSteps.length){clearInterval(trackTimer);trackNote.textContent='Order '+id+' delivered! (This is a prototype simulation, not a live order.)';return;}trackerSteps[step].classList.add('done');},1200);});
  if(trackBtn){const qid=new URLSearchParams(location.search).get('id');if(qid&&$('#trackOrderId')){$('#trackOrderId').value=qid;trackBtn.click();}}

  // Login opens the dedicated page; a return path sends users back after login.
  const navLoginBtn=$('#navLoginBtn'), LOGIN_KEY='fnb-demo-user';
  function setLoggedInUI(name){if(!navLoginBtn)return;navLoginBtn.textContent=name?'Hi, '+name:'Login';navLoginBtn.classList.toggle('logged-in',!!name);if(name)navLoginBtn.title='Click to log out';else navLoginBtn.removeAttribute('title');}
  let saved=null;try{saved=localStorage.getItem(LOGIN_KEY)}catch(e){} if(saved)setLoggedInUI(saved);
  if(navLoginBtn) navLoginBtn.addEventListener('click',()=>{
    let s=null;try{s=localStorage.getItem(LOGIN_KEY)}catch(e){}
    if(s){try{localStorage.removeItem(LOGIN_KEY)}catch(e){}setLoggedInUI(null);return;}
    location.href='/login.html?next='+encodeURIComponent(location.pathname+location.search);
  });
  // Keep the nav in sync if the user logs in/out in another tab
  window.addEventListener('storage',e=>{if(e.key===LOGIN_KEY)setLoggedInUI(e.newValue);});

  // =====================================================================
  // Nova.bot — smarter assistant
  //  • understands dishes (with typo tolerance), platforms, budgets & sort words
  //  • answers from the live /api/marketplace catalog and shows tappable deal cards
  //  • remembers context for follow-ups ("cheaper", "what about zomato")
  //  • detects order IDs, switches theme, handles login, hands off to FoodNova
  //  • typing indicator, saved history, input history (↑/↓), voice input, clear chat
  // =====================================================================
  /*NLU-START*/
  const NOVA = (function(){
    const PLATFORMS = [
      {key:'swiggy',   label:'Swiggy',     re:/\bswiggy\b/},
      {key:'zomato',   label:'Zomato',     re:/\bzomato\b/},
      {key:'dominos',  label:"Domino's",   re:/\bdomino/},
      {key:'pizzahut', label:'Pizza Hut',  re:/\bpizza ?hut\b/},
      {key:'mcdonalds',label:"McDonald's", re:/\bmc ?donald|\bmcd\b/}
    ];
    const DISH_ALIASES = {
      'pizza':['pizza','pizzas'], 'biryani':['biryani','biriyani','briyani','biryanis'],
      'burger':['burger','burgers'], 'sushi':['sushi'], 'momos':['momo','momos','dumpling','dumplings'],
      'pasta':['pasta','spaghetti','macaroni'], 'soft drink':['soft drink','cold drink','coke','cola','pepsi','soda','drink','drinks'],
      'fries':['fries','french fries'], 'kebab':['kebab','kebabs','kabab'], 'noodles':['noodles','chowmein'],
      'sandwich':['sandwich','sandwiches'], 'dessert':['dessert','desserts','ice cream','cake']
    };
    const STOP = new Set(['deal','deals','best','cheap','under','below','what','which','show','give','need','want','food','eat','price','offer','offers','today','near','good','find','with','from','that','this','have','more','some','fast','quick','track','order','login','theme','dark','light','help','thanks','thank','hello','menu','about','cheaper','cheapest','faster','fastest']);
    const vocab = {}; // alias -> dish key
    Object.keys(DISH_ALIASES).forEach(k => DISH_ALIASES[k].forEach(a => vocab[a] = k));
    function addDishes(keys){ keys.forEach(k => { const n = norm(String(k)); if(n && !vocab[n]){ vocab[n]=n; if(!n.endsWith('s')) vocab[n+'s']=n; } }); }

    function norm(s){ return String(s).toLowerCase().replace(/[’'`]/g,'').replace(/[^a-z0-9₹\s.<#-]/g,' ').replace(/\s+/g,' ').trim(); }
    function lev(a,b){
      const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
      let prev=Array.from({length:n+1},(_,j)=>j);
      for(let i=1;i<=m;i++){ const cur=[i]; for(let j=1;j<=n;j++){ cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1)); } prev=cur; }
      return prev[n];
    }
    function findDish(t){
      const aliases = Object.keys(vocab).sort((a,b)=>b.length-a.length);
      for(const a of aliases){ if(new RegExp('\\b'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t)) return {key:vocab[a]}; }
      for(const tok of t.split(' ')){
        if(tok.length<4 || STOP.has(tok) || /\d/.test(tok)) continue;
        let best=null,bd=9;
        for(const a of aliases){ if(a.length<4 || a.includes(' ')) continue; const d=lev(tok,a), lim=a.length<=5?1:2; if(d<=lim && d<bd){bd=d;best=a;} }
        if(best) return {key:vocab[best], fuzzy:true, alias:best, token:tok};
      }
      return null;
    }
    function findBudget(t){
      let m = t.match(/(?:under|below|less than|within|upto|up to|max(?:imum)?|cheaper than|not more than|<)\s*(?:rs\.?|inr|₹)?\s*(\d{2,5})/);
      if(!m) m = t.match(/₹\s*(\d{2,5})/);
      if(!m) m = t.match(/\b(\d{2,5})\s*(?:rs|rupees|inr|bucks)\b/);
      return m ? parseInt(m[1],10) : null;
    }
    function findSort(t){
      if(/\b(cheap|cheapest|cheaper|lowest|budget|affordable|least expensive|low price)\b/.test(t)) return 'price';
      if(/\b(fast|faster|fastest|quick|quickest|hurry|urgent|asap|soon)\b/.test(t)) return 'time';
      if(/\b(rating|rated|top rated|highest rated|popular|tastiest)\b/.test(t)) return 'rating';
      if(/\b(discount|offers?|biggest|best|savings?|deal)\b/.test(t)) return 'discount';
      return null;
    }
    function findOrder(raw){
      let m = raw.match(/\b(fn\s?-?\d{3,8})\b/i);
      if(m) return m[1].replace(/[\s-]/g,'').toUpperCase();
      m = raw.match(/order\s*(?:id|number|no\.?)?\s*[:#]?\s*([a-z]{0,3}\d{4,10})\b/i);
      return m ? m[1].toUpperCase() : null;
    }
    function parse(raw){
      const t = norm(raw);
      const plat = PLATFORMS.find(p=>p.re.test(t));
      const dish = findDish(t);
      return {
        raw, t, words:t?t.split(' ').length:0,
        order:findOrder(raw), dish:dish?dish.key:null, fuzzy:dish&&dish.fuzzy?dish:null,
        platform:plat?plat.key:null, max:findBudget(t), sort:findSort(t),
        dealWord:/\b(deal|deals|offer|offers|cheap|cheapest|cheaper|discount|best|price|cost|under|below|fast|fastest|quick|rated|recommend|suggest|hungry|craving|eat|food|sellers?|popular|hunt|find me|get me|i want|show me)\b/.test(t)
      };
    }
    const FAQ = [
      {id:'help',   re:/\b(help|what can you do|commands|options|capabilities)\b/},
      {id:'about',  re:/how.*(work|use)|what is (foodnova|nova|this|56)|about (you|foodnova|this)|who are you/},
      {id:'track',  re:/\b(track|order status|delivery status)\b|where.*(my )?(order|food)/},
      {id:'market', re:/\b(marketplace|browse|catalog|catalogue)\b/},
      {id:'login',  re:/\b(log ?in|log ?out|sign ?in|sign ?out|sign ?up|register|account)\b/},
      {id:'pay',    re:/\b(pay|payment|refund|cancel|coupon|promo|wallet|upi|card)\b/},
      {id:'real',   re:/\b(real|live|prototype|fake|actual|genuine|accurate)\b/},
      {id:'plats',  re:/(which|what|list|support).*\b(platforms?|apps?)\b/},
      {id:'time',   re:/delivery time|how long|how fast|eta/},
      {id:'human',  re:/\b(human|agent|support|contact|complain|complaint|customer care)\b/}
    ];
    function classify(p){
      const t=p.t;
      if(!t) return 'empty';
      if(p.order) return 'order';
      if(/\b(clear|reset|restart)\b.*\b(chat|conversation)\b/.test(t)) return 'clear';
      if(/\b(dark|light|night|day)\s*(mode|theme)\b|\b(switch|toggle|change)\b.*\b(theme|mode)\b/.test(t)) return 'theme';
      if(p.words<=4 && /^(hi|hello|hey|yo|hola|namaste|good (morning|afternoon|evening))\b/.test(t)) return 'greet';
      if(/\b(thanks|thank you|thx|thankyou|ty)\b/.test(t)) return 'thanks';
      if(/\b(bye|goodbye|see you|cya)\b/.test(t)) return 'bye';
      if(/\b(which|what)\b.*\b(platform|app)\b.*\b(cheap|cheapest|best|fast|fastest|better|good)\b|\bcompare\b.*\b(platforms?|apps)\b|cheapest platform|best platform/.test(t)) return 'compare';
      const hasEntity = p.dish||p.platform||p.max!=null;
      if(!hasEntity){ const f=FAQ.find(f=>f.re.test(t)); if(f) return 'faq:'+f.id; }
      if(hasEntity || p.dealWord || p.sort) return 'deals';
      return 'fallback';
    }
    // Carry the previous topic into short follow-ups ("cheaper", "what about zomato")
    function mergeContext(p, ctx){
      if(!ctx || p.dish) return p;
      if(/\b(today|overall|everything|anything|all|any)\b/.test(p.t)) return p;
      const followUp = p.words<=5 && (p.sort||p.platform||p.max!=null||/^(what about|and|also|how about|any)\b/.test(p.t));
      if(!followUp) return p;
      return Object.assign({}, p, {
        dish:ctx.dish, platform:p.platform||(p.sort||p.max!=null?ctx.platform:null),
        max:p.max!=null?p.max:(p.sort?ctx.max:null), carried:true
      });
    }
    function itemPlat(i){ return norm(i.platformLabel||i.platform||'').replace(/\s/g,''); }
    function matchDish(i, dish){
      if(norm(i.dish||'')===dish) return true;
      const name=norm(i.name||''), aliases=DISH_ALIASES[dish]||[dish];
      return aliases.some(a=>name.includes(a));
    }
    function select(items, p){
      let list = items.filter(i=>(!p.dish||matchDish(i,p.dish))&&(!p.platform||itemPlat(i).includes(p.platform))&&(p.max==null||i.price<=p.max));
      const by={price:(a,b)=>a.price-b.price,time:(a,b)=>a.mins-b.mins,rating:(a,b)=>b.rating-a.rating,discount:(a,b)=>b.discountPct-a.discountPct};
      return list.sort(by[p.sort||'discount']);
    }
    return {PLATFORMS, parse, classify, mergeContext, select, matchDish, itemPlat, addDishes, norm};
  })();
  /*NLU-END*/

  const CHAT_KEY='fnb-chat-v2';
  const chatFab=$('#chatFab'), chatPanel=$('#chatPanel'), chatBody=$('#chatBody'), chatInput=$('#chatInput');
  const chatClose=$('#chatClose'), chatSend=$('#chatSend'), chatQuick=$('#chatQuick');
  if(chatPanel && chatBody && chatInput){
    const rupee=n=>'₹'+Math.round(n);
    const safeUrl=u=>/^https?:\/\//i.test(u||'')?u:'#';
    let catalog=null, catalogTried=false, ctx=null, busy=false, history=[], sent=[], sentIdx=0;
    const SORT_LABEL={price:'Cheapest',time:'Fastest',rating:'Top-rated',discount:'Best'};

    chatBody.setAttribute('role','log'); chatBody.setAttribute('aria-live','polite');
    chatPanel.setAttribute('role','dialog'); chatPanel.setAttribute('aria-label','Nova.bot assistant');

    // ---------- persistence ----------
    function save(){ try{ sessionStorage.setItem(CHAT_KEY, JSON.stringify({open:chatPanel.classList.contains('open'), msgs:history.slice(-40), ctx:ctx})); }catch(e){} }
    function load(){ try{ return JSON.parse(sessionStorage.getItem(CHAT_KEY)||'null'); }catch(e){ return null; } }

    // ---------- rendering ----------
    function scrollDown(){ chatBody.scrollTop=chatBody.scrollHeight; }
    function buildCard(c){
      const a=document.createElement('a'); a.className='chat-card'; a.href=safeUrl(c.url); a.target='_blank'; a.rel='noopener';
      const ic=document.createElement('span'); ic.className='chat-card-icon'; ic.textContent=c.icon||'🍽️'; ic.setAttribute('aria-hidden','true');
      const mid=document.createElement('span'); mid.className='chat-card-main';
      const nm=document.createElement('strong'); nm.textContent=c.name;
      const meta=document.createElement('small'); meta.textContent=[c.platformLabel, c.mins!=null?c.mins+' min':null, c.rating?'⭐ '+c.rating:null].filter(Boolean).join(' · ');
      mid.append(nm,meta);
      const pr=document.createElement('span'); pr.className='chat-card-price';
      const now=document.createElement('b'); now.textContent=rupee(c.price); pr.append(now);
      if(c.was){ const was=document.createElement('s'); was.textContent=rupee(c.was); pr.append(was); }
      if(c.discountPct){ const d=document.createElement('em'); d.textContent=c.discountPct+'% off'; pr.append(d); }
      a.append(ic,mid,pr); return a;
    }
    function buildAction(act){
      const el=document.createElement(act.href?'a':'button'); el.className='chat-action'; el.textContent=act.label;
      if(act.href){ el.href=act.href; if(/^https?:/i.test(act.href)){ el.target='_blank'; el.rel='noopener'; } }
      else { el.type='button'; el.addEventListener('click',()=>{
        if(act.say) handleUserMessage(act.say);
        else if(act.click){ const t=$(act.click); if(t) t.click(); }
      }); }
      return el;
    }
    function renderMsg(m){
      const msg=document.createElement('div'); msg.className='chat-msg '+m.who; msg.textContent=m.text; chatBody.appendChild(msg);
      if(m.cards&&m.cards.length){ const w=document.createElement('div'); w.className='chat-cards'; m.cards.forEach(c=>w.appendChild(buildCard(c))); chatBody.appendChild(w); }
      if(m.actions&&m.actions.length){ const w=document.createElement('div'); w.className='chat-actions'; m.actions.forEach(a=>w.appendChild(buildAction(a))); chatBody.appendChild(w); }
      scrollDown();
    }
    function addMessage(m){ history.push(m); renderMsg(m); save(); }
    function setChips(list){
      if(!chatQuick) return;
      chatQuick.innerHTML='';
      list.slice(0,4).forEach(q=>{ const b=document.createElement('button'); b.type='button'; b.dataset.q=q; b.textContent=q; chatQuick.appendChild(b); });
    }
    function defaultChips(){
      const byPage={
        home:['Best deal today?','Browse marketplace','How does FoodNova work?','Track my order'],
        marketplace:['Cheapest burger','Fastest delivery','Best deals under ₹200','Which platform is cheapest?'],
        foodnova:['How does FoodNova work?','Best biryani deal','Which platform is cheapest?','Are prices real?'],
        chatbot:['Best deal today?','Browse marketplace','Track my order','Which platform is cheapest?'],
        trackorder:['Track FN10234','Where is my order?','Best deal today?','Help']
      };
      return byPage[currentPage]||byPage.home;
    }
    function showTyping(){ const d=document.createElement('div'); d.className='chat-msg bot chat-typing'; d.innerHTML='<i></i><i></i><i></i>'; d.setAttribute('aria-label','Nova.bot is typing'); chatBody.appendChild(d); scrollDown(); return d; }

    // ---------- data ----------
    async function getCatalog(){
      if(catalog||catalogTried) return catalog;
      catalogTried=true;
      for(const url of ['/api/marketplace','/api/bestsellers']){
        try{ const r=await fetch(url); if(!r.ok) continue; const d=await r.json(); if(Array.isArray(d)&&d.length){ catalog=d; break; } }catch(e){}
      }
      if(catalog) NOVA.addDishes([...new Set(catalog.map(i=>i.dish).filter(Boolean))]);
      return catalog;
    }
    const cardOf=i=>({name:i.name,platformLabel:i.platformLabel,price:i.price,was:i.was,discountPct:i.discountPct,mins:i.mins,rating:i.rating,icon:i.icon,url:i.url});
    const userName=()=>{ try{ return localStorage.getItem(LOGIN_KEY); }catch(e){ return null; } };
    const pick=a=>a[Math.floor(Math.random()*a.length)];

    // ---------- replies ----------
    function replyDeals(p){
      if(!catalog) return {text:'I can’t reach the deals server right now. Make sure it’s running (node server.js), or let FoodNova hunt it for you.',actions:[{label:'🔍 Open FoodNova',href:'/foodnova.html'}]};
      const platLabel=p.platform&&(NOVA.PLATFORMS.find(x=>x.key===p.platform)||{}).label;
      const subject=[p.dish, 'deals'].filter(Boolean).join(' ')+(platLabel?' on '+platLabel:'')+(p.max!=null?' under '+rupee(p.max):'');
      let list=NOVA.select(catalog,p), note='';
      if(!list.length && p.max!=null){
        const relaxed=NOVA.select(catalog,Object.assign({},p,{max:null,sort:'price'}));
        if(relaxed.length){ list=relaxed; note='Nothing under '+rupee(p.max)+' right now — the closest I have is '+rupee(relaxed[0].price)+'. '; }
      }
      const q=p.dish||'';
      const actions=[];
      if(q){ actions.push({label:'🔍 Hunt “'+q+'” with FoodNova',href:'/foodnova.html?q='+encodeURIComponent(q)}); }
      if(!list.length){
        ctx={dish:p.dish,platform:p.platform,max:p.max,sort:p.sort};
        return {text:'I couldn’t find '+(p.dish?'“'+p.dish+'”':'a match')+(platLabel?' on '+platLabel:'')+' in the marketplace. FoodNova can still hunt across every platform.',actions:actions.length?actions:[{label:'🔍 Open FoodNova',href:'/foodnova.html'}],chips:['Best deal today?','Browse marketplace','Help']};
      }
      const top=list.slice(0,3);
      const lead=(SORT_LABEL[p.sort||'discount'])+' '+subject;
      actions.push({label:'🛍️ See more in Marketplace',href:'/marketplace.html'+(q?'?q='+encodeURIComponent(q):'')});
      ctx={dish:p.dish,platform:p.platform,max:p.max,sort:p.sort};
      const chips=[]; if(p.sort!=='price') chips.push('Cheaper options'); if(p.sort!=='time') chips.push('Fastest delivery'); if(p.sort!=='rating') chips.push('Highest rated'); chips.push('Which platform is cheapest?');
      return {text:note+lead+' — here’s what I found:',cards:top.map(cardOf),actions,chips};
    }
    function replyCompare(p){
      if(!catalog) return replyDeals(p);
      const rows=NOVA.PLATFORMS.map(pl=>{
        const items=catalog.filter(i=>NOVA.itemPlat(i).includes(pl.key)&&(!p.dish||NOVA.matchDish(i,p.dish)));
        if(!items.length) return null;
        const avg=f=>items.reduce((s,i)=>s+(+i[f]||0),0)/items.length;
        return {label:pl.label,n:items.length,price:avg('price'),mins:avg('mins'),disc:avg('discountPct')};
      }).filter(Boolean);
      if(!rows.length) return {text:'I don’t have enough data to compare platforms'+(p.dish?' for '+p.dish:'')+' yet.'};
      const cheap=[...rows].sort((a,b)=>a.price-b.price)[0], fast=[...rows].sort((a,b)=>a.mins-b.mins)[0], disc=[...rows].sort((a,b)=>b.disc-a.disc)[0];
      const lines=rows.sort((a,b)=>a.price-b.price).map(r=>'• '+r.label+': avg '+rupee(r.price)+' · '+Math.round(r.mins)+' min · '+Math.round(r.disc)+'% off');
      return {text:'Platform comparison'+(p.dish?' for '+p.dish:'')+':\n'+lines.join('\n')+'\n\nCheapest on average: '+cheap.label+'. Fastest: '+fast.label+'. Biggest discounts: '+disc.label+'.',
        actions:[{label:'🔍 Let FoodNova hunt it',href:'/foodnova.html'+(p.dish?'?q='+encodeURIComponent(p.dish):'')}],chips:['Browse marketplace','Best deal today?','Fastest delivery']};
    }
    function replyFaq(id){
      const nm=userName();
      const F={
        help:{text:'Here’s what I can do:\n• Find deals — “cheapest pizza”, “burger under ₹200”, “fastest biryani on Swiggy”\n• Compare platforms — “which platform is cheapest?”\n• Track an order — paste an ID like FN10234\n• Switch theme — “dark mode” / “light mode”\n• Take you anywhere — Marketplace, FoodNova, Track Order, Login',chips:['Browse marketplace','Which platform is cheapest?','Dark mode','Track FN10234']},
        about:{text:'FoodNova checks Swiggy, Zomato, Domino’s, Pizza Hut and McDonald’s at once. Pick a dish, set your filters, and it finds the single best deal for you in about ten seconds.',actions:[{label:'🔍 Start a hunt',href:'/foodnova.html'}]},
        track:{text:'Paste your order ID here (like FN10234) and I’ll open the tracker for you — or use the Track Order page.',actions:[{label:'📦 Open Track Order',href:'/track-order.html'}],chips:['Track FN10234']},
        market:{text:'The Marketplace lists every dish from every platform in one grid. You can search it or filter by category.',actions:[{label:'🛍️ Open Marketplace',href:'/marketplace.html'}]},
        login:nm?{text:'You’re logged in as '+nm+'. Want to log out?',actions:[{label:'Log out',click:'#navLoginBtn'}]}:{text:'Tap Login to sign in. It’s a prototype login, so no real account is created.',actions:[{label:'🔐 Open Login',click:'#navLoginBtn'}]},
        pay:{text:'FoodNova doesn’t take payments, apply coupons or handle refunds. When you open a deal you’re sent to the platform itself (Swiggy, Zomato, etc.), and checkout happens there.'},
        real:{text:'This is a prototype: prices, discounts and order tracking are illustrative and not tied to a live order. Opening a deal takes you to the real platform.'},
        plats:{text:'I compare five platforms: Swiggy, Zomato, Domino’s, Pizza Hut and McDonald’s.',chips:['Which platform is cheapest?','Swiggy deals','Zomato deals']},
        time:{text:'Every deal card shows its delivery time in minutes. In FoodNova you can also set a maximum delivery time in the filters, or ask me for the “fastest” option.',chips:['Fastest delivery']},
        human:{text:'I’m an automated assistant, and this prototype doesn’t have a live support team. I can help with deals, navigation and order tracking though.',chips:['Help']}
      };
      return F[id]||F.help;
    }

    async function buildReply(raw){
      await getCatalog();
      let p=NOVA.parse(raw);
      const intent=NOVA.classify(p);
      const nm=userName();
      if(intent==='order'){
        if(currentPage==='trackorder'&&$('#trackOrderId')&&trackBtn){ $('#trackOrderId').value=p.order; trackBtn.click(); return {text:'Tracking '+p.order+' now — watch the progress bar on this page.'}; }
        return {text:'Got it — order '+p.order+'. This is a simulated tracker, but here’s the journey:',actions:[{label:'📦 Track '+p.order,href:'/track-order.html?id='+encodeURIComponent(p.order)}]};
      }
      if(intent==='clear'){ return {clear:true}; }
      if(intent==='theme'){
        const want=/\b(dark|night)\b/.test(p.t)?'dark':/\b(light|day)\b/.test(p.t)?'light':null;
        const cur=htmlEl.getAttribute('data-theme');
        if(want===cur) return {text:'Already in '+cur+' mode.'};
        if(themeToggle) themeToggle.click();
        return {text:'Switched to '+htmlEl.getAttribute('data-theme')+' mode.'};
      }
      if(intent==='greet') return {text:pick(['Hey','Hi','Hello'])+(nm?', '+nm:'')+'! Craving something? Ask me for the cheapest, fastest or best-rated deal.',chips:defaultChips()};
      if(intent==='thanks') return {text:pick(['Anytime!','Happy to help!','You’re welcome — enjoy your meal! 🍽️'])};
      if(intent==='bye') return {text:'Bye'+(nm?', '+nm:'')+'! Come back when you’re hungry. 👋'};
      if(intent==='compare') return replyCompare(NOVA.mergeContext(p,null));
      if(intent.startsWith('faq:')) return replyFaq(intent.slice(4));
      if(intent==='deals'){
        p=NOVA.mergeContext(p,ctx);
        const r=replyDeals(p);
        if(p.fuzzy&&!p.carried) r.text='Looks like you meant “'+p.fuzzy.alias+'”. '+r.text;
        return r;
      }
      return {text:'I’m not sure I got that. Try “cheapest pizza”, “burger under ₹200”, “which platform is cheapest?” or paste an order ID.',chips:['Help','Best deal today?','Browse marketplace']};
    }

    async function handleUserMessage(text){
      text=String(text||'').trim(); if(!text||busy) return;
      busy=true; if(chatSend) chatSend.disabled=true;
      sent.push(text); sentIdx=sent.length;
      addMessage({who:'user',text});
      const typing=showTyping(); const t0=Date.now();
      let r; try{ r=await buildReply(text); }catch(e){ r={text:'Something went wrong on my side. Please try again.'}; }
      const wait=Math.max(0,Math.min(900,350+(r.text||'').length*5)-(Date.now()-t0));
      setTimeout(()=>{
        typing.remove();
        if(r.clear){ resetChat(); }
        else{
          addMessage({who:'bot',text:r.text,cards:r.cards,actions:r.actions});
          setChips(r.chips||defaultChips());
        }
        busy=false; if(chatSend) chatSend.disabled=false; chatInput.focus();
      },wait);
    }

    function greeting(){
      const nm=userName();
      return {who:'bot',text:'Hey'+(nm?', '+nm:'')+'! I’m Nova.bot, your personal food deal assistant. I can find deals, compare platforms, track orders and more. What are you craving?'};
    }
    function resetChat(){
      history=[]; ctx=null; chatBody.innerHTML=''; addMessage(greeting()); setChips(defaultChips());
    }

    // ---------- header: clear button ----------
    const hdr=$('.chat-header');
    if(hdr&&chatClose){
      const clr=document.createElement('button'); clr.type='button'; clr.id='chatClear'; clr.title='Clear chat'; clr.setAttribute('aria-label','Clear chat'); clr.textContent='🗑';
      clr.addEventListener('click',resetChat);
      const grp=document.createElement('span'); grp.className='chat-header-btns'; hdr.appendChild(grp); grp.append(clr,chatClose);
    }

    // ---------- voice input (where supported) ----------
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(SR&&chatSend){
      const voiceStatus=document.createElement('div');
      voiceStatus.className='chat-voice-status';
      voiceStatus.setAttribute('role','status');
      voiceStatus.setAttribute('aria-live','polite');
      voiceStatus.hidden=true;
      chatPanel.insertBefore(voiceStatus,chatSend.parentNode);
      function setVoiceStatus(message){
        voiceStatus.textContent=message;
        voiceStatus.hidden=!message;
      }
      const mic=document.createElement('button'); mic.type='button'; mic.className='chat-mic'; mic.textContent='🎤'; mic.setAttribute('aria-label','Start voice input'); mic.setAttribute('aria-pressed','false');
      chatSend.parentNode.insertBefore(mic,chatSend);
      let rec=null,finalTranscript='',voiceError='';
      mic.addEventListener('click',()=>{
        if(rec){ rec.stop(); return; }
        try{
          rec=new SR(); rec.lang='en-IN'; rec.interimResults=true; rec.maxAlternatives=1;
          finalTranscript=''; voiceError='';
          rec.onstart=()=>{
            mic.classList.add('listening');
            mic.setAttribute('aria-pressed','true');
            mic.setAttribute('aria-label','Stop voice input');
            setVoiceStatus('Listening — speak now. Your words will appear here.');
          };
          rec.onresult=e=>{
            const results=Array.from(e.results);
            finalTranscript=results.filter(result=>result.isFinal).map(result=>result[0].transcript.trim()).filter(Boolean).join(' ');
            const interim=results.filter(result=>!result.isFinal).map(result=>result[0].transcript.trim()).filter(Boolean).join(' ');
            chatInput.value=[finalTranscript,interim].filter(Boolean).join(' ').trim();
            setVoiceStatus(chatInput.value?'Heard: '+chatInput.value:'Listening — speak now. Your words will appear here.');
          };
          rec.onerror=e=>{
            const messages={
              'not-allowed':'Microphone access was blocked. Allow microphone access in your browser and try again.',
              'service-not-allowed':'Speech recognition is blocked by this browser or device.',
              'audio-capture':'No microphone was found. Connect a microphone and try again.',
              'no-speech':'No speech was detected. Tap the microphone and try again.',
              'network':'Speech recognition could not connect. Check your connection and try again.'
            };
            voiceError=messages[e.error]||'Voice input failed. Please try again or type your message.';
            setVoiceStatus(voiceError);
          };
          rec.onend=()=>{
            mic.classList.remove('listening');
            mic.setAttribute('aria-pressed','false');
            mic.setAttribute('aria-label','Start voice input');
            rec=null;
            if(finalTranscript){
              if(busy){
                chatInput.value=finalTranscript;
                setVoiceStatus('Your words were transcribed. Send them when Nova.bot is ready.');
              }else{
                chatInput.value='';
                setVoiceStatus('');
                handleUserMessage(finalTranscript);
              }
            }else if(!voiceError){
              setVoiceStatus('No speech was detected. Tap the microphone and try again.');
            }
          };
          rec.start();
        }catch(e){
          mic.classList.remove('listening');
          mic.setAttribute('aria-pressed','false');
          mic.setAttribute('aria-label','Start voice input');
          rec=null;
          setVoiceStatus('Could not start voice input. Check microphone permissions and try again.');
        }
      });
    }else if(chatSend){
      const voiceStatus=document.createElement('div');
      voiceStatus.className='chat-voice-status';
      voiceStatus.textContent='Voice input is not supported in this browser. You can type your message instead.';
      voiceStatus.setAttribute('role','status');
      chatPanel.insertBefore(voiceStatus,chatSend.parentNode);
    }

    // ---------- events ----------
    function send(){ const v=chatInput.value; chatInput.value=''; handleUserMessage(v); }
    function setOpen(o){ chatPanel.classList.toggle('open',o); if(chatFab) chatFab.setAttribute('aria-expanded',String(o)); if(o) chatInput.focus(); save(); }
    if(chatFab) chatFab.addEventListener('click',()=>setOpen(!chatPanel.classList.contains('open')));
    if(chatClose) chatClose.addEventListener('click',()=>setOpen(false));
    if(chatSend) chatSend.addEventListener('click',send);
    chatInput.addEventListener('keydown',e=>{
      if(e.key==='Enter'){ e.preventDefault(); send(); }
      else if(e.key==='ArrowUp'&&sent.length){ e.preventDefault(); sentIdx=Math.max(0,sentIdx-1); chatInput.value=sent[sentIdx]||''; }
      else if(e.key==='ArrowDown'&&sent.length){ e.preventDefault(); sentIdx=Math.min(sent.length,sentIdx+1); chatInput.value=sent[sentIdx]||''; }
    });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&chatPanel.classList.contains('open')) setOpen(false); });
    if(chatQuick) chatQuick.addEventListener('click',e=>{ const b=e.target.closest('button[data-q]'); if(b) handleUserMessage(b.dataset.q); });

    // ---------- boot: restore previous conversation ----------
    chatBody.innerHTML='';
    const prev=load();
    if(prev&&Array.isArray(prev.msgs)&&prev.msgs.length){ history=prev.msgs; ctx=prev.ctx||null; history.forEach(renderMsg); sent=history.filter(m=>m.who==='user').map(m=>m.text); sentIdx=sent.length; setChips(defaultChips()); if(prev.open) setOpen(true); }
    else { addMessage(greeting()); setChips(defaultChips()); }
    getCatalog(); // warm the cache so the first answer is instant
  }
})();

// ---- Cart badge + non-blocking toast (shared by every page) ----
(function(){
  const CART_KEY='foodnovaCart', WISHLIST_KEY='foodnovaWishlist';
  function cartCount(){
    try{
      const list=JSON.parse(localStorage.getItem(CART_KEY)||'[]');
      if(!Array.isArray(list)) return 0;
      return list.reduce((n,e)=>n+(e&&typeof e==='object'?Math.max(1,Math.floor(Number(e.quantity||e.qty)||1)):1),0);
    }catch(e){ return 0; }
  }
  function wishlistCount(){
    try{
      const list=JSON.parse(localStorage.getItem(WISHLIST_KEY)||'[]');
      return Array.isArray(list)?list.length:0;
    }catch(e){ return 0; }
  }
  const st=document.createElement('style');
  st.textContent='.nav-cart{display:inline-flex;align-items:center;gap:6px}'
    +'.nav-cart-count{min-width:20px;padding:0 6px;border-radius:999px;background:var(--accent);color:var(--accent-text);font-size:12px;font-weight:700;line-height:20px;text-align:center}'
    +'.nav-cart-count[data-zero="true"]{background:var(--surface-border);color:var(--text-muted)}'
    +'.nav-wishlist{display:inline-flex;align-items:center;gap:6px}'
    +'.nav-wishlist-icon{color:var(--accent);font-size:20px;line-height:1}'
    +'.nav-wishlist-count{min-width:20px;padding:0 6px;border-radius:999px;background:var(--accent);color:var(--accent-text);font-size:12px;font-weight:700;line-height:20px;text-align:center}'
    +'.nav-wishlist-count[data-zero="true"]{background:var(--surface-border);color:var(--text-muted)}'
    +'.fn-toast-region{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:900;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;width:max-content;max-width:calc(100vw - 32px)}'
    +'.fn-toast{pointer-events:auto;display:flex;align-items:center;gap:10px;padding:11px 16px;border-radius:12px;background:var(--surface-alt,#222);color:var(--text-main,#fff);border:1px solid var(--accent);box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14px;font-weight:600;animation:fnToastIn .22s ease-out}'
    +'.fn-toast a{color:var(--accent);font-weight:700;text-decoration:underline}'
    +'@keyframes fnToastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
    +'@media (prefers-reduced-motion:reduce){.fn-toast{animation:none}}';
  document.head.appendChild(st);

  const navLinks=document.querySelector('#navLinks');
  let badge=null,wishlistBadge=null;
  if(navLinks){
    const inventoryDock=location.pathname==='/inventory.html'
      || location.pathname==='/menu.html'
      ? document.createElement('div')
      : null;
    if(inventoryDock){
      inventoryDock.className='page-action-dock';
      inventoryDock.setAttribute('role','group');
      inventoryDock.setAttribute('aria-label','Cart and wishlist');
      document.body.appendChild(inventoryDock);
    }

    const a=document.createElement('a');
    a.className='nav-link nav-cart'; a.href='/cart.html';
    a.innerHTML='<span aria-hidden="true">🛒</span><span class="nav-cart-count" data-zero="true">0</span>';
    badge=a.querySelector('.nav-cart-count');
    const themeBtn=navLinks.querySelector('#themeToggle');
    if(inventoryDock) inventoryDock.appendChild(a);
    else navLinks.insertBefore(a,themeBtn||null);
    a.addEventListener('click',()=>navLinks.classList.remove('open'));
    navLinks._cartLink=a;

    const wishlistLink=document.createElement('a');
    wishlistLink.className='nav-link nav-wishlist'; wishlistLink.href='/wishlist.html';
    wishlistLink.innerHTML='<span aria-hidden="true" class="nav-wishlist-icon">♡</span><span class="nav-wishlist-count" data-zero="true">0</span>';
    wishlistBadge=wishlistLink.querySelector('.nav-wishlist-count');
    if(inventoryDock) inventoryDock.appendChild(wishlistLink);
    else navLinks.insertBefore(wishlistLink,a);
    wishlistLink.addEventListener('click',()=>navLinks.classList.remove('open'));
  }
  function updateCartCount(){
    const n=cartCount();
    if(badge){
      badge.textContent=String(n); badge.dataset.zero=String(n===0);
      badge.parentElement.setAttribute('aria-label','Cart, '+n+(n===1?' item':' items'));
    }
  }
  function updateWishlistCount(){
    const n=wishlistCount();
    if(wishlistBadge){
      wishlistBadge.textContent=String(n); wishlistBadge.dataset.zero=String(n===0);
      wishlistBadge.parentElement.setAttribute('aria-label','Wishlist, '+n+(n===1?' item':' items'));
    }
  }
  let region=null, timer=null;
  function toast(message,opts){
    if(!region){
      region=document.createElement('div'); region.className='fn-toast-region';
      region.setAttribute('role','status'); region.setAttribute('aria-live','polite');
      document.body.appendChild(region);
    }
    region.replaceChildren();
    const t=document.createElement('div'); t.className='fn-toast';
    const text=document.createElement('span'); text.textContent=message; t.appendChild(text);
    if(opts&&opts.actionHref){ const l=document.createElement('a'); l.href=opts.actionHref; l.textContent=opts.actionLabel||'View'; t.appendChild(l); }
    region.appendChild(t);
    clearTimeout(timer);
    timer=setTimeout(()=>{ if(region) region.replaceChildren(); },3200);
  }
  window.FoodNova=Object.assign(window.FoodNova||{},{toast:toast,updateCartCount:updateCartCount,updateWishlistCount:updateWishlistCount});
  window.addEventListener('storage',e=>{
    if(e.key===CART_KEY) updateCartCount();
    if(e.key===WISHLIST_KEY) updateWishlistCount();
  });
  window.addEventListener('pageshow',()=>{updateCartCount();updateWishlistCount();});
  updateCartCount(); updateWishlistCount();
})();
