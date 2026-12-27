(()=>{
 const $=id=>document.getElementById(id);
 const form=$('quick-lead'),result=$('lead-result'),button=form.querySelector('button[type=submit]');
 let context={};
 const status=(s,error=false)=>{result.textContent=s;result.classList.toggle('error',error)};
 document.addEventListener('sr:request',e=>{
   context=e.detail;form.reset();button.disabled=false;
   $('lead-subject').value=(context.title||'Запрос КП')+' — Сбор Регион';
   $('lead-comment').value=context.summary||'';
   $('copy-calculation').hidden=!context.summary; $('copy-lead-status').textContent='';
   status('');
 });
 $('copy-lead-summary').onclick=async()=>{try{await navigator.clipboard.writeText(context.summary);$('copy-lead-status').textContent='Расчёт скопирован.'}catch{$('lead-comment').focus();$('lead-comment').select();$('copy-lead-status').textContent='Скопируйте выделенный текст.'}};
 form.addEventListener('submit',e=>{
   const f=$('lead-files').files[0];
   if(f&&(!f.size||f.size>10*1024*1024||!/[.](xlsx?|csv|docx?|odt|ods|pdf|png|jpe?g|heic|webp|txt)$/i.test(f.name))){
     e.preventDefault();status('Проверьте формат и размер файла (до 10 МБ). Крупные документы можно отправить по почте или в мессенджере.',true);return;
   }
   status('Передаём заявку почтовому сервису. При необходимости подтвердите, что вы не робот.');
 });
 const aliases=['hero-file-form','hero-lead','photo-lead','photo-form','callback','callback-form','file-form'];
 function handleHash(){
   if(aliases.includes(location.hash.slice(1))){document.querySelector('a[href="#request"][data-intent="'+(location.hash.includes('photo')?'photo':'files')+'"]')?.click()}
 }
 window.addEventListener('hashchange',handleHash);
 handleHash();
})();
