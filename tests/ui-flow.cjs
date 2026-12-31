/* DOM event simulation, not a visual browser test. No external dependencies. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const sources=['data.js','engine.js','games.js','learning.js','voice-data.js','train-audio.js',...['fatha','kasra','damma','tanwin-a','tanwin-i','tanwin-u'].map(n=>'assets/harakat/'+n+'.js'),'app.js'].map(x=>fs.readFileSync(path.join(__dirname,'..',x),'utf8'));
function boot(previous=null,voices=[{lang:'ru-RU',localService:true},{lang:'ar-SA',localService:false},{lang:'ar-EG',localService:true},{lang:'ar-SA',localService:true}],holdAudio=false,failNative=false,nativeFullscreen=false,mobile=false){
 const nodes={},handlers={},state={data:previous};
 function node(s){
  if(nodes[s])return nodes[s];
  const classes=new Set(),attrs={};
  return nodes[s]={innerHTML:'',hidden:true,returnValue:'',open:false,textContent:'',focus(){},attrs,classes,
   classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle(c,on){if(on===undefined)on=!classes.has(c);if(on)classes.add(c);else classes.delete(c);return on;},contains:c=>classes.has(c)},
   setAttribute(k,v){attrs[k]=v;},addEventListener(e,fn){handlers[s+':'+e]=fn;},insertAdjacentHTML(_,h){this.innerHTML+=h;},showModal(){this.open=true;}};
 }
 const document={querySelector:s=>s==='#trace-canvas'?null:node(s),querySelectorAll:()=>[],addEventListener:(e,fn)=>handlers[e]=fn,hidden:false,body:node('body'),fullscreenElement:null};
 if(nativeFullscreen){
  node('#train-arena').requestFullscreen=()=>{document.fullscreenElement=node('#train-arena');handlers.fullscreenchange?.();return Promise.resolve();};
  document.exitFullscreen=()=>{document.fullscreenElement=null;handlers.fullscreenchange?.();return Promise.resolve();};
 }
 const spoken=[],utterances=[],played=[],pendingAudio=[],timers=new Map(),soundEvents=[];let nextTimer=0,engine=null;
 const finish=(fn)=>{if(holdAudio)pendingAudio.push(fn);else fn();};
 const ctx={document,speechSynthesis:{getVoices:()=>voices,cancel(){},speak(u){soundEvents.push({kind:'letter',muted:engine?.muted??true});spoken.push(u.text);utterances.push(u);finish(()=>failNative?u.onerror?.():u.onend?.());}},SpeechSynthesisUtterance:function(t){this.text=t;},localStorage:{getItem:()=>state.data,setItem:(_,v)=>state.data=v},scrollTo(){},confirm:()=>true,setTimeout(fn,ms){timers.set(++nextTimer,{fn,ms});return nextTimer;},clearTimeout(id){timers.delete(id);},console};
 if(voices===null){delete ctx.speechSynthesis;delete ctx.SpeechSynthesisUtterance;}
 ctx.Audio=function(url){
  this.src=url;this.currentTime=0;this.paused=true;this.muted=false;const isEngine=url===ctx.ALIF_TRAIN_LOOP;
  if(isEngine)engine=this;
  this.play=()=>{this.paused=false;if(isEngine)soundEvents.push({kind:'engine-start',muted:this.muted});else{soundEvents.push({kind:'letter',muted:engine?.muted??true});played.push(url);finish(()=>this.onended?.());}return Promise.resolve();};
  this.pause=()=>{this.paused=true;if(isEngine)soundEvents.push({kind:'engine-stop'});};
 };ctx.window=ctx;
 if(mobile){ctx.innerWidth=390;ctx.innerHeight=844;ctx.matchMedia=q=>({matches:q.includes('pointer: coarse')||q.includes('prefers-reduced-motion')});}
 ctx.addEventListener=(type,fn)=>handlers['window:'+type]=fn;
 vm.createContext(ctx);for(const s of sources)vm.runInContext(s,ctx);
 const heard=()=>played.map(url=>{const id=Object.keys(ctx.ALIF_VOICE_CLIPS).find(k=>ctx.ALIF_VOICE_CLIPS[k]===url);assert.notEqual(id,undefined);return ctx.ALIF_DATA.letters[Number(id)].arabicName;});
 const click=(action,attrs={})=>handlers.click({target:{closest:()=>({dataset:{action,...attrs},disabled:false})}});
 const nav=v=>handlers.click({target:{closest:()=>({dataset:{nav:v},disabled:false})}});
 const hasTrainTimer=()=>[...timers.values()].some(t=>t.ms===420);
 const tickTrain=()=>{const t=[...timers.entries()].find(([,v])=>v.ms===420);assert(t,'Train should keep moving');timers.delete(t[0]);t[1].fn();};
 const hasHoverTimer=()=>[...timers.values()].some(t=>t.ms===140);
 const runHover=()=>{const t=[...timers.entries()].find(([,v])=>v.ms===140);assert(t,'Expected alphabet hover timer');timers.delete(t[0]);t[1].fn();};
 const runWheel=()=>{const t=[...timers.entries()].find(([,v])=>v.ms===3030||v.ms===60);assert(t,'Expected wheel spin timer');timers.delete(t[0]);t[1].fn();};
 return {ctx,runWheel,heard,hasHoverTimer,runHover,click,nav,html:()=>node('#main').innerHTML,progress:()=>JSON.parse(state.data),state,handlers,node,spoken,utterances,played,document,soundEvents,engine:()=>engine,loop:ctx.ALIF_TRAIN_LOOP,clips:ctx.ALIF_VOICE_CLIPS,hasTrainTimer,tickTrain,finishAudio:()=>pendingAudio.shift()?.(),pendingAudio};
}
function coords(a,kind){
 const grid=a.node('#train-grid').innerHTML;
 const m=grid.match(new RegExp('class="train-cell [^"]*'+kind+'[^"]*" data-x="(\\d+)" data-y="(\\d+)"'));
 assert(m,'Missing '+kind);
 return [Number(m[1]),Number(m[2])];
}
function steer(a){
 const [x,y]=coords(a,'engine-cell'),[fx,fy]=coords(a,'train-food');
 const dx=(fx-x+7)%7,dy=(fy-y+6)%6,dir=dx?(dx<=3?'right':'left'):(dy<=3?'down':'up');
 a.click('train-dir',{value:dir});a.tickTrain();
}
function collect(a,target){
 for(let i=0;i<500&&a.node('#train-count').textContent!==target&&a.hasTrainTimer();i++)steer(a);
 assert.equal(a.node('#train-count').textContent,target);
}
test('complete UI route: 7 lessons, cards, test, reload, words, group, drawing and reset',()=>{
 let a=boot();assert.match(a.html(),/Арабский <span>с первой буквы/);
 a.nav('alphabet');assert.equal((a.html().match(/data-action="open-letter"/g)||[]).length,28);
 a.click('filter',{filter:'groups'});assert.match(a.html(),/Шамсия/);assert.match(a.html(),/Камария/);
 a.nav('practice');assert.match(a.html(),/После прохождения всех семи уроков/);
 for(let lesson=0;lesson<7;lesson++){
  a.click('lesson',{id:String(lesson)});assert.match(a.html(),/Начать тест/);
  for(let i=0;i<4;i++){a.click('flip');assert.match(a.html(),/В середине/);if(i<3)a.click('next');}
  a.click('start-quiz');
  let steps=0;
  while(!a.progress().quiz.finished&&steps++<150){
   const q=a.progress().quiz;
   if(!q.feedback)a.click('answer',{id:String(q.current.id)});
   if(lesson===0&&steps===1){const before=a.progress();a=boot(a.state.data);a.click('resume');assert.deepEqual(a.progress(),before);assert.match(a.html(),/Правильно/);}
   a.click('quiz-next');
  }
  assert.equal(a.progress().quiz.score,12);assert.match(a.html(),/Урок пройден/);assert.equal(a.progress().passed.length,lesson+1);
 }
 a.click('words');assert.equal((a.html().match(/class="word-text|ar word-text/g)||[]).length,10);assert.match(a.html(),/ماء/);assert.match(a.html(),/مدرسة/);
 a.click('word-reveal',{id:'0'});assert.match(a.html(),/дверь/);
 a.nav('practice');a.click('group-game');assert.match(a.html(),/К какой группе/);
 a.nav('practice');a.click('find-game');assert.match(a.html(),/Найдите букву/);
 a.nav('practice');a.click('trace');assert.match(a.html(),/trace-canvas/);
 a.nav('progress');assert.match(a.html(),/28\/28/);a.click('reset');const d=a.node('#reset-dialog');d.returnValue='reset';a.handlers['#reset-dialog:close']();assert.equal(a.progress().passed.length,0);
});
test('incorrect answer visible, extra review appears and score preserved',()=>{
 let a=boot();a.click('lesson',{id:'0'});for(let i=0;i<4;i++){a.click('flip');if(i<3)a.click('next');}
 a.click('start-quiz');let q=a.progress().quiz;let wrong=q.current.options.find(x=>x!==q.current.id);
 a.click('answer',{id:String(wrong)});assert.match(a.html(),/Верный ответ/);let sawExtra=false,i=0;
 while(!a.progress().quiz.finished&&i++<100){a.click('quiz-next');q=a.progress().quiz;if(q.finished)break;if(!q.current.scored){sawExtra=true;assert.match(a.html(),/Дополнительный вопрос/);}a.click('answer',{id:String(q.current.id)});}
 assert(sawExtra);assert.equal(a.progress().quiz.score,11);assert.equal(a.progress().quiz.scoredDone,12);
});
test('the sun and moon lesson cards have a full-width banner on both sides',()=>{
 const a=boot();a.click('lesson',{id:'0'});
 assert.match(a.html(),/class="flashcard-banner moon"><span class="card-kind">Камария<\/span><\/span><span class="flashcard-content">/);
 a.click('flip');assert.match(a.html(),/class="flashcard moon is-back"/);assert.match(a.html(),/class="flashcard-banner moon"/);assert.match(a.html(),/В середине/);
 a.click('next');a.click('next');
 assert.match(a.html(),/class="flashcard-banner sun"><span class="card-kind">Шамсия<\/span><\/span><span class="flashcard-content">/);
 a.click('flip');assert.match(a.html(),/class="flashcard sun is-back"/);assert.match(a.html(),/class="flashcard-banner sun"/);
 const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
 assert.match(css,/\.flashcard-banner\.sun::before\{[\s\S]*?day-sky\.webp[\s\S]*?scaleX\(-1\)/);
 assert.match(css,/\.flashcard-banner\.moon::before\{[\s\S]*?night-sky\.webp/);
});
test('child profile persists; train collects all letters and speaks each standard Arabic letter name',()=>{
 const D=require('../data.js');
 let a=boot();a.click('profile',{profile:'child'});assert.match(a.html(),/Играть в паровозик/);assert.equal(a.progress().profile,'child');
 a=boot(a.state.data);assert.match(a.html(),/Играть в паровозик/);a.click('train-game');assert.match(a.html(),/Игра Паровозик/);
 a.click('train-toggle');collect(a,'28 / 28');
 assert.deepEqual(a.heard(),D.letters.map(l=>l.arabicName));assert.match(a.node('#train-complete').innerHTML,/Все буквы собраны/);assert.equal(a.node('#train-count').textContent,'28 / 28');
 assert.equal(a.progress().passed.length,0);assert.equal(a.progress().stats.reduce((n,x)=>n+x.correct,0),0);
 a.click('train-new',{scope:'lesson'});assert.equal(a.node('#train-count').textContent,'0 / 4');
 a.click('train-mute');a.click('train-toggle');collect(a,'4 / 4');
 assert.equal(a.heard().length,28);assert.equal(a.spoken.length,0);a.nav('practice');assert.match(a.html(),/Паровозик — собери буквы/);a.click('profile',{profile:'adult'});assert.match(a.html(),/Узнай форму/);
});
test('adult forms game UI can finish all 12 questions',()=>{
 const D=require('../data.js');const a=boot();a.nav('practice');a.click('forms-game');
 for(let i=0;i<12;i++){
   const m=a.html().match(/class="ar question-letter" lang="ar" dir="rtl">([^<]+)<\/span>/);assert(m);
   const id=D.letters.find(l=>Object.values(l.forms).includes(m[1])).id;
   a.click('forms-answer',{id:String(id)});assert.match(a.html(),/Правильно!/);
   a.click('forms-next');
 }
 assert.match(a.html(),/Практика завершена/);assert.match(a.html(),/12 \/ 12/);assert.equal(a.progress().passed.length,0);
});
test('train sprite, steam and stable recorded Arabic names even when a native voice is installed',()=>{
 const D=require('../data.js'),a=boot();
 a.click('profile',{profile:'child'});a.click('train-game');
 assert.match(a.html(),/class="train-unit locomotive/);assert.equal((a.html().match(/class="train-unit wagon/g)||[]).length,3);
 a.click('train-toggle');collect(a,'28 / 28');
 assert.deepEqual(a.heard(),D.letters.map(l=>l.arabicName));
 assert.deepEqual(a.heard().slice(0,4),['أَلِف','بَاء','تَاء','ثَاء']);
 assert.equal(a.utterances.length,0);
 assert.match(a.node('#train-complete').innerHTML,/Все буквы собраны/);
 assert.equal(new Set(a.heard()).size,28);assert.equal(a.played.length,28);
 assert(a.heard().every(t=>/^[\u0600-\u06ff]+$/u.test(t)&&!t.includes(' ')));
 const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
 assert.match(css,/train-sprites\.webp/);assert.match(css,/keyframes train-steam/);assert.match(css,/keyframes train-wheel-spin/);
 assert.doesNotMatch(a.html(),/змейк|snake/i);
});

test('train is manual, keeps rolling while voice is busy, queues both caught letter names, and pauses only on demand',()=>{
 const a=boot(null,undefined,true);
 a.click('profile',{profile:'child'});a.click('train-game');
 assert.doesNotMatch(a.html(),/data-action="train-chase"/);
 a.click('train-toggle');assert(a.hasTrainTimer());
 const head=coords(a,'engine-cell'),food=coords(a,'train-food');a.tickTrain();
 assert.deepEqual(coords(a,'engine-cell'),[(head[0]+1)%7,head[1]]);
 assert.deepEqual(coords(a,'train-food'),food);
 collect(a,'1 / 28');assert.deepEqual(a.heard(),['أَلِف']);assert(a.hasTrainTimer());assert.equal(a.node('#train-toggle').textContent,'Пауза');
 const atCatch=coords(a,'engine-cell');a.tickTrain();assert.notDeepEqual(coords(a,'engine-cell'),atCatch);
 collect(a,'2 / 28');assert.deepEqual(a.heard(),['أَلِف']);assert(a.hasTrainTimer());
 a.finishAudio();assert.deepEqual(a.heard(),['أَلِف','بَاء']);
 a.finishAudio();assert.equal(a.pendingAudio.length,0);
 a.click('train-toggle');assert(!a.hasTrainTimer());assert.equal(a.node('#train-toggle').textContent,'Поехали!');
 a.click('train-dir',{value:'up'});assert(a.hasTrainTimer());const before=coords(a,'engine-cell');a.tickTrain();assert.deepEqual(coords(a,'engine-cell'),[before[0],(before[1]+5)%6]);
 a.nav('practice');assert(!a.hasTrainTimer());
});
test('swiping on the board turns the train; keyboard and screen arrows remain available',()=>{
 const a=boot();a.click('profile',{profile:'child'});a.click('train-game');
 a.handlers.pointerdown({pointerId:1,clientX:50,clientY:100,target:{closest:()=>true}});
 a.handlers.pointermove({pointerId:1,clientX:50,clientY:60});assert(a.hasTrainTimer());
 const before=coords(a,'engine-cell');a.tickTrain();assert.deepEqual(coords(a,'engine-cell'),[before[0],(before[1]+5)%6]);
 a.handlers.pointerup({pointerId:1});
 a.handlers.keydown({key:'ArrowRight',preventDefault(){}});const turn=coords(a,'engine-cell');a.tickTrain();assert.deepEqual(coords(a,'engine-cell'),[(turn[0]+1)%7,turn[1]]);
 a.nav('practice');assert(!a.hasTrainTimer());
});

test('no Arabic voice: embedded audio plays all 28 labels without wrong-language speech or stopping gameplay',()=>{
 const a=boot(null,[{lang:'ru-RU',localService:true}]);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-toggle');
 collect(a,'1 / 28');assert.equal(a.spoken.length,0);assert(a.hasTrainTimer());
 assert.equal(a.played[0],a.clips[0]);
 a.click('train-hear');assert.deepEqual(a.played,[a.clips[0],a.clips[0]]);
 collect(a,'28 / 28');assert.equal(a.spoken.length,0);
 assert.deepEqual(a.played.slice(1),Array.from({length:28},(_,id)=>a.clips[id]));
 assert.match(a.node('#train-complete').innerHTML,/Все буквы собраны/);
});
test('speech engine is not used even if available and faulty',()=>{
 const a=boot(null,undefined,false,true);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-toggle');
 collect(a,'1 / 28');assert.equal(a.spoken.length,0);assert.deepEqual(a.played,[a.clips[0]]);assert(a.hasTrainTimer());
});
test('the offline audio queue plays sequentially even while the train keeps driving',()=>{
 const a=boot(null,[],true);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-toggle');
 collect(a,'2 / 28');assert(a.hasTrainTimer());assert.deepEqual(a.played,[a.clips[0]]);
 a.finishAudio();assert.deepEqual(a.played,[a.clips[0],a.clips[1]]);
 a.finishAudio();assert.equal(a.pendingAudio.length,0);
 a.click('train-mute');collect(a,'3 / 28');assert.equal(a.played.length,2);
});
test('train launch button has a 3D front and real sprite-backed reverse on home and practice',()=>{
 const a=boot();a.click('profile',{profile:'child'});
 const check=()=>{assert.match(a.html(),/class="btn secondary train-launch" data-action="train-game"/);assert.match(a.html(),/train-launch-front[\s\S]*?train-launch-back[\s\S]*?launch-wagon[\s\S]*?launch-engine/);};
 check();a.nav('practice');check();a.click('train-game');assert.match(a.html(),/Игровое поле: паровозик и буква/);
 const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
 assert.match(css,/\.train-launch:hover \.train-launch-inner\{transform:rotateY\(180deg\)/);
 assert.match(css,/backface-visibility:hidden/);assert.match(css,/\.launch-engine,\.launch-wagon[\s\S]*?var\(--train-sprite\)/);
});
test('non-local Arabic and other system voices cannot override the recordings',()=>{
 const a=boot(null,[{lang:'fr-FR',localService:true},{lang:'ar-MA',localService:false}]);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-toggle');collect(a,'1 / 28');
 assert.deepEqual(a.heard(),['أَلِف']);assert.equal(a.utterances.length,0);
});

test('the 28 embedded clips are real local MP3 assets and Web Speech is not required',()=>{
 const a=boot(null,null);
 const clips=a.clips;assert.equal(Object.keys(clips).length,28);
 for(let id=0;id<28;id++){
   assert.match(clips[id],/^data:audio\/mpeg;base64,/);
   const fromFile=fs.readFileSync(path.join(__dirname,'..','assets','voice','letter-'+String(id).padStart(2,'0')+'.mp3'));
   assert.deepEqual(Buffer.from(clips[id].split(',')[1],'base64'),fromFile);
   assert(fromFile.length>2000); // audio, not an empty placeholder
 }
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-toggle');collect(a,'4 / 28');
 assert.deepEqual(a.played,Array.from({length:4},(_,id)=>clips[id]));assert(a.hasTrainTimer());
});


test('movement sound loops only while rolling, is silenced before speech, and resumes after every queued letter',()=>{
 const a=boot(null,undefined,true);
 a.click('profile',{profile:'child'});a.click('train-game');assert.equal(a.engine(),null);
 a.click('train-toggle');assert(a.engine().loop);assert(!a.engine().paused);assert(!a.engine().muted);
 collect(a,'1 / 28');assert(a.engine().muted);assert(a.hasTrainTimer());
 collect(a,'2 / 28');assert(a.engine().muted);assert.equal(a.heard().length,1);
 a.finishAudio();assert(a.engine().muted);assert.equal(a.heard().length,2);
 a.finishAudio();assert(!a.engine().muted);assert(!a.engine().paused);
 assert(a.soundEvents.filter(e=>e.kind==='letter').every(e=>e.muted));
 a.click('train-toggle');assert(a.engine().paused);
 a.click('train-dir',{value:'up'});assert(!a.engine().paused);
 a.click('train-mute');assert(a.engine().paused);a.click('train-mute');assert(!a.engine().paused);
 a.nav('practice');assert(a.engine().paused);assert(!a.hasTrainTimer());
});
test('offline letter playback ducks the real embedded loop including replay, mute and final completion',()=>{
 const a=boot(null,null,true);
 const bytes=fs.readFileSync(path.join(__dirname,'..','assets','train-loop.mp3'));
 assert.deepEqual(Buffer.from(a.loop.split(',')[1],'base64'),bytes);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-new',{scope:'lesson'});
 a.click('train-toggle');collect(a,'1 / 4');
 assert(a.engine().muted);assert.equal(a.played[0],a.clips[0]);
 a.finishAudio();assert(!a.engine().muted);
 a.click('train-hear');assert(a.engine().muted);a.finishAudio();assert(!a.engine().muted);
 for(let i=2;i<=4;i++){collect(a,i+' / 4');assert(a.engine().muted);a.finishAudio();}
 assert(a.engine().paused);assert(!a.hasTrainTimer());
 assert(a.soundEvents.filter(e=>e.kind==='letter').every(e=>e.muted));
});
test('fullscreen fallback preserves current game and supports exit with Escape or navigation',()=>{
 const a=boot();a.click('profile',{profile:'child'});a.click('train-game');a.click('train-toggle');collect(a,'1 / 28');
 assert(a.node('#main').classes.has('train-screen'));a.click('train-fullscreen');
 assert(a.node('#train-arena').classes.has('train-expanded'));assert(a.document.body.classes.has('train-expanded-body'));assert(a.hasTrainTimer());
 assert.equal(a.node('#train-count').textContent,'1 / 28');
 a.click('train-new',{scope:'lesson'});assert(a.node('#train-arena').classes.has('train-expanded'));assert.equal(a.node('#train-count').textContent,'0 / 4');
 a.handlers.keydown({key:'Escape',preventDefault(){}});assert(!a.node('#train-arena').classes.has('train-expanded'));assert(!a.document.body.classes.has('train-expanded-body'));
 a.click('train-fullscreen');a.nav('practice');assert(!a.document.body.classes.has('train-expanded-body'));assert(!a.node('#main').classes.has('train-screen'));
});
test('native fullscreen enters and exits while keeping the same arena',()=>{
 const a=boot(null,undefined,false,false,true);a.click('profile',{profile:'child'});a.click('train-game');
 a.click('train-fullscreen');assert.equal(a.document.fullscreenElement,a.node('#train-arena'));assert(a.node('#train-arena').classes.has('train-expanded'));
 a.document.exitFullscreen();assert(!a.node('#train-arena').classes.has('train-expanded'));
 a.click('train-fullscreen');a.click('train-fullscreen');assert.equal(a.document.fullscreenElement,null);assert(!a.document.body.classes.has('train-expanded-body'));
});
test('game field and directional keypad occupy separate side-by-side columns with viewport height sizing',()=>{
 const a=boot();a.click('profile',{profile:'child'});a.click('train-game');const h=a.html();
 assert.match(h,/class="train-field"[\s\S]*?id="train-grid"[\s\S]*?<\/section><aside class="train-side"><section class="panel train-controls"[\s\S]*?class="dpad"/);
 assert.match(h,/data-action="train-fullscreen"/);
 const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
 assert.match(css,/height:calc\(100dvh - 150px\)/);
 assert.match(css,/grid-template-columns:minmax\(0,1fr\) clamp\(205px,27%,310px\)/);
 assert.match(css,/container-type:size/);
 assert.match(css,/width:min\(100%,calc\(100cqh \* 7 \/ 6\)\)/);
 assert.match(css,/train-arena\.train-expanded[\s\S]*?position:fixed;inset:0/);
});

function letterTile(id){return {dataset:{id:String(id)},isConnected:true,closest(){return this;}};}
function enterLetter(a,tile,relatedTarget=null,pointerType='mouse'){a.handlers.pointerover({pointerType,target:tile,relatedTarget});}
function exitLetter(a,tile,relatedTarget=null){a.handlers.pointerout({pointerType:'mouse',target:tile,relatedTarget});}
test('alphabet hover speaks all 28 Arabic names, in original and grouped views',()=>{
 const D=require('../data.js'),a=boot();
 a.nav('alphabet');
 for(const l of D.letters){const tile=letterTile(l.id);enterLetter(a,tile);a.runHover();exitLetter(a,tile);}
 assert.deepEqual(a.heard(),D.letters.map(l=>l.arabicName));
 a.click('filter',{filter:'groups'});enterLetter(a,letterTile(2));a.runHover();
 assert.equal(a.heard().at(-1),'تَاء');
});
test('alphabet hover is debounced, handles children, ignores touch and cancels on exit or navigation',()=>{
 const a=boot(),tile=letterTile(0),other=letterTile(1);
 a.nav('alphabet');enterLetter(a,tile,null,'touch');assert(!a.hasHoverTimer());
 enterLetter(a,tile);assert(a.hasHoverTimer());exitLetter(a,tile);assert(!a.hasHoverTimer());
 enterLetter(a,tile);enterLetter(a,other,tile);a.runHover();assert.deepEqual(a.heard(),['بَاء']);
 enterLetter(a,other,other);assert(!a.hasHoverTimer());
 enterLetter(a,tile,other);a.nav('progress');assert(!a.hasHoverTimer());assert.equal(a.heard().length,1);
});
test('alphabet card opens with Arabic pronunciation, speaks on flip and navigation, allows replay',()=>{
 const D=require('../data.js'),a=boot();
 a.nav('alphabet');a.click('open-letter',{id:'0'});
 assert.match(a.html(),/data-action="letter-hear"/);assert.equal(a.heard().at(-1),D.letters[0].arabicName);
 a.click('flip');assert.equal(a.heard().length,2);
 a.click('next');assert.equal(a.heard().at(-1),D.letters[1].arabicName);
 a.click('prev');assert.equal(a.heard().at(-1),D.letters[0].arabicName);
 a.click('letter-hear');assert.deepEqual(a.heard(),['أَلِف','أَلِف','بَاء','أَلِف','أَلِف']);
});
test('alphabet uses embedded Arabic recordings, deduplicates active hover and click, and starts the next letter without a queue',()=>{
 const a=boot(null,null,true),tile=letterTile(0);
 a.nav('alphabet');enterLetter(a,tile);a.runHover();
 assert.deepEqual(a.played,[a.clips[0]]);
 a.click('open-letter',{id:'0'});assert.equal(a.played.length,1);
 a.finishAudio();a.click('flip');assert.deepEqual(a.played,[a.clips[0],a.clips[0]]);
 a.click('next');assert.equal(a.played.at(-1),a.clips[1]);assert.equal(a.played.length,3);
 a.finishAudio();a.finishAudio();a.click('letter-hear');assert.equal(a.played.length,4);
 a.nav('progress');a.finishAudio();assert.equal(a.played.length,4);
});
test('alphabet speech is independent from muted train sound',()=>{
 const a=boot(null,null);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-mute');a.nav('alphabet');
 enterLetter(a,letterTile(0));a.runHover();assert.deepEqual(a.played,[a.clips[0]]);
 a.click('open-letter',{id:'1'});assert.equal(a.played.at(-1),a.clips[1]);
});

test('all 28 recorded names have original-file provenance and correct letter IDs; Sin and Shin are distinct',()=>{
 const crypto=require('node:crypto'),D=require('../data.js'),a=boot(),voice=path.join(__dirname,'..','assets','voice');
 const sources=JSON.parse(fs.readFileSync(path.join(voice,'sources.json'),'utf8'));
 assert.equal(sources.length,28);assert.equal(new Set(sources.map(s=>s.output_sha256)).size,28);
 for(const [id,s] of sources.entries()){
  assert.equal(s.id,id);assert.equal(s.letter,D.letters[id].char);assert.equal(s.name,D.letters[id].arabicName);
  assert.equal(s.author,'razunatmohammed88-cyber (repository copyright holder; speaker not named)');assert.equal(s.license,'MIT');
  assert.equal(s.source_page,'https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio');
  const bytes=fs.readFileSync(path.join(voice,s.local_file));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),s.output_sha256);
  const raw=fs.readFileSync(path.join(voice,s.original_mp3));assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),s.input_sha256);
  assert.notEqual(s.input_sha256,s.output_sha256);assert(s.output_peak_4x_dbfs<=-1);assert(s.gain_db>=1&&s.gain_db<=5.5);
  assert.equal(a.clips[id].split(',')[1],bytes.toString('base64'));
 }
 assert.equal(sources[11].source_file,'12_sin.mp3');assert.equal(sources[12].source_file,'13_shin.mp3');
 assert.notEqual(a.clips[11],a.clips[12]);a.nav('alphabet');
 a.click('open-letter',{id:'11'});a.click('next');assert.deepEqual(a.played,[a.clips[11],a.clips[12]]);assert.equal(a.spoken.length,0);
 const index=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 assert.match(index,/razunatmohammed88-cyber/);assert.match(index,/MIT License/);
 assert.match(fs.readFileSync(path.join(voice,'CREDITS.txt'),'utf8'),/License: MIT/);assert.match(fs.readFileSync(path.join(voice,'LICENSE.txt'),'utf8'),/MIT License/);
 assert(sources[11].output_active_rms_dbfs-sources[11].input_active_rms_dbfs>4);assert(sources[12].output_active_rms_dbfs-sources[12].input_active_rms_dbfs>4);
});

test('lesson cards speak on opening, flip, arrow, jump and explicit replay without OS speech',()=>{
 const D=require('../data.js'),a=boot(null,null);
 a.click('lesson',{id:'0'});
 assert.match(a.html(),/data-action="letter-hear"/);
 assert.deepEqual(a.played,[a.clips[0]]);
 a.click('flip');a.click('next');a.click('jump-card',{id:'3'});a.click('prev');a.click('letter-hear');
 assert.deepEqual(a.played,[0,0,1,3,2,2].map(id=>a.clips[id]));
 assert.deepEqual(a.heard(),[0,0,1,3,2,2].map(id=>D.letters[id].arabicName));
 assert.equal(a.spoken.length,0);
});
test('child and adult lessons use the same recordings; muted train does not mute lessons',()=>{
 const a=boot(null,null,true);
 a.click('profile',{profile:'child'});a.click('train-game');a.click('train-mute');
 a.nav('lessons');a.click('lesson',{id:'0'});
 assert.deepEqual(a.played,[a.clips[0]]);
 a.click('flip');assert.equal(a.played.length,1); // active clip isn't duplicated
 a.click('next');assert.deepEqual(a.played,[a.clips[0],a.clips[1]]);
 a.finishAudio();a.finishAudio();a.click('letter-hear');assert.deepEqual(a.played,[a.clips[0],a.clips[1],a.clips[1]]);
 a.nav('home');a.finishAudio();a.click('profile',{profile:'adult'});
 a.click('lesson',{id:'0'});assert.equal(a.played.at(-1),a.clips[0]);
});
test('all seven lesson entry points pronounce the correct letters; scored questions do not disclose the answer',()=>{
 const D=require('../data.js'),a=boot(null,null);
 for(const lesson of D.lessons){
  const start=a.played.length;
  a.click('lesson',{id:String(lesson.id)});
  for(let i=0;i<4;i++){a.click('flip');if(i<3)a.click('next');}
  assert.deepEqual(a.played.slice(start),lesson.letters.flatMap(id=>[a.clips[id],a.clips[id]]));
  const before=a.played.length;a.click('start-quiz');
  let ticks=0;
  while(!a.progress().quiz.finished&&ticks++<150){const q=a.progress().quiz;if(!q.feedback)a.click('answer',{id:String(q.current.id)});a.click('quiz-next');}
  assert.equal(a.progress().quiz.score,12);assert.equal(a.played.length,before);
 }
 assert.equal(a.progress().passed.length,7);
});

test('Ta and To recordings are mutually reassigned after user listening feedback, without changing letter names',()=>{
 const D=require('../data.js'),a=boot(null,null),voice=path.join(__dirname,'..','assets','voice');
 const sources=JSON.parse(fs.readFileSync(path.join(voice,'sources.json'),'utf8'));
 assert.equal(D.letters[2].char,'ت');assert.equal(D.letters[2].name,'Та');
 assert.equal(D.letters[15].char,'ط');assert.equal(D.letters[15].name,'То');
 assert.equal(sources[2].source_file,'16_taa.mp3');assert.equal(sources[15].source_file,'03_ta.mp3');
 assert.equal(sources[2].output_sha256,'d4b7d515b7518e8442ce017dc4be2b28fe22f849b485174848078a72994805d6');
 assert.equal(sources[15].output_sha256,'b620917415be8eeda9a909f488b73905b363533a4b3a34e9aaf093b5af08ef4f');
 a.nav('alphabet');a.click('open-letter',{id:'2'});a.nav('alphabet');a.click('open-letter',{id:'15'});
 assert.deepEqual(a.played,[a.clips[2],a.clips[15]]);
 assert.notEqual(a.clips[2],a.clips[15]);
});


test('v1.1.1 details and 8-mark workshop: six recorded signs, two written-only, no OS voice needed',()=>{
 const a=boot();a.nav('alphabet');a.click('open-letter',{id:'2'});assert.match(a.html(),/Подробнее о букве/);assert.match(a.html(),/Две точки сверху/);
 a.click('vowel-open',{id:'2',mark:'0'});assert.match(a.html(),/تَ/);
 for(let i=0;i<8;i++){a.click('vowel-mark',{id:String(i)});assert.match(a.html(),/vowel-big/);}
 a.click('vowel-mark',{id:'4'});a.click('vowel-shadda',{id:'1'});assert.match(a.html(),/تِّ/);assert.doesNotMatch(a.html(),/data-action="vowel-hear"/);
 const count=a.played.length;a.click('vowel-hear');assert.equal(a.played.length,count);assert.equal(a.spoken.length,0);assert.match(a.node('#reading-status').textContent,/письменное/);
 a.handlers.change({target:{id:'vowel-letter',value:'0'}});assert.match(a.html(),/إِّ/);
 const b=boot(null,null);b.click('vowel-open',{id:'1',mark:'0'});b.click('vowel-hear');assert.equal(b.played.at(-1),b.ctx.ALIF_HARAKAT_CLIPS[0][1]);assert.equal(b.spoken.length,0);
});
test('all 168 recorded combinations play their own clip, not whole words or letter names',()=>{
 const a=boot(null,null);a.click('vowel-open',{id:'0',mark:'0'});
 for(let letter=0;letter<28;letter++)for(const mark of [0,1,2,5,6,7]){
  a.handlers.change({target:{id:'vowel-letter',value:String(letter)}});a.click('vowel-mark',{id:String(mark)});assert.match(a.html(),/Послушать сочетание/);
  a.click('vowel-hear');assert.equal(a.played.at(-1),a.ctx.ALIF_HARAKAT_CLIPS[mark][letter]);
 }
 assert.equal(a.played.length,168);assert.equal(a.spoken.length,0);
});
test('wheel harakat answer uses same recording regardless of system voices; no playback before reveal',()=>{
 const a=boot(null,null);a.click('wheel-game');a.click('wheel-mode',{value:'vowels'});a.click('wheel-spin');a.runWheel();a.click('wheel-hear');assert.equal(a.played.length,0);
 const shown=a.node('#wheel-panel').innerHTML.match(/class="ar wheel-prompt"[^>]*>([^<]+)<\/span>/)[1];
 const L=a.ctx.ALIF_LEARNING;let expected;for(let i=0;i<28;i++)for(const m of L.recordedMarks)if(L.syllable(i,m).glyph===shown)expected=a.ctx.ALIF_HARAKAT_CLIPS[m][i];assert(expected);
 a.click('wheel-reveal');a.click('wheel-hear');assert.equal(a.played.at(-1),expected);assert.equal(a.spoken.length,0);
});
test('v1.1 wheel: animation timer, all modes, grading once, separate persistence, resume desktop fullscreen',()=>{
 let a=boot();a.click('wheel-game');assert.match(a.html(),/Колесо знаний/);
 for(const mode of ['letters','vowels','forms','words']){
  a.click('wheel-mode',{value:mode});a.click('wheel-spin');assert.match(a.node('#wheel-panel').innerHTML,/Колесо вращается/);
  a.click('wheel-reveal');assert.match(a.node('#wheel-panel').innerHTML,/Колесо вращается/);
  a.runWheel();assert.match(a.node('#wheel-panel').innerHTML,/Проверить ответ/);
  a.click('wheel-reveal');assert.match(a.node('#wheel-panel').innerHTML,/Правильно/);
  a.click('wheel-grade',{value:mode==='letters'?'yes':'no'});a.click('wheel-grade',{value:'yes'});
 }
 assert.equal(a.progress().wheel.total,4);assert.equal(a.progress().wheel.correct,1);assert.equal(a.progress().passed.length,0);
 a.click('wheel-fullscreen');assert(a.node('#wheel-arena').classes.has('wheel-expanded'));a.handlers.keydown({key:'Escape',preventDefault(){}});assert(!a.node('#wheel-arena').classes.has('wheel-expanded'));
 a=boot(a.state.data);a.nav('progress');assert.match(a.html(),/Верных ответов: 1 \/ 4/);
});
test('v1.1 mobile opens both games automatically, train is landscape guarded and has 72 cells',()=>{
 const a=boot(null,null,false,false,false,true);a.click('wheel-game');assert(a.node('#wheel-arena').classes.has('wheel-expanded'));a.click('wheel-fullscreen');assert.match(a.html(),/Практика/);
 a.click('profile',{profile:'child'});a.click('train-game');assert(a.node('#train-arena').classes.has('train-expanded'));assert.match(a.html(),/Поверните телефон/);assert.equal((a.html().match(/class="train-cell /g)||[]).length,5);
 assert.equal((a.html().match(/class="train-cell/g)||[]).length,72);
 a.click('train-toggle');assert(!a.hasTrainTimer());a.ctx.innerWidth=844;a.ctx.innerHeight=390;a.click('train-toggle');assert(a.hasTrainTimer());
 a.ctx.innerWidth=390;a.ctx.innerHeight=844;a.handlers['window:resize']();assert(!a.hasTrainTimer());a.click('train-fullscreen');assert.match(a.html(),/Практика/);assert(!a.node('body').classes.has('train-expanded-body'));
});
