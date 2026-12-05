/* Лёгкие эффекты: плавное появление блоков, счётчик цифр. Без скрипта и при «уменьшить анимацию» всё видно сразу. */
(function(){
  if(!('IntersectionObserver' in window)) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function init(){
    var sel='.section-head,.doc-card,.svc-link,.benefit-card,.process-step,.service-card,.owner-card,.gallery-grid a,.article-cta-box,.hero-price,.dec-banner-inner,.review-card,.svc-photos figure';
    var vh=window.innerHeight, els=[].slice.call(document.querySelectorAll(sel)).filter(function(e){return !e.closest('[data-reveal]')&&!e.closest('[hidden]')});
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){var e=x.target;e.classList.remove('fx-pre');e.classList.add('fx-in');io.unobserve(e);setTimeout(function(){e.classList.remove('fx-in');e.style.removeProperty('--fx-d')},1200)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){
      var r=e.getBoundingClientRect(); if(r.top<vh*0.92&&r.bottom>0) return; // уже на экране — не трогаем
      var sib=e.parentElement?[].indexOf.call(e.parentElement.children,e):0;
      e.style.setProperty('--fx-d',Math.min(sib,5)*70+'ms'); e.classList.add('fx-pre'); io.observe(e);
    });
    // счётчик цифр в ценах
    document.querySelectorAll('.hero-price .val').forEach(function(v){
      var n=v.firstChild; while(n&&!(n.nodeType===3&&/\d/.test(n.nodeValue))) n=n.nextSibling; if(!n) return;
      var m=n.nodeValue.match(/^(.*?)(\d+)(.*)$/s); if(!m) return;
      var end=+m[2], sp=document.createElement('span'); sp.className='fx-num'; sp.textContent=m[2];
      var pre=document.createTextNode(m[1]), post=document.createTextNode(m[3]);
      v.insertBefore(pre,n); v.insertBefore(sp,n); v.insertBefore(post,n); v.removeChild(n);
      var cio=new IntersectionObserver(function(en){if(!en[0].isIntersecting) return; cio.disconnect();
        var t0=performance.now(),D=900; (function tick(t){var p=Math.min(1,(t-t0)/D),k=1-Math.pow(1-p,3); sp.textContent=Math.round(end*k); if(p<1) requestAnimationFrame(tick); else sp.textContent=end})(t0)},{threshold:.6});
      cio.observe(v);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
