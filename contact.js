(()=>{
 const card=document.querySelector('#contactPrompt');
 // The main page has an animated introduction followed by the service directions.
 // Keep the contact buttons on every page, but don't interrupt visitors in the introduction.
 const target=document.querySelector('#directions')||document.querySelector('.directions');
 if(!card||!target)return;
 const key='sbor_contact_prompt_dismissed_v1';
 let dismissed=false,reached=false,scheduled=false;
 try{dismissed=sessionStorage.getItem(key)==='1'}catch{}
 const hide=()=>{card.hidden=true;dismissed=true;try{sessionStorage.setItem(key,'1')}catch{}};
 const maybeShow=()=>{
   if(!reached||dismissed||document.visibilityState==='hidden'||document.querySelector('dialog[open]'))return;
   const focused=document.activeElement;
   if(focused&&focused.matches('input,textarea,select,button,[contenteditable=true]'))return;
   card.hidden=false;
 };
 const check=()=>{
   scheduled=false;
   if(dismissed||reached)return;
   const r=target.getBoundingClientRect();
   if(window.scrollY>0&&r.top<=window.innerHeight*.85&&r.bottom>0){
     reached=true;
     window.removeEventListener('scroll',queue);
     window.removeEventListener('resize',queue);
     maybeShow();
   }
 };
 const queue=()=>{if(!scheduled&&!dismissed&&!reached){scheduled=true;requestAnimationFrame(check)}};
 card.querySelector('.prompt-close').addEventListener('click',hide);
 // Choosing any request form or either channel ends the prompt for this visit.
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-request],.direct-contact a,.prompt-actions a,.footer-max,a[href^="mailto:"]'))hide();
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden)hide()});
 document.addEventListener('visibilitychange',()=>{queue();maybeShow()});
 document.addEventListener('focusout',()=>setTimeout(maybeShow,0));
 for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',maybeShow);
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue,{passive:true});
 queue();
})();
