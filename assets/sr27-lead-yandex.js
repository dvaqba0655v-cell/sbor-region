(()=>{
 const $=id=>document.getElementById(id);
 const frame=$('lead-yandex'), field=$('lead-context'), note=$('copy-lead-status');
 document.addEventListener('sr:request',e=>{
   const context=e.detail||{};
   if(!frame.getAttribute('src')) frame.setAttribute('src',frame.dataset.src);
   const parts=[];
   if(context.type!=='purchase') parts.push(context.title||'Запрос КП');
   if(context.summary) parts.push(context.summary);
   if(context.region&&!context.summary) parts.push('Регион — '+context.region);
   field.value=parts.join('\n');
   $('copy-calculation').hidden=!field.value;
   note.textContent=field.value?'Скопируйте данные и вставьте в поле «Комментарий» формы.':'';
 });
 $('copy-lead-summary').onclick=async()=>{
   try{await navigator.clipboard.writeText(field.value);note.textContent='Скопировано. Вставьте в поле «Комментарий» формы.'}
   catch{field.focus();field.select();note.textContent='Скопируйте выделенный текст и вставьте в комментарий.'}
 };
 const aliases=['hero-file-form','hero-lead','photo-lead','photo-form','callback','callback-form','file-form'];
 function handleHash(){
   if(aliases.includes(location.hash.slice(1))) document.querySelector('a[href="#request"][data-intent="'+(location.hash.includes('photo')?'photo':'files')+'"]')?.click();
 }
 window.addEventListener('hashchange',handleHash);
 handleHash();
})();