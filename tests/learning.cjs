const {test}=require('node:test'),assert=require('node:assert/strict');
const L=require('../learning.js'),D=require('../data.js'),E=require('../engine.js'),G=require('../games.js');
test('28 independent notes, eight signs, unchanged 10 word spellings',()=>{
 assert.equal(L.notes.length,28);assert.equal(L.marks.length,8);
 for(const n of L.notes)assert(n.articulation&&n.tip&&n.word&&n.translation);
 assert.deepEqual(L.vocalWords.map(w=>w.text.replace(/[\u064B-\u065F]/g,'')),D.words.map(w=>w.text));
});
test('all 28 letters and every mark give visible combinations, no bare alif with short vowels',()=>{
 for(let i=0;i<28;i++)for(let m=0;m<8;m++)for(let v=0;v<3;v++){
  const s=L.syllable(i,m,v);assert(s.glyph.includes(L.marks[m].sign));assert(s.context&&s.reading&&s.speech);
 }
 assert.equal(L.syllable(0,0).glyph,'أَ');assert.equal(L.syllable(0,1).glyph,'إِ');assert.equal(L.syllable(1,3).context,'أَبْ');
 assert(L.syllable(1,4,0).glyph.includes('ّ'));assert.equal(L.syllable(1,5).reading,'ban');
});
test('wheel all modes, no immediate repeat and weighting difficult entries',()=>{
 for(const mode of ['letters','forms','words','vowels'])for(let i=0;i<(mode==='words'?10:28);i++){const q=L.wheelQuestion(mode,i,()=>.5);assert(q.glyph&&q.answer);}
 for(let i=0;i<100;i++)assert.notEqual(L.pick(28,[],10),10);
 const counts=[0,0];for(let i=0;i<600;i++)counts[L.pick(2,[4,0],-1,()=>i/600)]++;assert.equal(counts[0],500);
});
test('wheel progress is migrated, persisted separately and sanitized',()=>{
 const p=E.blank();p.wheel={total:10,correct:8,best:4,run:2,errors:{letters:[4,0,2]}};
 const loaded=E.sanitize(JSON.parse(JSON.stringify(p)));assert.equal(loaded.wheel.correct,8);assert.equal(loaded.wheel.errors.letters[2],2);assert.equal(E.known(loaded),0);
 assert.equal(E.sanitize({...p,wheel:undefined}).wheel.total,0);
});
test('mobile 12×6 train collects all 28 letters with wrapping and intact wagons',()=>{
 const s=G.train(D.letters.map(x=>x.id),Math.random,12,6);assert.equal(s.cols,12);assert.equal(s.rows,6);
 for(let i=0;i<2000&&!s.done;i++){G.step(s,G.towards(s));assert(s.body.every(c=>c.x>=0&&c.x<12&&c.y>=0&&c.y<6));}
 assert(s.done);assert.equal(s.caught.length,28);assert.equal(s.body.length,4);
});
