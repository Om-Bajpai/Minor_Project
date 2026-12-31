(function(){
  'use strict';
  var root=document.querySelector('.hero-bg');
  if(!root) return;

  /* Drop optimised photos into /images/hero/ using these names (WebP, ~1600px
     wide desktop; optional *-sm.webp ~800px for mobile). Missing files are
     skipped silently and the warm fallback scene is shown instead. */
  var SLIDES=[
    {name:'burger',  pos:'center 40%', fb:'radial-gradient(ellipse at 75% 40%,#c8541d,transparent 60%),linear-gradient(120deg,#2a160a,#5a2a10)'},
    {name:'pizza',   pos:'center 45%', fb:'radial-gradient(ellipse at 75% 40%,#d98a1f,transparent 60%),linear-gradient(120deg,#2b1408,#6b2c0c)'},
    {name:'ramen',   pos:'center 50%', fb:'radial-gradient(ellipse at 75% 40%,#b8661a,transparent 60%),linear-gradient(120deg,#1f130a,#4c2a12)'},
    {name:'dessert', pos:'center 50%', fb:'radial-gradient(ellipse at 75% 40%,#a8481f,transparent 60%),linear-gradient(120deg,#26120b,#552414)'},
    {name:'drinks',  pos:'center 50%', fb:'radial-gradient(ellipse at 75% 40%,#c07a22,transparent 60%),linear-gradient(120deg,#221409,#523312)'},
    {name:'feast',   pos:'center 45%', fb:'radial-gradient(ellipse at 75% 40%,#d0601c,transparent 60%),linear-gradient(120deg,#2a150a,#5e2b0f)'}
  ];
  var HOLD=6000, reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  var small=window.matchMedia('(max-width:720px)');
  var els=[], idx=0, timer=null, ready={};
  var foodSlides=[
    {name:'Smash Burger', emoji:'🍔', float:['🍟','🥤','🍅']},
    {name:'Stone-Baked Pizza', emoji:'🍕', float:['🧀','🍅','🌿']},
    {name:'Sushi Roll', emoji:'🍣', float:['🥢','🍙','✨']},
    {name:'Ramen Bowl', emoji:'🍜', float:['🥚','🍥','🌶️']},
    {name:'Sweet Treat', emoji:'🍰', float:['🍓','🍦','✨']},
    {name:'Iced Drink', emoji:'🧋', float:['🧊','🍋','✨']}
  ];
  var foodObject=document.getElementById('foodObject');
  var foodName=document.getElementById('foodName');
  var foodDots=Array.prototype.slice.call(document.querySelectorAll('.food-dot'));
  var foodFloats=Array.prototype.slice.call(document.querySelectorAll('.food-float'));
  var foodTransition=null;

  SLIDES.forEach(function(s,i){
    var d=document.createElement('div');
    d.className='hb-slide is-fallback';
    d.style.setProperty('--pos',s.pos);
    d.style.setProperty('--fallback',s.fb);
    root.appendChild(d); els.push(d);
  });

  function url(s){ return '/images/hero/'+s.name+(small.matches?'-sm':'')+'.webp'; }
  function load(i){
    var s=SLIDES[i]; if(ready[i]!==undefined) return;
    ready[i]=false;
    var img=new Image();
    img.onload=function(){
      ready[i]=true;
      els[i].style.backgroundImage='url("'+img.src+'")';
      els[i].classList.remove('is-fallback');
    };
    img.onerror=function(){
      if(small.matches && img.src.indexOf('-sm.')>-1){ img.src='/images/hero/'+s.name+'.webp'; return; }
      ready[i]=false; /* keep fallback scene */
    };
    img.src=url(s);
  }
  function show(i){
    els.forEach(function(e,k){ e.classList.toggle('is-active',k===i); });
    updateFood(i);
    idx=i; load((i+1)%SLIDES.length); /* preload next only */
  }
  function updateFood(i){
    if(!foodObject || !foodName) return;
    var slide=foodSlides[i%foodSlides.length];
    foodObject.classList.add('is-changing');
    if(foodTransition) clearTimeout(foodTransition);
    foodTransition=setTimeout(function(){
      foodObject.textContent=slide.emoji;
      foodName.textContent=slide.name;
      foodObject.classList.remove('is-changing');
      foodTransition=null;
    },180);
    foodFloats.forEach(function(el,k){ el.textContent=slide.float[k]; });
    foodDots.forEach(function(dot,k){
      var active=k===i%foodSlides.length;
      dot.classList.toggle('is-active',active);
      if(active) dot.setAttribute('aria-current','true');
      else dot.removeAttribute('aria-current');
    });
  }
  function next(){ show((idx+1)%SLIDES.length); }
  function start(){ stop(); if(!reduce.matches && !document.hidden) timer=setInterval(next,HOLD); }
  function stop(){ if(timer){ clearInterval(timer); timer=null; } }

  foodDots.forEach(function(dot,i){
    dot.addEventListener('click',function(){ show(i%SLIDES.length); });
  });
  load(0); show(0);
  start();
  document.addEventListener('visibilitychange',start);
  if(reduce.addEventListener) reduce.addEventListener('change',start);
})();
