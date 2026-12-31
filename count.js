// Простой счётчик посетителей: сколько людей зашли, какие страницы смотрели, откуда пришли
// и сколько нажали на ссылку бота/контакта. Никаких имён и телефонов. Сводка приходит владельцу в Telegram.
// Свой телефон не считать: откройте сайт с ?me=1 в конце адреса. Вернуть: ?me=0
(function(){
  if(window.__sc)return; window.__sc=1;
  var H=location.hostname.replace(/^www\./,'');
  var SITE=/getyordamchi/.test(H)?'gy':/relax-mind/.test(H)?'rm':null; if(!SITE)return;
  var URL_HIT='https://45-130-148-137.sslip.io/shit';
  var LS=window.localStorage;
  function get(k){try{return LS.getItem(k)}catch(e){return null}}
  function set(k,v){try{LS.setItem(k,v)}catch(e){}}
  try{var q=new URLSearchParams(location.search);if(q.get('me')==='1')set('sc_me','1');if(q.get('me')==='0')LS.removeItem('sc_me')}catch(e){}
  var me=get('sc_me')==='1';
  function today(){return new Date(Date.now()+5*3600e3).toISOString().slice(0,10)} // дата по Ташкенту
  function src(){
    var tg=window.Telegram&&window.Telegram.WebApp;
    if(tg&&tg.initData)return 'tg';
    var r=document.referrer||'';
    if(!r)return 'direct';
    var h='';try{h=new URL(r).hostname}catch(e){}
    if(h.replace(/^www\./,'')===H)return 'kp';
    if(/t\.me$|telegram/.test(h))return 'tg';
    if(/google\.|yandex\.|bing\.|duckduckgo/.test(h))return 'search';
    if(/instagram/.test(h))return 'ig';
    if(/facebook|fb\.com/.test(h))return 'fb';
    if(/youtube|youtu\.be/.test(h))return 'yt';
    return 'web';
  }
  function hit(p){
    var u=URL_HIT+'?site='+SITE+p+(me?'&me=1':'')+'&t='+Date.now();
    try{if(navigator.sendBeacon&&navigator.sendBeacon(u))return}catch(e){}
    try{fetch(u,{mode:'no-cors',keepalive:true})}catch(e){}
  }
  var path=location.pathname.replace(/index\.html$/,'')||'/', P='&p='+encodeURIComponent(path);
  // роботы открывают страницу и уходят, поэтому человек считается после первого касания, движения мыши,
  // колёсика или клавиши. load = «страницу открыли», open = «открыл человек»: разница видна в сводке как отсеянное
  var sent=false, wait=false, EV=['pointerdown','pointermove','touchstart','wheel','keydown','click'];
  function seen(){try{return sessionStorage.getItem('sc_hum')==='1'}catch(e){return false}}
  function human(ev){if(!ev.isTrusted)return;try{sessionStorage.setItem('sc_hum','1')}catch(e){}open()}
  function start(){
    if(me||(seen()&&!navigator.webdriver)){open();return}
    wait=true; hit('&e=load'+P);
    if(!navigator.webdriver)EV.forEach(function(k){addEventListener(k,human,{capture:true,passive:true})});
  }
  function open(){
    if(sent)return; sent=true;
    EV.forEach(function(k){removeEventListener(k,human,true)});
    var d=today(), extra=wait?'&c=1':'';
    if(get('sc_day')!==d){set('sc_day',d);extra+='&d=1&s='+src()}
    if(!get('sc_first')){set('sc_first',d);extra+='&n=1'}
    hit('&e=open'+P+extra);
  }
  start();
  // нажатие на бота/контакт: ссылки Telegram, WhatsApp, Instagram, телефон (не чаще раза в 3 секунды)
  var last=0;
  document.addEventListener('click',function(ev){
    var a=ev.target&&ev.target.closest&&ev.target.closest('a[href]'); if(!a)return;
    if(!/t\.me\/|telegram\.me\/|wa\.me\/|whatsapp|instagram\.com\/|^tel:/i.test(a.getAttribute('href')||''))return;
    var n=Date.now(); if(n-last<3000)return; last=n;
    hit('&e=click');
  },true);
})();
