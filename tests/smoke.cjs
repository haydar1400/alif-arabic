const {test}=require('node:test');
const assert=require('node:assert/strict');
const D=require('../data.js');const E=require('../engine.js');
test('28 unique letters, exactly 14 of each group, six non-joining, official names/forms',()=>{
const expected='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
assert.equal(D.letters.map(x=>x.char).join(''),expected);
assert.deepEqual(D.letters.map(x=>x.name),['Алиф','Ба','Та','Са','Джим','Ха','Хо','Даль','Заль','Ра','Зайн','Син','Шин','Сод','Дод','То','Зо','Айн','Гайн','Фа','Каф','Кяф','Лям','Мим','Нун','Ха лёгкая','Вав','Йа']);
assert.equal(D.letters.filter(x=>x.group==='sun').map(x=>x.char).join(''),'تثدذرزسشصضطظلن');
assert.equal(D.letters.filter(x=>x.group==='moon').map(x=>x.char).join(''),'ابجحخعغفقكمهوي');
assert.equal(D.letters.filter(x=>!x.joinsNext).map(x=>x.char).join(''),'ادذرزو');
for(const l of D.letters){assert.equal(l.forms.initial,l.char+(l.joinsNext?'ـ':''));assert.equal(l.forms.medial,'ـ'+l.char+(l.joinsNext?'ـ':''));assert.equal(l.forms.final,'ـ'+l.char);}
assert.equal(new Set(D.letters.map(x=>x.char)).size,28);
});
test('10 words exactly, exact spelling and parts',()=>{
assert.deepEqual(D.words.map(x=>[x.text,x.translation]),[['باب','дверь'],['بيت','дом'],['كتاب','книга'],['قلم','ручка'],['شمس','солнце'],['قمر','луна'],['ماء','вода'],['خبز','хлеб'],['مسجد','мечеть'],['مدرسة','школа']]);
D.words.forEach(w=>assert.equal(w.parts.join(''),w.text));
});
test('7 lessons, 4 per lesson, unique 4 choices, 12 scored and six per direction',()=>{
const p=E.blank();
for(let i=0;i<7;i++){
assert(E.unlocked(p,i));const q=E.createQuiz(i,p),m={name:0,letter:0},ids={};
while(!q.finished){const c=q.current;assert(c.scored);m[c.mode]++;ids[c.id]=(ids[c.id]||0)+1;assert.equal(new Set(c.options).size,4);assert(c.options.includes(c.id));assert(E.submit(q,p,c.id));assert(!E.submit(q,p,c.id));E.nextQuestion(q,p);}
assert.deepEqual(m,{name:6,letter:6});assert.deepEqual(Object.values(ids),[3,3,3,3]);assert.equal(q.score,12);assert.equal(p.passed.length,i+1);
}
assert.equal(E.known(p),28);
});
test('nine correct does not unlock; ten does; retries are not scored',()=>{
for(const wrong of [2,3]){
const p=E.blank(),q=E.createQuiz(0,p);let mistakes=0,n=0;
while(!q.finished&&n++<200){let id=q.current.id;if(q.current.scored&&mistakes<wrong){id=q.current.options.find(x=>x!==id);mistakes++;}E.submit(q,p,id);E.nextQuestion(q,p);}
assert(q.finished);assert.equal(q.score,12-wrong);assert.equal(q.scoredDone,12);assert(q.extraDone>0);assert.equal(E.unlocked(p,1),wrong===2);assert.equal(E.difficultIds(p).length,0);
}
});
test('delayed recurrence and three correct streak, late error remains in same session',()=>{
for(const wrongIndex of [0,11]){
const p=E.blank(),q=E.createQuiz(0,p);let wrongId,wrongPosition,firstRetry=null,steps=0;
while(!q.finished&&steps++<120){
 const c=q.current;let selected=c.id;
 if(c.scored&&q.scoredDone===wrongIndex&&wrongId===undefined){wrongId=c.id;wrongPosition=q.position;selected=c.options.find(id=>id!==c.id);}
 else if(c.id===wrongId&&firstRetry===null){firstRetry=q.position;assert(!c.scored);}
 E.submit(q,p,selected);E.nextQuestion(q,p);
}
assert(firstRetry-wrongPosition>=3&&firstRetry-wrongPosition<=5);assert(q.finished);assert.equal(q.score,11);assert(p.stats[wrongId].streak>=3);
}
});
test('options favor confusable letters and correct index changes',()=>{
for(let i=0;i<28;i++)for(let n=0;n<50;n++){const c=E.choices(i);assert.equal(c.length,4);assert.equal(new Set(c).size,4);assert(c.includes(i));const group=D.similar.find(g=>g.includes(i));if(group)assert.equal(c.filter(x=>group.includes(x)).length,Math.min(4,group.length));}
const p=E.blank(),q=E.createQuiz(0,p);let prev=-1;while(!q.finished){const idx=q.current.options.indexOf(q.current.id);assert.notEqual(idx,prev);prev=idx;E.submit(q,p,q.current.id);E.nextQuestion(q,p);}
});
test('save / reload ongoing quiz including selected feedback; corrupted storage safe',()=>{
const p=E.blank();p.quiz=E.createQuiz(0,p);E.submit(p.quiz,p,p.quiz.current.id);let raw;
const storage={setItem:(k,v)=>raw=v,getItem:()=>raw};assert(E.store(storage,p));const r=E.load(storage);assert.deepEqual(r.quiz,p.quiz);assert.equal(r.stats[p.quiz.current.id].correct,1);E.nextQuestion(r.quiz,r);assert.equal(r.quiz.position,1);
raw='{broken';assert.deepEqual(E.load(storage),E.blank());raw=JSON.stringify({version:1,passed:[5],stats:[{wrong:-2}],quiz:{lesson:8}});assert.deepEqual(E.load(storage),E.blank());
assert(!E.store({setItem(){throw Error()}},p));
});
test('local dates, missed day, duplicate day and yesterday streak',()=>{
const p=E.blank();E.markDay(p,new Date(2026,11,28,23,58));E.markDay(p,new Date(2026,11,29,0,1));E.markDay(p,new Date(2026,11,29,18,0));assert.equal(p.days.length,2);
assert.equal(E.streakDays(p.days,new Date(2026,11,29,23)),2);assert.equal(E.streakDays(p.days,new Date(2026,11,30,9)),2);assert.equal(E.streakDays(p.days,new Date(2027,0,1,9)),0);
});
test('dedicated repetition works with only one difficult letter',()=>{
const p=E.blank();E.answer(p,0,false);const q=E.createQuiz(null,p);let i=0;while(!q.finished&&i++<80){E.submit(q,p,q.current.id);E.nextQuestion(q,p);}
assert(q.finished);assert.equal(E.difficultIds(p).length,0);assert(p.stats[0].streak>=3);
});
