(()=>{
 const get=s=>document.querySelector(s),look=document.documentElement.dataset.look
 const title=get('h1'),intro=get('.intro'),services=get('.directions'),panel=get('.priceArea')
 get('.picker [data-look="'+document.documentElement.dataset.design+'"]').setAttribute('aria-current','page')
 const region=new URLSearchParams(location.search).get('region')
 document.querySelectorAll('.picker a').forEach(a=>{let u=new URL(location.href);u.searchParams.set('design',a.dataset.look);u.hash='';a.href=u.href})
 if(look==='old'){
 get('.hero .wrap').append(...get('.priceArea .wrap').children);panel.remove()
 }else{
 get('header .dark').innerHTML='Оставить заявку <svg><use href="#arrow"/></svg>'
 get('.intro .green').innerHTML='Получить КП <svg><use href="#arrow"/></svg>'
 get('.tag').innerHTML='<svg viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2.6"/></svg>Самара и ещё 6 направлений'
 if(look==='ring'){
 title.innerHTML='Списание<br>и утилизация<br><em>техники</em>'
 get('.intro .green').innerHTML='Получить КП <svg><use href="#arrow"/></svg>'
 const art=get('.introArt')
 art.innerHTML='<div class="loadingScene"><img src="/collection.webp" alt="" width="1402" height="1122" fetchpriority="high"><span class="monitorGlass"></span></div>'
 const photo=art.querySelector('img')
 const glass=art.querySelector('.monitorGlass')
 function powerDown(){
   const reduced=matchMedia('(prefers-reduced-motion: reduce)')
   const finish=()=>{glass.classList.add('poweredDown');glass.style.removeProperty('opacity')}
   if(reduced.matches){setTimeout(finish,3000);return}
   // Anchor particles to the top vent of the monitor at every display size.
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=600
   canvas.className='monitorFx'
   const css=getComputedStyle(glass),scene=glass.parentElement
   const w=parseFloat(css.width),x=parseFloat(css.left)+w*.84,y=parseFloat(css.top)-w*.055
   const parent=scene.getBoundingClientRect()
   if(!parent.width||!w){setTimeout(finish,3000);return}
   canvas.style.width=260*w/parent.width+'%'
   canvas.style.left=100*(x-1.3*w)/parent.width+'%'
   canvas.style.top=100*(y-1.85*w)/parent.height+'%'
   const ctx=canvas.getContext('2d')
   if(!ctx){setTimeout(finish,3000);return}
   scene.append(canvas)
   ctx.scale(600/260,600/260)
   ctx.translate(130,185)
   const sparks=Array.from({length:29},(_,i)=>{
     const angle=-(.22+Math.random()*2.68),speed=80+Math.random()*225
     return {delay:Math.random()*.14+(i%3===0 ? .14 : 0),vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.17+Math.random()*.28}
   })
   const fog=Array.from({length:95},(_,i)=>({delay:i*.022,phase:Math.random()*6.28,drift:Math.random()-.5,life:1.55+Math.random()*.85}))
   function glow(x,y,r,center,edge){
     const g=ctx.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,center);g.addColorStop(.46,edge);g.addColorStop(1,'transparent')
     ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
   }
   const frames=[[0,0],[.12,.68],[.26,.1],[.55,.04],[.66,.86],[.8,.18],[1,.12],[1.14,1]]
   function draw(now){
     const s=(now-begin)/1000,t=s-1
     if(reduced.matches||t>4.9){finish();canvas.remove();return}
     if(s<1.14){
       const i=frames.findIndex(f=>f[0]>s)
       if(i>0){
         const [a,v]=frames[i-1],[b,z]=frames[i]
         glass.style.opacity=v+(z-v)*(s-a)/(b-a)
       }
     }else if(!glass.classList.contains('poweredDown'))finish()
     ctx.clearRect(-130,-185,260,260)
     if(t>0&&t<.8){
       ctx.lineCap='round'
       if(t<.32){
         ctx.globalAlpha=Math.min(1,(.32-t)*6)
         glow(0,0,20,'#fffbea','#ffa72ba0')
       }
       for(const p of sparks){
         const age=t-p.delay
         if(age<0||age>p.life)continue
         const X=p.vx*age,Y=p.vy*age+300*age*age
         ctx.globalAlpha=1-(age/p.life)**2
         ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-p.vx*.028,Y-(p.vy+600*age)*.028)
         ctx.lineWidth=2.2;ctx.strokeStyle='#ff8b16';ctx.stroke()
         ctx.lineWidth=.92;ctx.strokeStyle='#fffeed';ctx.stroke()
       }
     }
     if(t>.18)for(const p of fog){
       const age=t-.18-p.delay,k=age/p.life
       if(k<=0||k>=1)continue
       const x=age*(9+p.drift*13)+Math.sin(4*age+2*t)*Math.min(7,age*10)+Math.cos(p.phase+age*3)*(1+age*4)
       const y=-age*54+Math.sin(p.phase+age*2)*4
       ctx.globalAlpha=.16*Math.sin(Math.PI*Math.sqrt(k))*Math.min(1,(2.3-p.delay)*1.3)
       glow(x,y,5+k*26,'#24292c','#52585b96')
     }
     ctx.globalAlpha=1
     requestAnimationFrame(draw)
   }
   let begin
   setTimeout(()=>{begin=performance.now();requestAnimationFrame(draw)},3000)
 }
 function startMonitor(){
   if(!photo.naturalWidth)return
   if(!('IntersectionObserver' in window)){powerDown();return}
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(entry.intersectionRatio>=0.5){
         observer.disconnect()
         powerDown()
         break
       }
     }
   },{threshold:0.5})
   observer.observe(glass)
 }
 if(photo.complete)startMonitor()
 else photo.addEventListener('load',startMonitor,{once:true})
 get('.hero .wrap').append(get('.introArt'))
 get('.heroIndex div').innerHTML='<span>КП за 6 часов</span><span>44-ФЗ и 223-ФЗ</span><span>ЭДО</span>'
 intro.append(get('.heroIndex div'))
 intro.lastChild.className='assurances'
 const top=document.createElement('div')
 top.className='ringTop'
 get('.hero').before(top)
 top.append(get('.hero'),panel)
 services.insertAdjacentHTML('beforebegin','<h2 class="ringHeading">Выберите <em>услугу</em></h2>')
 get('.intro p').textContent='Для предприятий и госучреждений. Проведём экспертизу, вывезем оргтехнику и транспорт, подготовим документы для бухгалтерии.'
 get('.assurances').innerHTML='<span>КП за 6 часов</span><a href="#docs">44-ФЗ и 223-ФЗ</a><a href="/samples.html" target="_blank" rel="noopener">Образцы актов ↗</a>'
 get('.ringHeading').innerHTML='Наши <em>услуги</em>'
 get('nav a[href="#services"]').href='#directions'
 get('.ringHeading').id='directions'
 get('#services h2').textContent='От экспертизы до акта утилизации'
 get('#services label').textContent='Состав работ'
 get('#cost h2').innerHTML='Рассчитайте <em>стоимость</em>'
 get('#cost label').textContent='Калькулятор'
 get('#cost p').textContent='Укажите, что и в каком количестве нужно вывезти. Можно добавить несколько категорий. Стоимость работ с автомобилями уточним по заявке.'
 get('#cost details').insertAdjacentHTML('beforebegin','<a class="quoteList" href="/assets/sr27-perechen.xlsx"><svg><use href="#doc"/></svg> Скачать форму перечня <span>Excel ↓</span></a>')
 get('#cost .panel .actions button:last-child').textContent='Печать / PDF'
 get('#docs h2').innerHTML='Документы для <em>бухгалтерии</em>'
 get('#docs label').textContent='Закупки и отчётность'
 get('#docs p').textContent='До подписания договора согласуем состав комплекта. Передадим документы через ЭДО или на бумаге. В образцах использованы условные данные.'
 const samples=document.createElement('a')
 samples.href='/samples.html'
 get('#docs .green').before(samples)
 samples.className='sampleBtn'
 samples.textContent='Все образцы актов ↗'
 get('#docs > div:last-child').append(get('.partner'))
 get('#docs .green').insertAdjacentHTML('beforebegin','<div class="terms"><span>44-ФЗ</span><span>223-ФЗ</span><span>ЭДО</span></div>')
 get('#works h2').textContent='Как проходит вывоз'
 get('#works label').textContent='Фотографии с объектов'
 get('.steps').insertAdjacentHTML('beforebegin','<h3 class="planTitle">Порядок работы</h3>')
 get('footer h2').innerHTML='Пришлите перечень<br> <em>для расчёта</em>'
 get('footer p').textContent='На связи Александр, руководитель направления'
 get('footer .actions').before(get('footer p'))
 get('.rates a:last-child strong').textContent='Включены'
 }
 if(look==='volga'){
 title.innerHTML='Списание и<br>утилизация <em>техники</em>'
 get('.intro p').textContent='Вывозим оргтехнику и автотранспорт, проводим экспертизу и оформляем документы для организаций.'
 get('.heroIndex div').innerHTML='КП за 6 часов <i></i> 44-ФЗ и 223-ФЗ <i></i> ЭДО'
 }
 if(look==='tech'){
 title.innerHTML='Списание<br>и утилизация<br><em>техники<span>.</span></em>'
 get('.intro p').textContent='От экспертизы до акта утилизации. Работаем с оргтехникой и автотранспортом предприятий и госучреждений.'
 get('.intro .green').innerHTML='Получить КП за 6 часов <svg><use href="#arrow"/></svg>'
 get('.intro .btn').textContent='Рассчитать стоимость'
 get('.rates a:last-child strong').textContent='Включены'
 }
 if(look==='pop'){
 title.innerHTML='Что нужно <em>списать?</em>'
 get('.intro p').textContent='Помогаем организациям списать и утилизировать имущество. Готовим КП за 6 часов.'
 get('.hero .wrap').append(services)
 const labels=['Оргтехника','Автотранспорт','Паспорта отходов']
 const prices=['Утилизация от 15 ₽','По индивидуальному расчёту','Для отходов I–IV классов']
 services.querySelectorAll('a').forEach((a,i)=>{
 a.querySelector('img').src='/pop'+i+'.webp';a.querySelector('img').loading='eager'
 a.querySelector('h3').innerHTML=labels[i]+' <span>↗</span>'
 a.querySelector('p').textContent=prices[i]
 })
 }
 }
 const scroll=()=>document.body.classList.toggle('beyond',window.scrollY>Math.max(125,get('.hero').offsetHeight*.53))
 scroll();window.addEventListener('scroll',scroll,{passive:true})
})()
