/* Эффекты 2026-12-05 (c): линия по шагам «Как мы работаем» и подсветка городов на карте.
   Без скрипта и при «уменьшить анимацию» страница выглядит как обычно (шаги и города сразу видны). */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- карта: города «загораются» по очереди, когда карта появилась на экране --- */
  function initMap(){
    var fig = document.getElementById('geo-map-fig');
    if(!fig || reduce || !('IntersectionObserver' in window)) return;
    fig.classList.add('map-armed');
    var io = new IntersectionObserver(function(en){
      if(en[0].isIntersecting){ fig.classList.add('map-on'); io.disconnect(); }
    }, {threshold:.35});
    io.observe(fig);
  }

  /* --- шаги: линия прорисовывается при прокрутке, номера подсвечиваются --- */
  function initSteps(){
    var ol = document.querySelector('#process .process-track');
    if(!ol) return;
    var steps = [].slice.call(ol.children);
    if(reduce){ steps.forEach(function(s){ s.classList.add('is-lit'); }); return; }
    var wrap = document.createElement('div'); wrap.className = 'steps-wrap';
    ol.parentNode.insertBefore(wrap, ol); wrap.appendChild(ol);
    var line = document.createElement('div'); line.className = 'steps-line'; line.setAttribute('aria-hidden','true');
    var fill = document.createElement('b'); line.appendChild(fill); wrap.insertBefore(line, ol);
    var dots = steps.map(function(){ var d=document.createElement('i'); d.className='steps-dot'; d.setAttribute('aria-hidden','true'); wrap.insertBefore(d, ol); return d; });
    document.documentElement.classList.add('fx-steps');
    var mode = 'h', geo = null;
    function layout(){
      var w = window.innerWidth; mode = w > 980 ? 'h' : (w <= 720 ? 'v' : 'n');
      wrap.setAttribute('data-mode', mode);
      var wr = wrap.getBoundingClientRect(); geo = {top: wr.top + window.scrollY, h: wr.height, pts: []};
      steps.forEach(function(s,i){
        var r = s.getBoundingClientRect(), x = r.left - wr.left + 22, y = r.top - wr.top + 22;
        if(mode==='h'){ dots[i].style.left = x+'px'; dots[i].style.top = '4px'; geo.pts.push({x:x,y:4}); }
        else if(mode==='v'){ dots[i].style.left = '8px'; dots[i].style.top = y+'px'; geo.pts.push({x:8,y:y}); }
        else { geo.pts.push({x:x,y:y}); }
      });
      var a = geo.pts[0], b = geo.pts[geo.pts.length-1];
      if(mode==='h'){ line.style.cssText = 'left:'+(a.x+6)+'px;top:10px;width:'+(b.x-a.x)+'px;height:3px'; }
      else if(mode==='v'){ line.style.cssText = 'left:13px;top:'+(a.y+6)+'px;width:3px;height:'+(b.y-a.y)+'px'; }
      update();
    }
    function update(){
      if(!geo) return; var vh = window.innerHeight, sy = window.scrollY, lit = 0;
      if(mode==='h'){
        var p = Math.max(0, Math.min(1, (vh*0.82 - (geo.top - sy)) / (vh*0.5)));
        fill.style.transform = 'scaleX('+p+')';
        steps.forEach(function(s,i){ var on = p >= i/(steps.length-1) - 0.001 && p > 0; s.classList.toggle('is-lit', on); dots[i].classList.toggle('is-lit', on); });
      } else if(mode==='v'){
        var yv = vh*0.66 - (geo.top - sy), a = geo.pts[0].y, b = geo.pts[geo.pts.length-1].y;
        var pv = Math.max(0, Math.min(1, (yv - a) / (b - a)));
        fill.style.transform = 'scaleY('+pv+')';
        steps.forEach(function(s,i){ var on = yv >= geo.pts[i].y; s.classList.toggle('is-lit', on); dots[i].classList.toggle('is-lit', on); });
      } else {
        steps.forEach(function(s,i){ var r = s.getBoundingClientRect(); s.classList.toggle('is-lit', r.top < vh*0.7); });
      }
    }
    var tick = false;
    window.addEventListener('scroll', function(){ if(tick) return; tick = true; requestAnimationFrame(function(){ tick=false; update(); }); }, {passive:true});
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();
  }

  function init(){ try{ initMap(); }catch(e){} try{ initSteps(); }catch(e){} }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
