/* Исходный материал: «Три проекта AI Developer», NurTech, стр. 12–14.
   Русские названия и формы сохранены в соответствии с таблицей. */
(function(root){
  'use strict';
  const rows=[
    ['ا','Алиф',false],['ب','Ба',false],['ت','Та',true],['ث','Са',true],
    ['ج','Джим',false],['ح','Ха',false],['خ','Хо',false],['د','Даль',true],
    ['ذ','Заль',true],['ر','Ра',true],['ز','Зайн',true],['س','Син',true],
    ['ش','Шин',true],['ص','Сод',true],['ض','Дод',true],['ط','То',true],
    ['ظ','Зо',true],['ع','Айн',false],['غ','Гайн',false],['ف','Фа',false],
    ['ق','Каф',false],['ك','Кяф',false],['ل','Лям',true],['م','Мим',false],
    ['ن','Нун',true],['ه','Ха лёгкая',false],['و','Вав',false],['ي','Йа',false]
  ];
  // Standard Arabic letter names, with short-vowel diacritics for native speech synthesis.
  const arabicNames=[
    'أَلِف','بَاء','تَاء','ثَاء','جِيم','حَاء','خَاء','دَال','ذَال','رَاء','زَاي',
    'سِين','شِين','صَاد','ضَاد','طَاء','ظَاء','عَيْن','غَيْن','فَاء','قَاف','كَاف',
    'لَام','مِيم','نُون','هَاء','وَاو','يَاء'
  ];
  const nonJoining=new Set(['ا','د','ذ','ر','ز','و']);
  const letters=rows.map(([char,name,sun],id)=>{
    const joinsNext=!nonJoining.has(char);
    return Object.freeze({id,char,name,arabicName:arabicNames[id],group:sun?'sun':'moon',joinsNext,
      forms:{isolated:char,initial:joinsNext?char+'ـ':char,medial:joinsNext?'ـ'+char+'ـ':'ـ'+char,final:'ـ'+char}});
  });
  const words=[
    ['باب','дверь'],['بيت','дом'],['كتاب','книга'],['قلم','ручка'],['شمس','солнце'],
    ['قمر','луна'],['ماء','вода'],['خبز','хлеб'],['مسجد','мечеть'],['مدرسة','школа']
  ].map(([text,translation],id)=>({id,text,translation,parts:Array.from(text)}));
  const lessons=Array.from({length:7},(_,i)=>({id:i,letters:letters.slice(i*4,i*4+4).map(l=>l.id)}));
  const similar=['بتثني','جحخ','دذ','رز','سش','صض','طظ','عغ','فق'].map(s=>Array.from(s).map(c=>letters.find(l=>l.char===c).id));
  const data={letters,words,lessons,similar};
  if(typeof module!=='undefined'&&module.exports) module.exports=data;
  else root.ALIF_DATA=data;
})(typeof globalThis!=='undefined'?globalThis:this);
