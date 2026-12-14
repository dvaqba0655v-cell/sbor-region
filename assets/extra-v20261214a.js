(()=>{
/* Бегущая строка: кнопка паузы */
const tk=document.querySelector('.promo-ticker'),tb=tk&&tk.querySelector('.ticker-toggle');
if(tb){tb.addEventListener('click',()=>{const p=tk.classList.toggle('is-paused');tb.setAttribute('aria-pressed',String(p));tb.setAttribute('aria-label',p?'Запустить бегущую строку':'Остановить бегущую строку');const u=tb.querySelector('use');u&&u.setAttribute('href',p?'#i-play':'#i-pause')})}
const y=document.getElementById('year');if(y)y.textContent='2018';
/* Сцена шредера */
const svg=document.getElementById('shred-scene');if(!svg)return;
const NS='http://www.w3.org/2000/svg';
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const itemsG=svg.querySelector('#sh-items'),chipsG=svg.querySelector('#sh-chips'),cleats=svg.querySelector('#sh-cleats');
const machines=[svg.querySelector('#sh-machine'),svg.querySelector('#sh-machine2')];
const rotors=[...svg.querySelectorAll('.sh-rotor')],roller=svg.querySelector('.sh-roller');
const T={tower:{id:'it-tower',w:62,h:106,sh:30},monitor:{id:'it-monitor',w:104,h:90,sh:34},printer:{id:'it-printer',w:96,h:62,sh:46},laptop:{id:'it-laptop',w:100,h:64,sh:46},
fridge:{id:'it-fridge',w:80,h:153,sh:38},acin:{id:'it-acin',w:104,h:36,sh:48},acout:{id:'it-acout',w:96,h:72,sh:44},micro:{id:'it-micro',w:66,h:40,sh:31},
kettle:{id:'it-kettle',w:38,h:34,sh:14},coffee:{id:'it-coffee',w:36,h:54,sh:17},chair:{id:'it-chair',w:70,h:98,sh:30},stool:{id:'it-stool',w:50,h:84,sh:22},cabinet:{id:'it-cabinet',w:56,h:72,sh:24}};
const ORDER=['monitor','fridge','kettle','chair','printer','acout','micro','tower','cabinet','coffee','laptop','acin','stool','fridge','monitor','micro','chair','tower','kettle','acout','printer','cabinet','laptop','coffee','acin','stool'];
const BELT=221,PIVOT=446,SPEED=50,G=1350;
let items=[],k=0,belt=0,rot=0,rotV=120,shake=0,emit=0,emitX=575,last=0,run=true,raf=0;
function mk(type,x){const t=T[type],g=document.createElementNS(NS,'g'),s=document.createElementNS(NS,'ellipse'),u=document.createElementNS(NS,'use');
 s.setAttribute('rx',t.sh);s.setAttribute('ry','2.6');s.setAttribute('fill','#000');s.setAttribute('opacity','.45');u.setAttribute('href','#'+t.id);g.append(s,u);itemsG.appendChild(g);
 return{g,s,t,x,y:BELT,vx:SPEED,vy:0,r:0,vr:0,ph:Math.random()*6.28,falling:false}}
itemsG.textContent='';
[['tower',405],['fridge',318],['kettle',252],['chair',190],['acout',90],['laptop',-12]].forEach(([t,x])=>items.push(mk(t,x)));k=0;
const pool=[],COLORS=['#7c8885','#5c6965','#2f6a58','#c9ccca','#b07a3a','#1d2124','#3de0d0','#9aa5a1'];
for(let i=0;i<70;i++){const p=document.createElementNS(NS,'polygon');const a=1.5+Math.random()*3,b=1+Math.random()*2.5;
 p.setAttribute('points',`${-a},${-b} ${a},${-b*.6} ${a*.6},${b} ${-a*.8},${b*.7}`);p.setAttribute('fill',COLORS[i%COLORS.length]);p.style.display='none';chipsG.appendChild(p);pool.push({p,on:false})}
function chip(x,y,vx,vy,floor){const c=pool.find(c=>!c.on);if(!c)return;Object.assign(c,{on:true,x,y,vx,vy,r:Math.random()*360,vr:(Math.random()-.5)*900,floor});c.p.style.display=''}
function step(now){
 if(!run)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;
 belt+=SPEED*dt;cleats.setAttribute('stroke-dashoffset',String(-belt));
 roller&&roller.setAttribute('transform',`rotate(${(belt/5.2*57.3)%360} 446 227.5)`);
 rotV+=((emit>0?210:120)-rotV)*Math.min(1,dt*3);rot+=rotV*dt;
 rotors[0]&&rotors[0].setAttribute('transform',`rotate(${rot%360} 538 354)`);
 rotors[1]&&rotors[1].setAttribute('transform',`rotate(${-rot%360} 604 354)`);
 // spawn
 const tail=items.filter(i=>!i.falling).reduce((m,i)=>Math.min(m,i.x-i.t.w/2),1e9);
 const nt=T[ORDER[k%ORDER.length]];
 if(tail>26){items.push(mk(ORDER[k%ORDER.length],-nt.w/2-12-Math.random()*20));k++}
 for(const it of items){
  if(!it.falling){it.x+=SPEED*dt;it.ph+=dt*9;it.y=BELT+Math.sin(it.ph)*.45;it.r=Math.sin(it.ph*.37)*.5;
   if(it.x>PIVOT-6){it.falling=true;it.vx=SPEED*1.6+it.t.w*.6;it.vy=10;it.vr=40}}
  else{it.vy+=G*dt;it.vr+=420*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;it.r+=it.vr*dt;it.s.setAttribute('opacity','0');
   if(it.y-it.t.h/2-Math.hypot(it.t.w,it.t.h)/2>240)it.gone=true;
   if(it.y-it.t.h*.15>300&&!it.done){it.done=true;shake=.9;emit=1;emitX=530+Math.random()*90;
    for(let i=0;i<6;i++)chip(it.x+20+Math.random()*60,228,(Math.random()-.5)*120,-150-Math.random()*130,232)}}
  it.g.setAttribute('transform',`translate(${it.x.toFixed(2)} ${it.y.toFixed(2)}) rotate(${it.r.toFixed(2)} 0 ${-it.t.h/2})`)}
 items=items.filter(it=>{if(it.gone){it.g.remove();return false}return true});
 if(emit>0){emit-=dt*.9;const n=Math.random()<dt*55?2:0;for(let i=0;i<n;i++)chip(emitX-30+Math.random()*80,412,(Math.random()-.5)*50,30+Math.random()*80,440)}
 for(const c of pool){if(!c.on)continue;c.vy+=900*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=c.vr*dt;
  if(c.vy>0&&c.y>c.floor){c.on=false;c.p.style.display='none';continue}
  c.p.setAttribute('transform',`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.r.toFixed(0)})`)}
 if(shake>0){shake=Math.max(0,shake-dt);const a=shake/.9;const tx=(Math.sin(now*.09)*.7*a).toFixed(2),ty=(Math.cos(now*.07)*.45*a).toFixed(2);machines.forEach(m=>m&&m.setAttribute('transform',`translate(${tx} ${ty})`))}
 raf=requestAnimationFrame(step)}
function start(){if(run&&raf)return;run=true;last=performance.now();raf=requestAnimationFrame(step)}
function stop(){run=false;cancelAnimationFrame(raf);raf=0}
let vis=true;
if('IntersectionObserver'in window){new IntersectionObserver(e=>{vis=e[0].isIntersecting;vis&&!document.hidden?start():stop()}).observe(svg)}
document.addEventListener('visibilitychange',()=>{document.hidden?stop():vis&&start()});
start();
})();
(()=>{const d=document.getElementById('chat-dock'),cta=document.querySelector('.hero-cta');if(!d||!cta||!('IntersectionObserver'in window))return;
const mq=window.matchMedia('(max-width: 720px)');let on=false;
new IntersectionObserver(e=>{on=e[0].isIntersecting;d.classList.toggle('is-tucked',on&&mq.matches)},{rootMargin:'0px 0px 80px 0px'}).observe(cta);
mq.addEventListener&&mq.addEventListener('change',()=>d.classList.toggle('is-tucked',on&&mq.matches))})();

(()=>{
/* v11: заявки — «Заказать звонок» и «Прислать список техники» (файл). Telegram + FormSubmit (почта) */
const P=["857921219", "1De5EAA:4", "RAjI10sM0", "JJfFcGLga", "NRhiW2AQR", "M"];const TK=P.map(x=>x.split('').reverse().join('')).join('');
const API='https://api.telegram.org/bot'+TK+'/';
const CHAT='7840685309',MAIL='https://formsubmit.co/ajax/sborregion@yandex.ru',PHONE='+7 (937) 182-50-00';
const MAXB=10*1024*1024,EXT=/\.(xls|xlsx|csv|txt|pdf|doc|docx|jpe?g|png|heic|webp)$/i;
function now(){try{return new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Samara',dateStyle:'short',timeStyle:'short'}).format(new Date())+' (Самара)'}catch(e){return new Date().toISOString()}}
function digits(v){let d=String(v||'').replace(/\D/g,'');if(d.startsWith('8'))d='7'+d.slice(1);if(d&&!d.startsWith('7'))d='7'+d;return d.slice(0,11)}
function fmtPhone(v){const e=digits(v);let t='';if(e.length>0)t='+7';if(e.length>1)t+=' ('+e.slice(1,4);if(e.length>=4)t+=')';if(e.length>4)t+=' '+e.slice(4,7);if(e.length>7)t+='-'+e.slice(7,9);if(e.length>9)t+='-'+e.slice(9,11);return t}
function icon(n){return '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>'}
function kb(n){return n>1048576?(n/1048576).toFixed(1)+' МБ':Math.max(1,Math.round(n/1024))+' КБ'}
function page(){const h=document.querySelector('h1');const t=(h?h.textContent:document.title).replace(/\s+/g,' ').trim();return t+' — '+location.hostname+location.pathname}
function okJ(j){if(!j.ok)throw Error('tg:'+(j.description||''));return j}
function tgMsg(text){const b=new URLSearchParams({chat_id:CHAT,text,disable_web_page_preview:'true'});return fetch(API+'sendMessage',{method:'POST',body:b}).then(r=>r.json()).then(okJ)}
function tgDoc(file,caption){const fd=new FormData();fd.append('chat_id',CHAT);fd.append('caption',caption.slice(0,1000));fd.append('document',file,file.name);return fetch(API+'sendDocument',{method:'POST',body:fd}).then(r=>r.json()).then(okJ)}
function mail(o,subj){return fetch(MAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({},o,{_subject:subj,_template:'table',_captcha:'false'}))}).then(r=>r.json()).then(j=>{if(!(j.success===true||j.success==='true'))throw Error('mail:'+(j.message||''));return j})}
/* 2026-12-09: несколько файлов и сжатие фото с телефона перед отправкой */
const MAXFILES=10,TOTALB=45*1024*1024;
const IMG_EXT=/\.(jpe?g|png|webp|heic|heif|bmp)$/i;
function isImg(f){return /^image\//i.test(f.type||'')||IMG_EXT.test(f.name||'')}
function plural(n,a,b,c){const n10=n%10,n100=n%100;return n10===1&&n100!==11?a:n10>=2&&n10<=4&&(n100<10||n100>=20)?b:c}
async function shrinkImage(file){
 if(!isImg(file))return file;
 if(/hei[cf]/i.test(file.type||'')||/\.hei[cf]$/i.test(file.name||''))return file; /* HEIC браузер обычно не умеет перекодировать — отправляем как есть */
 if(file.size<700*1024)return file;
 try{
  let bmp;
  try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(_){bmp=await createImageBitmap(file)}
  const MAXD=2048;let w=bmp.width,h=bmp.height;const k=Math.min(1,MAXD/Math.max(w,h));
  w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(bmp,0,0,w,h);bmp.close&&bmp.close();
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.82));
  if(!blob||blob.size>=file.size)return file;
  const base=(file.name||'foto').replace(/\.[^.]+$/,'')||'foto';
  return new File([blob],base+'.jpg',{type:'image/jpeg',lastModified:Date.now()});
 }catch(_){return file}
}
async function prepareFiles(list,onProgress){
 const out=[];for(let i=0;i<list.length;i++){onProgress&&onProgress(i+1,list.length);out.push(await shrinkImage(list[i]))}return out
}
async function tgDocs(files,text,shortCap){
 if(!files.length)return tgMsg(text);
 const [first,...rest]=files;
 if(text.length<=1000)await tgDoc(first,text);else{await tgMsg(text);await tgDoc(first,shortCap)}
 for(let i=0;i<rest.length;i++){await tgDoc(rest[i],(shortCap+' ('+(i+2)+' из '+files.length+')').slice(0,1000))}
}
function filesInfo(files){return files.length?files.map(f=>f.name+' ('+kb(f.size)+')').join('; '):'—'}
function filesLabel(files,empty){
 if(!files.length)return empty;
 const tot=files.reduce((a,f)=>a+f.size,0);
 if(files.length===1)return files[0].name+' · '+kb(files[0].size);
 return 'Выбрано '+files.length+' '+plural(files.length,'файл','файла','файлов')+' · '+kb(tot);
}
function revealStatus(el){if(!el)return;const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;try{el.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'})}catch(e){el.scrollIntoView(!0)}}
function setup(F,kind){
 if(!F)return;const ST=F.querySelector('.form-status'),BTN=F.querySelector('button[type="submit"]'),KEY='sr_lead_ts_'+kind;
 const fileIn=F.querySelector('input[type="file"]'),fileOut=F.querySelector('[data-file-name]');
 function msg(t,err){if(!ST)return;ST.hidden=!1;ST.classList.toggle('is-error',!!err);ST.textContent=t;err&&revealStatus(ST)}
 if(kind!=='call'){const ph=F.querySelector('input[name="phone"]');ph&&ph.addEventListener('input',()=>{ph.value=fmtPhone(ph.value)})}
 if(fileIn&&fileOut){fileIn.addEventListener('change',()=>{const fs=[...(fileIn.files||[])];fileOut.textContent=filesLabel(fs,fileOut.dataset.empty||'Файл не выбран');F.classList.toggle('has-file',!!fs.length)})}
 const isPhoto=kind==='photo';
 function done(note){const box=document.createElement('div');box.className='form-result form-result--ok';box.setAttribute('role','status');box.tabIndex=-1;
  const head=isPhoto?'Спасибо! Фото получили':kind==='file'?'Спасибо! Список получили':'Спасибо! Заявка принята',body=isPhoto?'Предварительно оценим объём и стоимость и перезвоним.':kind==='file'?'Посчитаем стоимость и свяжемся с вами.':'Перезвоним в ближайшее время.';
  box.innerHTML='<span class="form-result-ic">'+icon('check-circle')+'</span><h4>'+head+'</h4><p>'+body+' Если вопрос срочный — звоните: <a href="tel:+79371825000">'+PHONE+'</a></p>'+(note?'<p>'+note+'</p>':'')+'<button type="button" class="btn btn-secondary btn-sm">Отправить ещё одну заявку</button>';
  F.hidden=!0;F.after(box);box.focus({preventScroll:!0});box.scrollIntoView({block:'center',behavior:'smooth'});
  box.querySelector('button').addEventListener('click',()=>{box.remove();F.reset();F.classList.remove('has-file');fileOut&&(fileOut.textContent=fileOut.dataset.empty||'Файл не выбран');F.hidden=!1;ST&&(ST.hidden=!0)})}
 function fail(){if(!ST)return;ST.hidden=!1;ST.classList.add('is-error');ST.innerHTML='';const w=document.createElement('div');w.className='form-fail';
  w.innerHTML='<p>'+icon('alert')+' Не удалось отправить заявку. Позвоните нам: <a href="tel:+79371825000"><b>'+PHONE+'</b></a> или напишите в Telegram — туда же можно прислать файл:</p><div class="form-fail-actions"><a class="btn btn-tg btn-sm" href="https://t.me/Sbor163" target="_blank" rel="noopener noreferrer">'+icon('telegram')+'Telegram</a><a class="btn btn-secondary btn-sm" href="mailto:sborregion@yandex.ru">'+icon('mail')+'sborregion@yandex.ru</a></div>';ST.appendChild(w);revealStatus(ST)}
 F.addEventListener('input',e=>{const t=e.target;if(t&&t.getAttribute&&t.getAttribute('aria-invalid')){t.removeAttribute('aria-invalid');ST&&ST.classList.contains('is-error')&&(ST.hidden=!0)}});
 F.addEventListener('submit',async e=>{e.preventDefault();e.stopImmediatePropagation();
  const fd=new FormData(F);if(String(fd.get('website')||'').trim()){done();return}
  const g=n=>String(fd.get(n)||'').trim();
  const name=g('name'),phone=g('phone'),time=g('time'),comment=g('comment'),org=g('org');const tel=digits(phone);
  let files=fileIn?[...(fileIn.files||[])]:[];
  F.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
  if(name.length<2){F.elements.name.setAttribute('aria-invalid','true');F.elements.name.focus();msg('Укажите, как к вам обращаться.',1);return}
  if(tel.length<11){F.elements.phone.setAttribute('aria-invalid','true');F.elements.phone.focus();msg('Укажите полный номер телефона: +7 (XXX) XXX-XX-XX.',1);return}
  if(isPhoto&&!files.length){fileIn.setAttribute('aria-invalid','true');fileIn.focus();msg('Приложите хотя бы одно фото техники.',1);return}
  if(kind==='file'){
   if(!files.length&&comment.length<3){F.elements.comment.setAttribute('aria-invalid','true');F.elements.comment.focus();msg('Приложите файл или перечислите технику в комментарии.',1);return}
   }
  if(files.length>MAXFILES){fileIn.setAttribute('aria-invalid','true');msg('Можно приложить не больше '+MAXFILES+' файлов за раз. Остальные пришлите в Telegram @Sbor163.',1);return}
  const badExt=files.find(f=>!(EXT.test(f.name)||isImg(f)));
  if(badExt&&(kind==='file'||isPhoto)){fileIn.setAttribute('aria-invalid','true');msg('Подходят фото, а также файлы Excel, PDF, Word, TXT или CSV.',1);return}
  if(files.length&&files.some(isImg)){const lb=BTN?BTN.textContent:'';if(BTN){BTN.disabled=!0;BTN.textContent='Готовим фото…'}
   files=await prepareFiles(files);if(BTN){BTN.disabled=!1;BTN.textContent=lb}}
  if(files.some(f=>f.size>MAXB)){fileIn.setAttribute('aria-invalid','true');msg('Один из файлов больше 10 МБ. Сожмите его или пришлите в Telegram.',1);return}
  if(files.reduce((a,f)=>a+f.size,0)>TOTALB){fileIn.setAttribute('aria-invalid','true');msg('Файлы вместе больше 45 МБ. Уберите часть или пришлите их в Telegram @Sbor163.',1);return}
  const file=files[0]||null;
  if(F.elements.consent&&!F.elements.consent.checked){msg('Подтвердите согласие на обработку персональных данных.',1);return}
  let last=0;try{last=+localStorage.getItem(KEY)||0}catch(_){}
  if(Date.now()-last<30000){msg('Заявка уже отправлена. Повторно можно через '+Math.ceil((30000-(Date.now()-last))/1000)+' с.',1);return}
  const formName=isPhoto?'Форма «Пришлите фото техники»':kind==='file'?'Форма «Прислать список техники»':'Форма «Заказать звонок»';
  const when=now(),src=formName+', '+page();
  const fileInfo=filesInfo(files);
  const lines=[isPhoto?'📷 Фото техники для предварительной оценки — сайт sbor-region.ru':kind==='file'?'📎 Список техники с сайта sbor-region.ru':'📞 Новая заявка с сайта sbor-region.ru','','Имя: '+name.slice(0,120),'Телефон: +'+tel+' ('+phone.slice(0,40)+')'];
  if(kind==='file'||isPhoto)lines.push('Организация: '+(org.slice(0,200)||'—'));else lines.push('Удобное время: '+(time.slice(0,120)||'—'));
  lines.push('Комментарий: '+(comment.slice(0,1500)||'—'));if(kind==='file'||isPhoto)lines.push((files.length>1?'Файлы ('+files.length+'): ':'Файл: ')+fileInfo);
  lines.push('','Источник: '+src,'Дата и время: '+when);const text=lines.join('\n');
  try{window.ym&&ym(114349653,'reachGoal','lead')}catch(_){} /* 2026-12-14: цель сразу после проверки, до отправки */
  const label=BTN?BTN.textContent:'';if(BTN){BTN.disabled=!0;BTN.textContent=file?(files.length>1?'Загружаем файлы…':'Загружаем файл…'):'Отправляем…'}ST&&(ST.hidden=!0);
  const shortCap=(isPhoto?'📷 Фото к заявке: ':kind==='file'?'📎 Файл к заявке: ':'📎 Файл к заявке: ')+name.slice(0,60)+', +'+tel;
  const tgp=tgDocs(files,text,shortCap);
  const mo={'Имя':name.slice(0,120),'Телефон':phone.slice(0,40)};
  if(kind==='file'||isPhoto){mo['Организация']=org.slice(0,200)||'—';mo[files.length>1?'Файлы':'Файл']=file?fileInfo+' — '+(files.length>1?'файлы отправлены':'файл отправлен')+' в Telegram (бот заявок)':'—'}else mo['Удобное время']=time.slice(0,120)||'—';
  mo['Комментарий']=comment.slice(0,1500)||'—';mo['Источник']=src;mo['Дата и время']=when;
  const res=await Promise.allSettled([tgp,mail(mo,isPhoto?'Фото техники с сайта — Сбор Регион':kind==='file'?'Список техники с сайта — Сбор Регион':'Заявка на звонок — Сбор Регион')]);
  window.__leadResult=res.map(r=>r.status==='fulfilled'?'ok':String(r.reason&&r.reason.message||r.reason));
  if(BTN){BTN.disabled=!1;BTN.textContent=label}
  if(res.some(r=>r.status==='fulfilled')){try{localStorage.setItem(KEY,String(Date.now()))}catch(_){}
   done(file&&res[0].status!=='fulfilled'?(files.length>1?'Файлы не удалось передать полностью':'Файл не удалось передать')+' — пожалуйста, пришлите '+(files.length>1?'их':'его')+' в Telegram @Sbor163 или на sborregion@yandex.ru.':'')}else fail()},!0);
}
setup(document.getElementById('callback-form'),'call');setup(document.getElementById('file-form'),'file');

document.querySelectorAll('form[data-lead-kind="file"]').forEach(function(f){if(f.id!=='file-form')setup(f,'file')});
document.querySelectorAll('form[data-lead-kind="photo"]').forEach(function(f){setup(f,'photo')});
document.querySelectorAll('form[data-lead-kind="call"]').forEach(function(f){if(f.id!=='callback-form')setup(f,'call')});

/* Вкладки формы */
document.querySelectorAll('[data-lead-tabs]').forEach(box=>{const tabs=[...box.querySelectorAll('[role="tab"]')];
 function sel(t,focus){tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;x.classList.toggle('is-active',on);const p=document.getElementById(x.getAttribute('aria-controls'));p&&(p.hidden=!on)});focus&&t.focus()}
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();sel(tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length],1)}})});
 box.__sel=k=>{const t=tabs.find(x=>x.dataset.tab===k);t&&sel(t)}});
function openTab(k){document.querySelectorAll('[data-lead-tabs]').forEach(b=>b.__sel&&b.__sel(k))}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-lead-tab]');if(a)openTab(a.dataset.leadTab)});
if(/^#(send-list|spisok)$/.test(location.hash))openTab('file');

/* Отзывы заказчиков.
   Чтобы разместить отзыв, добавьте объект в массив REVIEWS и пересоберите сайт (python /workspace/site/build/build.py), затем опубликуйте в gh-pages и main.
   Поля: name — «Ирина К.», role — должность, org — «Бюджетное учреждение, г. Самара», text — текст отзыва.
   Пример: {name:'Ирина К.',role:'Главный бухгалтер',org:'Бюджетное учреждение, г. Самара',text:'…'}
   Пока массив пуст, карточки скрыты, видно приглашение оставить отзыв. */
const REVIEWS=[
];
const REV_EXT=/\.(pdf|jpe?g|png|docx?)$/i;
function renderReviews(){
 const list=document.querySelector('[data-reviews-list]'),empty=document.querySelector('[data-reviews-empty]'),tpl=document.getElementById('review-card-tpl');
 if(!list||!tpl)return;
 if(!REVIEWS.length){list.hidden=!0;empty&&(empty.hidden=!1);return}
 empty&&(empty.hidden=!0);list.hidden=!1;list.replaceChildren();
 for(const r of REVIEWS){
  const n=tpl.content.cloneNode(!0);
  const set=(sel,val)=>{const el=n.querySelector(sel);if(el)el.textContent=val||''};
  set('.review-name',r.name);set('.review-role',r.role);set('.review-org',r.org);set('.review-text',r.text);
  list.appendChild(n);
 }
}
renderReviews();
(function setupReview(F){
 if(!F)return;
 const ST=F.querySelector('.form-status'),BTN=F.querySelector('button[type="submit"]'),KEY='sr_review_ts';
 const fileIn=F.querySelector('input[type="file"]'),fileOut=F.querySelector('[data-file-name]');
 function msg(t,err){if(!ST)return;ST.hidden=!1;ST.classList.toggle('is-error',!!err);ST.textContent=t;err&&revealStatus(ST)}
 if(fileIn&&fileOut){fileIn.addEventListener('change',()=>{const f=fileIn.files&&fileIn.files[0];fileOut.textContent=f?f.name+' · '+kb(f.size):'Файл не выбран';F.classList.toggle('has-file',!!f)})}
 function done(){const box=document.createElement('div');box.className='form-result form-result--ok';box.setAttribute('role','status');box.tabIndex=-1;
  box.innerHTML='<span class="form-result-ic">'+icon('check-circle')+'</span><h4>Спасибо! Ваш отзыв будет проверен и размещён на сайте в течение трёх дней.</h4><p>Если нужно уточнить детали — звоните: <a href="tel:+79371825000">'+PHONE+'</a></p>';
  F.hidden=!0;F.after(box);box.focus({preventScroll:!0});box.scrollIntoView({block:'center',behavior:'smooth'})}
 function fail(){if(!ST)return;ST.hidden=!1;ST.classList.add('is-error');ST.innerHTML='';const w=document.createElement('div');w.className='form-fail';
  w.innerHTML='<p>'+icon('alert')+' Не удалось отправить отзыв. Позвоните нам: <a href="tel:+79371825000"><b>'+PHONE+'</b></a> или напишите в Telegram — туда же можно прислать договор или акт:</p><div class="form-fail-actions"><a class="btn btn-tg btn-sm" href="https://t.me/Sbor163" target="_blank" rel="noopener noreferrer">'+icon('telegram')+'Telegram</a><a class="btn btn-secondary btn-sm" href="mailto:sborregion@yandex.ru">'+icon('mail')+'sborregion@yandex.ru</a></div>';ST.appendChild(w);revealStatus(ST)}
 F.addEventListener('input',e=>{const t=e.target;if(t&&t.getAttribute&&t.getAttribute('aria-invalid')){t.removeAttribute('aria-invalid');ST&&ST.classList.contains('is-error')&&(ST.hidden=!0)}});
 F.addEventListener('change',e=>{const t=e.target;if(t&&t.getAttribute&&t.getAttribute('aria-invalid')){t.removeAttribute('aria-invalid');ST&&ST.classList.contains('is-error')&&(ST.hidden=!0)}});
 F.addEventListener('submit',async e=>{e.preventDefault();e.stopImmediatePropagation();
  const fd=new FormData(F);if(String(fd.get('website')||'').trim()){done();return}
  const g=n=>String(fd.get(n)||'').trim();
  const name=g('name'),role=g('role'),city=g('city'),orgtype=g('orgtype'),text=g('text');
  const file=fileIn&&fileIn.files&&fileIn.files[0]||null;
  F.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
  if(name.length<2){F.elements.name.setAttribute('aria-invalid','true');F.elements.name.focus();msg('Укажите имя и фамилию.',1);return}
  if(role.length<2){F.elements.role.setAttribute('aria-invalid','true');F.elements.role.focus();msg('Укажите должность.',1);return}
  if(!city){F.elements.city.setAttribute('aria-invalid','true');F.elements.city.focus();msg('Выберите город.',1);return}
  if(text.length<20){F.elements.text.setAttribute('aria-invalid','true');F.elements.text.focus();msg('Напишите отзыв — не меньше двух предложений, от 20 символов.',1);return}
  if(!file){fileIn.setAttribute('aria-invalid','true');fileIn.focus();msg('Приложите договор или акт — PDF, JPG, PNG или Word, до 10 МБ.',1);return}
  if(file.size>MAXB){fileIn.setAttribute('aria-invalid','true');msg('Файл больше 10 МБ. Сожмите его или пришлите в Telegram.',1);return}
  if(!REV_EXT.test(file.name)){fileIn.setAttribute('aria-invalid','true');msg('Подходят файлы PDF, JPG, PNG, DOC или DOCX.',1);return}
  if(F.elements.consent&&!F.elements.consent.checked){msg('Подтвердите согласие на обработку персональных данных.',1);return}
  let last=0;try{last=+localStorage.getItem(KEY)||0}catch(_){}
  if(Date.now()-last<30000){msg('Отзыв уже отправлен. Повторно можно через '+Math.ceil((30000-(Date.now()-last))/1000)+' с.',1);return}
  const when=now(),src='Форма «Оставить отзыв», '+page(),fileInfo=file.name+' ('+kb(file.size)+')';
  const lines=['📝 Новый отзыв с сайта sbor-region.ru','','Имя: '+name.slice(0,120),'Должность: '+role.slice(0,160),'Город: '+city.slice(0,80),'Тип организации: '+(orgtype.slice(0,200)||'—'),'','Отзыв:',' '+text.slice(0,2000),'','Файл: '+fileInfo,'Источник: '+src,'Дата и время: '+when];
  const caption=lines.join('\n');
  const label=BTN?BTN.textContent:'';if(BTN){BTN.disabled=!0;BTN.textContent='Отправляем…'}ST&&(ST.hidden=!0);
  const tgp=caption.length<=1000?tgDoc(file,caption):tgMsg(caption).then(()=>tgDoc(file,'📝 Новый отзыв: '+name.slice(0,60)+', '+city.slice(0,40)));
  const mo={'Имя':name.slice(0,120),'Должность':role.slice(0,160),'Город':city.slice(0,80),'Тип организации':orgtype.slice(0,200)||'—','Отзыв':text.slice(0,2000),'Файл':fileInfo+' — файл отправлен в Telegram (бот заявок)','Источник':src,'Дата и время':when};
  const res=await Promise.allSettled([tgp,mail(mo,'Новый отзыв с сайта — Сбор Регион')]);
  window.__reviewResult=res.map(r=>r.status==='fulfilled'?'ok':String(r.reason&&r.reason.message||r.reason));
  if(BTN){BTN.disabled=!1;BTN.textContent=label}
  if(res.some(r=>r.status==='fulfilled')){try{localStorage.setItem(KEY,String(Date.now()))}catch(_){}try{window.ym&&ym(114349653,'reachGoal','review_submit')}catch(_){}
   done()}else fail()},!0);
})(document.getElementById('review-form'));
})();

/* Окно акции: через 8 секунд, один раз за визит */
(()=>{const K='sr_promo250_shown';
try{if(sessionStorage.getItem(K))return}catch(_){}
let el=null,prev=null;
const close=()=>{if(!el)return;document.removeEventListener('keydown',onKey,!0);el.classList.remove('is-on');const e=el;el=null;setTimeout(()=>e.remove(),350);try{prev&&prev.focus&&prev.focus()}catch(_){}};
const onKey=e=>{if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();close()}};
const open=()=>{
 try{if(sessionStorage.getItem(K))return;sessionStorage.setItem(K,'1')}catch(_){}
 prev=document.activeElement;
 el=document.createElement('div');el.className='promo-pop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','promo-pop-t');
 el.innerHTML='<div class="promo-pop__bg" data-close></div><div class="promo-pop__card">'
 +'<button type="button" class="promo-pop__x" data-close aria-label="Закрыть окно"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>Закрыть</button>'
 +'<div class="promo-pop__brand"><img src="/assets/logo-sbor-region-sm.svg" alt="" width="30" height="30"><span>Сбор Регион</span></div>'
 +'<span class="promo-pop__badge">АКЦИЯ!</span>'
 +'<h2 class="promo-pop__title" id="promo-pop-t">Утилизация с экспертизой оборудования по цене экспертизы</h2>'
 +'<div class="promo-pop__price"><span class="promo-pop__sum">250 ₽</span><span class="promo-pop__unit">за единицу!</span></div>'
 +'<p class="promo-pop__ask">Если есть вопросы, звоните по телефону:</p>'
 +'<div class="promo-pop__links"><a class="is-main" href="tel:+79371825000" data-ym="promo_phone">+7 (937) 182-50-00</a>'
 +'<a href="mailto:sborregion@yandex.ru">sborregion@yandex.ru</a>'
 +'<a href="https://t.me/Sbor163" target="_blank" rel="noopener">Telegram @Sbor163</a>'
 +'<a class="is-main" style="grid-column:1/-1;font-size:.95rem;color:#e8f5ef;background:rgba(255,255,255,.07);border:1px solid rgba(120,255,200,.25)" href="https://max.ru/u/f9LHodD0cOJhTyeif9vHuZFb9ZZM55hiYiT4rAvGvWeXcsyK72ipQbrWw3I" target="_blank" rel="noopener">Написать в Max</a></div></div>';
 el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))close()});
 document.body.appendChild(el);document.addEventListener('keydown',onKey,!0);
 requestAnimationFrame(()=>requestAnimationFrame(()=>el&&el.classList.add('is-on')));
 const x=el.querySelector('.promo-pop__x');x&&x.focus({preventScroll:!0});
 try{window.ym&&ym(114349653,'reachGoal','promo_shown')}catch(_){}
};
setTimeout(open,8000);
})();
