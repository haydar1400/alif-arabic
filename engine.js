/* Данные, оценивание, адаптивное повторение и хранение не зависят от DOM. */
(function(root){
  'use strict';
  const D=typeof module!=='undefined'&&module.exports?require('./data.js'):root.ALIF_DATA;
  const KEY='alif.nurtech.v1';
  const validId=x=>Number.isInteger(x)&&x>=0&&x<28;
  const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  const blank=()=>({version:1,profile:"adult",passed:[],stats:D.letters.map(()=>({correct:0,wrong:0,streak:0})),days:[],quiz:null,wheel:{correct:0,total:0,best:0,run:0,errors:{}}});
  const validDay=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const [y,m,d]=s.split('-').map(Number);const date=new Date(y,m-1,d,12);return date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d;};
  const dayKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  function streakDays(days,now=new Date()){
    const s=new Set(days);let n=0;const day=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
    if(!s.has(dayKey(day))) day.setDate(day.getDate()-1);
    while(s.has(dayKey(day))){n++;day.setDate(day.getDate()-1);}
    return n;
  }
  function sanitize(raw){
    const p=blank();if(!raw||raw.version!==1||typeof raw!=='object')return p;
    p.profile=raw.profile==="child"?"child":"adult";
    // Only the consecutive prefix of completed lessons is valid.
    for(let i=0;i<7&&Array.isArray(raw.passed)&&raw.passed.includes(i);i++) p.passed.push(i);
    if(Array.isArray(raw.stats)) p.stats=p.stats.map((_,i)=>{const s=raw.stats[i]||{};return {correct:num(s.correct),wrong:num(s.wrong),streak:Math.min(num(s.streak),num(s.correct))};});
    if(Array.isArray(raw.days))p.days=[...new Set(raw.days.filter(validDay))].sort();
    if(validQuiz(raw.quiz,p))p.quiz=raw.quiz;
    const w=raw.wheel;
    if(w&&typeof w==='object'){
      p.wheel.total=num(w.total);p.wheel.correct=Math.min(num(w.correct),p.wheel.total);p.wheel.best=Math.min(num(w.best),p.wheel.correct);p.wheel.run=Math.min(num(w.run),p.wheel.best);
      for(const mode of ['letters','vowels','forms','words']){
        const values=w.errors?.[mode];if(Array.isArray(values))p.wheel.errors[mode]=Array.from({length:mode==='words'?10:28},(_,i)=>Math.min(4,num(values[i])));
      }
    }
    return p;
  }
  function load(storage){try{return sanitize(JSON.parse(storage.getItem(KEY)));}catch{return blank();}}
  function store(storage,p){try{storage.setItem(KEY,JSON.stringify(p));return true;}catch{return false;}}
  function markDay(p,date=new Date()){const k=dayKey(date);if(!p.days.includes(k))p.days.push(k);p.days.sort();}
  function answer(p,id,correct){const s=p.stats[id];if(!s)return;markDay(p);if(correct){s.correct++;s.streak++;}else{s.wrong++;s.streak=0;}}
  const difficult=(p,id)=>p.stats[id].wrong>0&&p.stats[id].streak<3;
  const difficultIds=p=>D.letters.filter(l=>difficult(p,l.id)).sort((a,b)=>p.stats[b.id].wrong-p.stats[a.id].wrong||a.id-b.id).map(l=>l.id);
  const known=p=>p.stats.filter(s=>s.streak>=3).length;
  const unlocked=(p,id)=>id===0||p.passed.includes(id-1);
  function shuffle(arr,rng=Math.random){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function choices(id,rng=Math.random){
    const similar=D.similar.find(g=>g.includes(id))||[];
    const preferred=shuffle(similar.filter(x=>x!==id),rng).slice(0,3);
    const rest=shuffle(D.letters.map(l=>l.id).filter(x=>x!==id&&!preferred.includes(x)),rng).slice(0,3-preferred.length);
    return shuffle([id,...preferred,...rest],rng);
  }
  function createQuiz(lesson,p,rng=Math.random){
    const focus=lesson===null?difficultIds(p):D.lessons[lesson].letters;
    if(!focus.length||lesson!==null&&!unlocked(p,lesson))return null;
    const pool=lesson===null?[...new Set([...focus,...D.lessons.slice(0,Math.min(p.passed.length+1,7)).flatMap(l=>l.letters)])]:focus;
    let base=[];
    if(lesson!==null){
      // Exactly 3 questions per letter, 6 in each direction.
      const ids=shuffle(pool,rng);
      ids.forEach((id,i)=>{base.push({id,mode:'name',scored:true},{id,mode:'letter',scored:true},{id,mode:i<2?'name':'letter',scored:true});});
      base=shuffle(base,rng);
      for(let i=1;i<base.length;i++) if(base[i].id===base[i-1].id){
        const j=base.findIndex((q,k)=>k>i&&q.id!==base[i-1].id);if(j>=0)[base[i],base[j]]=[base[j],base[i]];
      }
    }else{
      base=shuffle(focus,rng).map((id,i)=>({id,mode:i%2?'letter':'name',scored:false}));
    }
    const q={lesson,pool,base,pending:[],current:null,position:0,scoredDone:0,score:0,extraDone:0,feedback:null,finished:false,previousCorrectIndex:-1};
    advance(q,p,rng);return q;
  }
  function validQuiz(q,p){
    if(q===null||q===undefined)return false;
    if(typeof q!=='object'||!(q.lesson===null||(Number.isInteger(q.lesson)&&q.lesson>=0&&q.lesson<7&&unlocked(p,q.lesson))))return false;
    if(!Array.isArray(q.pool)||!q.pool.length||q.pool.length>28||!q.pool.every(validId))return false;
    if(q.lesson!==null&&JSON.stringify(q.pool)!==JSON.stringify(D.lessons[q.lesson].letters))return false;
    const validQuestion=x=>x&&validId(x.id)&&q.pool.includes(x.id)&&['name','letter'].includes(x.mode)&&typeof x.scored==='boolean';
    if(!Array.isArray(q.base)||q.base.length>28||!q.base.every(validQuestion))return false;
    if(!Array.isArray(q.pending)||q.pending.length>28||!q.pending.every(x=>x&&validId(x.id)&&q.pool.includes(x.id)&&Number.isSafeInteger(x.due)&&x.due>=0))return false;
    if(!Number.isSafeInteger(q.position)||q.position<0||!Number.isInteger(q.scoredDone)||q.scoredDone<0||q.scoredDone>12||!Number.isInteger(q.score)||q.score<0||q.score>q.scoredDone||!Number.isSafeInteger(q.extraDone)||q.extraDone<0||typeof q.finished!=='boolean')return false;
    if(q.current){const c=q.current;if(!validQuestion(c)||!Array.isArray(c.options)||c.options.length!==4||new Set(c.options).size!==4||!c.options.every(validId)||!c.options.includes(c.id))return false;}
    if(q.feedback!==null&&(!q.current||!q.feedback||!q.current.options.includes(q.feedback.selected)||q.feedback.correct!==(q.feedback.selected===q.current.id)))return false;
    return q.finished||!!q.current;
  }
  function schedule(q,id){const old=q.pending.find(x=>x.id===id);if(!old)q.pending.push({id,due:q.position+3});}
  function advance(q,p,rng=Math.random){
    if(q.finished)return;
    const due=q.pending.filter(x=>x.due<=q.position).sort((a,b)=>a.due-b.due)[0];
    let next;
    if(due){q.pending=q.pending.filter(x=>x!==due);next={id:due.id,mode:q.position%2?'letter':'name',scored:false};}
    else if(q.base.some(x=>!q.pending.some(r=>r.id===x.id))){
      const index=q.base.findIndex(x=>!q.pending.some(r=>r.id===x.id));
      next=q.base.splice(index,1)[0];
    }
    else if(q.pending.length){
      const ids=q.pool.filter(id=>!q.pending.some(x=>x.id===id));
      if(ids.length)next={id:ids[Math.floor(rng()*ids.length)],mode:q.position%2?'letter':'name',scored:false};
      else {const item=q.pending.slice().sort((a,b)=>a.due-b.due)[0];q.pending=q.pending.filter(x=>x!==item);next={id:item.id,mode:q.position%2?'letter':'name',scored:false};}
    }
    else {q.finished=true;q.current=null;q.feedback=null;return;}
    let options=choices(next.id,rng);
    if(options.indexOf(next.id)===q.previousCorrectIndex){const j=(q.previousCorrectIndex+1+Math.floor(rng()*3))%4;[options[j],options[q.previousCorrectIndex]]=[options[q.previousCorrectIndex],options[j]];}
    q.previousCorrectIndex=options.indexOf(next.id);q.current={...next,options};q.feedback=null;
  }
  function submit(q,p,selected){
    if(!q||q.finished||q.feedback||!q.current||!q.current.options.includes(selected))return false;
    const c=q.current,correct=selected===c.id;
    answer(p,c.id,correct);
    if(c.scored){q.scoredDone++;if(correct)q.score++;}
    else q.extraDone++;
    if(difficult(p,c.id))schedule(q,c.id);
    // A letter that has recovered no longer needs a scheduled retry.
    else q.pending=q.pending.filter(x=>x.id!==c.id);
    q.feedback={selected,correct};
    return true;
  }
  function nextQuestion(q,p,rng=Math.random){
    if(!q||!q.feedback||q.finished)return false;
    q.position++;advance(q,p,rng);
    if(q.finished)complete(q,p);
    return true;
  }
  function complete(q,p){if(q.lesson!==null&&q.scoredDone===12&&q.score>=10&&!p.passed.includes(q.lesson)){p.passed.push(q.lesson);p.passed.sort((a,b)=>a-b);}}
  function finishEarly(q,p){
    if(q.lesson!==null&&q.scoredDone!==12)return false;
    if(!q.feedback&&!q.finished)return false;
    q.finished=true;q.base=[];q.pending=[];q.current=null;q.feedback=null;complete(q,p);return true;
  }
  const api={KEY,blank,sanitize,load,store,dayKey,streakDays,markDay,answer,difficult,difficultIds,known,unlocked,shuffle,choices,createQuiz,submit,nextQuestion,finishEarly};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ALIF_ENGINE=api;
})(typeof globalThis!=='undefined'?globalThis:this);

