(function(){
  'use strict';
  const $=(s,c)=>(c||document).querySelector(s);
  const $$=(s,c)=>Array.from((c||document).querySelectorAll(s));
  const USER_KEY='fnb-demo-user', EMAIL_KEY='fnb-demo-email';
  const store={
    get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
    set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} },
    del(k){ try{ localStorage.removeItem(k); }catch(e){} }
  };
  const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const params=new URLSearchParams(location.search);

  // Only same-site, relative redirect targets are allowed (no open redirects).
  function safeNext(){
    const n=params.get('next')||'';
    if(/^\/(?!\/)[^\\\u0000-\u001f]*$/.test(n) && !/^\/login\.html/i.test(n)) return n;
    return '/index.html';
  }
  const NEXT=safeNext();
  ['#welcomeContinue','#successGo'].forEach(s=>{ const a=$(s); if(a) a.setAttribute('href',NEXT); });

  const titleCase=s=>s.replace(/[._-]+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase()) || 'Friend';

  // ---------- views ----------
  const views=$$('.login-view');
  function showView(name, focusSel){
    views.forEach(v=>{ v.hidden = v.dataset.view!==name; });
    const f = focusSel ? $(focusSel) : null;
    if(f) setTimeout(()=>f.focus(),30);
  }

  // ---------- tabs ----------
  const tabSignin=$('#tab-signin'), tabSignup=$('#tab-signup');
  const signinForm=$('#signinForm'), signupForm=$('#signupForm');
  function setTab(which, focus){
    const up = which==='signup';
    tabSignin.classList.toggle('active',!up); tabSignup.classList.toggle('active',up);
    tabSignin.setAttribute('aria-selected',String(!up)); tabSignup.setAttribute('aria-selected',String(up));
    tabSignin.tabIndex=up?-1:0; tabSignup.tabIndex=up?0:-1;
    signinForm.hidden=up; signupForm.hidden=!up;
    $('#loginTitle').textContent=up?'Create account':'Sign in';
    $('#authEyebrow').textContent=up?'Join the bazaar':'Welcome back';
    $('#authDescription').textContent=up?'Create a demo account to start hunting deals.':'Log in to continue exploring food deals.';
    document.title=(up?'Create account':'Login')+' — 56FoodNova Bazaar';
    try{ history.replaceState(null,'',up?'#signup':location.pathname+location.search); }catch(e){}
    if(focus) $(up?'#suName':'#siEmail').focus();
  }
  tabSignin.addEventListener('click',()=>setTab('signin',true));
  tabSignup.addEventListener('click',()=>setTab('signup',true));
  [tabSignin,tabSignup].forEach(t=>t.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); const up=t===tabSignin; setTab(up?'signup':'signin',false); (up?tabSignup:tabSignin).focus(); }
  }));

  // ---------- field helpers ----------
  function setError(input,msg){
    const err=$('#'+input.id+'Error'); const field=input.closest('.login-field')||input.parentNode;
    if(err) err.textContent=msg||'';
    input.setAttribute('aria-invalid',msg?'true':'false');
    field.classList.toggle('has-error',!!msg);
    return !msg;
  }
  function shake(form){ const c=$('#loginCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  function clearOnInput(form){ $$('input',form).forEach(i=>i.addEventListener('input',()=>{ if(i.getAttribute('aria-invalid')==='true') setError(i,''); })); }
  [signinForm,signupForm,$('#forgotForm')].forEach(clearOnInput);

  // show/hide password
  $$('.login-pw-toggle').forEach(btn=>btn.addEventListener('click',()=>{
    const inp=$('#'+btn.dataset.target); const show=inp.type==='password';
    inp.type=show?'text':'password';
    btn.textContent=show?'Hide':'Show'; btn.setAttribute('aria-pressed',String(show)); btn.setAttribute('aria-label',show?'Hide password':'Show password');
    inp.focus();
  }));

  // caps-lock hint
  const caps=$('#siCaps'), siPassword=$('#siPassword');
  ['keydown','keyup'].forEach(ev=>siPassword.addEventListener(ev,e=>{ if(e.getModifierState) caps.hidden=!e.getModifierState('CapsLock'); }));
  siPassword.addEventListener('blur',()=>{ caps.hidden=true; });

  // remembered email
  const savedEmail=store.get(EMAIL_KEY);
  if(savedEmail){ $('#siEmail').value=savedEmail; $('#siRemember').checked=true; }

  // ---------- submit with loading state ----------
  function withLoading(form,fn){
    const btn=$('.login-submit',form); btn.classList.add('loading'); btn.disabled=true;
    setTimeout(()=>{ btn.classList.remove('loading'); btn.disabled=false; fn(); },900);
  }

  // countdown to redirect
  let redirectTimer=null;
  function succeed(name,heading){
    store.set(USER_KEY,name);
    $('#successTitle').textContent=heading+', '+name+'!';
    showView('success','#successGo');
    let n=3; $('#successCount').textContent=n;
    clearInterval(redirectTimer);
    redirectTimer=setInterval(()=>{
      n--; $('#successCount').textContent=Math.max(n,0);
      if(n<=0){ clearInterval(redirectTimer); location.href=NEXT; }
    },1000);
  }
  $('#successStay').addEventListener('click',()=>{ clearInterval(redirectTimer); $('#successText').textContent='Redirect cancelled. Use “Go now” whenever you’re ready.'; });

  // ---------- sign in ----------
  signinForm.addEventListener('submit',e=>{
    e.preventDefault();
    const em=$('#siEmail'), pw=$('#siPassword'); const email=em.value.trim();
    let ok=true;
    ok=setError(em, !email?'Enter your email.':!EMAIL_RE.test(email)?'That doesn’t look like a valid email.':'') && ok;
    ok=setError(pw, !pw.value?'Enter your password.':pw.value.length<6?'Password must be at least 6 characters.':'') && ok;
    if(!ok){ shake(); (em.getAttribute('aria-invalid')==='true'?em:pw).focus(); return; }
    withLoading(signinForm,()=>{
      if($('#siRemember').checked) store.set(EMAIL_KEY,email); else store.del(EMAIL_KEY);
      pw.value='';
      succeed(titleCase(email.split('@')[0]),'Welcome back');
    });
  });

  // guest
  $('#guestBtn').addEventListener('click',()=>succeed('Guest','Welcome'));

  // ---------- sign up ----------
  const suPw=$('#suPassword'), meter=$('#suMeter'), strengthText=$('#suStrengthText');
  function rules(v){ return {len:v.length>=8, case:/[a-z]/.test(v)&&/[A-Z]/.test(v), num:/\d/.test(v), sym:/[^A-Za-z0-9]/.test(v)}; }
  function updateStrength(){
    const v=suPw.value, r=rules(v); let score=Object.values(r).filter(Boolean).length; if(!v) score=0;
    $$('#suRules li').forEach(li=>li.classList.toggle('ok',!!r[li.dataset.rule]));
    meter.dataset.score=String(score);
    strengthText.textContent=!v?'Use 8+ characters with upper & lower case and a number.':['','Weak','Fair','Good','Strong'][score]+' password';
  }
  suPw.addEventListener('input',updateStrength);

  signupForm.addEventListener('submit',e=>{
    e.preventDefault();
    const nm=$('#suName'), em=$('#suEmail'), cf=$('#suConfirm'), terms=$('#suTerms');
    const name=nm.value.trim(), email=em.value.trim(), r=rules(suPw.value);
    let ok=true, first=null;
    function chk(input,msg){ const good=setError(input,msg); if(!good&&!first) first=input; ok=good&&ok; }
    chk(nm, name.length<2?'Enter your name.':'');
    chk(em, !email?'Enter your email.':!EMAIL_RE.test(email)?'That doesn’t look like a valid email.':'');
    chk(suPw, !suPw.value?'Create a password.':!(r.len&&r.case&&r.num)?'Needs 8+ characters, upper & lower case and a number.':'');
    chk(cf, !cf.value?'Repeat your password.':cf.value!==suPw.value?'Passwords don’t match.':'');
    const te=$('#suTermsError'); te.textContent=terms.checked?'':'Please tick this box to continue.'; if(!terms.checked){ ok=false; if(!first) first=terms; }
    if(!ok){ shake(); first.focus(); return; }
    withLoading(signupForm,()=>{
      suPw.value=''; cf.value=''; updateStrength();
      succeed(titleCase(name.split(' ')[0]),'Welcome');
    });
  });

  // ---------- forgot password ----------
  $('#forgotLink').addEventListener('click',()=>{ $('#fgEmail').value=$('#siEmail').value; $('#fgSuccess').hidden=true; showView('forgot','#fgEmail'); });
  $('#backToSignin').addEventListener('click',()=>{ showView('auth','#siEmail'); });
  $('#forgotForm').addEventListener('submit',e=>{
    e.preventDefault();
    const em=$('#fgEmail'), email=em.value.trim();
    if(!setError(em, !email?'Enter your email.':!EMAIL_RE.test(email)?'That doesn’t look like a valid email.':'')){ shake(); em.focus(); return; }
    withLoading($('#forgotForm'),()=>{
      const s=$('#fgSuccess'); s.hidden=false;
      s.textContent='Demo only: in a real app, a reset link would be sent to '+email+'. Nothing was actually sent.';
    });
  });

  // ---------- already signed in ----------
  $('#switchAccountBtn').addEventListener('click',()=>{ store.del(USER_KEY); showView('auth','#siEmail'); });
  const current=store.get(USER_KEY);
  if(current){ $('#welcomeName').textContent=current; showView('welcome','#welcomeContinue'); }
  else { showView('auth'); if(location.hash==='#signup') setTab('signup',false); }
  if(!current) $('#siEmail').focus();
})();
