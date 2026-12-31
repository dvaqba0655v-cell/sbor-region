const $=s=>document.querySelector(s);
function menuToggle(){ $('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open')) }
$('#menu').onclick=menuToggle;
$('nav').onclick=()=>{if($('nav').classList.contains('open'))menuToggle()};
const products=window.SborTariff.products;
const names=[...products.map(p=>p[1]),'Автотранспорт'];
const car=names.length-1, rates=[...products.map(p=>p.slice(2,5)),[null,null,null]];
const rub=n=>n.toLocaleString('ru-RU')+' ₽';
$('#prices').innerHTML=names.map((n,i)=>'<tr><td>'+n+'</td>'+rates[i].map(r=>'<td>'+(r===null?'По запросу':r===0?'Бесплатно':r)+'</td>').join('')+'</tr>').join('');
function add(i=0,q=1){
 if(document.querySelectorAll("#rows .row").length>=names.length)return;
 const row=document.createElement('div');row.className='row';
 row.innerHTML='<select aria-label="Категория">'+names.map(n=>'<option>'+n+'</option>').join('')+'</select><input aria-label="Количество, шт." type="number" min="1" max="999999" value="'+q+'"><button aria-label="Убрать категорию">×</button>';
 row.firstChild.selectedIndex=i;row.lastChild.onclick=()=>{row.remove();calculate()};$('#rows').append(row);calculate()
}
function calculate(){
 const rows=[...document.querySelectorAll('#rows .row')],u=$('#util').checked,e=$('#expert').checked;
 const selections=rows.map(r=>r.firstChild.selectedIndex);
 rows.forEach(row=>{if(document.documentElement.dataset.look==="ring")row.dataset.category=row.firstChild.selectedOptions[0].textContent;for(const opt of row.firstChild.options)opt.disabled=opt.index!==row.firstChild.selectedIndex&&selections.includes(opt.index)});
 $('#add').disabled=rows.length>=names.length;
 const qty=rows.map(r=>({index:r.firstChild.selectedIndex,qty:r.children[1].valueAsNumber}));
 const hasCar=selections.includes(car), other=selections.some(i=>i!==car);
 $('#vehicles').hidden=!hasCar;$('#electronics').hidden=!other;
 const powered=selections.some(i=>products[i]?.[5]);
 $('#bundleLabel').hidden=!(u&&powered&&selections.includes(7));
 $('#upsLabel').hidden=!(u&&selections.includes(6)&&(selections.includes(9)||selections.includes(10)));
 if($('#bundleLabel').hidden)$('#bundle').checked=false;
 if($('#upsLabel').hidden)$('#upsEligible').checked=false;
 const invalid=qty.some(o=>!Number.isInteger(o.qty)||o.qty<1||o.qty>999999)||new Set(selections).size!==selections.length;
 const error=other&&!u&&!e?'Выберите услугу':!rows.length?'Добавьте категорию':invalid?'Введите целое количество от 1 до 999 999 для каждой категории':'';
 $('#send').disabled=!!error;
 if(error){$('#result').textContent=error;return}
 let result={rows:[],total:0,unknown:false},lines=[];
 if(other)result=window.SborTariff.calculate(qty.filter(x=>x.index!==car).map(x=>({id:products[x.index][0],qty:x.qty})),e,u,{bundled:$('#bundle').checked,upsEligible:$('#upsEligible').checked});
 let known=result.rows.some(r=>r.sum!==null),unknown=result.unknown||hasCar;
 for(const r of result.rows)lines.push(r.name+' · '+r.qty+' шт.'+(r.sum===null?' — по запросу':' × '+rub(r.rate)+' = '+rub(r.sum))+(r.note?' ('+r.note+')':''));
 if(hasCar)lines.push('Автотранспорт · '+$('#task').value+' · '+qty.find(x=>x.index===car).qty+' шт. — по запросу');
 $('#result').innerHTML=(city.value?city.value+'<br>':'')+lines.join('<br>')+'<strong>'+(known?'Итого: '+rub(result.total)+(unknown?' + по запросу':''):'Стоимость уточним в КП')+'</strong>';
 if(hasCar){const note=document.createElement('div');note.textContent=$('#info').value.trim();note.style.whiteSpace='pre-wrap';note.style.overflowWrap='anywhere';$('#result').append(note)}
 const options=$('.quoteOptions'),address=$('#pickup').value.trim(),docs=[...options.querySelectorAll('input[type=checkbox]:checked')].map(i=>i.value);
 if(address||docs.length){const note=document.createElement('div');note.className='quoteMeta';note.textContent=[address&&'Погрузка: '+address,docs.length&&'Документы к согласованию: '+docs.join(', '),docs.includes('Паспорта отходов')&&'Паспорта: стоимость отдельно'].filter(Boolean).join('\n');$('#result').append(note)}
}
$('.panel').oninput=calculate;
$('#add').onclick=()=>add(names.findIndex((n,i)=>![...document.querySelectorAll('#rows select')].some(s=>s.selectedIndex===i))<0?0:names.findIndex((n,i)=>![...document.querySelectorAll('#rows select')].some(s=>s.selectedIndex===i)));

const city=$('#city');const param=new URLSearchParams(location.search).get('region');if(param&&[...city.options].some(o=>o.value===param))city.value=param;if(new URLSearchParams(location.search).has('expert')){$('#expert').checked=true;$('#util').checked=false;}if(new URLSearchParams(location.search).has("auto"))add(car,1);else add(0,10)
const gallery=$('.gallery'),shots=[...gallery.children],viewer=$('#viewer');
let active=0;
function view(n){
 active=(n+shots.length)%shots.length;
 const shot=shots[active];
 viewer.querySelector('img').src=shot.firstElementChild.src;
 viewer.querySelector('span').textContent=shot.textContent;
 if(!viewer.open)viewer.showModal()
}
shots.forEach((s,i)=>s.onclick=()=>view(i));
viewer.querySelector('.dismiss').onclick=()=>viewer.close();
viewer.querySelector('div button').onclick=()=>view(active-1);
viewer.querySelector('div button:last-child').onclick=()=>view(active+1);
viewer.onkeydown=e=>{if(e.key==='ArrowRight')view(active+1);if(e.key==='ArrowLeft')view(active-1)};
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
if(document.documentElement.dataset.look==='ring'){
 const stage=document.createElement('div')
 stage.className='portfolio'
 stage.innerHTML='<button class="largeShot" aria-label="Открыть фотографию"><img alt="" loading="lazy"><span aria-hidden="true">⤢</span></button><div class="story"><div aria-live="polite"><small></small><h3></h3><p></p></div></div>'
 gallery.before(stage)
 const info=[
 ['Оргтехника','Перед погрузкой сверяем оборудование с перечнем учреждения.'],
 ['Оборудование','Согласуем доступ на объект и время выезда с ответственным сотрудником.'],
 ['Принтеры и МФУ','Погрузку берём на себя. При согласовании вывоза сообщите этаж и наличие грузового лифта.'],
 ['Подготовка к списанию','Если нужна экспертиза, подготовим акт технического состояния для комиссии.'],
 ['Компьютеры','Системные блоки и мониторы можно указать в одной ведомости отдельными строками.'],
 ['Мониторы','Для расчёта пришлите количество мониторов и адрес вывоза.'],
 ['Сетевое оборудование','Принимаем заявки на компьютеры, серверы и сетевое оборудование.'],
 ['Системные блоки','Порядок работы с накопителями согласуем до передачи техники.'],
 ['Серверы','Укажите в перечне серверы отдельно от другой техники.'],
 ['Погрузка','Если у организации несколько площадок, согласуем график по каждому адресу.'],
 ['Печатная техника','В перечне можно отдельно указать принтеры, МФУ и картриджи.']
 ]
 const selected=stage.querySelector('button')
 const story=stage.querySelector('.story')
 story.append($('.paging'))
 let current=0
 function feature(n){
   current=(n+shots.length)%shots.length
   const item=shots[current]
   selected.querySelector('img').src=item.firstElementChild.src
   selected.setAttribute('aria-label','Увеличить фото · '+item.textContent)
   story.querySelector('small').textContent=info[current][0]
   story.querySelector('h3').textContent=item.textContent
   story.querySelector('p').textContent=info[current][1]
   $('#counter').textContent=String(current+1).padStart(2,'0')+' / '+shots.length
   shots.forEach((s,i)=>s.setAttribute('aria-pressed',String(i===current)))
   if(item.offsetLeft<gallery.scrollLeft||item.offsetLeft+item.offsetWidth>gallery.scrollLeft+gallery.clientWidth)
     gallery.scrollTo({left:item.offsetLeft-(gallery.clientWidth-item.offsetWidth)/2})
 }
 selected.onclick=()=>view(current)
 shots.forEach((s,i)=>s.onclick=()=>feature(i))
 $('#prev').onclick=()=>feature(current-1)
 $('#next').onclick=()=>feature(current+1)
 viewer.addEventListener('close',()=>feature(active))
 feature(0)
}else{
function step(){return shots[1].offsetLeft-shots[0].offsetLeft}
function refresh(){const first=Math.round(gallery.scrollLeft/step())+1,last=Math.min(shots.length,first+Math.round(gallery.clientWidth/step())-1);$('#counter').textContent=first+(first!==last?'–'+last:'')+' / '+shots.length}
gallery.onscroll=refresh;window.addEventListener('resize',refresh);refresh();
$('#prev').onclick=()=>gallery.scrollTo({left:gallery.scrollLeft<2?gallery.scrollWidth:gallery.scrollLeft-step()});
$('#next').onclick=()=>gallery.scrollTo({left:gallery.scrollLeft+gallery.clientWidth>=gallery.scrollWidth-2?0:gallery.scrollLeft+step()});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open'))menuToggle()});
document.addEventListener('click',e=>{if(!e.target.closest('header')&&$('nav').classList.contains('open'))menuToggle()});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&matchMedia('(pointer:fine)').matches){
 const hero=$('.hero');
 hero.onpointermove=e=>hero.style.setProperty('--shift',(e.clientX/innerWidth-.5)*12+'px');
 hero.onpointerleave=()=>hero.style.setProperty('--shift','0px')
}
