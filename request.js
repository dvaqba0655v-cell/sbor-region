(()=>{
 const d=document.querySelector('#request');if(!d)return;
 const frame=d.querySelector('#lead-yandex'), group=d.querySelector('#requestSummary'), summary=d.querySelector('#lead-context'), status=d.querySelector('#copy-lead-status');
 const requestTitle=b=>b?.closest('#docs')?'Согласовать документы':b?.hasAttribute('data-list')?'Запрос КП по перечню':document.querySelector('h1')?.innerText.replace(/\s+/g,' ').trim()||'Запрос КП';
 function show(b){
  if(d.open)return;
  const result=b?.id==='send'?document.querySelector('#result')?.innerText:'';
  summary.value=result||requestTitle(b);group.hidden=!summary.value;status.textContent='Вставьте данные в поле «Комментарий» формы.';
  if(!frame.getAttribute('src'))frame.setAttribute('src',frame.dataset.src);
  d.showModal();d.scrollTop=0;d.querySelector("#close").focus({preventScroll:true});
 }
 document.querySelectorAll('[data-request]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();show(b)}));
 d.querySelector('#close').onclick=()=>d.close();
 d.querySelector('#copy-lead-summary').onclick=async()=>{try{await navigator.clipboard.writeText(summary.value);status.textContent='Скопировано. Вставьте в поле «Комментарий» формы.'}catch{summary.focus();summary.select();status.textContent='Скопируйте выделенный текст.'}};
 const alias={'estimate':'cost','documents':'docs','cases':'works','intro':'top','price-sheet':'cost','faq':'docs','process':'works','geo':'regions','geo-map':'regions'};
 const formAliases=['hero-file-form','hero-lead','photo-lead','photo-form','callback','callback-form','file-form','request'];
 function route(){let key=location.hash.slice(1);if(formAliases.includes(key))show(null);else if(alias[key])document.getElementById(alias[key])?.scrollIntoView()}
 addEventListener('hashchange',route);if(location.hash)setTimeout(route,100);
 const pins=[...document.querySelectorAll('[data-place]')],locations=[...document.querySelectorAll('#locations a')],quote=document.querySelector('#localQuote');
 if(pins.length&&locations.length&&quote){
 function mark(i){pins.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k))); locations.forEach((a,k)=>a.classList.toggle('chosen',k===i));const name=locations[i].firstChild.textContent.trim();quote.textContent='Расчёт · '+name;quote.href='/?region='+encodeURIComponent(name)+'#cost';quote.onclick=e=>{e.preventDefault();const city=document.querySelector('#city');city.value=name;city.dispatchEvent(new Event('input',{bubbles:true}));location.hash='cost'}}
 pins.forEach((b,i)=>b.onclick=()=>mark(i));const i=locations.findIndex(a=>a.firstChild.textContent.trim()===document.querySelector('#city')?.value);mark(Math.max(0,i))
 }
})();
