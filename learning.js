/* ALIF v1.1 — original learning notes and independent wheel/trainer logic. */
(function(root){
'use strict';
const D=typeof module!=='undefined'&&module.exports?require('./data.js'):root.ALIF_DATA;
const rows=[
['ʾ','Алиф обозначает долгий ā; хамза на алифе (أ، إ) — гортанная смычка.','Не считать алиф обычной согласной.','أَسَد','лев'],
['b','Сомкните губы и раскройте их, голос включён.','Одна точка снизу.','بَاب','дверь'],
['t','Кончик языка касается основания верхних резцов.','Две точки сверху. Не смешивайте с тяжёлой ط.','تَمْر','финики'],
['th','Кончик языка слегка между зубами, воздух проходит свободно, без голоса.','Три точки сверху; не обычное русское с.','ثَوْب','одежда'],
['j','Передняя часть языка приближается к твёрдому нёбу; звук [dʒ] в литературном произношении.','Одна точка снизу.','جَمَل','верблюд'],
['ḥ','Сужение в глотке, мягкий поток воздуха без голоса.','Без точек; отличается от خ и ه.','حَلِيب','молоко'],
['kh','Задняя часть языка приближается к мягкому нёбу.','Одна точка сверху; не глоточная ح.','خُبْز','хлеб'],
['d','Кончик языка касается основания верхних резцов, с голосом.','Без точки; не соединяется со следующей буквой.','دَار','дом'],
['dh','Кончик языка слегка между зубами, с голосом.','Одна точка сверху; не обычное русское з.','ذَهَب','золото'],
['r','Кончик языка кратко касается дёсен за верхними зубами.','Без точки; не соединяется со следующей буквой.','رُمَّان','гранат'],
['z','Кончик языка у верхних зубов, воздух проходит с голосом.','Одна точка сверху.','زَهْرَة','цветок'],
['s','Воздух проходит между языком и передними зубами, без голоса.','Три зубчика без точек; не тяжёлая ص.','سَمَك','рыба'],
['sh','Передняя часть языка близко к нёбу, воздух проходит без голоса.','Три точки сверху.','شَمْس','солнце'],
['ṣ','Произносите s с приподнятой задней частью языка и сужением в глотке.','Тяжёлая согласная, не обычная س.','صَبَاح','утро'],
['ḍ','Тяжёлая звонкая согласная, близкая к d в современном литературном произношении.','Одна точка; не путайте с ص.','ضَوْء','свет'],
['ṭ','Произносите t с приподнятой задней частью языка; звук тяжёлый.','Без точки. Не смешивайте с ت (Та).','طِفْل','ребёнок'],
['ẓ','Звонкий межзубный звук с тяжёлой окраской.','Одна точка; не путайте с ط или ذ.','ظِلّ','тень'],
['ʿ','Звонкое сужение в глотке.','Не заменяйте обычным гласным а.','عَيْن','глаз'],
['gh','Задняя часть языка близко к мягкому нёбу; голос включён.','Одна точка сверху; звонкая пара خ.','غُرْفَة','комната'],
['f','Нижняя губа касается верхних резцов, воздух проходит без голоса.','Одна точка сверху.','فِيل','слон'],
['q','Задняя часть языка смыкается глубже, у язычка мягкого нёба.','Две точки сверху; не обычная ك.','قَمَر','луна'],
['k','Задняя часть языка касается мягкого нёба, без голоса.','Не путайте с глубокой ق.','كِتَاب','книга'],
['l','Кончик языка касается дёсен, воздух проходит по бокам языка.','Высокий штрих, обычно мягкое l.','لَيْل','ночь'],
['m','Губы сомкнуты, воздух проходит через нос, голос включён.','Не путайте с هـ в соединённой форме.','مَاء','вода'],
['n','Кончик языка у верхних дёсен, воздух выходит через нос.','Одна точка сверху в отдельном виде.','نَجْم','звезда'],
['h','Лёгкий выдох из гортани, без голоса.','Не путайте с глоточной ح.','هِلَال','полумесяц'],
['w','Округлите губы; w, а в некоторых сочетаниях — долгий ū.','Не соединяется со следующей буквой.','وَرْد','розы'],
['y','Средняя часть языка приближается к твёрдому нёбу; y, иногда долгий ī.','Две точки снизу.','يَد','рука']
];
const notes=rows.map(([sound,articulation,tip,word,translation])=>({sound,articulation,tip,word,translation}));
const marks=[
 {key:'fatha',sign:'َ',name:'Фатха',ending:'a',rule:'Короткий гласный a. Один штрих над буквой.',example:'بَ'},
 {key:'kasra',sign:'ِ',name:'Касра',ending:'i',rule:'Короткий гласный i. Один штрих под буквой.',example:'بِ'},
 {key:'damma',sign:'ُ',name:'Дамма',ending:'u',rule:'Короткий гласный u. Маленький знак над буквой.',example:'بُ'},
 {key:'sukun',sign:'ْ',name:'Сукун',ending:'',rule:'После согласной нет гласного. Читайте в сочетании с предыдущим слогом.',example:'أَبْ'},
 {key:'shadda',sign:'ّ',name:'Шадда',ending:'',rule:'Удвоение согласной. Выберите гласный; в образце добавлен предшествующий слог.',example:'أَبَّ'},
 {key:'tanwin-a',sign:'ً',name:'Танвин ан',ending:'an',rule:'Окончание -an в связном чтении. В словах часто требуется дополнительный алиф; есть исключения.',example:'بَابًا'},
 {key:'tanwin-i',sign:'ٍ',name:'Танвин ин',ending:'in',rule:'Окончание -in в связном чтении. При остановке чтение может измениться.',example:'بَابٍ'},
 {key:'tanwin-u',sign:'ٌ',name:'Танвин ун',ending:'un',rule:'Окончание -un в связном чтении. При остановке чтение может измениться.',example:'بَابٌ'}
];
const vocalWords=[['بَاب','bāb'],['بَيْت','bayt'],['كِتَاب','kitāb'],['قَلَم','qalam'],['شَمْس','shams'],['قَمَر','qamar'],['مَاء','māʾ'],['خُبْز','khubz'],['مَسْجِد','masjid'],['مَدْرَسَة','madrasa']].map(([text,reading],id)=>({text,reading,translation:D.words[id].translation}));
const recordedMarks=[0,1,2,5,6,7];
const endingWords=['مَاء','بَاب','بَيْت','بَحْث','ثَلْج','صُبْح','شَيْخ','وَلَد','تِلْمِيذ','قَمَر','خُبْز','جَرَس','عُشّ','قَمِيص','مَرَض','خَطّ','حَظّ','شَمْع','دِمَاغ','أَنْف','طَرِيق','مَلِك','جَمَل','قَلَم','لَبَن','وَجْه','دَلْو','حَيّ'];
function syllable(id,markIndex,vowel=0){
 const m=marks[markIndex],v=marks[vowel],l=D.letters[id],c= id===0?(markIndex===1||markIndex===6||markIndex===4&&vowel===1?'إ':'أ'):l.char,s=notes[id].sound;
 // Exercise glyphs illustrate the mark; tanwin is not a standalone word.
 const glyph=c+m.sign+(markIndex===4?v.sign:'');
 const carrier=id===0?'رَ':'أَ';
 const context=markIndex===3||markIndex===4?carrier+glyph:glyph;
 const prefix=id===0?'ra':'a';
 const reading=markIndex===3?prefix+s:markIndex===4?prefix+s+s+v.ending:s+m.ending;
 // A word is an illustration of tanwin spelling, not the sound sample.
 const example=markIndex>=5?endingWords[id]+m.sign+(markIndex===5&&id!==0?'ا':''):markIndex>=3?context:glyph;
 return {glyph,context,reading,speech:context,mark:m,example,recorded:recordedMarks.includes(markIndex)};
}
function wheelQuestion(mode,index,rng=Math.random){
 if(mode==='words'){const w=vocalWords[index];return {glyph:w.text,answer:w.reading+' — '+w.translation,speech:w.text};}
 const l=D.letters[index];
 if(mode==='vowels'){const m=recordedMarks[Math.min(recordedMarks.length-1,Math.floor(rng()*recordedMarks.length))],s=syllable(index,m);return {glyph:s.glyph,answer:s.reading+' · '+s.mark.name,vowelLetter:index,vowelMark:m,example:m>=5?s.example:null};}
 if(mode==='forms'){const k=['initial','medial','final'][Math.floor(rng()*3)];return {glyph:l.forms[k],answer:l.name,letter:index};}
 return {glyph:l.char,answer:l.name,letter:index};
}
function pick(count,errors,last,rng=Math.random){
 const pool=[];for(let i=0;i<count;i++)if(i!==last||count===1){const weight=1+Math.min(4,Math.max(0,Number(errors[i])||0));for(let n=0;n<weight;n++)pool.push(i);}
 return pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];
}
const api={notes,marks,recordedMarks,vocalWords,syllable,wheelQuestion,pick};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ALIF_LEARNING=api;
})(typeof globalThis!=='undefined'?globalThis:this);
