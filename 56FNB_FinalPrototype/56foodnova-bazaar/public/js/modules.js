(function(){
  'use strict';

  const main=document.querySelector('[data-module]');
  const content=document.querySelector('#moduleContent');
  if(!main||!content) return;

  const moduleName=main.dataset.module;
  const KEYS={cart:'foodnovaCart',wishlist:'foodnovaWishlist',orders:'foodnovaOrders'};
  const rupees=value=>'₹'+Number(value||0).toFixed(0);
  let catalog=[];

  function readList(key){
    try{
      const value=JSON.parse(localStorage.getItem(key)||'[]');
      if(!Array.isArray(value)) throw new Error(key+' must contain a list');
      return value;
    }catch(error){
      throw new Error('Could not read saved '+key+' data: '+error.message);
    }
  }

  function writeList(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));}
    catch(error){throw new Error('Could not save '+key+' data: '+error.message);}
  }

  function announce(message){
    const node=document.createElement('p');
    node.className='module-message';
    node.setAttribute('role','status');
    node.textContent=message;
    content.prepend(node);
  }

  function showError(error){
    console.error('Module action failed:',error);
    content.replaceChildren(messageElement(error.message||'This module could not be loaded.'));
  }

  function messageElement(message){
    const node=document.createElement('p');
    node.className='empty-state';
    node.textContent=message;
    return node;
  }

  function button(label,callback,kind){
    const node=document.createElement('button');
    node.type='button';
    node.className='module-button'+(kind?' '+kind:'');
    node.textContent=label;
    node.addEventListener('click',()=>{
      try{callback();}
      catch(error){showError(error);}
    });
    return node;
  }

  function offerId(item){
    const id=String(item.id);
    return id.startsWith('marketplace-')?id:'marketplace-'+id;
  }
  function resolveOffer(value){
    const id=typeof value==='object'&&value!==null?value.id:value;
    const found=catalog.find(item=>offerId(item)===String(id)||item.id===String(id));
    if(found) return found;
    if(value&&typeof value==='object'&&Number.isFinite(Number(value.price))) return value;
    return null;
  }
  function storedOffer(item){
    return {
      id:offerId(item),name:item.name,dish:item.dish,icon:item.icon||'🍽️',
      platform:item.platformLabel||item.platform||'',price:Number(item.price)||0,
      was:Number(item.was)||Number(item.price)||0,url:item.url
    };
  }
  function cartItems(){
    return readList(KEYS.cart).map(entry=>{
      const offer=resolveOffer(entry);
      if(!offer) return null;
      return Object.assign(storedOffer(offer),entry&&typeof entry==='object'?entry:{},{
        id:offerId(offer),
        quantity:Math.max(1,Math.floor(Number(entry&&entry.quantity||entry&&entry.qty)||1))
      });
    }).filter(Boolean);
  }
  function wishlistItems(){
    return readList(KEYS.wishlist).map(resolveOffer).filter(Boolean);
  }
  function refreshCartCount(){ if(window.FoodNova) window.FoodNova.updateCartCount(); }
  function refreshWishlistCount(){ if(window.FoodNova) window.FoodNova.updateWishlistCount(); }
  function saveCart(items){writeList(KEYS.cart,items);refreshCartCount();}
  function saveWishlist(items){writeList(KEYS.wishlist,items.map(item=>offerId(item)));refreshWishlistCount();}

  function setCart(item,quantity){
    const items=cartItems();
    const existing=items.find(value=>value.id===offerId(item));
    if(existing) existing.quantity=quantity;
    else if(quantity>0) items.push(Object.assign(storedOffer(item),{quantity}));
    saveCart(items.filter(value=>value.quantity>0));
  }
  // Adds one unit to the cart WITHOUT navigating or opening the cart.
  function addToCart(item){
    const existing=cartItems().find(entry=>entry.id===offerId(item));
    setCart(item,(existing?existing.quantity:0)+1);
    const label=item.name+(item.platformLabel?' ('+item.platformLabel+')':'');
    if(window.FoodNova) window.FoodNova.toast(label+' added to cart.',{actionHref:'/cart.html',actionLabel:'View cart'});
  }
  // One handler per button; a short lock ignores accidental double-fires.
  function addButton(item){
    let busy=false;
    return button('Add to Cart',()=>{
      if(busy) return;
      busy=true; setTimeout(()=>{busy=false;},300);
      addToCart(item);
    },'primary');
  }
  function renderOffers(){
    if(!catalog.length){
      content.replaceChildren(messageElement('No Marketplace offers are currently available.'));
      return;
    }
    content.replaceChildren();
    catalog.forEach(item=>{
      const row=document.createElement('article'); row.className='module-item';
      const info=document.createElement('div'); info.className='module-item-main';
      const icon=document.createElement('span'); icon.className='module-item-icon'; icon.textContent=item.icon||'🍽️';
      const details=document.createElement('div'); details.className='module-item-info';
      const title=document.createElement('strong'); title.textContent=item.name;
      const meta=document.createElement('small'); meta.textContent=[item.platformLabel,item.mins?item.mins+' min':null,item.rating?'⭐ '+item.rating:null].filter(Boolean).join(' · ');
      details.append(title,meta); info.append(icon,details);
      const price=document.createElement('span'); price.className='module-item-price'; price.textContent=rupees(item.price);
      const actions=document.createElement('div'); actions.className='module-item-actions';
      actions.append(
        addButton(item),
        button('♡ Wishlist',()=>{
          const items=wishlistItems();
          const alreadySaved=items.some(entry=>offerId(entry)===offerId(item));
          if(!alreadySaved){items.push(item);saveWishlist(items);}
          if(window.FoodNova) window.FoodNova.toast(
            alreadySaved?'Already in your wishlist.':item.name+' added to wishlist.',
            {actionHref:'/wishlist.html',actionLabel:'View wishlist'}
          );
        })
      );
      row.append(info,price,actions);content.appendChild(row);
    });
  }
  function renderCart(){
    const items=cartItems();
    content.replaceChildren();
    if(!items.length){content.appendChild(messageElement('Your cart is empty. Browse the menu to add Marketplace offers.'));return;}
    items.forEach(item=>{
      const row=itemRow(item);
      const actions=document.createElement('div');actions.className='module-item-actions';
      const quantity=document.createElement('div');quantity.className='module-quantity';
      quantity.append(button('−',()=>{setCart(item,item.quantity-1);renderCart();}),document.createElement('output'),button('+',()=>{setCart(item,item.quantity+1);renderCart();}));
      quantity.querySelector('output').textContent=String(item.quantity);
      actions.append(quantity,button('Remove',()=>{saveCart(items.filter(entry=>entry.id!==item.id));renderCart();},'danger'));
      row.appendChild(actions);content.appendChild(row);
    });
    const total=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
    const summary=document.createElement('div');summary.className='module-summary';
    const totalLabel=document.createElement('strong');totalLabel.textContent='Total: '+rupees(total);
    const checkout=document.createElement('a');checkout.className='module-button primary';checkout.href='/payment.html';checkout.textContent='Continue to Checkout';
    summary.append(totalLabel,checkout);content.appendChild(summary);
  }
  function itemRow(item){
    const row=document.createElement('article');row.className='module-item';
    const info=document.createElement('div');info.className='module-item-main';
    const icon=document.createElement('span');icon.className='module-item-icon';icon.textContent=item.icon||'🍽️';
    const details=document.createElement('div');details.className='module-item-info';
    const title=document.createElement('strong');title.textContent=item.name||'Marketplace offer';
    const meta=document.createElement('small');meta.textContent=[item.platform,item.quantity>1?'Quantity: '+item.quantity:null].filter(Boolean).join(' · ');
    details.append(title,meta);info.append(icon,details);
    const price=document.createElement('span');price.className='module-item-price';price.textContent=rupees(item.price*(item.quantity||1));
    row.append(info,price);return row;
  }
  function renderWishlist(){
    const items=wishlistItems();content.replaceChildren();
    if(!items.length){content.appendChild(messageElement('Your wishlist is empty. Save an offer from the menu to see it here.'));return;}
    items.forEach(item=>{
      const row=itemRow(item),actions=document.createElement('div');actions.className='module-item-actions';
      actions.append(addButton(item),
        button('Remove',()=>{saveWishlist(items.filter(entry=>offerId(entry)!==offerId(item)));renderWishlist();},'danger'));
      row.appendChild(actions);content.appendChild(row);
    });
    const addAll=button('Add All to Cart',()=>{items.forEach(item=>setCart(item,(cartItems().find(entry=>entry.id===offerId(item))?.quantity||0)+1));if(window.FoodNova)window.FoodNova.toast(items.length+(items.length===1?' item':' items')+' added to cart.',{actionHref:'/cart.html',actionLabel:'View cart'});},'primary');
    content.appendChild(addAll);
  }
  function renderPayment(){
    const items=cartItems();content.replaceChildren();
    if(!items.length){content.appendChild(messageElement('Your cart is empty. Add an offer before checkout.'));return;}
    const summary=document.createElement('section');summary.className='module-form';
    const heading=document.createElement('strong');heading.textContent='Order summary';
    const list=document.createElement('div');list.className='module-list';
    items.forEach(item=>list.appendChild(itemRow(item)));
    const total=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
    const totalNode=document.createElement('div');totalNode.className='module-summary';
    const totalLabel=document.createElement('strong');totalLabel.textContent='Total: '+rupees(total);totalNode.appendChild(totalLabel);
    const form=document.createElement('form');form.className='module-form';
    const fieldset=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='Choose a demo payment method';fieldset.appendChild(legend);
    [['cod','Cash on Delivery'],['upi','UPI demo']].forEach(([value,label],index)=>{
      const choice=document.createElement('label'),radio=document.createElement('input');
      radio.type='radio';radio.name='paymentMethod';radio.value=value;radio.checked=index===0;choice.append(radio,document.createTextNode(label));fieldset.appendChild(choice);
    });
    const submit=button('Place Demo Order',()=>{},'primary');submit.type='submit';
    form.append(fieldset,submit);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      try{
        const id='FN'+Date.now().toString().slice(-8);
        const method=new FormData(form).get('paymentMethod')||'cod';
        const order={id,items,total,paymentMethod:method,status:'Placed',createdAt:new Date().toISOString()};
        const orders=readList(KEYS.orders);orders.push(order);writeList(KEYS.orders,orders);
        localStorage.setItem('foodnova_last_order',id);
        localStorage.setItem('foodnova_payment',JSON.stringify({order:id,method,total,status:'demo'}));
        localStorage.setItem('foodnova_offline_order',JSON.stringify(order));
        writeList(KEYS.cart,[]);
        location.href='/track-order.html?id='+encodeURIComponent(id);
      }catch(error){showError(error);}
    });
    summary.append(heading,list,totalNode,form);content.appendChild(summary);
  }

  function render(){
    try{
      if(moduleName==='menu')renderOffers();
      else if(moduleName==='cart')renderCart();
      else if(moduleName==='wishlist')renderWishlist();
      else if(moduleName==='payment')renderPayment();
      else content.replaceChildren(messageElement('Unknown module.'));
    }catch(error){showError(error);}
  }

  // ---------- Menu dish search ----------
  function initMenuSearch(){
    const form=document.querySelector('#menuSearchForm');
    if(!form||moduleName!=='menu') return;
    const input=form.querySelector('#menuSearchInput');
    const clearBtn=form.querySelector('#menuSearchClear');
    const submitBtn=form.querySelector('button[type="submit"]');
    const suggestionsNode=form.querySelector('#menuSearchSuggestions');
    const statusNode=document.querySelector('#menuSearchStatus');
    const resultsNode=document.querySelector('#menuSearchResults');
    let controller=null, inFlight=null, suggestTimer=null, suggestController=null;
    let suggestionItems=[], activeSuggestion=-1;

    const normalize=value=>String(value||'').replace(/\s+/g,' ').trim();
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};

    function setStatus(message,kind){
      statusNode.textContent=message||'';
      statusNode.className='menu-search-status'+(kind?' '+kind:'');
    }
    function showResults(show){ resultsNode.hidden=!show; content.hidden=show; }
    function syncClear(){ clearBtn.hidden=!input.value; }
    function hideSuggestions(){
      suggestionsNode.replaceChildren();
      suggestionsNode.hidden=true;
      suggestionItems=[];
      activeSuggestion=-1;
      input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
    }
    function chooseSuggestion(item){
      if(!item) return;
      input.value=item.text;
      syncClear();
      hideSuggestions();
      runSearch(item.text);
    }
    function renderSuggestions(items){
      const seen=new Set();
      suggestionItems=items.filter(item=>{
        if(!item||item.type==='search'||typeof item.text!=='string') return false;
        const key=item.text.toLowerCase();
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0,6);
      activeSuggestion=-1;
      suggestionsNode.replaceChildren();
      if(!suggestionItems.length){hideSuggestions();return;}
      suggestionItems.forEach((item,index)=>{
        const option=el('button','menu-search-suggestion');
        option.type='button';
        option.id='menuSearchSuggestion'+index;
        option.setAttribute('role','option');
        option.setAttribute('aria-selected','false');
        const icon=el('span','menu-search-suggestion-icon',item.type==='variant'?'✨':'🍽️');
        icon.setAttribute('aria-hidden','true');
        const text=el('span','menu-search-suggestion-text');
        text.append(el('strong',null,item.text),el('small',null,item.type==='variant'?'Dish variation':'Food item'));
        option.append(icon,text);
        option.addEventListener('mousedown',event=>event.preventDefault());
        option.addEventListener('click',()=>chooseSuggestion(item));
        suggestionsNode.appendChild(option);
      });
      suggestionsNode.hidden=false;
      input.setAttribute('aria-expanded','true');
    }
    function setActiveSuggestion(index){
      activeSuggestion=index;
      Array.from(suggestionsNode.children).forEach((option,i)=>{
        const active=i===activeSuggestion;
        option.classList.toggle('active',active);
        option.setAttribute('aria-selected',String(active));
      });
      if(activeSuggestion>=0) input.setAttribute('aria-activedescendant','menuSearchSuggestion'+activeSuggestion);
      else input.removeAttribute('aria-activedescendant');
    }

    function resultCard(item){
      const card=el('article','search-result');
      const media=el('div','search-result-media');
      if(item.image){
        const img=el('img'); img.src=item.image; img.alt=item.name; img.loading='lazy'; img.width=96; img.height=96; media.appendChild(img);
      }else{
        const icon=el('span',null,item.icon||'🍽️'); icon.setAttribute('aria-hidden','true'); media.appendChild(icon);
      }
      const body=el('div','search-result-body');
      const head=el('div','search-result-head');
      head.append(el('strong','search-result-name',item.name),el('span','search-result-platform',item.platformLabel));
      body.appendChild(head);
      if(item.description) body.appendChild(el('p','search-result-desc',item.description));
      if(item.requestedVariant) body.appendChild(el('p','search-result-note','Matched on: '+item.requestedVariant+'. Variant-level pricing is not available, so the price shown is the platform’s listed '+item.name.toLowerCase()+' price.'));
      if(Array.isArray(item.variants)&&item.variants.length){
        body.appendChild(el('p','search-result-variants','Options: '+item.variants.map(v=>typeof v==='string'?v:(v&&v.name)||'').filter(Boolean).join(', ')));
      }
      const facts=el('ul','search-result-facts');
      const addFact=text=>{ if(text) facts.appendChild(el('li',null,text)); };
      if(item.available===true) addFact('Available');
      else if(item.available===false) addFact('Currently unavailable');
      else addFact('Availability not verified');
      if(item.mins) addFact(item.sourceType==='live_integration'?'Delivery ~'+item.mins+' min':'Est. delivery ~'+item.mins+' min (catalogue estimate)');
      if(item.rating) addFact('⭐ '+item.rating);
      if(item.discountPct>0&&item.sourceType!=='live_integration') addFact(item.discountPct+'% off listed price');
      if(Array.isArray(item.offers)) item.offers.forEach(o=>addFact(typeof o==='string'?o:(o&&o.text)||''));
      body.appendChild(facts);
      body.appendChild(el('span','search-result-source '+(item.sourceType==='live_integration'?'live':'stored'),
        item.sourceType==='live_integration'?'Live integration':'FoodNova catalogue · demo data, not live'));

      const side=el('div','search-result-side');
      side.appendChild(el('span','module-item-price',rupees(item.price)));
      if(item.was>item.price) side.appendChild(el('s','search-result-was',rupees(item.was)));
      const actions=el('div','module-item-actions');
      actions.appendChild(addButton(item));
      side.appendChild(actions);
      card.append(media,body,side);
      return card;
    }

    function renderResponse(data){
      resultsNode.replaceChildren();
      const sources=Array.isArray(data.sources)?data.sources:[];
      const unavailable=sources.filter(s=>s.live==='unavailable').map(s=>s.label);
      const errored=sources.filter(s=>s.live==='error').map(s=>s.label+' ('+s.message+')');
      if(!data.results.length){
        const empty=el('div','search-empty');
        empty.append(el('strong',null,'No dishes found for “'+data.query+'”.'),
          el('p',null,'We only list dishes that exist in our catalogue or a connected source. Try a simpler name like “pizza”, “burger” or “ramen”, or check the spelling.'));
        resultsNode.appendChild(empty);
        setStatus('0 results for “'+data.query+'”.');
      }else{
        data.results.forEach(item=>resultsNode.appendChild(resultCard(item)));
        setStatus(data.count+(data.count===1?' result':' results')+' for “'+data.query+'”.');
      }
      const notes=[];
      if(unavailable.length) notes.push('Live menus are not connected for '+unavailable.join(', ')+' (an authorised integration is required). Results come from FoodNova’s own catalogue, whose prices are illustrative.');
      if(errored.length) notes.push('Some sources could not be reached: '+errored.join('; ')+'.');
      if(notes.length) resultsNode.appendChild(el('p','search-source-note',notes.join(' ')));
      showResults(true);
    }

    async function runSearch(rawQuery){
      const query=normalize(rawQuery);
      if(!query){ setStatus('Type a dish name to search.','error'); input.focus(); return; }
      if(inFlight===query.toLowerCase()) return; // identical request already running
      if(controller) controller.abort();
      controller=new AbortController(); inFlight=query.toLowerCase();
      submitBtn.disabled=true; resultsNode.setAttribute('aria-busy','true');
      setStatus('Searching for “'+query+'”…','loading');
      try{
        const response=await fetch('/api/menu-search?q='+encodeURIComponent(query),{signal:controller.signal});
        const data=await response.json().catch(()=>null);
        if(!response.ok||!data||!Array.isArray(data.results)) throw new Error('Search is unavailable right now.');
        renderResponse(data);
        try{history.replaceState(null,'','?q='+encodeURIComponent(query));}catch(e){}
      }catch(error){
        if(error.name==='AbortError') return;
        resultsNode.replaceChildren(el('p','search-error','Search could not be completed. Check that the server is running and try again.'));
        showResults(true); setStatus('Search failed.','error');
      }finally{
        inFlight=null; submitBtn.disabled=false; resultsNode.removeAttribute('aria-busy');
      }
    }

    function clearSearch(){
      if(controller) controller.abort();
      if(suggestController) suggestController.abort();
      clearTimeout(suggestTimer);
      inFlight=null; input.value=''; syncClear(); setStatus('');
      hideSuggestions();
      resultsNode.replaceChildren(); showResults(false);
      try{history.replaceState(null,'',location.pathname);}catch(e){}
      input.focus();
    }

    form.addEventListener('submit',event=>{ event.preventDefault(); hideSuggestions(); runSearch(input.value); });
    clearBtn.addEventListener('click',clearSearch);
    input.addEventListener('keydown',event=>{
      if(event.key==='ArrowDown'&&suggestionItems.length){event.preventDefault();setActiveSuggestion((activeSuggestion+1)%suggestionItems.length);}
      else if(event.key==='ArrowUp'&&suggestionItems.length){event.preventDefault();setActiveSuggestion((activeSuggestion-1+suggestionItems.length)%suggestionItems.length);}
      else if(event.key==='Enter'&&activeSuggestion>=0){event.preventDefault();chooseSuggestion(suggestionItems[activeSuggestion]);}
      else if(event.key==='Escape'&&suggestionsNode.hidden&&input.value) clearSearch();
      else if(event.key==='Escape') hideSuggestions();
    });
    input.addEventListener('input',()=>{
      syncClear(); clearTimeout(suggestTimer);
      if(suggestController) suggestController.abort();
      const q=normalize(input.value);
      if(q.length<2){ hideSuggestions(); return; }
      suggestTimer=setTimeout(async()=>{
        suggestController=new AbortController();
        try{
          const response=await fetch('/api/suggestions?q='+encodeURIComponent(q),{cache:'no-store',signal:suggestController.signal});
          if(!response.ok) throw new Error('Suggestion request failed: '+response.status);
          const data=await response.json();
          const menuMatches=[...new Set(catalog
            .map(item=>String(item.name||'').trim())
            .filter(name=>name&&name.toLowerCase().includes(q.toLowerCase())))]
            .sort((a,b)=>Number(b.toLowerCase().startsWith(q.toLowerCase()))-Number(a.toLowerCase().startsWith(q.toLowerCase())))
            .map(text=>({text,type:'food'}));
          renderSuggestions([...menuMatches,...(Array.isArray(data.suggestions)?data.suggestions:[])]);
        }catch(error){
          if(error.name!=='AbortError') hideSuggestions();
        }
      },250);
    });
    document.addEventListener('click',event=>{
      if(!form.contains(event.target)) hideSuggestions();
    });

    const initial=new URLSearchParams(location.search).get('q');
    if(initial){ input.value=normalize(initial); syncClear(); runSearch(input.value); }
  }

  fetch('/api/marketplace').then(response=>{
    if(!response.ok)throw new Error('Marketplace request failed: '+response.status);
    return response.json();
  }).then(items=>{
    if(!Array.isArray(items))throw new Error('Marketplace response was not a list');
    catalog=items;render();initMenuSearch();
  }).catch(showError);
})();
