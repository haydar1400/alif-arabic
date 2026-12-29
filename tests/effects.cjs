const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','effects.js'),'utf8');
function boot(reduced=false) {
  const handlers={},winHandlers={},frames=new Map();let handle=0;
  const motion={matches:reduced,addEventListener(_,fn){this.change=fn;}};
  const ctx={document:{addEventListener:(e,fn)=>handlers[e]=fn},window:{
    matchMedia:()=>motion,addEventListener:(e,fn)=>winHandlers[e]=fn,
    requestAnimationFrame:fn=>{frames.set(++handle,fn);return handle;},
    cancelAnimationFrame:n=>frames.delete(n)
  }};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  function card(kind){
    const c={styles:{},contains:new Set([kind]),isConnected:true,style:{setProperty(k,v){c.styles[k]=v;}},classList:{add(x){c.contains.add(x);},remove(x){c.contains.delete(x);},contains(x){return c.contains.has(x);}},getBoundingClientRect:()=>({left:10,top:20,width:200,height:300}),closest:()=>c};return c;
  }
  const fire=(type,c,x=110,y=170,pt='mouse',id=1,related=null)=>handlers[type]({target:c,clientX:x,clientY:y,pointerType:pt,pointerId:id,isPrimary:true,relatedTarget:related});
  const tick=()=>{for(const [id,fn] of [...frames]){frames.delete(id);fn();}};
  return {card,fire,tick,motion,frames,winHandlers};
}
test('pointer: 3D tilt and spotlight follow the pointer, then return to neutral',()=>{
  const a=boot(),c=a.card('celestial');
  a.fire('pointermove',c,210,20);a.tick();
  assert(c.contains.has('is-tilting'));
  assert.equal(c.styles['--tilt-x'],'12.00deg');
  assert.equal(c.styles['--tilt-y'],'12.00deg');
  assert.equal(c.styles['--glare-x'],'100.0%');
  assert.equal(c.styles['--glare-y'],'0.0%');
  a.fire('pointermove',c,10,320);a.tick();
  assert.equal(c.styles['--tilt-x'],'-12.00deg');
  assert.equal(c.styles['--tilt-y'],'-12.00deg');
  a.fire('pointerout',c,10,320);assert(!c.contains.has('is-tilting'));assert.equal(c.styles['--glare-on'],'0');
});
test('touch: responds while pressed; releasing or scrolling resets without blocking gestures',()=>{
  const a=boot(),c=a.card('flashcard');
  a.fire('pointerdown',c,160,40,'touch',3);a.tick();assert(c.contains.has('is-tilting'));
  a.fire('pointermove',c,180,180,'touch',3);a.tick();assert.equal(c.styles['--glare-x'],'85.0%');
  a.fire('pointerup',c,180,180,'touch',3);assert(!c.contains.has('is-tilting'));
  a.fire('pointerdown',c,120,100,'touch',4);a.tick();a.winHandlers.scroll();assert.equal(c.styles['--glare-on'],'0');
});
test('motion preference disables effects; enabling reduced motion clears tilt',()=>{
 const a=boot(true),c=a.card('letter-tile');a.fire('pointermove',c,55,80);a.tick();assert(!c.contains.has('is-tilting'));
 a.motion.matches=false;a.fire('pointermove',c,55,80);a.tick();assert(c.contains.has('is-tilting'));
 a.motion.matches=true;a.motion.change();assert(!c.contains.has('is-tilting'));
});
