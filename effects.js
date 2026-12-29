/* ALIF — lightweight 3D card interaction. No external dependencies. */
(function(){
  'use strict';
  const selector='.celestial, .letter-tile, .flashcard, .lesson-card:not(:disabled)';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let active=null, rect=null, pointerId=null, pending=null, frame=0;
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const cardOf=target=>target&&typeof target.closest==='function'?target.closest(selector):null;
  function reset(){
    if(frame){window.cancelAnimationFrame(frame);frame=0;}
    pending=null;
    if(active){
      active.classList.remove('is-tilting');
      for(const [name,value] of [['--tilt-x','0deg'],['--tilt-y','0deg'],['--glare-x','50%'],['--glare-y','50%'],['--glare-on','0']])active.style.setProperty(name,value);
    }
    active=null;rect=null;pointerId=null;
  }
  function begin(card,e){
    if(reduced.matches||!card)return false;
    if(active!==card){
      reset();
      active=card;rect=card.getBoundingClientRect();pointerId=e.pointerId;
      if(!rect.width||!rect.height){reset();return false;}
      active.classList.add('is-tilting');
    }
    return true;
  }
  function apply(){
    frame=0;
    if(!active||!pending||!active.isConnected){reset();return;}
    const {x,y}=pending;pending=null;
    const px=clamp((x-rect.left)/rect.width,0,1),py=clamp((y-rect.top)/rect.height,0,1);
    const strength=active.classList.contains('flashcard')?7:active.classList.contains('celestial')?12:9;
    active.style.setProperty('--tilt-x',((.5-py)*strength*2).toFixed(2)+'deg');
    active.style.setProperty('--tilt-y',((px-.5)*strength*2).toFixed(2)+'deg');
    active.style.setProperty('--glare-x',(px*100).toFixed(1)+'%');
    active.style.setProperty('--glare-y',(py*100).toFixed(1)+'%');
    active.style.setProperty('--glare-on','1');
  }
  function aim(card,e){
    if(!begin(card,e))return;
    pending={x:e.clientX,y:e.clientY};
    if(!frame)frame=window.requestAnimationFrame(apply);
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){
      const card=cardOf(e.target);
      if(card)aim(card,e);else if(active)reset();
    }else if(active&&e.pointerId===pointerId){aim(active,e);}
  },{passive:true});
  document.addEventListener('pointerdown',e=>{
    const card=cardOf(e.target);
    if(card&&e.isPrimary!==false)aim(card,e);
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    if(e.pointerType==='mouse'&&active&&cardOf(e.relatedTarget)!==active)reset();
  },{passive:true});
  document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&e.pointerId===pointerId)reset();},{passive:true});
  document.addEventListener('pointercancel',e=>{if(e.pointerId===pointerId)reset();},{passive:true});
  window.addEventListener('blur',reset);
  window.addEventListener('scroll',reset,{passive:true});
  if(typeof reduced.addEventListener==='function')reduced.addEventListener('change',()=>{if(reduced.matches)reset();});
})();
