(()=>{
 const card=document.querySelector('#contactPrompt');
 if(!card)return;
 const key='sbor_contact_prompt_dismissed_v1';
 let dismissed=false,elapsed=false;
 try{dismissed=sessionStorage.getItem(key)==='1'}catch{}
 const hide=()=>{card.hidden=true;dismissed=true;try{sessionStorage.setItem(key,'1')}catch{}};
 const maybeShow=()=>{
   if(!elapsed||dismissed||document.visibilityState==='hidden'||document.querySelector('dialog[open]'))return;
   const focused=document.activeElement;
   if(focused&&focused.matches('input,textarea,select,button,[contenteditable=true]'))return;
   card.hidden=false;
 };
 card.querySelector('.prompt-close').addEventListener('click',hide);
 // Choosing any request form or either channel ends the prompt for this visit.
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-request],.direct-contact a,.prompt-actions a,.footer-max,a[href^="mailto:"]'))hide();
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden)hide()});
 document.addEventListener('visibilitychange',maybeShow);
 document.addEventListener('focusout',()=>setTimeout(maybeShow,0));
 for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',maybeShow);
 setTimeout(()=>{elapsed=true;maybeShow()},12000);
})();
