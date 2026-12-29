const test=require('node:test');
const assert=require('node:assert/strict');
const D=require('../data.js'),E=require('../engine.js'),G=require('../games.js');
test('train collects 28 unique letters in order, never loses or spawns food in its body',()=>{
 for(let trial=0;trial<20;trial++){
  const s=G.train();assert.equal(G.WAGONS,3);assert.equal(s.body.length,4);let count=0;
  while(!s.done&&count++<500){
    assert(s.food&&!s.body.some(p=>p.x===s.food.x&&p.y===s.food.y));
    const r=G.step(s,G.towards(s));assert.equal(s.body.length,4);
    assert(s.body.every(p=>p.x>=0&&p.x<s.cols&&p.y>=0&&p.y<s.rows));
    if(r.caught!==null)assert.equal(r.caught,s.caught.length-1);
  }
  assert(s.done);assert.deepEqual(s.caught,D.letters.map(l=>l.id));assert.equal(s.food,null);
  assert.deepEqual(G.step(s),{caught:null,done:true});
 }
});
test('train wraps at edges, permits body overlap and can play four letters',()=>{
 const s=G.train([0,1,2,3]);s.body=[{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:3,y:0}];s.food={x:4,y:3,id:0};
 G.step(s,'left');assert.deepEqual(s.body[0],{x:6,y:0});
 G.step(s,'up');assert.deepEqual(s.body[0],{x:6,y:5});
 G.step(s,'down');assert.deepEqual(s.body[0],{x:6,y:0});assert(!s.done);
 let n=0;while(!s.done&&n++<100)G.step(s,G.towards(s));assert.deepEqual(s.caught,[0,1,2,3]);assert.equal(s.body.length,4);
});
test('adult game: 12 contextual forms, 4 unique choices, no effect on official progress',()=>{
 const p=E.blank(),g=G.formsGame([0,1,2,3]);let counts={initial:0,medial:0,final:0};
 for(let i=0;i<12;i++){
   const q=g.items[g.index];counts[q.position]++;
   assert.equal(q.glyph,D.letters[q.id].forms[q.position]);assert.equal(new Set(q.options).size,4);assert(q.options.includes(q.id));
   assert(G.formsAnswer(g,i===0?q.options.find(id=>id!==q.id):q.id));assert(!G.formsAnswer(g,q.id));assert(G.formsNext(g));
 }
 assert(g.done);assert.equal(g.correct,11);assert.deepEqual(counts,{initial:4,medial:4,final:4});assert.equal(E.known(p),0);assert.equal(p.passed.length,0);
});
test('saved profile migration and invalid value validation',()=>{
 const p=E.blank();delete p.profile;assert.equal(E.sanitize(p).profile,'adult');p.profile='child';assert.equal(E.sanitize(p).profile,'child');p.profile='invalid';assert.equal(E.sanitize(p).profile,'adult');
});
test('wagons face the preceding segment including wrapped edges',()=>{
 const s=G.train([0]);s.body=[{x:0,y:0},{x:6,y:0},{x:6,y:5}];
 assert.equal(G.wagonDirection(s,1),'right');assert.equal(G.wagonDirection(s,2),'down');
});
