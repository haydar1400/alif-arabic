const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const L=require('../learning.js');const base=path.join(__dirname,'..','assets','harakat');const ctx={};vm.createContext(ctx);
for(const n of ['fatha','kasra','damma','tanwin-a','tanwin-i','tanwin-u'])vm.runInContext(fs.readFileSync(path.join(base,n+'.js'),'utf8'),ctx);
const source=JSON.parse(fs.readFileSync(path.join(base,'sources.json'),'utf8'));const clips=ctx.ALIF_HARAKAT_CLIPS;
test('168 CC0 recordings mapped once and integrity checked against manifest',()=>{
 assert.equal(source.license,'CC0 1.0');assert.equal(source.records.length,168);assert.equal(new Set(source.records.map(r=>r.letterId+':'+r.markIndex)).size,168);
 assert.deepEqual(Object.keys(clips).map(Number),[0,1,2,5,6,7]);for(const r of source.records){const b=Buffer.from(clips[r.markIndex][r.letterId].split(',')[1],'base64');assert.equal(b.length,r.mp3_size);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.mp3_sha256);const number=Number(r.source_name.split('_')[0]);assert.equal(number===26?26:number===27?25:number-1,r.letterId);assert(r.source_md5&&r.source_id);}
 for(const a of Object.values(clips))assert.equal(a.length,28);
});
test('wheel selects only marks with an embedded recording, includes all six',()=>{
 const marks=new Set();for(let i=0;i<28;i++)for(let n=0;n<60;n++){const q=L.wheelQuestion('vowels',i,()=>n/60);assert.equal(q.vowelLetter,i);assert(clips[q.vowelMark][i]);assert.equal(q.glyph,L.syllable(i,q.vowelMark).glyph);marks.add(q.vowelMark);}
 assert.deepEqual([...marks].sort((a,b)=>a-b),L.recordedMarks);
});
