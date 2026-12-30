/* Friendly practice games — pure state machines, independent of DOM and sound. */
(function(root){
  'use strict';
  const D=typeof module!=='undefined'&&module.exports?require('./data.js'):root.ALIF_DATA;
  const E=typeof module!=='undefined'&&module.exports?require('./engine.js'):root.ALIF_ENGINE;
  const COLS=7,ROWS=6,WAGONS=3;
  const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
  function place(s,rng=Math.random){
    const free=[];for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++)if(!s.body.some(p=>p.x===x&&p.y===y))free.push({x,y});
    // Separate successive targets so children have time to steer and hear each label.
    const h=s.body[0],distance=p=>{const x=Math.abs(p.x-h.x),y=Math.abs(p.y-h.y);return Math.min(x,s.cols-x)+Math.min(y,s.rows-y);};
    const far=free.filter(p=>distance(p)>=4),pool=far.length?far:free;
    return pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];
  }
  function train(ids=D.letters.map(l=>l.id),rng=Math.random,cols=COLS,rows=ROWS){
    cols=Math.max(7,Math.min(14,Math.floor(cols)||COLS));rows=Math.max(5,Math.min(9,Math.floor(rows)||ROWS));
    const ordered=[...new Set(ids)].filter(id=>Number.isInteger(id)&&id>=0&&id<28);
    if(!ordered.length)throw Error('At least one letter required');
    const s={cols,rows,ids:ordered,body:Array.from({length:WAGONS+1},(_,i)=>({x:WAGONS-i,y:Math.floor(rows/2)})),dir:'right',caught:[],food:null,last:null,done:false};
    s.food={...place(s,rng),id:ordered[0]};return s;
  }
  function step(s,direction=s.dir,rng=Math.random){
    if(s.done)return {caught:null,done:true};
    if(DIRS[direction])s.dir=direction;
    const [dx,dy]=DIRS[s.dir],h=s.body[0],head={x:(h.x+dx+s.cols)%s.cols,y:(h.y+dy+s.rows)%s.rows};
    const eat=same(head,s.food),id=eat?s.food.id:null;
    s.body.unshift(head);
    s.body.pop(); // fixed train: one locomotive and three wagons, even after collecting a letter
    if(eat){s.caught.push(id);s.last=id;s.done=s.caught.length===s.ids.length;
      s.food=s.done?null:{...place(s,rng),id:s.ids[s.caught.length]};
    }
    return {caught:id,done:s.done};
  }
  function towards(s){
    if(!s.food)return s.dir;
    const h=s.body[0],f=s.food,dx=(f.x-h.x+s.cols)%s.cols,dy=(f.y-h.y+s.rows)%s.rows;
    if(dx)return dx<=s.cols/2?'right':'left';
    if(dy)return dy<=s.rows/2?'down':'up';
    return s.dir;
  }
  function wagonDirection(s,i){
    if(i===0)return s.dir;
    const a=s.body[i],b=s.body[i-1];
    if(!a||!b)return s.dir;
    if((a.x+1)%s.cols===b.x&&a.y===b.y)return 'right';
    if((a.x+s.cols-1)%s.cols===b.x&&a.y===b.y)return 'left';
    if((a.y+1)%s.rows===b.y&&a.x===b.x)return 'down';
    if((a.y+s.rows-1)%s.rows===b.y&&a.x===b.x)return 'up';
    return s.dir;
  }
  const positionLabels={initial:'В начале слова',medial:'В середине слова',final:'В конце слова'};
  function formsGame(ids=D.letters.map(l=>l.id),rng=Math.random){
    const safe=[...new Set(ids)].filter(i=>Number.isInteger(i)&&i>=0&&i<28);
    if(!safe.length)throw Error('At least one letter required');
    let items=[],deck=[];
    for(let i=0;i<12;i++){
      if(!deck.length)deck=E.shuffle(safe,rng);
      const id=deck.pop(),position=['initial','medial','final'][i%3];
      items.push({id,position,glyph:D.letters[id].forms[position],options:E.choices(id,rng)});
    }
    items=E.shuffle(items,rng);
    return {items,index:0,correct:0,selected:null,done:false};
  }
  function formsAnswer(game,id){
    if(game.done||game.selected!==null)return false;
    const q=game.items[game.index];if(!q.options.includes(id))return false;
    game.selected=id;if(id===q.id)game.correct++;return true;
  }
  function formsNext(game){
    if(game.done||game.selected===null)return false;
    game.index++;game.selected=null;game.done=game.index>=game.items.length;return true;
  }
  const api={COLS,ROWS,WAGONS,DIRS,train,step,towards,wagonDirection,formsGame,formsAnswer,formsNext,positionLabels};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ALIF_GAMES=api;
})(typeof globalThis!=='undefined'?globalThis:this);

