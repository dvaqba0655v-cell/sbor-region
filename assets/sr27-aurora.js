(function(root){
  'use strict';
  const smooth=t=>t*t*(3-2*t);
  // Palette states are independent of document length and ordered by actual
  // section positions. Adding equipment in the calculator shifts the anchors.
  function paletteAt(y,stops){
    if(y<=stops[0][0])return stops[0].slice(1);
    for(let i=1;i<stops.length;i++){
      const a=stops[i-1],b=stops[i];
      if(y<=b[0]){
        const t=smooth(Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))));
        return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
      }
    }
    return stops[stops.length-1].slice(1);
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={paletteAt};return}
  const motion=matchMedia('screen and (prefers-reduced-motion:no-preference) and (update:fast)');
  let fields=[],frame=0,stops=[],observer=null,visibility=null,dirty=true;
  const hosts='body,.header,#intro,#estimate,.sum,#documents,.journey-panel,#regions,#contacts,.footer';
  const offset=id=>document.getElementById(id)?.getBoundingClientRect().top+window.scrollY||0;
  function measure(){
    const h=window.innerHeight;
    const max=Math.max(1,document.documentElement.scrollHeight-h);
    const first=Math.min(190,Math.max(100,h*.22),max);
    const desired=[
      [0,0,0],
      [first,.87,0],
      [offset('estimate')-h*.30,1,0],
      [offset('documents')-h*.52,.32,.82],
      [offset('cases')-h*.38,.10,1],
      [offset('regions')-h*.15,.65,.25],
      [max,0,0]
    ];
    // Strictly increasing stop positions prevent zero-division and make short
    // screens and dynamic document height changes safe.
    stops=[desired[0]];
    for(const entry of desired.slice(1)){
      const pos=Math.max(stops[stops.length-1][0],Math.min(max,entry[0]));
      if(pos>stops[stops.length-1][0])stops.push([pos,entry[1],entry[2]]);
      else if(entry===desired[desired.length-1]&&pos===max)stops[stops.length-1]=[pos,0,0];
    }
    dirty=false;
  }
  function paint(){
    frame=0;if(!fields.length)return;
    if(dirty)measure();
    const [blue,slate]=paletteAt(Math.max(0,window.scrollY),stops);
    const weights=[blue.toFixed(3),slate.toFixed(3)];
    for(const field of fields){
      if(!field.visible)continue;
      for(let i=0;i<2;i++)if(field.layers[i].style.opacity!==weights[i])field.layers[i].style.opacity=weights[i];
    }
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  const resize=()=>{dirty=true;schedule()};
  function teardown(){
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',resize);
    window.removeEventListener('pageshow',resize);
    observer?.disconnect();observer=null;visibility?.disconnect();visibility=null;
    if(frame)cancelAnimationFrame(frame);frame=0;
    for(const field of fields)for(const layer of field.layers)layer.remove();
    fields=[];
  }
  function setup(){
    teardown();if(!motion.matches)return;
    fields=Array.from(document.querySelectorAll(hosts),host=>{
      const layers=['blue','slate'].map(tone=>{
        const el=document.createElement('div');el.className='palette-field';el.dataset.tone=tone;el.setAttribute('aria-hidden','true');host.append(el);return el;
      });
      return {host,layers,visible:true};
    });
    if('IntersectionObserver' in window){
      visibility=new IntersectionObserver(entries=>{
        for(const entry of entries){
          const field=fields.find(f=>f.host===entry.target);if(field)field.visible=entry.isIntersecting;
        }
        schedule();
      },{rootMargin:'180px'});
      for(const field of fields)if(field.host!==document.body&&!field.host.classList.contains('header'))visibility.observe(field.host);
    }
    if('ResizeObserver' in window){observer=new ResizeObserver(resize);observer.observe(document.body)}
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',resize,{passive:true});
    window.addEventListener('pageshow',resize,{passive:true});
    resize();
  }
  setup();
  if(motion.addEventListener)motion.addEventListener('change',setup);
  else motion.addListener?.(setup);
})(typeof window!=='undefined'?window:globalThis);
