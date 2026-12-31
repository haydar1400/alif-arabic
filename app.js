(function(){
'use strict';
const D=window.ALIF_DATA,E=window.ALIF_ENGINE,G=window.ALIF_GAMES,L=window.ALIF_LEARNING,$=s=>document.querySelector(s),main=$('#main');
let storage=null;try{storage=window.localStorage;}catch{}
let p=E.load(storage),storageOK=true,view='home',filter='all',study=null,exercise=null,wordRevealed=new Set(),toastTimer;
const paths={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 book:'<path d="M4 5c4-2 6-1 8 1v15c-2-2-4-3-8-1zM20 5c-4-2-6-1-8 1v15c2-2 4-3 8-1z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 chart:'<path d="M4 20h16M7 17v-6m5 6V7m5 10V3"/>',
 flame:'<path d="M12 22c5 0 8-3 8-7 0-5-4-8-6-11 0 4-3 5-3 8-2-1-3-3-3-5-3 3-4 5-4 8 0 4 3 7 8 7z"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M4.6 9a8 8 0 0 1 13-4L20 9M4 15l2.4 4A8 8 0 0 0 19.4 15"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5"/>',
 moon:'<path d="M20.5 14.2A9 9 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7z"/>',
 pen:'<path d="m14 5 5 5M4 20l5-1 12-12-5-5L4 14z"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 trophy:'<path d="M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
 eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
 alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v.5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>'
};
const icon=n=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+paths[n]+'</svg>';
const ar=(s,cls='')=>'<span class="ar '+cls+'" lang="ar" dir="rtl">'+s+'</span>';
const art=g=>'<span class="art '+g+'" aria-hidden="true"></span>';
const groupName=g=>g==='sun'?'Шамсия':'Камария';
const btn=(label,action,cls='',attrs='')=>'<button class="btn '+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
// The same locomotive and wagon artwork used by the game is on the reverse face.
function trainLaunch(){
 return '<button class="btn secondary train-launch" data-action="train-game" aria-label="Играть в паровозик"><span class="train-launch-inner"><span class="train-launch-face train-launch-front" aria-hidden="true">Играть в паровозик '+icon('arrow')+'</span><span class="train-launch-face train-launch-back" aria-hidden="true"><span class="launch-wagon"></span><span class="launch-engine"></span></span></span></button>';
}
const actualPage=()=>view==='study'||view==='quiz'?'lessons':view==='words'||view==='exercise'||view==='trace'||view==='train'||view==='forms'||view==='wheel'||view==='vowels'?'practice':view;
const navs=[['home','home','Главная'],['lessons','book','Уроки'],['alphabet','grid','Алфавит'],['practice','target','Практика'],['progress','chart','Прогресс']];
function save(){storageOK=E.store(storage,p);return storageOK;}
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},3200);}
function go(v){
 cancelAlphabetHover();
 if(view!==v)stopReading();
 if(view==='wheel'&&v!=='wheel'){cancelWheelSpin();stopSpeech();setWheelExpanded(false);}
 if(view==='train'&&v!=='train'){pauseTrain();stopSpeech();exitTrainFullscreen();}
 else if(view!==v&&(view==='alphabet'||view==='study')&&!(view==='alphabet'&&v==='study'))stopSpeech();
 view=v;if(v==='alphabet')unlockTrainAudio(true);render(true);
}
function updateNav(){
 const markup=navs.map(([id,i,label])=>'<button class="nav-btn '+(id===actualPage()?'active':'')+'" data-nav="'+id+'" '+(id===actualPage()?'aria-current="page"':'')+'>'+icon(i)+'<span>'+label+'</span></button>').join('');
 $('#desktop-nav').innerHTML=markup;$('#mobile-nav').innerHTML=markup;
 $('#header-progress').innerHTML=icon('flame')+'<span>'+E.streakDays(p.days)+' дн. подряд</span>';
}
function pageHead(title,desc,action=''){return '<div class="page-head"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+action+'</div>'}
function bar(n,total){return '<div class="progress-track" role="progressbar" aria-valuenow="'+n+'" aria-valuemax="'+total+'" aria-valuemin="0"><div class="progress-fill" style="width:'+Math.min(100,n/total*100)+'%"></div></div>'}
function stat(i,value,label){return '<div class="stat"><span class="stat-icon">'+icon(i)+'</span><div><span class="stat-value">'+value+'</span><div class="stat-label">'+label+'</div></div></div>'}
function stats(){return '<div class="stats-row">'+stat('book',E.known(p)+'/28','Букв освоено')+stat('check',p.passed.length+'/7','Уроков пройдено')+stat('flame',E.streakDays(p.days),'Дней подряд')+'</div>'}
function lessonCard(l){
 const done=p.passed.includes(l.id),open=E.unlocked(p,l.id),active=p.quiz&&!p.quiz.finished&&p.quiz.lesson===l.id;
 return '<button class="lesson-card '+(!open?'locked':done?'done':'')+'" data-action="lesson" data-id="'+l.id+'" '+(!open?'disabled':'')+'>'+
 '<span class="lesson-top"><span>Урок '+(l.id+1)+'</span><span class="lesson-state">'+icon(done?'check':open?'arrow':'lock')+(active?'Продолжить':done?'Пройден':open?'Доступен':'Закрыт')+'</span></span>'+
 '<span class="lesson-chars" lang="ar" dir="ltr">'+l.letters.map(id=>'<span class="mini-char ar '+D.letters[id].group+'" lang="ar" dir="rtl">'+D.letters[id].char+'</span>').join('')+'</span>'+
 '<span class="lesson-detail">'+(open?'4 буквы · карточки и тест':'Пройдите урок '+l.id)+'</span></button>';
}
function lessonGrid(all=true){return '<div class="lesson-grid">'+(all?D.lessons:D.lessons.slice(0,4)).map(lessonCard).join('')+'</div>'}
function celestial(g,id){
 return '<button class="celestial '+g+'" data-action="alphabet-group" data-group="'+g+'" aria-label="Открыть '+groupName(g)+' — 14 букв">'+art(g)+ar(D.letters[id].char)+'<span class="group-label">'+groupName(g)+'</span><span class="group-count">14 '+(g==='sun'?'солнечных':'лунных')+' букв</span></button>';
}
function modeSwitch(){
 return '<section class="mode-strip" aria-label="Режим обучения"><div><strong>Режим обучения</strong><span>Уроки и прогресс общие, упражнения отличаются.</span></div><div class="mode-switch" role="group" aria-label="Выберите режим">'+
 [['child','Детям','Игры и короткие задания'],['adult','Взрослым','Практика чтения']].map(([m,t,desc])=>'<button class="mode-option '+(p.profile===m?'active':'')+'" data-action="profile" data-profile="'+m+'" aria-pressed="'+(p.profile===m)+'"><strong>'+t+'</strong><small>'+desc+'</small></button>').join('')+'</div></section>';
}
function home(){
 const next=Math.min(p.passed.length,6),done=p.passed.length===7,active=p.quiz&&!p.quiz.finished;
 return modeSwitch()+'<section class="hero"><div class="hero-copy"><h1>Арабский <span>с первой буквы</span></h1><p>Освойте алфавит в семь коротких уроков. Запоминайте формы букв, проверяйте себя и возвращайтесь к трудным буквам в своём темпе.</p><div class="hero-actions">'+btn(icon('book')+(active?'Продолжить тест':done?'Повторить уроки':p.passed.length?'Продолжить урок '+(next+1):'Начать первый урок'),active?'resume':done?'all-lessons':'lesson','',active||done?'':'data-id="'+next+'"')+(p.profile==='child'?trainLaunch():btn('Колесо знаний '+icon('arrow'),'wheel-game','secondary'))+'</div></div><div class="hero-art">'+celestial('sun',12)+celestial('moon',20)+'</div></section>'+stats()+
 '<section class="section"><div class="section-head"><div><h2>Ваш путь обучения</h2><p>Для нового урока нужно набрать 10 из 12.</p></div><button class="link" data-nav="lessons">Все 7 '+icon('arrow')+'</button></div>'+lessonGrid(false)+'</section>'+
 '<section class="section"><div class="section-head"><div><h2>Дополнительная практика</h2><p>Закрепляйте буквы в своём темпе.</p></div><button class="link" data-nav="practice">Открыть '+icon('arrow')+'</button></div>'+practiceTiles(true)+'</section>';
}
function lessons(){return pageHead('Семь уроков','В каждом уроке четыре буквы, карточки и тест. Пройденные уроки можно повторять.')+bar(p.passed.length,7)+'<div class="section">'+lessonGrid()+'</div>'+(p.quiz&&!p.quiz.finished?'<div class="panel"><h3>Незавершённый тест</h3><p class="small">Ваши ответы сохранены.</p>'+btn('Продолжить','resume')+'</div>':'');}
function tile(l){return '<button class="letter-tile '+l.group+'" data-action="open-letter" data-id="'+l.id+'" aria-label="'+l.name+'">'+(p.stats[l.id].streak>=3?'<span class="tick">'+icon('check')+'</span>':'')+ar(l.char)+'<small>'+l.name+'</small></button>';}
function groupPanel(g){return '<section class="group-panel '+g+'"><div class="group-head">'+art(g)+'<div><h2>'+groupName(g)+'</h2><p>'+ (g==='sun'?'Солнечные':'Лунные')+' буквы · 14</p></div></div><div class="alpha-grid">'+D.letters.filter(l=>l.group===g).map(tile).join('')+'</div></section>'}
function alphabet(){
 return pageHead('Арабский алфавит','Наведите курсор, чтобы услышать букву. Нажмите, чтобы услышать её и открыть карточку.')+'<div class="tabs" role="group" aria-label="Фильтр букв">'+[['all','По порядку'],['groups','По группам'],['sun','Шамсия'],['moon','Камария']].map(([id,t])=>'<button class="tab '+(filter===id?'active':'')+'" data-action="filter" data-filter="'+id+'" aria-pressed="'+(filter===id)+'">'+t+'</button>').join('')+'</div>'+
 (filter==='groups'?'<div class="group-grid">'+groupPanel('sun')+groupPanel('moon')+'</div>':filter==='sun'||filter==='moon'?groupPanel(filter):'<div class="alpha-grid">'+D.letters.map(tile).join('')+'</div>')+
 '<div class="section panel"><h3>О соединении букв</h3><p class="small">Шесть букв '+ar('ا د ذ ر ز و')+' не соединяются со следующей буквой. В начале слова они сохраняют отдельный вид, а в середине — конечный.</p></div>';
}
function openLesson(id){
 if(!E.unlocked(p,id))return;
 if(p.quiz&&!p.quiz.finished&&p.quiz.lesson===id){go('quiz');return;}
 study={ids:D.lessons[id].letters,index:0,back:false,seen:[],lesson:id,origin:'lessons'};go('study');previewLetter(study.ids[0],true);
}
function openLetter(id){
 const ids=filter==='sun'||filter==='moon'?D.letters.filter(l=>l.group===filter).map(l=>l.id):D.letters.map(l=>l.id);
 if(!ids.includes(id))return;
 study={ids,index:ids.indexOf(id),back:false,seen:[],lesson:null,origin:'alphabet'};go('study');previewLetter(id,true);
}
function studyPage(){
 const s=study,l=D.letters[s.ids[s.index]],end=s.index===s.ids.length-1,ready=s.seen.length===s.ids.length;
 const form=(k,label)=>'<span class="form-cell">'+ar(l.forms[k])+'<span>'+label+'</span></span>';
 return '<section class="study-shell"><div class="crumb"><button data-action="study-back">'+icon('back')+(s.lesson===null?'Алфавит':'Уроки')+'</button><span class="status-pill">'+(s.lesson===null?'Карточки':'Урок '+(s.lesson+1))+'</span></div>'+
 bar(s.index+1,s.ids.length)+'<div class="study-top"><span>Буква '+(s.index+1)+' из '+s.ids.length+'</span><span>'+s.seen.length+' просмотрено</span></div>'+
 '<button class="flashcard '+l.group+(s.back?' is-back':'')+'" data-action="flip" aria-label="'+(s.back?'Показать букву':'Показать название и формы')+'">'+
 '<span class="flashcard-banner '+l.group+'"><span class="card-kind">'+groupName(l.group)+'</span></span><span class="flashcard-content">'+
 (s.back?ar(l.char,'back-letter')+'<span class="name">'+l.name+'</span><span class="forms">'+form('initial','В начале')+form('medial','В середине')+form('final','В конце')+'</span>'+(!l.joinsNext?'<span class="join-note">Не соединяется со следующей буквой.</span>':'')+'<span class="front-hint">Нажмите, чтобы перевернуть</span>':ar(l.char,'big-letter')+'<span class="front-hint">'+icon('eye')+' Нажмите, чтобы открыть название и формы</span>')+'</span></button>'+
 '<div class="study-actions">'+btn(icon('back'),'prev','secondary','aria-label="Предыдущая буква" '+(s.index===0?'disabled':''))+btn(s.back?'Показать букву':'Перевернуть карточку','flip','secondary')+btn(icon('arrow'),'next','secondary','aria-label="Следующая буква" '+(end?'disabled':''))+'</div>'+
 '<div class="study-audio-actions">'+btn('♪ Послушать букву','letter-hear','secondary','aria-label="Послушать букву '+l.name+'"')+'<p class="small" id="alphabet-voice" role="status"></p></div>'+
 (s.ids.length<=7?'<div class="study-jump">'+s.ids.map((id,i)=>'<button class="dot '+(i===s.index?'current':s.seen.includes(id)?'seen':'')+'" aria-label="Буква '+(i+1)+'" data-action="jump-card" data-id="'+i+'"></button>').join('')+'</div>':'')+
 (s.lesson!==null?'<div class="study-bottom">'+btn('Начать тест · 12 вопросов '+icon('arrow'),'start-quiz','block',ready?'':'disabled')+(!ready?'<p class="small" style="text-align:center;margin-top:8px">Переверните все четыре карточки, чтобы начать тест.</p>':'')+'</div>':'')+letterDetails(l)+'</section>';
}
function flip(){
 stopReading();
 study.back=!study.back;if(study.back){const id=study.ids[study.index];if(!study.seen.includes(id))study.seen.push(id);E.markDay(p);save();}
 render();
 $('.flashcard')?.classList?.add('is-flipping');
 previewLetter(study.ids[study.index],true);
}
function changeStudyIndex(index){
 stopReading();
 const next=Math.min(study.ids.length-1,Math.max(0,index)),changed=next!==study.index;
 study.index=next;study.back=false;render();
 if(changed)previewLetter(study.ids[study.index],true);
}
function requestQuiz(lesson){
 if(p.quiz&&!p.quiz.finished){
  if(p.quiz.lesson===lesson){go('quiz');return;}
  if(!confirm('Начать другой тест? Незавершённый тест будет закрыт. Уже записанные ответы сохранятся.'))return;
 }
 const q=E.createQuiz(lesson,p);if(!q){toast('Пока нет букв для этого теста.');return;}
 p.quiz=q;save();go('quiz');
}
function quizPage(){
 const q=p.quiz;if(!q)return lessons();
 if(q.finished)return resultPage(q);
 const c=q.current,l=D.letters[c.id],f=q.feedback,isLesson=q.lesson!==null,scoreTotal=isLesson?12:Math.max(q.scoredDone,1);
 return '<section class="quiz-shell"><div class="crumb"><button data-action="leave-quiz">'+icon('back')+' Выйти</button><span class="status-pill '+(!c.scored?'review':'')+'">'+(isLesson?(c.scored?'Урок '+(q.lesson+1):'Умное повторение'):'Повторение трудных')+'</span></div>'+
 (isLesson?bar(q.scoredDone,12):'')+'<div class="study-top"><span>'+(isLesson?(c.scored?'Вопрос '+Math.min(q.scoredDone+(f?0:1),12)+' из 12':'Дополнительный вопрос'):'Повторение '+(q.extraDone+(f?0:1)))+'</span><span>'+(isLesson?q.score+' верно · '+q.scoredDone+'/12':'Трудных: '+E.difficultIds(p).length)+'</span></div>'+
 '<div class="quiz-card"><div class="quiz-prompt">'+(c.mode==='name'?'Как называется эта буква?':'Какая это буква?')+'</div>'+
 (c.mode==='name'?ar(l.char,'question-letter'):'<div class="question-name">'+l.name+'</div>')+
 '<div class="option-grid" role="group" aria-label="Варианты ответа">'+c.options.map((id,i)=>'<button class="option '+(f?(id===l.id?'right':id===f.selected?'wrong':''):'')+'" data-action="answer" data-id="'+id+'" '+(f?'disabled':'')+' aria-label="'+(c.mode==='name'?D.letters[id].name:D.letters[id].char)+'">'+(c.mode==='name'?D.letters[id].name:ar(D.letters[id].char))+(f&&id===l.id?icon('check'):'')+'</button>').join('')+'</div>'+
 (f?'<div class="feedback '+(f.correct?'':'wrong')+'" role="status"><h3>'+icon(f.correct?'check':'alert')+(f.correct?'Правильно!':'Верный ответ: '+l.name+' '+ar(l.char))+'</h3><p>'+(f.correct?(E.difficult(p,l.id)?'Ещё '+(3-p.stats[l.id].streak)+' верных подряд для закрепления.':'Отлично, продолжаем.'):'Эта буква вернётся в следующих вопросах. Правильный ответ не засчитывается за ошибочный.')+'</p></div><div class="quiz-actions">'+btn('Продолжить '+icon('arrow'),'quiz-next','block')+'</div>':'')+'</div>'+
 '<p class="small" style="margin-top:13px;text-align:center">'+(isLesson?'Оценка — только за 12 основных вопросов. Повторение помогает закрепить ошибки.':'Трудная буква перестаёт считаться трудной после трёх верных ответов подряд.')+'</p></section>';
}
function resultPage(q){
 const passed=q.lesson===null||q.score>=10;
 return '<section class="panel result"><div class="result-symbol '+(passed?'':'retry')+'">'+icon(passed?'trophy':'refresh')+'</div><h1 style="font-size:2rem">'+(q.lesson===null?'Повторение завершено':passed?'Урок пройден!':'Ещё немного практики')+'</h1>'+
 (q.lesson!==null?'<div class="score">'+q.score+' / 12</div><p>'+(passed?(q.lesson===6?'Все семь уроков пройдены. Открыты первые слова!':'Следующий урок открыт. Можно повторить этот урок в любое время.'):'Для открытия следующего урока требуется минимум 10 правильных ответов. Повторите карточки и попробуйте снова.')+'</p>':'<p>Вы закрепили материал. Трудные буквы можно повторить снова, если они ещё остались.</p>')+
 (q.extraDone?'<p class="small">Дополнительных вопросов: '+q.extraDone+'. Они не влияют на зачётную оценку.</p>':'')+
 (q.lesson!==null?(passed?(q.lesson<6?btn('Следующий урок '+icon('arrow'),'result-next','','data-id="'+(q.lesson+1)+'"'):btn('Первые слова '+icon('arrow'),'words')):btn('Повторить урок','result-next','','data-id="'+q.lesson+'"')):'')+
 btn(q.lesson===null?'Практика':'Все уроки',q.lesson===null?'goto-practice':'all-lessons','secondary')+'</section>';
}
function practiceTiles(short=false){
 const difficult=E.difficultIds(p).length,unlocked=p.passed.length===7;
 const cards=[
  ...(p.profile==='child'? [['target','Паровозик — собери буквы','Паровозик с вагончиками собирает буквы. Слушай названия и отправляйся дальше.','train-game','Играть',false]]:[['target','Колесо знаний','Вращайте колесо, произнесите букву, сочетание или слово и проверьте себя.','wheel-game','Играть',false],['book','Узнай форму','Распознавайте арабские буквы в начале, середине и конце слова: 12 заданий в своём темпе.','forms-game','Начать',false]]),
  ['book','Огласовки','Выбирайте букву и знак из восьми вариантов; тренируйте чтение.','vowel-open','Открыть',false],
  ['refresh','Повторить трудные',difficult?difficult+' букв требуют закрепления.':'Ошибки из тестов появятся здесь.','repeat',difficult?'Повторить':'Нет трудных букв',!difficult],
  ['sun','Солнце или Луна?','Определите, к какой группе относится буква.','group-game','Начать',false],
  ['pen','Написание букв','Обводите образец пальцем или мышью.','trace','Обводить',false],
  ['book','Первые 10 слов',unlocked?'Соединённые буквы, разбор и перевод.':'После прохождения всех семи уроков.','words',unlocked?'Открыть':'Закрыто',!unlocked],
  ['target','Найди букву в слове',unlocked?'Выберите нужную букву в составе слова.':'Открывается после седьмого урока.','find-game',unlocked?'Начать':'Закрыто',!unlocked]
 ];
 return '<div class="practice-grid">'+cards.slice(0,short?3:cards.length).map(([i,title,desc,act,label,disabled])=>'<section class="panel practice-card"><span class="stat-icon">'+icon(i)+'</span><h3>'+title+'</h3><p>'+desc+'</p>'+(act==='train-game'?trainLaunch():btn(disabled?icon('lock')+' '+label:label+' '+icon('arrow'),act,'secondary',disabled?'disabled':''))+'</section>').join('')+'</div>';
}
function practice(){return pageHead('Практика',p.profile==='child'?'Играй, слушай названия и запоминай буквы.':'Повторяйте трудные буквы и закрепляйте знания с помощью упражнений.')+modeSwitch()+practiceTiles();}
function wordsPage(){
 if(p.passed.length!==7)return practice();
 return pageHead('Первые слова','Слово целиком читается справа налево. Нажмите, чтобы увидеть перевод.',btn(icon('back')+' Практика','goto-practice','secondary'))+
 '<div class="word-list">'+D.words.map(w=>'<article class="panel word-card" aria-label="'+w.text+'">'+ar(L.vocalWords[w.id].text,'word-text')+'<div class="word-parts ar" lang="ar" dir="rtl">'+w.parts.map(c=>'<span class="part" lang="ar" dir="rtl">'+c+'</span>').join('')+'</div>'+
 (w.parts.includes('ء')?'<p class="small">ء — хамза, особый знак письма.</p>':w.parts.includes('ة')?'<p class="small">ة — та марбута, особая письменная форма.</p>':'')+
 '<div class="translation">'+(wordRevealed.has(w.id)?w.translation+' · '+L.vocalWords[w.id].reading:'—')+'</div>'+btn(wordRevealed.has(w.id)?'Скрыть перевод':'Показать перевод','word-reveal','secondary','data-id="'+w.id+'"')+'</article>').join('')+'</div>';
}
function startExercise(type){
 if(type==='find'&&p.passed.length!==7)return;
 const items=type==='group'?E.shuffle(D.letters.map(l=>l.id)).slice(0,10):E.shuffle(D.words.map(w=>w.id));
 exercise={type,items,index:0,correct:0,selected:null,done:false,target:null};
 setExerciseTarget();go('exercise');
}
function setExerciseTarget(){
 if(exercise.type==='find'){
 const w=D.words[exercise.items[exercise.index]],parts=w.parts.filter(c=>D.letters.some(l=>l.char===c));
 exercise.target=parts[Math.floor(Math.random()*parts.length)];
 }
}
function exercisePage(){
 const x=exercise;if(!x)return practice();
 if(x.done)return '<section class="panel result"><div class="result-symbol">'+icon('trophy')+'</div><h1 style="font-size:2rem">Упражнение завершено</h1><div class="score">'+x.correct+' / '+x.items.length+'</div>'+btn('Ещё раз',x.type==='group'?'group-game':'find-game')+btn('К практике','goto-practice','secondary')+'</section>';
 const l=x.type==='group'?D.letters[x.items[x.index]]:null,w=x.type==='find'?D.words[x.items[x.index]]:null,correct=x.selected!==null&&(x.type==='group'?x.selected===l.group:w.parts[Number(x.selected)]===x.target);
 return '<section class="quiz-shell"><div class="crumb"><button data-action="goto-practice">'+icon('back')+' Практика</button><span class="status-pill">'+(x.type==='group'?'Солнце или Луна':'Найди букву')+'</span></div>'+bar(x.index+(x.selected!==null?1:0),x.items.length)+'<div class="study-top"><span>Вопрос '+(x.index+1)+' из '+x.items.length+'</span><span>'+x.correct+' верно</span></div><div class="quiz-card">'+
 (x.type==='group'?'<div class="quiz-prompt">К какой группе относится буква?</div>'+ar(l.char,'question-letter')+'<div class="practice-answer">'+btn(icon('sun')+' Шамсия','exercise-answer','sun','data-value="sun" '+(x.selected!==null?'disabled':''))+btn(icon('moon')+' Камария','exercise-answer','moon','data-value="moon" '+(x.selected!==null?'disabled':''))+'</div>':'<div class="quiz-prompt">Найдите букву '+ar(x.target)+' в слове</div>'+ar(w.text,'word-text')+'<div class="word-parts ar" dir="rtl" lang="ar">'+w.parts.map((c,i)=>'<button class="part option '+(x.selected!==null?(c===x.target?'right':String(i)===x.selected?'wrong':''):'')+'" data-action="exercise-answer" data-value="'+i+'" '+(x.selected!==null?'disabled':'')+' lang="ar" dir="rtl">'+c+'</button>').join('')+'</div>')+
 (x.selected!==null?'<div class="feedback '+(correct?'':'wrong')+'" role="status"><h3>'+icon(correct?'check':'alert')+(correct?'Правильно!':x.type==='group'?'Верно: '+groupName(l.group):'Нужная буква: '+ar(x.target))+'</h3></div><div class="quiz-actions">'+btn('Далее '+icon('arrow'),'exercise-next','block')+'</div>':'')+'</div></section>';
}
let traceId=0,traceHasInk=false;
function tracePage(){
 const l=D.letters[traceId];
 return '<section class="quiz-shell"><div class="crumb"><button data-action="goto-practice">'+icon('back')+' Практика</button><span class="status-pill">Написание</span></div><div class="panel" style="text-align:center"><h2>Обведите букву '+l.name+'</h2><p class="small">Рисуйте по серому образцу пальцем или мышью. Сравните результат самостоятельно.</p><div class="trace-area"><span class="trace-guide ar" lang="ar" dir="rtl">'+l.char+'</span><canvas id="trace-canvas" aria-label="Поле для свободного рисования" tabindex="0"></canvas></div><div class="trace-buttons">'+btn(icon('back'),'trace-prev','secondary','aria-label="Предыдущая буква" '+(traceId===0?'disabled':''))+btn(icon('refresh')+' Очистить','trace-clear','secondary')+btn('Следующая '+icon('arrow'),'trace-next','',traceId===27?'disabled':'')+'</div><p class="small" style="margin-top:10px">Буква '+(traceId+1)+' из 28 · Автоматической оценки написания нет.</p></div></section>';
}
function bindCanvas(){
 const c=$('#trace-canvas');if(!c)return;
 const box=c.getBoundingClientRect(),dpr=Math.max(1,window.devicePixelRatio||1);c.width=Math.round(box.width*dpr);c.height=Math.round(box.height*dpr);
 const ctx=c.getContext('2d');ctx.scale(dpr,dpr);ctx.strokeStyle=D.letters[traceId].group==='sun'?'#146048':'#21649a';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=7;
 let drawing=false,pointer=null;
 const point=e=>{const b=c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
 c.addEventListener('pointerdown',e=>{if(pointer!==null)return;pointer=e.pointerId;c.setPointerCapture(pointer);drawing=true;const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();traceHasInk=true;});
 c.addEventListener('pointermove',e=>{if(!drawing||pointer!==e.pointerId)return;ctx.lineTo(...point(e));ctx.stroke();});
 const end=e=>{if(e.pointerId!==pointer)return;drawing=false;pointer=null;if(traceHasInk){E.markDay(p);save();updateNav();}};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);traceHasInk=false;
}
/* Expanded learning cards, vowel workshop and adult Wheel of Knowledge. */
let vowelId=1,vowelMark=0,shaddaVowel=0,vowelVoiceSerial=0,vowelVoiceTimer=null,readingAudio=null;
const learnerMobile=()=>!!window.matchMedia?.('(pointer: coarse) and (hover: none)')?.matches && Math.min(window.innerWidth,window.innerHeight)<=900;
const portrait=()=>window.innerHeight>window.innerWidth;
function stopReading(){
 vowelVoiceSerial++;if(vowelVoiceTimer!==null){clearTimeout(vowelVoiceTimer);vowelVoiceTimer=null;}
 if(readingAudio){try{readingAudio.pause();readingAudio.currentTime=0;}catch{}readingAudio=null;}
 try{window.speechSynthesis?.cancel();}catch{}
}
function voiceMessage(text){const node=$('#reading-status');if(node)node.textContent=text;}
function speakReading(text){
 stopReading();stopSpeech();
 const synth=window.speechSynthesis;
 const voices=synth?.getVoices?.()||[],voice=voices.find(v=>/^ar(?:-|$)/i.test(v.lang)&&v.localService)||voices.find(v=>/^ar(?:-|$)/i.test(v.lang));
 if(!voice||!window.SpeechSynthesisUtterance){voiceMessage('Арабский голос недоступен. Добавьте арабский голос в настройках устройства; письменная подсказка доступна всегда.');return;}
 try{
  const u=new window.SpeechSynthesisUtterance(text),serial=vowelVoiceSerial;
  u.lang=voice.lang;u.voice=voice;u.rate=.83;
  voiceMessage('Системное озвучивание…');
  const done=msg=>{if(serial===vowelVoiceSerial){if(vowelVoiceTimer!==null){clearTimeout(vowelVoiceTimer);vowelVoiceTimer=null;}voiceMessage(msg);}};
  u.onend=()=>done('Сравните с письменным образцом.');u.onerror=()=>done('Голос недоступен. Используйте письменную подсказку.');
  vowelVoiceTimer=setTimeout(()=>{if(serial===vowelVoiceSerial){stopReading();voiceMessage('Не удалось воспроизвести системный голос.');}},12000);
  synth.speak(u);
 }catch{voiceMessage('Не удалось воспроизвести системный голос.');}
}
// Fixed recordings for the exact letter + selected mark. Do not send syllables to OS TTS.
function hasVowelClip(id,mark){return !!window.ALIF_HARAKAT_CLIPS?.[mark]?.[id];}
function playVowel(id,mark){
 stopReading();stopSpeech();
 const clip=window.ALIF_HARAKAT_CLIPS?.[mark]?.[id];
 if(!clip){voiceMessage('Для этого знака пока доступно письменное упражнение.');return;}
 const serial=vowelVoiceSerial;
 const finish=message=>{if(serial!==vowelVoiceSerial)return;if(vowelVoiceTimer!==null){clearTimeout(vowelVoiceTimer);vowelVoiceTimer=null;}readingAudio=null;voiceMessage(message);};
 try{
  const a=new window.Audio(clip);readingAudio=a;voiceMessage('Воспроизведение записи…');
  a.onended=()=>finish('Повторите сочетание.');
  const fail=()=>finish('Не удалось воспроизвести запись. Нажмите ещё раз.');a.onerror=fail;
  vowelVoiceTimer=setTimeout(()=>{if(serial===vowelVoiceSerial){stopReading();voiceMessage('Не удалось воспроизвести запись. Нажмите ещё раз.');}},8000);
  const task=a.play();if(task?.catch)task.catch(fail);
 }catch{finish('Не удалось воспроизвести запись. Нажмите ещё раз.');}
}
function letterDetails(l){
 const n=L.notes[l.id],v=[0,1,2].map(i=>{const s=L.syllable(l.id,i);return '<button class="vowel-mini" data-action="vowel-open" data-id="'+l.id+'" data-mark="'+i+'">'+ar(s.glyph)+'<small>'+L.marks[i].name+'</small></button>'}).join('');
 return '<section class="panel letter-details"><details><summary>Подробнее о букве '+ar(l.char)+'</summary><div class="detail-body"><div class="letter-info-title">'+ar(l.arabicName)+'<strong>'+l.name+' · '+groupName(l.group)+'</strong></div><h3>Как произносить</h3><p>'+n.articulation+'</p><p class="small">'+n.tip+'</p><h3>Формы написания</h3><div class="detail-forms">'+[['isolated','Отдельно'],['initial','Начало'],['medial','Середина'],['final','Конец']].map(([k,label])=>'<div>'+ar(l.forms[k])+'<small>'+label+'</small></div>').join('')+'</div>'+(!l.joinsNext?'<p class="small">Не соединяется со следующей буквой; средняя форма возможна только как конечная часть соединения.</p>':'')+'<h3>С огласовками</h3><div class="vowel-mini-row">'+v+'</div><h3>Пример слова</h3><div class="example-line">'+ar(n.word)+'<span>'+n.translation+'</span>'+btn('♪ Слово (системный голос)','detail-word-audio','secondary','data-id="'+l.id+'"')+'</div><p class="small" id="reading-status" role="status"></p><p class="small">'+(l.group==='sun'?'Солнечная: лям определённого артикля ال не произносится отдельно, следующий согласный удваивается.':'Лунная: лям определённого артикля ال произносится.')+'</p></div></details></section>';
}
function vowelsPage(){
 const l=D.letters[vowelId],s=L.syllable(vowelId,vowelMark,shaddaVowel),m=s.mark,recorded=hasVowelClip(vowelId,vowelMark);
 return pageHead('Огласовки','Выберите букву и знак, произнесите сочетание и сравните с образцом.',btn(icon('back')+' Практика','goto-practice','secondary'))+
 '<div class="vowel-workshop"><section class="panel vowel-work-controls"><label for="vowel-letter">Буква</label><select id="vowel-letter">'+D.letters.map(a=>'<option value="'+a.id+'" '+(a.id===vowelId?'selected':'')+'>'+a.char+' — '+a.name+'</option>').join('')+'</select><h2>Выберите знак</h2><div class="mark-grid">'+L.marks.map((a,i)=>'<button class="mark-btn '+(i===vowelMark?'active':'')+'" data-action="vowel-mark" data-id="'+i+'" aria-pressed="'+(i===vowelMark)+'">'+ar('◌'+a.sign)+'<span>'+a.name+'</span></button>').join('')+'</div>'+
 (vowelMark===4?'<label>Гласный после удвоения</label><div class="mark-grid shadda-grid">'+L.marks.slice(0,3).map((a,i)=>'<button class="mark-btn '+(i===shaddaVowel?'active':'')+'" data-action="vowel-shadda" data-id="'+i+'" aria-pressed="'+(i===shaddaVowel)+'">'+ar('◌'+a.sign)+'<span>'+a.name+'</span></button>').join('')+'</div>':'')+'</section>'+
 '<section class="panel vowel-result"><div class="vowel-display '+l.group+'"><span>'+l.name+' · '+m.name+'</span>'+ar(s.glyph,'vowel-big')+'<strong>Чтение: '+s.reading+'</strong></div><h2>'+m.name+'</h2><p>'+m.rule+'</p>'+(vowelMark===3||vowelMark===4?'<p>Сочетание для чтения: '+ar(s.context)+'</p>':'')+(vowelId===0?'<p class="small">Для коротких гласных показана хамза на алифе (أ / إ), а не голый алиф долготы.</p>':'')+'<div class="vowel-example"><span>'+(vowelMark>=5?'Пример слова':'Пример')+'</span>'+ar(s.example)+'</div>'+(recorded?btn('♪ Послушать сочетание','vowel-hear','block'):'<p class="small">Для этого знака пока доступно письменное упражнение; отдельная запись ещё не добавлена.</p>')+'<p class="small">'+(recorded?'Встроенная запись сочетания, без системного голоса. ':'')+'Латинская запись — только ориентир: ḥ/ʿ — глоточные, ṣ/ḍ/ṭ/ẓ — тяжёлые, th/dh — межзубные.</p><p class="small" id="reading-status" role="status"></p></section></div>';
}
const wheelModes=[['letters','Алфавит'],['vowels','Огласовки'],['forms','Формы'],['words','Слова']];
let wheel={mode:'letters',index:-1,rotation:0,phase:'ready',question:null,sound:true},wheelTimer=null,wheelClickTimer=null,wheelExpanded=false,wheelNative=false,wheelAudio=null;
const wheelCount=()=>wheel.mode==='words'?10:28;
function wheelSvg(){
 const count=wheelCount(),r=152,c=180,step=360/count;
 const point=(a,d)=>[c+Math.sin(a*Math.PI/180)*d,c-Math.cos(a*Math.PI/180)*d];
 const segments=Array.from({length:count},(_,i)=>{
 const a=point((i-.5)*step,r),b=point((i+.5)*step,r),t=point(i*step,127);
 const label=wheel.mode==='words'?L.vocalWords[i].text:D.letters[i].char;
 return '<path d="M180 180 L'+a.join(' ')+' A152 152 0 0 1 '+b.join(' ')+' Z" fill="'+(i%2?'#2d617d':'#1c523e')+'" stroke="#b88d55" stroke-width=".8"/><text x="'+t[0]+'" y="'+(t[1]+6)+'" class="wheel-label" font-size="'+(count===10?16:21)+'" text-anchor="middle" fill="#e1f3ff" transform="rotate('+i*step+' '+t[0]+' '+t[1]+')" lang="ar">'+label+'</text>';
 }).join('');
 return '<svg viewBox="0 0 360 360" class="wheel-svg" role="img" aria-label="Колесо случайных заданий"><defs><linearGradient id="wheel-metal" x2="1" y2="1"><stop stop-color="#f6ddb0"/><stop offset=".35" stop-color="#986d3a"/><stop offset=".65" stop-color="#eac995"/><stop offset="1" stop-color="#80603b"/></linearGradient><radialGradient id="wheel-center"><stop stop-color="#3d7967"/><stop offset="1" stop-color="#173d33"/></radialGradient></defs><circle cx="180" cy="180" r="172" fill="#102c28"/><circle cx="180" cy="180" r="166" fill="url(#wheel-metal)"/><circle cx="180" cy="180" r="156" fill="#1a3b33"/><g id="wheel-rotor" style="transform:rotate('+wheel.rotation+'deg)">'+segments+'</g><circle cx="180" cy="180" r="61" fill="url(#wheel-metal)"/><circle cx="180" cy="180" r="56" fill="url(#wheel-center)"/><text x="180" y="188" text-anchor="middle" fill="#f3d9aa" font-size="24" font-weight="700">ALIF</text><path d="M165 4 H195 L180 40 Z" fill="url(#wheel-metal)" stroke="#fff1d2" stroke-width="1.5"/></svg>';
}
function wheelQuestionMarkup(){
 const q=wheel.question,w=p.wheel;
 let content='<p class="wheel-instruction">Вращайте колесо: случайное задание появится здесь.</p><div class="wheel-symbol">✦</div>';
 if(wheel.phase==='spinning')content='<p class="wheel-instruction" role="status">Колесо вращается…</p><div class="wheel-symbol">✦</div>';
 else if(q){content='<p class="wheel-instruction">'+(wheel.mode==='letters'?'Назовите букву':wheel.mode==='forms'?'Узнайте букву по её форме':wheel.mode==='words'?'Прочитайте слово вслух':'Прочитайте сочетание вслух')+'</p>'+ar(q.glyph,'wheel-prompt')+
 (wheel.phase==='question'?btn('Проверить ответ','wheel-reveal','block'):'<div class="wheel-answer" role="status"><strong>'+q.answer+'</strong>'+(q.example?'<span>Пример слова: '+ar(q.example)+'</span>':'')+btn(wheel.mode==='words'?'♪ Послушать (системный голос)':'♪ Послушать','wheel-hear','secondary block')+'<p class="small" id="reading-status" role="status"></p></div>'+
 (wheel.phase==='answer'?'<div class="wheel-grade">'+btn('✓ Правильно','wheel-grade','block','data-value="yes"')+btn('Повторить','wheel-grade','secondary block','data-value="no"')+'</div>':'<p class="wheel-saved" role="status">Результат сохранён</p>'));}
 return '<div class="wheel-stats"><span>Верно <strong>'+w.correct+'/'+w.total+'</strong></span><span>Серия <strong>'+w.run+'</strong></span><span>Рекорд <strong>'+w.best+'</strong></span></div><div class="wheel-task">'+content+'</div>'+btn('⟳ Вращать колесо','wheel-spin','block',wheel.phase==='ready'||wheel.phase==='graded'?'':'disabled')+'<p class="wheel-note">Самопроверка · без ставок и таймера. Ошибочные задания возвращаются чаще.'+(wheel.mode==='vowels'?' Шесть знаков со встроенными записями.':'')+'</p>';
}
function wheelPage(){
 return '<section id="wheel-arena" class="wheel-arena'+(wheelExpanded?' wheel-expanded':'')+'" aria-label="Колесо знаний"><header class="wheel-toolbar"><button class="btn secondary" data-action="goto-practice" aria-label="Выйти из колеса">'+icon('back')+' Выход</button><h1>Колесо знаний</h1><div><button class="btn secondary" data-action="wheel-sound" aria-pressed="'+wheel.sound+'">'+(wheel.sound?'♪ Звук':'Звук выкл.')+'</button><button id="wheel-fullscreen" class="btn secondary" data-action="wheel-fullscreen" aria-pressed="'+wheelExpanded+'">'+(wheelExpanded?(learnerMobile()?'⛶ Выход':'⛶ Свернуть'):'⛶ Полный экран')+'</button></div></header><div class="wheel-modes" role="group" aria-label="Уровень">'+wheelModes.map(([id,label])=>'<button class="wheel-mode '+(wheel.mode===id?'active':'')+'" data-action="wheel-mode" data-value="'+id+'" aria-pressed="'+(wheel.mode===id)+'">'+label+'</button>').join('')+'</div><div class="wheel-layout"><div id="wheel-visual">'+wheelSvg()+'</div><section id="wheel-panel" class="wheel-panel">'+wheelQuestionMarkup()+'</section></div></section>';
}
function updateWheel(){
 const panel=$('#wheel-panel');if(panel)panel.innerHTML=wheelQuestionMarkup();
}
function cancelWheelSpin(){
 if(wheelTimer!==null){clearTimeout(wheelTimer);wheelTimer=null;}
 if(wheelClickTimer!==null){clearTimeout(wheelClickTimer);wheelClickTimer=null;}
 if(wheel.phase==='spinning'){wheel.phase='ready';wheel.index=-1;wheel.question=null;wheel.rotation=0;}
}
function wheelTick(){
 if(!wheel.sound||wheel.phase!=='spinning')return;
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(C&&!wheelAudio)wheelAudio=new C();
  if(wheelAudio?.state==='suspended')wheelAudio.resume().catch(()=>{});
  if(wheelAudio){const o=wheelAudio.createOscillator(),g=wheelAudio.createGain(),t=wheelAudio.currentTime;o.type='triangle';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(95,t+.022);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.035);o.connect(g);g.connect(wheelAudio.destination);o.start(t);o.stop(t+.04);}
 }catch{}
}
function startWheel(){
 if(view!=='wheel'){go('wheel');if(learnerMobile())setWheelExpanded(true);}
}
function setWheelExpanded(on){
 const arena=$('#wheel-arena');if(!arena)return;
 wheelExpanded=on;arena.classList.toggle('wheel-expanded',on);document.body.classList.toggle('wheel-expanded-body',on);
 const b=$('#wheel-fullscreen');if(b){b.textContent=on?(learnerMobile()?'⛶ Выход':'⛶ Свернуть'):'⛶ Полный экран';b.setAttribute('aria-pressed',String(on));}
 if(on){try{arena.requestFullscreen?.()?.catch(()=>{});}catch{}}
 else{wheelNative=false;try{if(document.fullscreenElement===arena)document.exitFullscreen?.()?.catch(()=>{});}catch{}}
}
function wheelSpin(){
 if(!['ready','graded'].includes(wheel.phase))return;
 stopReading();stopSpeech();
 const n=wheelCount(),index=L.pick(n,p.wheel.errors[wheel.mode]||[],wheel.index),step=360/n;
 const target=(360-index*step)%360,delta=(target-wheel.rotation%360+360)%360;
 wheel.rotation+=360*4+delta;wheel.index=index;wheel.phase='spinning';wheel.question=null;updateWheel();
 const rotor=$('#wheel-rotor'),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,duration=reduced?30:3000;
 if(rotor?.style){rotor.style.transition='transform '+duration+'ms cubic-bezier(.12,.79,.18,1)';rotor.style.transform='rotate('+wheel.rotation+'deg)';}
 let tick=0;const clicks=()=>{wheelTick();if(wheel.phase==='spinning'&&++tick<18)wheelClickTimer=setTimeout(clicks,65+tick*tick*.85);};
 if(!reduced&&wheel.sound)clicks();
 wheelTimer=setTimeout(()=>{wheelTimer=null;if(view!=='wheel'||wheel.phase!=='spinning')return;wheel.phase='question';wheel.question=L.wheelQuestion(wheel.mode,index);updateWheel();},duration+30);
}
function gradeWheel(correct){
 if(wheel.phase!=='answer')return;
 const w=p.wheel,errors=w.errors[wheel.mode]||(w.errors[wheel.mode]=Array(wheelCount()).fill(0));
 w.total++;if(correct){w.correct++;w.run++;w.best=Math.max(w.best,w.run);errors[wheel.index]=Math.max(0,errors[wheel.index]-1);}else{w.run=0;errors[wheel.index]=Math.min(4,errors[wheel.index]+1);}
 E.markDay(p);save();wheel.phase='graded';updateWheel();updateNav();
}

/* Child mode: a friendly steam train that never loses, collects letters in alphabet order. */
let trainState=null,trainPrevious=[],trainScope='all',trainTimer=null,trainRunning=false,trainSound=true,voiceStatus='',speechSerial=0,speechBusy=false,speechQueue=[],trainSwipe=null,clipAudio=null,clipContext=null,clipSource=null,engineAudio=null,enginePlaying=false,trainExpanded=false,trainNativeFullscreen=false,speechCurrentId=null,alphabetHoverTimer=null,alphabetHoverTarget=null;
const audioBuffers=new Map();
const TRAIN_STEP_MS=420;
function activeLessonIds(){return D.lessons[Math.min(p.passed.length,6)].letters;}
function startTrain(scope){
 pauseTrain();stopSpeech();trainScope=scope;
 trainState=G.train(scope==='lesson'?activeLessonIds():D.letters.map(l=>l.id),Math.random,learnerMobile()?12:7,6);trainPrevious=[];voiceStatus='';
 if(view==='train'){updateTrainView(true);return;}
 go('train');if(learnerMobile())toggleTrainFullscreen();
}
function pauseTrain(){if(trainTimer!==null){clearTimeout(trainTimer);trainTimer=null;}trainRunning=false;trainSwipe=null;syncTrainSound();}
function stopSpeech(){
 speechSerial++;speechQueue=[];speechBusy=false;speechCurrentId=null;voiceStatus='';
 if(clipSource){try{clipSource.stop();}catch{}clipSource=null;}
 if(clipAudio){try{clipAudio.pause();clipAudio.currentTime=0;}catch{}clipAudio=null;}
 syncTrainSound();
}
function finishSpeech(serial,message=''){
 if(serial!==speechSerial||!speechBusy)return;
 speechBusy=false;speechCurrentId=null;voiceStatus=message;
 if(view==='train')updateTrainStatus();
 else if(view==='study'&&study){const status=$('#alphabet-voice');if(status)status.textContent=message;}
 playNextLetter();
 syncTrainSound();
}
// Unlock offline audio during a user gesture, before the next collision.
function unlockTrainAudio(force=false){
 if(!trainSound&&!force)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(Context){
   if(!clipContext)clipContext=new Context();
   if(clipContext.state==='suspended')clipContext.resume().catch(()=>{});
  }
 }catch{}
}
function playEmbeddedLetter(id,serial){
 const clip=window.ALIF_VOICE_CLIPS?.[id];
 const fail=()=>finishSpeech(serial,'Не удалось воспроизвести встроенную озвучку. Нажмите «Послушать».');
 if(!clip){finishSpeech(serial,'Запись этой буквы отсутствует.');return;}
 const direct=()=>{
  if(serial!==speechSerial||!speechBusy)return;
  try{
   const a=new window.Audio(clip);clipAudio=a;let handled=false;
   a.onended=()=>{if(!handled&&serial===speechSerial){handled=true;clipAudio=null;finishSpeech(serial);}};
   const error=()=>{if(!handled&&serial===speechSerial){handled=true;clipAudio=null;fail();}};
   a.onerror=error;const task=a.play();if(task?.catch)task.catch(error);
  }catch{fail();}
 };
 // Web Audio uses embedded bytes directly and does not depend on network, OS voices,
 // local-file fetch permissions, or a fresh gesture for every letter.
 if(clipContext&&clipContext.state==='running'&&clip.startsWith('data:audio/')){
  try{
   let pending=audioBuffers.get(id);
   if(!pending){
    const bytes=Uint8Array.from(atob(clip.split(',')[1]),c=>c.charCodeAt(0));
    pending=clipContext.decodeAudioData(bytes.buffer);audioBuffers.set(id,pending);
    pending.catch(()=>audioBuffers.delete(id));
   }
   pending.then(buffer=>{
    if(serial!==speechSerial||!speechBusy)return;
    const source=clipContext.createBufferSource();clipSource=source;source.buffer=buffer;source.connect(clipContext.destination);
    source.onended=()=>{if(serial===speechSerial){clipSource=null;finishSpeech(serial);}};
    source.start();
   }).catch(direct);
   return;
  }catch{}
 }
 direct();
}
function playNextLetter(){
 if((view==='train'&&!trainSound)||speechBusy||!speechQueue.length)return;
 const id=speechQueue.shift(),serial=++speechSerial,l=D.letters[id];
 speechBusy=true;speechCurrentId=id;voiceStatus='Название: '+l.name;
 syncTrainSound();
 if(view==='train')updateTrainStatus();
 // Use recorded names on every device. OS TTS can mispronounce individual letters.
 playEmbeddedLetter(id,serial);
}
/* Movement SFX: a single looping player, silenced before any letter starts.
   Keep the loop advancing while muted, so ending a letter resumes the same rhythm. */
function syncTrainSound(){
 const moving=view==='train'&&trainRunning&&trainSound&&!document.hidden&&window.ALIF_TRAIN_LOOP;
 const quiet=speechBusy||speechQueue.length>0;
 if(!moving){
  if(engineAudio){try{engineAudio.muted=true;engineAudio.pause();}catch{}}
  enginePlaying=false;return;
 }
 try{
  if(!engineAudio){
   engineAudio=new window.Audio(window.ALIF_TRAIN_LOOP);
   engineAudio.loop=true;engineAudio.preload='auto';engineAudio.volume=.60;
  }
  engineAudio.muted=quiet;
  if(!enginePlaying){
   enginePlaying=true;const a=engineAudio,task=a.play();
   if(task?.catch)task.catch(()=>{if(engineAudio===a)enginePlaying=false;});
  }
 }catch{enginePlaying=false;}
}
function updateTrainFullscreen(){
 const arena=$('#train-arena'),button=$('#train-fullscreen');
 if(!arena)return;
 arena.classList?.toggle('train-expanded',trainExpanded);
 document.body?.classList?.toggle('train-expanded-body',trainExpanded);
 if(button){
  button.textContent=trainExpanded?(learnerMobile()?'⛶ Выход':'⛶ Свернуть'):'⛶ Полный экран';
  button.setAttribute('aria-pressed',String(trainExpanded));
  button.setAttribute('aria-label',trainExpanded?'Выйти из полноэкранного режима':'Открыть игру на весь экран');
 }
}
function exitTrainFullscreen(){
 trainExpanded=false;trainNativeFullscreen=false;
 try{window.screen?.orientation?.unlock?.();}catch{}
 updateTrainFullscreen();
 try{if(document.fullscreenElement===$('#train-arena'))document.exitFullscreen?.()?.catch(()=>{});}catch{}
}
function toggleTrainFullscreen(){
 if(view!=='train')return;
 if(trainExpanded){exitTrainFullscreen();return;}
 const arena=$('#train-arena');if(!arena)return;
 trainExpanded=true;updateTrainFullscreen();
 // Embedded previews often deny the Fullscreen API: the fixed viewport mode is already active.
 try{const task=arena.requestFullscreen?.();if(task?.then)task.then(()=>{if(learnerMobile()&&view==='train'&&trainExpanded)try{window.screen?.orientation?.lock?.('landscape')?.catch(()=>{});}catch{}}).catch(()=>{});}catch{}
}
document.addEventListener('fullscreenchange',()=>{
 if(view==='wheel'){
  if(document.fullscreenElement===$('#wheel-arena'))wheelNative=true;
  else if(wheelNative){wheelNative=false;if(!learnerMobile())setWheelExpanded(false);}
  return;
 }
 if(view!=='train')return;
 if(document.fullscreenElement===$('#train-arena')){trainNativeFullscreen=true;trainExpanded=true;}
 else if(trainNativeFullscreen){trainNativeFullscreen=false;trainExpanded=learnerMobile();}
 updateTrainFullscreen();
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&(view==='wheel'||view==='vowels')){stopReading();stopSpeech();}
 if(document.hidden&&view==='train'&&trainRunning){pauseTrain();updateTrainView();}
 else if(document.hidden&&(view==='alphabet'||view==='study')){cancelAlphabetHover();stopSpeech();}
 else syncTrainSound();
});
function sayLetter(id){
 if(!trainSound)return;
 speechQueue.push(id);playNextLetter();
}
/* Alphabet and lesson previews are interruptible, unlike the train's ordered speech queue.
   A short dwell prevents a sequence of sounds while the pointer crosses the grid. */
const ALPHABET_HOVER_MS=140;
function cancelAlphabetHover(){
 if(alphabetHoverTimer!==null){clearTimeout(alphabetHoverTimer);alphabetHoverTimer=null;}
 alphabetHoverTarget=null;
}
function previewLetter(id,keepCurrent=false){
 cancelAlphabetHover();
 if((view!=='alphabet'&&!(view==='study'&&study))||!D.letters[id])return;
 unlockTrainAudio(true);
 if(keepCurrent&&speechBusy&&speechCurrentId===id)return;
 stopSpeech();speechQueue.push(id);playNextLetter();
}
const alphabetTile=target=>target?.closest?.('.letter-tile[data-action="open-letter"]')||null;
document.addEventListener('pointerover',e=>{
 if(view!=='alphabet'||e.pointerType!=='mouse')return;
 const tile=alphabetTile(e.target);
 if(!tile||tile===alphabetTile(e.relatedTarget)||tile===alphabetHoverTarget)return;
 cancelAlphabetHover();alphabetHoverTarget=tile;
 const id=Number(tile.dataset.id);
 alphabetHoverTimer=setTimeout(()=>{
  alphabetHoverTimer=null;
  if(view==='alphabet'&&alphabetHoverTarget===tile&&tile.isConnected!==false)previewLetter(id,true);
 },ALPHABET_HOVER_MS);
});
document.addEventListener('pointerout',e=>{
 if(view!=='alphabet'||e.pointerType!=='mouse')return;
 const tile=alphabetTile(e.target);
 if(tile&&tile===alphabetHoverTarget&&tile!==alphabetTile(e.relatedTarget))cancelAlphabetHover();
});
function trainCars(i,s){
 const c=s.body[i],prev=trainPrevious[i],x=prev?prev.x-c.x:0,y=prev?prev.y-c.y:0;
 const dx=Math.abs(x)<=1&&Math.abs(y)<=1?x:0,dy=Math.abs(x)<=1&&Math.abs(y)<=1?y:0;
 const moving=dx||dy,dir=G.wagonDirection(s,i);
 const style='--from-x:'+(dx*100)+'%;--from-y:'+(dy*100)+'%';
 const wheels=i===0?'<i class="train-wheel w1"></i><i class="train-wheel w2"></i><i class="train-wheel w3"></i>':'<i class="train-wheel w1"></i><i class="train-wheel w2"></i>';
 const steam=i===0&&trainRunning?'<span class="steam-puffs"><i></i><i></i><i></i></span>':'';
 return '<span class="train-unit '+(i===0?'locomotive':'wagon')+' '+(moving?'glide':'')+' '+(trainRunning?'running':'')+'" style="'+style+'" aria-hidden="true"><span class="train-visual '+dir+'">'+wheels+steam+'</span></span>';
}
function trainCells(){
 const s=trainState;if(!s)return '';
 const content=[];
 for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++){
  const i=s.body.findIndex(b=>b.x===x&&b.y===y),food=s.food&&s.food.x===x&&s.food.y===y?D.letters[s.food.id]:null;
  const position=' data-x="'+x+'" data-y="'+y+'"';
  if(food){content.push('<span class="train-cell train-food '+food.group+'"'+position+' role="img" aria-label="Буква '+food.name+'">'+ar(food.char)+'</span>');}
  else if(i>=0){content.push('<span class="train-cell occupied '+(i===0?'engine-cell':'')+'"'+position+'>'+trainCars(i,s)+'</span>');}
  else content.push('<span class="train-cell" aria-hidden="true"></span>');
 }
 return content.join('');
}
function trainLast(){
 const s=trainState,l=s.last===null?null:D.letters[s.last];
 return l?'<div class="train-heard '+l.group+'">'+ar(l.char)+'<div><strong>'+l.name+'</strong><span>'+groupName(l.group)+'</span></div>'+btn('♪ Послушать','train-hear','secondary')+'</div>':'<div class="train-heard empty"><p>Собери первую букву — здесь появится её название!</p></div>';
}
function trainPage(){
 if(!trainState)return practice();
 const s=trainState;
 return '<section class="train-arena'+(learnerMobile()?' train-mobile':'')+(trainExpanded?' train-expanded':'')+'" id="train-arena" aria-label="Игра Паровозик">'+
 '<header class="train-toolbar"><button class="btn secondary train-back" data-action="goto-practice" aria-label="Вернуться в практику">'+icon('back')+'<span>Практика</span></button><h1>Паровозик</h1><div class="train-tools"><button class="btn secondary train-sound" data-action="train-mute" id="train-mute" aria-pressed="'+trainSound+'">'+(trainSound?'♪ Звук включён':'Звук выключен')+'</button><button class="btn secondary train-fullscreen" data-action="train-fullscreen" id="train-fullscreen" aria-pressed="'+trainExpanded+'" aria-label="Открыть игру на весь экран">'+(trainExpanded?(learnerMobile()?'⛶ Выход':'⛶ Свернуть'):'⛶ Полный экран')+'</button></div></header>'+
 '<div class="train-layout"><section class="train-field" aria-label="Игровая зона"><div class="train-board" id="train-grid" style="--cols:'+s.cols+';--rows:'+s.rows+'" aria-label="Игровое поле: паровозик и буква">'+trainCells()+'</div><div id="train-complete">'+(s.done?'<div class="train-win" role="status">✦ Все буквы собраны! Молодец!</div>':'')+'</div></section>'+
 '<aside class="train-side"><section class="panel train-controls"><div class="train-top"><div><div class="train-count" id="train-count">'+s.caught.length+' / '+s.ids.length+'</div><span class="small">Букв собрано</span></div></div><div id="train-progress">'+bar(s.caught.length,s.ids.length)+'</div><button class="btn block" id="train-toggle" data-action="train-toggle" '+(s.done?'disabled':'')+'>'+(trainRunning?'Пауза':'Поехали!')+'</button><div class="dpad" aria-label="Стрелки для движения">'+[['up','↑','Вверх'],['left','←','Влево'],['down','↓','Вниз'],['right','→','Вправо']].map(([d,c,l])=>'<button class="dpad-key '+d+'" data-action="train-dir" data-value="'+d+'" aria-label="'+l+'" '+(s.done?'disabled':'')+'>'+c+'</button>').join('')+'</div><p class="train-hint small">Стрелки или свайп по полю</p></section>'+
 '<div class="train-details"><section class="panel train-letter-panel"><h2>Последняя буква</h2><div id="train-last" aria-live="polite">'+trainLast()+'</div><p class="small" id="train-voice" role="status">'+voiceStatus+'</p></section><section class="panel train-options"><h2>Сколько букв?</h2><div class="mode-switch train-scope"><button class="mode-option '+(trainScope==='all'?'active':'')+'" data-action="train-new" data-scope="all">Все 28</button><button class="mode-option '+(trainScope==='lesson'?'active':'')+'" data-action="train-new" data-scope="lesson">4 буквы урока</button></div>'+btn(icon('refresh')+' Играть сначала','train-restart','secondary block')+'</section></div></aside></div><div class="rotate-notice"><div class="rotate-phone" aria-hidden="true">▯</div><h2>Поверните телефон</h2><p>Паровозик играет на горизонтальном экране.</p>'+btn('Выйти в практику','goto-practice','secondary')+'</div></section>';
}
function updateTrainStatus(){const voice=$('#train-voice');if(voice)voice.textContent=voiceStatus;}
function updateTrainView(refreshLast=false){
 if(view!=='train'||!trainState)return;
 const s=trainState,grid=$('#train-grid');if(!grid)return;
 grid.innerHTML=trainCells();
 $('#train-count').textContent=s.caught.length+' / '+s.ids.length;
 $('#train-progress').innerHTML=bar(s.caught.length,s.ids.length);
 if(refreshLast)$('#train-last').innerHTML=trainLast();
 $('#train-complete').innerHTML=s.done?'<div class="train-win" role="status">✦ Все буквы собраны! Молодец!</div>':'';
 const toggle=$('#train-toggle');toggle.textContent=trainRunning?'Пауза':'Поехали!';toggle.disabled=s.done;
 const mute=$('#train-mute');mute.textContent=trainSound?'♪ Звук включён':'Звук выключен';mute.setAttribute('aria-pressed',String(trainSound));
 document.querySelectorAll('.dpad-key').forEach(b=>b.disabled=s.done);
 document.querySelectorAll('.train-scope .mode-option').forEach(b=>b.classList.toggle('active',b.dataset.scope===trainScope));
 updateTrainStatus();
}
function trainTick(){
 trainTimer=null;if(!trainRunning||view!=='train'||!trainState||trainState.done){pauseTrain();return;}
 const s=trainState;trainPrevious=s.body.map(c=>({...c}));const q=G.step(s,s.dir);
 if(q.caught!==null){
   E.markDay(p);save();updateNav();sayLetter(q.caught);
   if(q.done){pauseTrain();updateTrainView(true);return;}
 }
 updateTrainView(q.caught!==null);trainTimer=setTimeout(trainTick,TRAIN_STEP_MS);
}
function beginTrain(dir){
 if(!trainState||trainState.done||(learnerMobile()&&portrait()))return;
 if(dir&&G.DIRS[dir])trainState.dir=dir;
 if(trainRunning){syncTrainSound();return;}
 trainRunning=true;syncTrainSound();trainPrevious=[];updateTrainView();trainTimer=setTimeout(trainTick,TRAIN_STEP_MS);
}
/* Adult mode: recognize contextual forms, with four isolated letter choices. */
let formsState=null,formsScope='lesson';
function formPool(scope){return scope==='all'?D.letters.map(l=>l.id):D.lessons.slice(0,Math.min(p.passed.length+1,7)).flatMap(l=>l.letters);}
function startForms(scope){formsScope=scope;formsState=G.formsGame(formPool(scope));go('forms');}
function formsPage(){
 const f=formsState;if(!f)return practice();
 if(f.done)return '<section class="panel result"><div class="result-symbol">'+icon('trophy')+'</div><h1 style="font-size:2rem">Практика завершена</h1><div class="score">'+f.correct+' / '+f.items.length+'</div><p>Продолжайте узнавать буквы в разных позициях. Результат не влияет на открытие уроков.</p>'+btn('Повторить','forms-game')+btn('К практике','goto-practice','secondary')+'</section>';
 const q=f.items[f.index],l=D.letters[q.id],checked=f.selected!==null,ok=f.selected===q.id;
 return '<section class="quiz-shell"><div class="crumb"><button data-action="goto-practice">'+icon('back')+' Практика</button><span class="status-pill">Узнай форму</span></div>'+bar(f.index+(checked?1:0),f.items.length)+'<div class="study-top"><span>Задание '+(f.index+1)+' из '+f.items.length+'</span><span>'+f.correct+' верно</span></div>'+
 '<div class="quiz-card forms-challenge"><div class="mode-switch forms-scope"><button data-action="forms-game" class="mode-option '+(formsScope==='lesson'?'active':'')+'">Доступные уроки</button><button data-action="forms-all" class="mode-option '+(formsScope==='all'?'active':'')+'">Весь алфавит</button></div><p class="quiz-prompt">Какая это буква?</p><span class="status-pill">'+G.positionLabels[q.position]+'</span>'+ar(q.glyph,'question-letter')+'<div class="option-grid">'+q.options.map(id=>'<button class="option '+(checked?(id===l.id?'right':id===f.selected?'wrong':''):'')+'" data-action="forms-answer" data-id="'+id+'" '+(checked?'disabled':'')+' aria-label="'+D.letters[id].name+'">'+ar(D.letters[id].char)+(checked&&id===l.id?icon('check'):'')+'</button>').join('')+'</div>'+
 (checked?'<div class="feedback '+(ok?'':'wrong')+'" role="status"><h3>'+icon(ok?'check':'alert')+(ok?'Правильно!':'Верная буква: '+l.name)+'</h3><p>'+ar(l.char)+' — '+l.name+'. '+G.positionLabels[q.position]+': '+ar(q.glyph)+'.'+(!l.joinsNext?' Эта буква не соединяется со следующей.':'')+'</p></div><div class="quiz-actions">'+btn('Далее '+icon('arrow'),'forms-next','block')+'</div>':'')+'</div><p class="small" style="margin-top:12px;text-align:center">Без таймера и ограничения попыток. Тренировка не изменяет оценку уроков.</p></section>';
}

window.addEventListener?.('resize',()=>{if(view==='train'&&learnerMobile()&&portrait()&&trainRunning){pauseTrain();updateTrainView();}});
function progress(){
 const ids=E.difficultIds(p),days=p.days,set=new Set(days),today=new Date();
 const week=Array.from({length:7},(_,i)=>{const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()-6+i,12),k=E.dayKey(d);return '<div class="week-day '+(set.has(k)?'done ':'')+(i===6?'today':'')+'"><span>'+d.toLocaleDateString('ru-RU',{weekday:'short'})+'</span><span>'+ (set.has(k)?icon('check'):d.getDate())+'</span></div>'}).join('');
 return pageHead('Мой прогресс','Освоенной считается буква, на которую вы ответили верно три раза подряд.')+stats()+
 '<div class="progress-panels"><section class="panel progress-panel"><h2>Алфавит</h2><p>'+E.known(p)+' из 28 букв освоено</p>'+bar(E.known(p),28)+'<div class="chip-list">'+D.letters.filter(l=>p.stats[l.id].streak>=3).map(l=>'<span class="chip">'+ar(l.char)+' '+l.name+'</span>').join('')+'</div></section><section class="panel progress-panel"><h2>Последние 7 дней</h2><div class="week">'+week+'</div><p>Занятия считаются по местной дате устройства.</p></section></div>'+
 '<section class="panel progress-panel"><h2>Трудные буквы</h2>'+(ids.length?'<div class="chip-list">'+ids.map(id=>'<span class="chip">'+ar(D.letters[id].char)+' '+D.letters[id].name+' <small>Ошибок: '+p.stats[id].wrong+' · '+p.stats[id].streak+'/3</small></span>').join('')+'</div><div style="margin-top:13px">'+btn('Повторить трудные','repeat')+'</div>':'<p>Пока нет трудных букв. Они появятся после ошибок в тестах.</p>')+'</section>'+
 '<section class="panel progress-panel"><h2>Колесо знаний — самопроверка</h2><p>Верных ответов: '+p.wheel.correct+' / '+p.wheel.total+' · лучшая серия: '+p.wheel.best+'</p>'+btn('Открыть колесо','wheel-game','secondary')+'</section>'+
 '<section class="panel progress-panel"><h2>Данные приложения</h2><p>Ваши результаты сохраняются только в этом браузере, без аккаунта и сервера.</p><div style="margin-top:13px">'+btn(icon('refresh')+' Начать заново','reset','secondary')+'</div></section>';
}
function render(scroll=false){
 cancelAlphabetHover();
 main.classList?.toggle('train-screen',view==='train');main.classList?.toggle('wheel-screen',view==='wheel');
 updateNav();
 const pages={home,lessons,alphabet,study:studyPage,quiz:quizPage,practice,words:wordsPage,exercise:exercisePage,trace:tracePage,train:trainPage,forms:formsPage,wheel:wheelPage,vowels:vowelsPage,progress};
 if(!storageOK) main.innerHTML='<p class="warn" role="alert">Браузер блокирует сохранение. До закрытия приложения результаты доступны, но после обновления могут исчезнуть.</p>';
 else main.innerHTML='';
 main.insertAdjacentHTML('beforeend',(pages[view]||home)());
 if(view==='trace')bindCanvas();
 if(scroll){window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true});}
}
function selectAnswer(id){
 if(E.submit(p.quiz,p,id)){save();render();const f=$('.feedback');if(f)f.setAttribute('tabindex','-1');}
}
function handleAction(b){
 const a=b.dataset.action,id=Number(b.dataset.id);
 switch(a){
 case 'profile':p.profile=b.dataset.profile==='child'?'child':'adult';save();render();break;
 case 'train-game':unlockTrainAudio();if(!trainState||trainState.done||(learnerMobile()&&trainState.cols===7))startTrain('all');else{go('train');if(learnerMobile())toggleTrainFullscreen();}break;
 case 'wheel-game':startWheel();break;
 case 'wheel-fullscreen':if(learnerMobile()&&wheelExpanded)go('practice');else setWheelExpanded(!wheelExpanded);break;
 case 'wheel-sound':wheel.sound=!wheel.sound;b.textContent=wheel.sound?'♪ Звук':'Звук выкл.';b.setAttribute('aria-pressed',String(wheel.sound));if(!wheel.sound)stopReading();break;
 case 'wheel-mode':if(wheel.mode===b.dataset.value)break;cancelWheelSpin();stopReading();stopSpeech();wheel.mode=b.dataset.value;wheel.phase='ready';wheel.index=-1;wheel.rotation=0;wheel.question=null;$('#wheel-visual').innerHTML=wheelSvg();document.querySelectorAll('.wheel-mode').forEach(el=>{el.classList.toggle('active',el.dataset.value===wheel.mode);el.setAttribute('aria-pressed',String(el.dataset.value===wheel.mode));});updateWheel();break;
 case 'wheel-spin':wheelSpin();break;
 case 'wheel-reveal':if(wheel.phase==='question'){wheel.phase='answer';updateWheel();}break;
 case 'wheel-grade':gradeWheel(b.dataset.value==='yes');break;
 case 'wheel-hear':if(wheel.question&&['answer','graded'].includes(wheel.phase)){if(Number.isInteger(wheel.question.vowelLetter)){playVowel(wheel.question.vowelLetter,wheel.question.vowelMark);}else if(Number.isInteger(wheel.question.letter)){stopReading();stopSpeech();unlockTrainAudio(true);speechQueue.push(wheel.question.letter);playNextLetter();}else speakReading(wheel.question.speech);}break;
 case 'vowel-open':stopReading();if(D.letters[id])vowelId=id;if(b.dataset.mark!==undefined)vowelMark=Number(b.dataset.mark);go('vowels');break;
 case 'vowel-mark':stopReading();vowelMark=id;render();break;
 case 'vowel-shadda':stopReading();shaddaVowel=id;render();break;
 case 'vowel-hear':playVowel(vowelId,vowelMark);break;
 case 'detail-word-audio':if(L.notes[id])speakReading(L.notes[id].word);break;
 case 'train-new':unlockTrainAudio();startTrain(b.dataset.scope==='lesson'?'lesson':'all');break;
 case 'train-restart':unlockTrainAudio();startTrain(trainScope);break;
 case 'train-fullscreen':if(learnerMobile()&&trainExpanded)go('practice');else toggleTrainFullscreen();break;
 case 'train-dir':unlockTrainAudio();beginTrain(b.dataset.value);break;
 case 'train-toggle':unlockTrainAudio();if(trainRunning){pauseTrain();updateTrainView();}else beginTrain();break;
 case 'train-mute':trainSound=!trainSound;if(!trainSound)stopSpeech();else unlockTrainAudio();syncTrainSound();updateTrainView();break;
 case 'train-hear':if(trainState&&trainState.last!==null){trainSound=true;unlockTrainAudio();sayLetter(trainState.last);updateTrainView();}break;
 case 'forms-game':startForms('lesson');break;
 case 'forms-all':startForms('all');break;
 case 'forms-answer':if(G.formsAnswer(formsState,id)){E.markDay(p);save();render();}break;
 case 'forms-next':if(G.formsNext(formsState))render();break;
 case 'resume':go('quiz');break;
 case 'all-lessons':go('lessons');break;
 case 'all-alpha':filter='all';go('alphabet');break;
 case 'alphabet-group':filter=b.dataset.group;go('alphabet');break;
 case 'filter':cancelAlphabetHover();stopSpeech();filter=b.dataset.filter;render();break;
 case 'lesson':openLesson(id);break;
 case 'open-letter':openLetter(id);break;
 case 'study-back':go(study.origin);break;
 case 'flip':flip();break;
 case 'letter-hear':stopReading();if(view==='study'&&study)previewLetter(study.ids[study.index]);break;
 case 'prev':case 'next':case 'jump-card':changeStudyIndex(a==='jump-card'?id:study.index+(a==='next'?1:-1));break;
 case 'start-quiz':requestQuiz(study.lesson);break;
 case 'answer':selectAnswer(id);break;
 case 'quiz-next':if(E.nextQuestion(p.quiz,p)){save();render();if(p.quiz.finished)window.scrollTo(0,0);}break;
 case 'result-next':p.quiz=null;save();openLesson(id);break;
 case 'leave-quiz':go(p.quiz.lesson===null?'practice':'lessons');break;
 case 'repeat':requestQuiz(null);break;
 case 'goto-practice':go('practice');break;
 case 'words':if(p.passed.length===7)go('words');break;
 case 'word-reveal':if(wordRevealed.has(id))wordRevealed.delete(id);else {wordRevealed.add(id);E.markDay(p);save();}render();break;
 case 'group-game':startExercise('group');break;
 case 'find-game':startExercise('find');break;
 case 'exercise-answer':
  if(exercise.selected!==null)return;
  exercise.selected=b.dataset.value;const x=exercise,ok=x.type==='group'?D.letters[x.items[x.index]].group===x.selected:D.words[x.items[x.index]].parts[Number(x.selected)]===x.target;
  if(ok)x.correct++;E.markDay(p);save();render();break;
 case 'exercise-next':
  if(exercise.selected===null)return;
  exercise.index++;if(exercise.index>=exercise.items.length)exercise.done=true;else {exercise.selected=null;setExerciseTarget();}render();break;
 case 'trace':traceId=0;go('trace');break;
 case 'trace-prev':case 'trace-next':traceId=Math.min(27,Math.max(0,traceId+(a==='trace-next'?1:-1)));render();break;
 case 'trace-clear':render();break;
 case 'reset':$('#reset-dialog').showModal();break;
 }
}
document.addEventListener('change',e=>{if(e.target.id==='vowel-letter'){stopReading();vowelId=Number(e.target.value);render();}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-nav],button[data-action]');if(!b||b.disabled)return;if(b.dataset.nav){if(b.dataset.nav==='alphabet')filter='all';go(b.dataset.nav);}else handleAction(b);});
$('#reset-dialog').addEventListener('close',()=>{if($('#reset-dialog').returnValue==='reset'){const profile=p.profile;pauseTrain();stopSpeech();p=E.blank();p.profile=profile;save();study=null;exercise=null;trainState=null;trainPrevious=[];formsState=null;cancelWheelSpin();wheel.phase='ready';wheel.index=-1;wheel.rotation=0;wheel.question=null;wordRevealed.clear();go('home');toast('Прогресс очищен.');}});
document.addEventListener('pointerdown',e=>{
 if(view!=='train'||!e.target.closest('#train-grid')||trainSwipe!==null)return;
 unlockTrainAudio();trainSwipe={id:e.pointerId,x:e.clientX,y:e.clientY};
 try{$('#train-grid').setPointerCapture(e.pointerId);}catch{}
});
document.addEventListener('pointermove',e=>{
 if(view!=='train'||!trainSwipe||e.pointerId!==trainSwipe.id)return;
 const dx=e.clientX-trainSwipe.x,dy=e.clientY-trainSwipe.y;
 if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
 trainSwipe.x=e.clientX;trainSwipe.y=e.clientY;
 beginTrain(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
});
const endTrainSwipe=e=>{if(trainSwipe?.id===e.pointerId)trainSwipe=null;};
document.addEventListener('pointerup',endTrainSwipe);
document.addEventListener('pointercancel',endTrainSwipe);
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||$('#reset-dialog').open)return;if(view==='wheel'&&e.key==='Escape'&&wheelExpanded){e.preventDefault();setWheelExpanded(false);return;}if(view==='train'){
 if(e.key==='Escape'&&trainExpanded){e.preventDefault();exitTrainFullscreen();return;}
 const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
 if(map[e.key]){e.preventDefault();unlockTrainAudio();beginTrain(map[e.key]);}return;
 }if(view==='study'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();changeStudyIndex(study.index+(e.key==='ArrowRight'?1:-1));}});
save();render();
})();

