(function(root){
 const products=[
 ['pc','Компьютеры, ноутбуки, моноблоки',200,110,50,true],
 ['printer','Принтеры, МФУ, копиры, плоттеры, сканеры',300,210,90,true],
 ['shredder','Шредеры, ламинаторы, брошюровщики',200,110,50,true],
 ['server','Серверы',200,110,50,true],
 ['network','Сетевое и телекоммуникационное оборудование',80,50,10,true],
 ['av','Проекторы и офисная электроника',80,50,10,true],
 ['ups','ИБП и свинцовые аккумуляторы',500,210,100,true],
 ['cartridge','Картриджи и тонеры в сборе',30,30,30,false],
 ['led','Светодиодные лампы',20,20,20,false],
 ['large','Крупногабаритная мебель',400,400,400,false],
 ['small','Мелкая мебель',200,200,200,false],
 ['spare','ЗИП без тонера',10,10,10,false],
 ['toner','ЗИП с тонером',50,50,50,false],
 ['cable','Кабель и медь',0,0,0,false],
 ['mercury','Ртутные / люминесцентные лампы',null,null,null,false],
 ['metal','Металл (доплата по договорённости)',null,null,null,false],
 ['monitor','Мониторы',null,null,null,true],
 ['other','Прочая техника и принадлежности',null,null,null,false]
 ];
 const count=(items,ids)=>items.reduce((sum,o)=>sum+(ids.includes(o.id)?o.qty:0),0);
 const MAX_QTY=999999, MAX_LINES=products.length;
 function calculate(items,expert,recycle,options={}){
  if(!Array.isArray(items)||!items.length||items.length>MAX_LINES||(!expert&&!recycle))throw new RangeError('Некорректный перечень');
  const merged=new Map(),ids=new Set(products.map(row=>row[0]));
  for(const entry of items){
   if(!entry||!ids.has(entry.id)||!Number.isSafeInteger(entry.qty)||entry.qty<1||entry.qty>MAX_QTY)throw new RangeError('Некорректное количество');
   const qty=(merged.get(entry.id)||0)+entry.qty;
   if(qty>MAX_QTY)throw new RangeError('Превышено количество категории');
   merged.set(entry.id,qty);
  }
  const list=products.filter(row=>merged.has(row[0])).map(row=>({id:row[0],name:row[1],qty:merged.get(row[0]),rates:row.slice(2,5),powered:row[5]}));
  const powered=list.filter(x=>x.powered).reduce((a,x)=>a+x.qty,0);
  const furniture=count(list,['large','small']);
  // UPS and standalone batteries share a price band; count them toward the furniture discount only after confirmation.
  const eligible=powered-(options.upsEligible?0:count(list,['ups']));
  const hasDiscount=eligible>=20&&furniture<=eligible&&furniture>0;
  const rows=[];let total=0,unknown=false;
  function add(row,label,rate,note){
   const sum=rate===null?null:row.qty*rate;
   if(sum===null)unknown=true;else total+=sum;
   rows.push({name:row.name+(label?' · '+label:''),qty:row.qty,rate,sum,note});
  }
  for(const row of list){
   if(expert&&row.powered) add(row,'экспертиза',200,'');
   else if(expert&&!recycle) add(row,'экспертиза',null,'По запросу');
   if(recycle){
    let rate=row.rates[row.qty<=4?0:row.qty<=10?1:2],note='';
    if(expert&&row.powered){rate=0;note='При заказе экспертизы';}
    else if(row.id==='cartridge'&&powered>0&&options.bundled===true){rate=0;note='В комплекте с электроникой';}
    else if(hasDiscount&&['large','small'].includes(row.id)){rate*=.5;note='Скидка на мебель 50%';}
    add(row,'утилизация',rate,note);
   }
  }
  return {rows,total,unknown,powered,eligible,hasDiscount};
 }
 const api={products,calculate,MAX_QTY,MAX_LINES};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SborTariff=api;
})(typeof window!=='undefined'?window:globalThis);
