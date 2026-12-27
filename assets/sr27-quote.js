(()=>{
 const $=id=>document.getElementById(id);
 const expert=$('expert'),recycle=$('recycle'),dlg=$('request'),draft=$('draft');
 let summary='',subject='',current='',lastButton=null;
 const money=x=>x.toLocaleString('ru-RU')+' ₽';
 const region=$('region'), lines=$('order-lines');
 const {products,calculate,MAX_QTY,MAX_LINES}=window.SborTariff;
 const bundled=$('bundled'),upsEligible=$('ups-eligible');
 for(const product of products){
   const tr=document.createElement('tr');
   for(const [i,v] of [product[1],...product.slice(2,5)].entries()){
    const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';
    td.textContent=i===0?v:(v===null?'По запросу':v===0?'Бесплатно':String(v));tr.append(td);
   }
   $('tariff-table').append(tr);
 }

 let next=0;
 function addItem(id,qty=1){
  if(lines.children.length>=MAX_LINES)return;
  const used=new Set(Array.from(lines.querySelectorAll('select'),s=>s.value));
  id=id||products.find(p=>!used.has(p[0]))?.[0]||'pc';
  const row=document.createElement('div');row.className='order-line';
  const label=document.createElement('label'),select=document.createElement('select'),input=document.createElement('input'),remove=document.createElement('button');
  select.id='cat-'+(++next);label.htmlFor=select.id;label.textContent='Категория';
  for(const p of products){const opt=document.createElement('option');opt.value=p[0];opt.textContent=p[1];select.append(opt)}
  select.value=id;input.type='number'; input.min=1;input.max=MAX_QTY;input.step=1;input.value=qty;input.inputMode='numeric';input.setAttribute('aria-label','Количество единиц в позиции '+next);
  remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Удалить позицию '+next);remove.onclick=()=>{row.remove();if(!lines.children.length)addItem();calc();$('add-item').focus()};
  row.append(label,select,input,remove);lines.append(row);
  select.onchange=calc;input.oninput=calc;
 }
 $('add-item').onclick=()=>{addItem();calc();lines.lastElementChild?.querySelector('select').focus()};
 document.querySelectorAll('[data-area]').forEach(a=>a.addEventListener('click',()=>{region.value=a.dataset.area;calc()}));
 region.addEventListener('change',calc);
 function calc(){
  const items=Array.from(lines.children,r=>({id:r.querySelector('select').value,qty:r.querySelector('input').valueAsNumber}));
  const selects=Array.from(lines.querySelectorAll('select'));
  const selected=new Set(items.map(x=>x.id));
  for(const select of selects)for(const option of select.options)option.disabled=option.value!==select.value&&selected.has(option.value);
  $('add-item').disabled=lines.children.length>=MAX_LINES;
  const good=items.length>0&&selected.size===items.length&&items.every(x=>Number.isSafeInteger(x.qty)&&x.qty>=1&&x.qty<=MAX_QTY);
  const valid=good&&(expert.checked||recycle.checked),many=$('many');
  const powered=items.some(x=>products.find(p=>p[0]===x.id)?.[5]);
  $('many-label').hidden=!recycle.checked;
  $('bundled-label').hidden=!(recycle.checked&&powered&&selected.has('cartridge'));
  $('ups-label').hidden=!(recycle.checked&&selected.has('ups')&&(selected.has('large')||selected.has('small')));
  if($('bundled-label').hidden)bundled.checked=false;
  if($('ups-label').hidden)upsEligible.checked=false;
  const result=valid?calculate(items,expert.checked,recycle.checked,{bundled:bundled.checked,upsEligible:upsEligible.checked}):{rows:[],total:0,unknown:false};
  const rows=result.rows.map(row=>[row.name,row.qty+' шт. × '+(row.rate===null?'по запросу':money(row.rate)),row.sum===null?'Уточним':money(row.sum),row.note]);
  $('amount').textContent=!valid?'—':result.unknown?(result.total?money(result.total)+' + запрос':'По запросу'):money(result.total);
  const breakdown=$('breakdown');breakdown.replaceChildren();
  if(!valid)breakdown.textContent=good?'Выберите вид работ.':selected.size!==items.length?'Каждую категорию добавляйте один раз.':'Укажите целое количество от 1 до 999 999.';
  for(const row of rows){
   const line=document.createElement('div');
   for(const part of row.slice(0,3)){const el=document.createElement('span');el.textContent=part;line.append(el)}
   if(row[3]){const note=document.createElement('small');note.textContent=row[3];line.append(note)}
   breakdown.append(line);
  }
  $('pickup').textContent=!valid?'':(region.value?region.value+' · ':'')+(recycle.checked?(many.checked?'Несколько адресов. ':'')+'Вывоз и погрузка входят в стоимость по согласованному адресу.':'Только экспертиза, без вывоза.');
  $('conditions').textContent='Предварительный расчёт по прайсу. '+(result.unknown?'Позиции «по запросу» не включены в сумму. ':'')+'Индивидуальные цены, объём и условия подтвердим в КП.';
  summary=valid?(region.value?'Город или регион — '+region.value+'\n':'')+'Перечень работ:\n'+rows.map(r=>r.filter(Boolean).join(' — ')).join('\n')+'\nПредварительная стоимость — '+$('amount').textContent+(recycle.checked&&many.checked?'\nНужен вывоз с нескольких адресов.':''):'';
  $('cost-request').setAttribute('aria-disabled',String(!valid));$('print-price').disabled=!valid;
  $('print-price').onclick=()=>{
   if(!valid)return;
   const sheet=$('price-sheet');sheet.textContent='';
   const add=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;sheet.append(el)};
   add('p','СБОР РЕГИОН / '+new Date().toLocaleDateString('ru-RU'));add('h1','Предварительный расчёт');add('p',summary);add('p',$('pickup').textContent);add('p',$('conditions').textContent+' Этот расчёт не является коммерческим предложением.');add('p','Для получения КП направьте перечень техники на sborregion@yandex.ru. Телефон +7 (937) 182-50-00.');
   document.body.classList.add('printing-price');window.print();
  };
 }
 window.addEventListener('afterprint',()=>document.body.classList.remove('printing-price'));
 for(const field of [expert,recycle,$('many'),bundled,upsEligible])field.addEventListener('input',calc);
 const chosen=new URLSearchParams(location.search).get('region');if(chosen&&Array.from(region.options).some(o=>o.value===chosen))region.value=chosen;
 addItem('pc',10);calc();
 const cases={
 licence:['Запрос копии лицензии','Укажите организацию и электронную почту для ответа. Откройте почту и отправьте письмо или скопируйте текст в свой почтовый сервис.','Просим направить копию лицензии на транспортировку и переработку отходов.\nОрганизация — '],
 docs:['Согласование документов','Напишите, какие документы нужны комиссии и бухгалтерии. Свои формы можно приложить к письму.','Просим согласовать комплект документов.\nОрганизация — \nВиды работ — \nНеобходимые документы — \nФормат (ЭДО или бумага) — '],
 business:['Расчёт для предприятия','Укажите состав оборудования, пропускной режим и удобные часы погрузки. Уточните, нужно ли уничтожить данные на накопителях.','Просим рассчитать вывоз и утилизацию оборудования.\nКомпания — \nПлощадка и доступ — \nМодели и количество — \nТребования к работе с носителями — '],
 purchase:['КП для закупки','Подготовим КП в течение 6 часов. Если нужен срочный договор, отметьте это в запросе. Проект подготовим в течение 2 часов.','Просим подготовить коммерческое предложение.\nОрганизация — \nПеречень и количество — \nАдрес — \nКакие работы нужны — \nСрок ответа — '],
 act:['Акт для комиссии','Укажите модели и количество. Для отдельных актов добавьте инвентарные номера и образец формы комиссии, если он есть.','Просим рассчитать техническую экспертизу с подготовкой актов.\nОрганизация — \nНаименования и количество — \nАдрес осмотра — \nТребования комиссии — '],
 pickup:['Вывоз списанного имущества','Отметьте, что списание завершено. Укажите этаж, лифт и условия подъезда.','Имущество уже списано. Просим рассчитать погрузку, вывоз и утилизацию.\nОрганизация — \nСостав и количество — \nАдрес и этаж — \nКогда можно забрать — '],
 route:['Вывоз с нескольких адресов','Для каждого здания укажите количество техники, время въезда и условия погрузки. Ведомость можно оформить одним файлом.','Просим рассчитать вывоз по нескольким адресам.\nОрганизация — \n1. Адрес, объём, часы доступа — \n2. Адрес, объём, часы доступа — \nНужна ли экспертиза — '],
 files:['Перечень имущества или ТЗ','Приложите перечень или техническое задание к письму.','Просим рассчитать работы по приложенному перечню.\nОрганизация — \nАдрес — '],
 photo:['Фото оборудования','Приложите фотографии и укажите примерно количество предметов.','Просим рассчитать вывоз и утилизацию по приложенным фото.\nОрганизация — \nАдрес — '],
 price:['КП по вашему расчёту','Параметры расчёта уже в письме. Допишите адрес и модели техники или приложите ведомость.','']
 };
 function mail(){
  const safe=s=>Array.from(s,c=>c.length===1&&/[\uD800-\uDFFF]/.test(c)?'�':c).join('');
  const base='mailto:sborregion@yandex.ru?subject='+encodeURIComponent(safe(subject));
  const full=base+'&body='+encodeURIComponent(safe(message()));
  const tooLong=full.length>1800;
  $('email-go').href=tooLong?base:full;
  $('mail-limit').hidden=!tooLong;
  $('mail-limit').textContent=tooLong?'Длинное письмо может не поместиться в почтовую ссылку. Скопируйте текст и вставьте его в открывшееся письмо или скачайте готовый черновик.':'';
  $('email-go').textContent=tooLong?'Открыть почту без текста':'Открыть почту';
 }
 const edits=new Map(),urgent=new Set();
 function remember(key,value){if(edits.size>=12&&!edits.has(key))edits.delete(edits.keys().next().value);edits.set(key,value)}
 function message(){return draft.value+($('rush').checked?'\nПросим подготовить проект срочного договора в течение 2 часов.':'')}

 document.querySelectorAll('a[href="#request"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();const type=(a.id==='journey-cta'?[ 'files','purchase','route','docs' ][Number(document.querySelector('.journey-tab[aria-selected="true"]')?.dataset.step)]:a.dataset.intent)||'purchase';
  if(type==='price'&&!summary){(lines.querySelector("input:invalid")||expert).focus();return}
  lastButton=a;current=type+(type==='price'?summary:type==='purchase'?region.value:'');
  let [title,guide,body]=cases[type]||cases.purchase;subject=(type==='licence'||type==='docs')?title:title+' — запрос стоимости';
  if(type==='price')body='Просим уточнить стоимость работ.\n'+summary+'\nОрганизация — \nАдрес — ';
  const mailOnly=type==='licence'||type==='docs';
  $('rush-row').hidden=mailOnly;
  $('rush').checked=!mailOnly&&urgent.has(current);
  $('save-mail').hidden=false;
  $('save-mail').open=false; $('mail-alternate').open=false;
  $('attachments').value='';
  $('save-note').textContent='';
  $('attachment-note').hidden=type==='licence';
  dlg.querySelector('.ways').hidden=mailOnly||type==='price';
  dlg.querySelector('.ways + .fine').hidden=mailOnly||type==='price';
  dlg.querySelector('label[for="draft"]').textContent=(mailOnly||type==='price')?'Текст письма':'Или подготовьте письмо';
  $('request-title').textContent=title;$('guide').textContent=guide;
  if(type==='purchase'&&region.value)body+='\nРегион — '+region.value;
  draft.value=edits.get(current)??('Добрый день!\n'+body+'\nКонтакт для ответа — ');
  $('copy-state').textContent='';mail();dlg.showModal();dlg.scrollTop=0;document.dispatchEvent(new CustomEvent('sr:request',{detail:{type,title,summary:type==='price'?summary:'',region:region.value}}));
 }));
 $('rush').onchange=()=>{if($('rush').checked){if(urgent.size>=12&&!urgent.has(current))urgent.delete(urgent.values().next().value);urgent.add(current)}else urgent.delete(current);mail();$('copy-state').textContent=''};
 draft.oninput=()=>{remember(current,draft.value);$('copy-state').textContent='';mail()};
 $('dismiss').onclick=()=>dlg.close();
 dlg.onclose=()=>{ $('attachments').value='';lastButton?.focus({preventScroll:true})};
 dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 $('copy-text').onclick=async()=>{try{await navigator.clipboard.writeText(message());$('copy-state').textContent='Текст скопирован.'}catch{draft.focus();draft.select();$('copy-state').textContent='Выберите «Копировать». Если договор срочный, укажите это в письме.'}};
 function encodeBytes(bytes){
   let raw='';
   for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
   return btoa(raw);
 }
 const utf8=s=>encodeBytes(new TextEncoder().encode(s));
 const fold=s=>s.replace(/.{76}/g,'$&\r\n').trimEnd();
 async function eml(title,body,files){
   const split='sr-'+crypto.getRandomValues(new Uint32Array(4)).join('-');
   const words=Array.from(title);
   const titles=[];
   while(words.length)titles.push('=?UTF-8?B?'+utf8(words.splice(0,20).join(''))+'?=');
   const out=['X-Unsent: 1','To: sborregion@yandex.ru','Subject: '+titles.join('\r\n '),'MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+split+'"','','--'+split,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',fold(utf8(body))];
   for(const file of files){
     const encoded=encodeURIComponent(file.name).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16));
     const parts=[];let part='';
     for(const token of encoded.match(/%[0-9A-Fa-f]{2}|./g)||[]){if(part.length+token.length>60){parts.push(part);part=''}part+=token}
     if(part)parts.push(part);
     const disposition='Content-Disposition: attachment;\r\n '+parts.map((p,i)=>'filename*'+i+'*='+(i===0?"UTF-8''":'')+p).join(';\r\n ');
     out.push('--'+split,'Content-Type: application/octet-stream',disposition,'Content-Transfer-Encoding: base64','',fold(encodeBytes(new Uint8Array(await file.arrayBuffer()))));
   }
   out.push('--'+split+'--','');
   return new Blob([out.join('\r\n')],{type:'message/rfc822'});
 }
 $('save-eml').onclick=async()=>{
   const files=Array.from($('attachments').files),note=$('save-note');
   if(files.length>20){note.textContent='Выберите не более 20 файлов.';return}
   if(files.some(f=>!f.size||!/[.](xlsx?|csv|docx?|odt|ods|pdf|png|jpe?g|heic|webp|txt)$/i.test(f.name))){note.textContent='Уберите пустые файлы и файлы неподдерживаемого формата.';return}
   if(files.reduce((a,f)=>a+f.size,0)>12*1024*1024){note.textContent='Общий размер больше 12 МБ. Выберите меньше файлов.';return}
   const active=current; $('save-eml').disabled=true;
   try{
     const blob=await eml(subject,message(),files);
     if(!dlg.open||current!==active)return;
     const link=document.createElement('a');link.download='Sbor-Region.eml';link.href=URL.createObjectURL(blob);
     document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
     note.textContent='Черновик подготовлен. Вложений — '+files.length+'. Отправьте его через почту.';
   }catch{note.textContent='Не удалось создать файл. Откройте почту и приложите документы вручную.'}
   finally{$('save-eml').disabled=false}
 };

 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('nav').classList.contains('menu-open'))$('menu').click()});
})();
