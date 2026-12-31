(()=>{
const one=s=>document.querySelector(s)
const picker=one('.picker'), pro=document.documentElement.dataset.design==='pro'
const extra=document.createElement('details')
extra.className='otherLooks'
extra.innerHTML='<summary>Ещё варианты</summary><div></div>'
for(const link of [...picker.children].slice(2))extra.lastChild.append(link)
picker.append(extra)
const previous=extra.querySelector('[aria-current]')
if(previous)extra.firstChild.textContent=previous.textContent
addEventListener('click',e=>{if(!extra.contains(e.target))extra.open=false})
addEventListener('keydown',e=>{if(e.key==='Escape'&&extra.open){extra.open=false;extra.firstChild.focus()}})
if(!pro)return
const top=one('.ringTop'),intro=one('.intro')
const sky=document.createElement('div')
sky.className='sky'
sky.setAttribute('aria-hidden','true')
const lines=Array.from({length:35},(_,i)=>'<path d="M-50 '+(540+i*12)+' C440 '+(860+i*6)+' 675 '+(50+i*14)+' 1000 '+(195+i*5)+' S1360 '+(240+i*7)+' 1550 '+(-180+12*i)+'"/>')
sky.innerHTML='<svg viewBox="0 0 1500 850" preserveAspectRatio="none">'+lines.join('')+'</svg>'
top.prepend(sky)
one('.intro h1').innerHTML='Списание<br>и утилизация<br><em>оргтехники<br>и автотранспорта</em>'
one('.intro p').innerHTML='<strong>Для предприятий и государственных учреждений</strong>Проведём техническую экспертизу, вывезем имущество и оформим полный комплект документов для списания и утилизации.'
one('.intro .green').innerHTML='Получить КП <svg><use href="#arrow"/></svg>'
one('.intro .btn').innerHTML='<svg><use href="#calc"/></svg>Рассчитать стоимость'
one('.assurances').firstElementChild.innerHTML='<i></i> КП за 6 часов'
one('.introArt').insertAdjacentHTML('beforebegin','<div class="ground" aria-hidden="true"></div>')
one('.directions a:first-child p').textContent='Компьютеры, принтеры, серверы и другая офисная техника.'
one('.directions a:nth-child(2) p').textContent='Легковые и грузовые автомобили. Стоимость по запросу.'
one('#works h2').innerHTML='Вывоз <em>на объектах</em>'
one('#services h2').innerHTML='От экспертизы до <em>акта утилизации</em>'
one('#docs h2').innerHTML='Для бухгалтерии <em>и закупок</em>'
one('#cost .panel').insertAdjacentHTML('afterbegin','<div class="estimateTitle"><svg><use href="#calc"/></svg> Предварительный расчёт</div>')
one('#cost .panel > p').textContent='Итоговую стоимость подтвердим в КП после проверки перечня и условий вывоза.'
one('.ringHeading').insertAdjacentHTML('beforebegin','<div class="proKicker">Направления работы</div>')
one('.ringHeading').innerHTML='Услуги <em>для организаций</em>'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let pending=false
function paint(){
 pending=false
 if(motion.matches)return
 const y=Math.min(1,scrollY/innerHeight)
 top.style.setProperty('--wash',String(y))
 const end=Math.max(1,document.body.scrollHeight-innerHeight)
 document.body.style.setProperty('--pass',String(Math.min(1,scrollY/end)))
}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(paint)}},{passive:true})
paint()
})()
