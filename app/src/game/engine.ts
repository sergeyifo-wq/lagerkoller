/* Kipferl & Co. – deterministic, dependency-free simulation.
   All prices, windows and demand scenarios are original practice assumptions.
   Quantities are integer pieces or kg, financial ledger lines are rounded to cents.
   Campaign i=0 is the sandbox. Never trust values in a browser import. */

export const MISSIONS = [
  { title: 'Freies Spiel', chapter: 10, days: 7, tag: 'Eine Woche in Wien', place: 'Backstube', aim: 'Halte eine ganze Woche durch. Deine Entscheidungen heute verändern die Nachfrage von morgen.' },
  { title: 'Montagmorgen in Favoriten', chapter: 3, days: 3, tag: 'Produktionsengpass', place: 'Backstube', aim: 'Finde den Engpass, decke die Bestellungen und vermeide teuren Überschuss.' },
  { title: 'Das Mehl-Fiasko', chapter: 15, days: 4, tag: 'Nettobedarf', place: 'Mühle', aim: 'Kaufe rechtzeitig ein. Jede Anfahrt kostet, jeder Sack im Lager auch.' },
  { title: 'Die Kipferl-Panik', chapter: 7, days: 5, tag: 'Bullwhip-Effekt', place: 'Mühle', aim: 'Glätte die Bestellungen bei der Mühle, ohne dass den Gästen das Frühstück ausgeht.' },
  { title: 'Ein Lager oder fünf?', chapter: 13, days: 3, tag: 'Netzwerkplanung', place: 'Depot', aim: 'Plane für drei Gebiete die Zahl der Lager. Halte die Lieferzeiten und das Kostenlimit ein.' },
  { title: 'Der grantige Kaffeehausbesitzer', chapter: 12, days: 3, tag: 'Lieferservice', place: 'Café', aim: 'Wähle die Reihenfolge der Tour und entscheide, wann ein zweiter Wagen wirklich nötig ist.' },
  { title: 'Marille oder Nuss?', chapter: 14, days: 4, tag: 'Postponement', place: 'Backstube', aim: 'Entscheide, welche Kipferl du erst nach der Bestellung füllst. Die Sorten wechseln täglich.' },
  { title: 'Die zweite Backstube', chapter: 15, days: 4, tag: 'Make or Buy', place: 'Markt', aim: 'Vergleiche Eigenfertigung und Zukauf. Prüfe vor jedem Auftrag auch die Kapazitäten.' },
  { title: 'Mission Gewinnzone', chapter: 5, days: 3, tag: 'DuPont-ROI', place: 'Depot', aim: 'Wähle Anlage und Losgröße so, dass neben dem Gewinn auch die Kapitalrendite stimmt.' },
] as const
export type Id = 0|1|2|3|4|5|6|7|8
export const campaign:Id[]=[1,2,3,4,5,6,7,8]
export const isId=(n:unknown):n is Id => typeof n==='number' && Number.isInteger(n) && n>=0 && n<=8
export type Plan={a:number, b:number, c:number, d:number, e:number}
export type Key=keyof Plan
export type Run={id:Id,seed:number,turns:Plan[],draft:Plan,report:boolean}
export type Save={v:1,current:Id,runs:Partial<Record<Id,Run>>,sound:boolean,still:boolean,stars:Partial<Record<Id,number>>}
export type Line=[label:string, amount:number]
export type Note=[label:string, value:string]
export type Point='mill'|'bakery'|'depot'|'cafe'|'market'
export type Option={label:string,note:string}
export type Field={
 key:Key; label:string; point:Point;
 /** Only one of options or limits is set. */
 choices?:Option[]; limits?:[min:number,max:number,step:number]; unit?:string; hint?:string
}
export type Goal={label:string, value:string,target:string, met:boolean,progress:number}
export type Review={
 order:number; made:number; sold:number; revenue:number; expenses:Line[]; cost:number; profit:number; capital:number;
 timeOK:boolean; onTime:number; locations:number;
 stock:number; supply:number; waste:number; overhead:number; extra:number; 
 notes:Note[]; lesson:string; reasoning:string; success:boolean
}
export type Street={name:string;value:string;about:string}
export type Bar={name:string;amount:number;text:string;from?:number;limit?:number}
export type Plot={title:string;rows:Bar[];note:string}
export type Costs={fixed:number;variable:number;price:number;internal:number;external:number}
export type Decision={
 title:string; story:string; hint:string; natural:Point; fields:Field[]; action:string;
 facts:Note[]; forecast:string;
 formula:string; method:string; routes:'direct'|'cafe'|'market'|'depots'; 
 pins:Record<Point,Street>
 vehicle?:'bike'|'express'; event?:'rain'|'detour'; plot?:Plot; costs?:Costs
}
export type Report={data:Review;ui:Decision}
export type Model={
 rounds:Report[], view:Report, review:boolean, end:boolean, won:boolean, score:number, goals:Goal[], capital:number, profit:number, sales:number, cover:number, supplies:number
}
export const money2=(n:number)=>Math.round((n+Number.EPSILON)*100)/100
const nf=[0,1,2,3,4].map(n=>new Intl.NumberFormat('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n}))
export const fmt=(n:number, decimals=0)=>nf[decimals].format(n)
export const euros=(n:number)=>fmt(n,Number.isInteger(n)?0:2)+' €'
export const pct=(n:number)=>fmt(n,Number.isInteger(money2(n))?0:2)+' %'
export const pieces=(n:number)=>fmt(n)+' Stück'
export const kilo=(n:number)=>fmt(n)+' kg'
export const minute=(n:number)=>fmt(n,Number.isInteger(n)?0:1)+' min'
const bars=(names:string[],values:number[],display:(n:number)=>string,limit?:number):Bar[]=>
 values.map((amount,i)=>({name:names[i],amount,text:display(amount),limit}))
export const sum=(nums:number[])=>nums.reduce((a,b)=>a+b,0)
export const clamp=(n:number,lo:number,hi:number)=>Math.min(Math.max(n,lo),hi)
const num=(n:unknown,lo:number,hi:number,step=1,init=lo)=>typeof n==='number'&&Number.isFinite(n)?clamp(Math.round(n/step)*step,lo,hi):init
export const calcVariance=(list:number[])=>{
 if(!list.length)return 0
 const mean=sum(list)/list.length
 return sum(list.map(n=>(n-mean)**2))/list.length
}
export function ripple(reviews:Review[]){
 const d=calcVariance(reviews.map(r=>r.order/10))
 return d>0 ? calcVariance(reviews.map(r=>r.supply))/d : null
}
const base=():Plan=>({a:0,b:0,c:0,d:0,e:0})
const rand=(seed:number,key:number)=>{
 let n=(seed^Math.imul(key+47,0x9E3779B1))|0
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
const turn=(id:Id,day:number,seed:number)=>id===0?day:(day+(seed%MISSIONS[id].days))%MISSIONS[id].days
const panic=[10,12,9,13,11]
const hype=[16,7,18,8,11]
const flour=[10,15,7,13]
const orders6=[120,140,160,140]
const forecast6=[60,70,90,70]
const flex6=[20,40,40,20]
const supplierD=[60,140,210,120]
const toOption=([label,note]:string[])=>({label,note})
const offer=(point:Point,key:Key,label:string,choices:string[][],hint?:string):Field=>({point,key,label,choices:choices.map(toOption),hint})
const scale=(point:Point,key:Key,label:string,unit:string,max:number,step=1,min=0,hint?:string):Field=>({point,key,label,limits:[min,max,step],unit,hint})
const capOffer=(point:Point,n:number)=>scale(point,'a','Backplan','Stk.',n,10)
const starved=(items:Review[])=>items.length>0&&money2(250+sum(items.map(r=>r.profit)))<0
const isEnd=(id:Id,rs:Review[])=>rs.length>=MISSIONS[id].days||(id===0&&starved(rs))

export function startPlan(id:Id,day:number,seed:number,last?:Plan):Plan{
 const i=turn(id,day,seed)
 const p=base()
 switch(id){
  case 0:p.a=day===6?0:13;p.b=0;p.c=1;p.d=1;p.e=0;break
  case 1:p.a=100;break
  case 2:p.a=0;break
  case 3:p.a=hype[i];p.b=last?.b??0;break
  case 4:p.a=1;break
  case 6:p.a=forecast6[i];break
  case 7:p.a=0;break
 }
 return p
}
export function normalize(id:Id,day:number,seed:number,raw:unknown,last?:Plan):Plan{
 const init=startPlan(id,day,seed,last)
 if(!raw||typeof raw!=='object')return init
 const r=raw as Record<string,unknown>,i=turn(id,day,seed),p=base()
 const field=(k:Key,hi:number,s=1,lo=0)=>num(r[k],lo,hi,s,init[k])
 switch(id){
  case 0:p.a=day>=6?0:field('a',24);p.b=field('b',20);p.c=field('c',2);p.d=field('d',5,1,1);p.e=field('e',1);break
  case 1:p.a=field('a',180,10);p.b=field('b',3);break
  case 2:p.a=day>=3?0:field('a',24);p.b=field('b',18);break
  case 3:p.a=field('a',20);p.b=last?.b===1?1:field('b',1);break
  case 4:p.a=field('a',5,1,1);p.b=field('b',1);break
  case 5:p.a=field('a',2);p.b=field('b',1);break
  case 6:p.b=field('b',3);p.a=field('a',orders6[i]-p.b*40,10);break
  case 7:p.b=i===2?field('b',1):0;p.a=field('a',Math.min(supplierD[i],[150,150,150,120][i]+90*p.b),10);break
  case 8:p.a=field('a',2);p.b=field('b',1);break
 }
 return p
}
export const createRun=(id:Id,seed=0):Run=>({id,seed,turns:[],draft:startPlan(id,0,seed),report:false})
export const newSeed=()=>Math.floor(Math.random()*9_999_998)+1
export const fromHash=(hash:string):Id|undefined=>{
 if(hash==='#frei')return 0
 const match=/^#mission\/([1-8])$/.exec(hash)
 return match?Number(match[1]) as Id:undefined
}
export const playSeed=(id:Id)=>id===0?newSeed():0
export function readGame(input:unknown):Save{
 const result:Save={v:1,current:1,runs:{},stars:{},sound:true,still:false}
 if(typeof input!=='object'||!input||!('v' in input)||input.v!==1) return result
 const r=input as Record<string,unknown>
 if(isId(r.current))result.current=r.current
 if(typeof r.sound==='boolean')result.sound=r.sound
 if(typeof r.still==='boolean')result.still=r.still
 for(const id of [0 as Id,...campaign]){
  if(typeof r.stars==='object'&&r.stars){
   const points=num((r.stars as Record<string,unknown>)[id],0,3)
   if(points)result.stars[id]=points
  }
  if(!r.runs||typeof r.runs!=='object')continue
  const rr=(r.runs as Record<string,unknown>)[id]
  if(!rr||typeof rr!=='object')continue
  const val=rr as Record<string,unknown>
  if(val.id!==id||!Array.isArray(val.turns))continue
  const seed=num(val.seed,0,9_999_999)
  const run=createRun(id,seed)
  const ledger:Review[]=[]
  for(const entry of val.turns.slice(0,MISSIONS[id].days)){
   if(isEnd(id,ledger))break
   const plan=normalize(id,run.turns.length,seed,entry,run.turns.at(-1))
   ledger.push(evaluate(id,seed,ledger,plan,run.turns.at(-1)).data)
   run.turns.push(plan)
  }
  run.report=run.turns.length>0&&(isEnd(id,ledger)||val.report===true)
  run.draft=run.report?run.turns.at(-1)!:normalize(id,run.turns.length,seed,val.draft,run.turns.at(-1))
  result.runs[id]=run
 }
 return result
}
export function update(run:Run,key:Key,value:number):Run{
 if(run.report)return run
 if(run.id===3&&key==='b'&&run.draft.b===1)return run
 const r={...run.draft,[key]:value}
 // Preserve the planned split of the two flavours when offering more generic pieces.
 if(run.id===6&&key==='b'){
  const n=orders6[turn(6,run.turns.length,run.seed)]
  const old=n-run.draft.b*40
  r.a=Math.round((n-value*40)*(old?run.draft.a/old:.5)/10)*10
 }
 return {...run,draft:normalize(run.id,run.turns.length,run.seed,r,run.turns.at(-1))}
}
export function dispatch(run:Run):Run{
 if(run.report||run.turns.length>=MISSIONS[run.id].days)return run
 return {...run,turns:[...run.turns,run.draft],report:true}
}
export function proceed(run:Run):Run{
 if(!run.report||run.turns.length>=MISSIONS[run.id].days||model(run).end)return run
 return {...run,draft:startPlan(run.id,run.turns.length,run.seed,run.turns.at(-1)),report:false}
}
export function stockSource(day:number,seed:number){
 return (9+rand(seed,day*9+1)%9)
}
function factStreet(name:string,value:string,about:string):Street{return{name,value,about}}
function allocate():Report{
 return {data:{order:0,made:0,sold:0,revenue:0,expenses:[],cost:0,profit:0,capital:0,timeOK:true,onTime:0,locations:1,stock:0,supply:0,waste:0,overhead:0,extra:0,notes:[],lesson:'',reasoning:'',success:false},
 ui:{title:'',story:'',hint:'',natural:'bakery',fields:[],action:'Liefern',facts:[],forecast:'',formula:'',method:'',routes:'direct',pins:{
 mill:factStreet('Mühle','Mehl','Von hier kommt das Mehl in die Backstube.'),
 bakery:factStreet('Backstube','Produktion','Hier wird geformt, gebacken und verpackt.'),
 depot:factStreet('Depot','Umschlag','Eine zusätzliche Stufe kann Wege verkürzen und bindet Lagerkapital.'),
 cafe:factStreet('Café','Bestellung','Eine fixe Zusage macht den Lieferservice messbar.'),
 market:factStreet('Markt','Verkauf','An der Kassa trifft die Prognose auf die Nachfrage.')
 }}}
}
function amounts(r:Review,order:number,made:number,sold=Math.min(made,order),sales=sold*2){
 r.order=order;r.made=made;r.sold=sold;r.revenue=money2(sales);r.waste=made-sold;r.onTime=sold
}
export function evaluate(id:Id,seed:number,past:Review[],plan:Plan,previousPlan?:Plan):Report{
 const j=past.length,i=turn(id,j,seed),last=past.at(-1),{a,b,c,d,e}=plan
 const out=allocate(),{data:r,ui:u}=out, pins=u.pins
 const charge=(name:string,x:number)=>{if(x>0)r.expenses.push([name,money2(x)])}
 switch(id){
  case 1:{
   const demand=[120,140,130][i], flourCap=[150,150,90][i]+(b===3?50:0), hand=[90,160,140][i]+(b===1?50:0), oven=[130,100,150][i]+(b===2?50:0)
   const capacity=Math.min(flourCap,hand,oven)
   const neck=capacity===hand?'Formen':capacity===oven?'Ofen':'Mehl'
   const extra=[0,18,24,14][b]
   amounts(r,demand,Math.min(a,capacity))
   charge('Grundschicht',65)
   charge('Zutaten und Energie · 0,80 € je Stück',.8*r.made)
   charge(['','Aushilfe','Zusatzofen','Eilmehl'][b],extra)
   u.title=['Der Frühzug ist voll.','Ein Ofen macht Pause.','Im Mehlsilo hallt es.'][i]
   u.story='Wien bestellt '+pieces(demand)+'. Du kannst heute eine Station um 50 Stück verstärken.'
   u.hint=[
    'Die kleinste Kapazität bremst alle. Verstärke sie und passe den Backplan an. Reste werden alt.',
    'Eine Aushilfe kann Teig formen, aber keinen Ofen ersetzen. Vergleiche den Auftrag mit jeder Station.',
    'Leere Mehlsäcke backen schlecht. Prüfe, wie viel ein Zusatz an der langsamsten Station wirklich bringt.'
   ][i]
   u.fields=[offer('bakery','b','Zusatz für heute', [
    ['Keiner','0 €'],['Formen','+18 €'],['Ofen','+24 €'],['Mehl','+14 €']
   ]),capOffer('bakery',180)]
   u.facts=[['Mehl',pieces(flourCap)],['Formen',pieces(hand)],['Ofen',pieces(oven)]]
   u.plot={title:'Welche Station begrenzt den Auftrag?',rows:bars(['Mehl','Formen','Ofen','Backplan'],[flourCap,hand,oven,a],pieces,demand),note:'Der Strich steht für den Auftrag über '+pieces(demand)+'. Der kürzeste Balken bestimmt die heutige Produktionsmenge.'}
   u.action='Backen & ausliefern'
   u.forecast='Aus dem Ofen kommen '+pieces(r.made)+'.'
   u.formula='Ausstoß = Minimum aus Plan, Mehl, Formen und Ofen'
   u.method='1 kg Mehl reicht für zehn Stück. Die Grundschicht kostet 65 €, jedes gebackene Stück 0,80 €. Verkauft wird für 2 € je Stück, höchstens bis zur Bestellung. Ein Zusatz gilt nur für diesen Tag.'
   r.success=r.sold===demand&&r.waste===0
   r.notes=[['Auftrag',pieces(demand)],['Kapazität',pieces(capacity)],['Gebäck übrig',pieces(r.waste)]]
   r.reasoning='Minimum aus '+[a,flourCap,hand,oven].join(', ')+' = '+pieces(r.made)+'. Davon gehen '+pieces(r.sold)+' über die Theke.'
   r.lesson=r.sold<demand
    ?a<capacity?'Dein Backplan lag unter der möglichen Leistung. Die freie Kapazität hätte für weitere Kipferl gereicht.':'Engpass bei „'+neck+'“. Mehr Leistung an den anderen Stationen hilft erst, wenn dieser Engpass fällt.'
    :r.waste?'Mehr gebacken als verkauft. Der zusätzliche Output kostet '+euros(money2(.8*r.waste))+' und bringt keinen Erlös.':'Genau die bestellte Menge verkauft. Auch bei voller Lieferung lohnt sich die Frage, was der letzte Kapazitätsschub gekostet hat.'
   pins.mill.value=kilo(flourCap/10);pins.bakery.value=pieces(r.made)
   pins.mill.about='Die Mühle hat Mehl für '+pieces(flourCap)+' bereitgestellt. Mit Eilmehl erhöht sich die Grundmenge um 5 kg.'
   pins.bakery.about='Der Ofen schafft '+pieces(oven)+', die Teigstation formt '+pieces(hand)+'. Dein Plan ist eine zusätzliche Obergrenze.'
   break
  }
  case 2:{
   const demand=flour[i],stock=last?.stock??flour[turn(2,0,seed)]
   const future=j<3?flour[turn(2,j+1,seed)]:0, after=j<2?flour[turn(2,j+2,seed)]:0
   const used=Math.min(demand,stock+b),left=stock+b-used
   amounts(r,demand*10,used*10)
   r.stock=left+a;r.supply=a;r.overhead=(a?12:0)+4*b+1.5*left
   charge('Grundschicht',65)
   charge('Verbrauch · 0,80 € je Stück inkl. Mehl',.8*r.made)
   charge('Anfahrt der Mühle',a?12:0)
   charge('Eilzuschlag',4*b)
   charge('Lagerung von Restmehl',1.5*left)
   u.natural='mill';u.title=['Die Mühle fährt über Nacht.','Das Lager schläft nie.','Zwei Tage, eine Rechnung.','Letzter Backtag.'][j]
   u.story=j===3?'Nur noch der heutige Bedarf zählt. Restmehl kostet zum Abschluss genauso viel wie über Nacht.':'Plane die Anlieferung für morgen.'+(after?' Übermorgen brauchst du '+kilo(after)+'.':' Morgen ist der letzte Backtag.')
   u.hint='1 kg reicht für 10 Kipferl. Jede reguläre Fahrt kostet 12 €. Eilmehl kostet 4 € extra je kg. Rest vor Zugang kostet 1,50 € je kg.'
   u.facts=[['Vorrat',kilo(stock)],['Heute nötig',kilo(demand)],['Morgen nötig',j<3?kilo(future):'–']]
   u.plot={title:'So ändert sich dein Vorrat',rows:[
    ...bars(['Vorrat inkl. Eilmehl'],[stock+b],kilo,demand),
    ...bars(['Nach dem Backen'],[left],kilo),
    ...bars([j<3?'Morgen nach Zugang':'Endbestand'],[r.stock],kilo,j<3?future:2)
   ],note:'Die Striche zeigen den jeweiligen Tagesbedarf.'+(j<3?' Nur der Rest nach dem Backen verursacht Lagerkosten.':' Die letzte Markierung ist das Restlimit.')}
   u.fields=[scale('mill','b','Eilmehl für heute','kg',18)]
   if(j<3)u.fields.push(scale('mill','a','Reguläre Lieferung morgen','kg',24))
   u.forecast=(j===3?'Endbestand ':'Morgen früh ')+kilo(r.stock)+' · Zusatzkosten '+euros(r.overhead)
   u.action=j===3?'Woche abschließen':'Dispo bestätigen'
   u.formula='Nettobedarf morgen = max(0, Bedarf morgen − Rest heute)'
   u.method='Die Mühle liefert vor dem nächsten Backen. Ein früher Sammelkauf spart eine Fahrt, verursacht aber Lagerkosten. Das normale Mehl kostet 2 €/kg und wird erst bei Verbrauch gebucht. Plus 0,60 € je gebackenem Stück für den Rest und 65 € je Tag. Verkauf zu 2 €/Stück. Unbediente Gäste kommen an diesem Tag nicht wieder.'
   r.success=r.sold===r.order&&(j===3?r.stock<=2:r.stock>=future)
   r.notes=[['Verbraucht',kilo(used)],['Rest heute',kilo(left)],[j===3?'Am Ende':'Morgen da',kilo(r.stock)]]
   r.reasoning=kilo(stock)+' + '+kilo(b)+' Eilmehl − '+kilo(used)+' Verbrauch = '+kilo(left)+' Rest. Mit '+kilo(a)+' Zugang ergibt das '+kilo(r.stock)+'.'
   r.lesson=used<demand?'Einkauf und Verbrauch fallen zeitlich auseinander. Eine Bestellung heute schließt die heutige Lücke nicht mehr.'
    :j===3?'Ein voller Speicher am Ende bindet Kapital, ohne Aufträge zu bedienen. Auch die letzte Lieferung muss zum Bedarf passen.'
    :r.stock<future?'Morgen fehlen '+kilo(future-r.stock)+'. Du kannst die Lücke noch mit Eilmehl schließen.':'Der Bedarf von morgen ist gedeckt. Eine Fahrt für 12 € lohnt sich im Vergleich zur Lagerung von mehr als 8 kg für eine Nacht.'
   pins.mill.value='+'+kilo(a);pins.depot.value=kilo(stock);pins.bakery.value=kilo(demand)
   pins.depot.about='Vor der Lieferung warten '+kilo(left)+' im Lager. Jede weitere Nacht kostet je Kilogramm 1,50 €.'
   break
  }
  case 3:{
   const demand=panic[i],stock=last?.stock??13
   const next=panic[turn(3,j+1,seed)]
   const cost=b===1&&!previousPlan?.b?8:0
   const used=Math.min(stock,demand),left=stock-used
   amounts(r,demand*10,used*10)
   r.stock=left+a;r.supply=a;r.overhead=cost+left*1.5
   charge('Backen und Mehl',.8*r.made)
   charge('Grundschicht',65)
   charge('Kassenverbund · einmalig',cost)
   charge('Lagerung · 1,50 €/kg',left*1.5)
   u.natural='mill';u.title=['Die Gerüchteküche kocht.','Die Kassa weiß mehr.','Kein Grund zur Panik.','Der Puffer hat zu tun.','Die Reserve für Montag.'][j]
   u.story=j===4?'Fülle zum Schluss auf 13 bis 14 kg auf. Auch die letzte Bestellung zählt zur Schwankung.':'Der Großhandel empfiehlt '+kilo(hype[i])+' für morgen. Die Kassen melden im Schnitt nur 11 kg am Tag.'
   u.hint=j===0?'Decke heute aus dem Lager. Was du bestellst, kommt morgen. Halte die Bestellreihe ruhig und am Ende 13 bis 14 kg bereit.':
    j===4?'Auch der letzte Einkauf zählt zum Varianzfaktor. Die Rechenhilfe zeigt beide Kurven schon vor der Bestellung.':
    'Wie ruhig bestellt die Backstube? Öffne die Rechenhilfe und vergleiche deine Bestellungen mit dem Bedarf. Die Lieferung kommt morgen.'
   u.fields=[scale('mill','a','Bestellung für morgen','kg',20)]
   if(!b&&j<4)u.fields.push(offer('market','b','Sichere Vorbestellungen einsehen',[['Ohne Verbund','0 €'],['Kassen verbinden','einmalig 8 €']]))
   u.facts=[['Lager',kilo(stock)],['Bedarf heute',kilo(demand)],['Bedarf morgen',j===4?'Reserve':b?kilo(next):'offen']]
   u.forecast='Morgen im Lager '+kilo(r.stock)+(b?' · Kassen verbunden':'')
   u.action='Mehl bestellen'
   u.formula='Verstärkung = Varianz der Bestellungen / Varianz des Bedarfs'
   u.method='Beide Reihen werden in kg gemessen. Der Tagesdurchschnitt des Bedarfs beträgt 11 kg. Berechne jeweils die mittlere quadrierte Abweichung vom eigenen Mittelwert. Unter 1 dämpfst du das Signal, über 1 verstärkst du es. Die Kassenverbindung bleibt bis zum Ende aktiv. Ein Kilogramm reicht für zehn Stück. Je Stück fallen 0,80 € Kosten und 2 € Erlös an. Dazu kommen 65 € pro Tag und 1,50 € je kg Rest vor Zugang.'
   const ratio=ripple([...past,r])
   r.success=used===demand&&(ratio===null||ratio<=1)
   r.notes=[['Absatz',kilo(used)],['Morgen da',kilo(r.stock)],['Varianzfaktor',ratio===null?'ab Tag 2':fmt(ratio,2)]]
   r.reasoning='Rest nach dem Backen '+kilo(left)+'. Mit '+kilo(a)+' neuem Mehl sind '+kilo(r.stock)+' für die nächste Runde da.'
   r.lesson=used<demand?'Deine Glättung ging auf Kosten der Gäste. Ein Puffer muss die Differenz zwischen gleichmäßiger Bestellung und schwankendem Verbrauch auffangen.'
    :ratio===null?'Mit einem Tag lässt sich noch keine Schwankung vergleichen. Verfolge ab morgen die zwei Linien im Bericht.'
    :ratio>1?'Die Mühle erhält ein unruhigeres Signal als der Laden. Ein kurzfristiger Bestellsprung wird weiter oben in der Kette zum Kapazitätsproblem.'
    :'Du dämpfst die Schwankung oder gibst sie höchstens gleich stark weiter. Achte zusätzlich auf die Schlussreserve.'
   pins.depot.value=kilo(stock);pins.mill.value=kilo(a);pins.market.value=kilo(demand)
   pins.market.about=b?'Kassenverbund aktiv. Die gesicherte Menge erscheint vor jeder Lieferung.':'Der Großhandel reagiert nervös. Direkte Kassendaten verkürzen den Informationsweg.'
   break
  }
  case 4:{
   const area=[144,225,400][i],limit=[42,32,30][i]
   const dist=Math.sqrt(area/a),safety=10*Math.sqrt(a)
   const travel=10+dist*(b?2.1:4)
   const ware=7*a,possession=money2(.75*safety),trunk=(b?15:8)+(a-1)*(b?8:4),local=money2(dist*(b?2.6:1.8))
   r.locations=a; r.timeOK=travel<=limit;r.overhead=money2(ware+possession+trunk+local)
   amounts(r,200,200)
   r.onTime=r.timeOK?r.sold:0
   charge('Backen · 0,80 € je Stück',.8*r.made)
   charge('Grundschicht',65)
   charge('Lagerbetrieb · 7 € je Standort',ware)
   charge('Sicherheitsbestand · 0,75 € je Einheit',possession)
   charge('Hauptlauf und Bereitstellung',trunk)
   charge('Verteilung vor Ort',local)
   u.natural='depot';u.routes='depots';u.title=['Kurze Wege im Zentrum.','Lieferung bis zum Gürtel.','Heute ganz Wien.'][i]
   if(!b)u.vehicle='bike'
   u.plot={title:'Kosten für '+a+' Lager',rows:bars(['Betrieb','Sicherheitsbestand','Hauptlauf','Verteilung'],[ware,possession,trunk,local],euros),note:'Zusammen '+euros(r.overhead)+' für eine mittlere Lieferzeit von '+minute(travel)+'. Vereinbart sind höchstens '+minute(limit)+'.'}
   u.story='Versorge '+fmt(area)+' km² in durchschnittlich höchstens '+minute(limit)+'. Heute gilt ein neuer Tagesmietvertrag.'
   u.hint='Mehr Lager verkürzen die Strecke. Dafür steigen Betrieb, Sicherheitsbestand und Aufwand im Hauptlauf.'
   u.facts=[['Strecke Ø',fmt(dist,2)+' km'],['Puffer gesamt',fmt(safety,1)+' Stk.'],['Zeit Ø',minute(travel)]]
   u.fields=[scale('depot','a','Lager auf einer Stufe','Lager',5,1,1),offer('cafe','b','Zustellung',[
    ['Lastenrad','4 min/km'],['Transporter','2,1 min/km']
   ])]
   u.forecast='Logistikkosten heute '+euros(r.overhead)
   u.action='Netz in Betrieb nehmen'
   u.formula='Ø km = √(Fläche / Lagerzahl)\nSicherheitsbestand gesamt = 10 × √Lagerzahl'
   u.method='Modell mit unabhängigen, vergleichbaren Absatzgebieten und Distanzfaktor 1. Fahrzeit plus 10 min Abwicklung. Jedes Lager kostet 7 €, jede Sicherheitseinheit 0,75 €. Beim Rad kommen 8 € Grundpreis, je weiteres Lager 4 € und 1,80 € je Ø km dazu. Beim Transporter sind es 15 €, 8 € und 2,60 €. Absatz und Backkosten bleiben gleich. Die einzelnen Kostenpositionen werden auf Cent gerundet.'
   r.success=r.timeOK
   r.notes=[['Lagerzahl',String(a)],['Zeit Ø',minute(travel)],['Logistik',euros(r.overhead)]]
   r.reasoning='Logistik = '+[ware,possession,trunk,local].map(euros).join(' + ')+' = '+euros(r.overhead)+'. Die Zusage liegt bei '+minute(limit)+'.'
   r.lesson=r.timeOK?'Die Zeitvorgabe passt. Der kürzeste Weg ist nicht automatisch der günstigste. Vergleiche Hauptlauf und zusätzliche Lagerkosten.':'Der Lieferweg ist zu lang. Ein weiteres Lager senkt die mittlere Strecke. Alternativ verkürzt der Transporter die Zeit je Kilometer.'
   pins.depot.value=fmt(a)+' aktiv';pins.cafe.value=minute(travel);pins.market.value=fmt(area)+' km²'
   pins.depot.about='Hier zählt die horizontale Struktur. '+(a>1?'Alle '+a+' Lager liegen auf derselben Stufe.':'Ein Lager versorgt den ganzen Markt.')
   pins.cafe.about='Die vereinbarte mittlere Dauer liegt bei '+minute(limit)+'. Das Modell gibt keine Garantie für jede einzelne Fahrt.'
   break
  }
  case 5:{
   const da=[16,24,24][i],db=[23,18,28][i],ab=[19,20,19][i],la=[19,52,19][i],lb=[47,18,23][i]
   const factor=b?.75:1
   const ta=(a===1?db+ab:da)*factor,tb=(a===0?da+ab:db)*factor
   const hitA=ta<=la,hitB=tb<=lb
   const fee=(a===2?42:20)+(b?(a===2?18:9):0)
   r.extra=Number(hitA)+Number(hitB);r.overhead=fee;r.timeOK=r.extra===2
   amounts(r,160,160,160,320-40*(2-r.extra));r.onTime=80*r.extra
   charge('Backen für beide Adressen',.8*r.made)
   charge('Grundschicht',65)
   charge('Touren',a===2?42:20)
   charge('Express',b?(a===2?18:9):0)
   u.natural='cafe';u.routes=a===0?'cafe':a===1?'market':'direct'
   if(b)u.vehicle='express'
   u.plot={title:'Ankunft ab Abfahrt',rows:[{name:'Café',amount:ta,text:minute(ta),limit:la},{name:'Markt',amount:tb,text:minute(tb),limit:lb}],note:'Die Striche zeigen die späteste Ankunft. Im Café gilt '+minute(la)+', am Markt '+minute(lb)+'.'}
   u.title=['Keine Melange ohne Kipferl.','Frühstart am Markt.','Zwei Wecker klingeln.'][i]
   u.story='Beide bestellen 80 Stück. Das Café wartet '+minute(la)+', der Markt '+minute(lb)+'. Ein Stopp zu spät kostet 40 € Erlös.'
   u.facts=[['Café direkt',minute(da)],['Markt direkt',minute(db)],['Dazwischen',minute(ab)]]
   u.hint='Alle Zeiten laufen ab Abfahrt. Tippe auf Café oder Markt für den ersten Stopp. Parallel starten zwei Wagen.'
   u.fields=[offer('cafe','a','Tour',[
    ['Café zuerst','20 €'],['Markt zuerst','20 €'],['Parallel','42 €']
   ]),offer('market','b','Tempo',[
    ['Normal','Basiszeit'],['Express','−25 % Zeit · +9 €/Wagen']
   ])]
   u.forecast='Café '+minute(ta)+' · Markt '+minute(tb)+' · '+euros(fee)
   u.action='Tour starten'
   u.formula='Termintreue = pünktliche Lieferungen / fällige Lieferungen'
   u.method='Erster Stopp mit direkter Fahrzeit. Für den zweiten addierst du die Fahrt zwischen den Adressen. Beide Kunden erhalten alle Kipferl, bei Verspätung aber für 1,50 € statt 2 € je Stück. Backen kostet 65 € plus 0,80 € pro Stück. Beschaffenheit, Flexibilität und Transparenz bleiben in diesem Modell unverändert.'
   r.success=r.timeOK
   r.notes=[['Café',minute(ta)],['Markt',minute(tb)],['Pünktlich',fmt(r.extra)+' von 2']]
   r.reasoning='Café '+minute(ta)+' bei '+minute(la)+' Frist. Markt '+minute(tb)+' bei '+minute(lb)+' Frist. Daraus folgen '+euros(r.revenue)+' Tageserlös.'
   r.lesson=r.timeOK?(a===2?'Zwei direkte Fahrten sind teurer, aber bei gleichzeitig engen Fenstern sinnvoll. Prüfe, wann ein einziger Wagen reicht.':'Eine gemeinsame Tour bündelt Lieferungen räumlich. Bei passenden Fristen spart das ein Fahrzeug.'):
     'Die Liefermenge stimmt, aber die Termintreue nicht. Zu spät '+(r.extra===0?'an beiden Adressen.':hitA?'am Markt.':'im Café.')+' Plane zuerst den knapperen Termin und prüfe dann den zweiten.'
   pins.cafe.value=minute(ta);pins.market.value=minute(tb)
   pins.cafe.about='Vom Ofen zum Café sind es '+minute(da)+'. Die Zusage lautet höchstens '+minute(la)+'.'
   pins.market.about='Vom Ofen zum Markt sind es '+minute(db)+'. Die Zusage lautet höchstens '+minute(lb)+'.'
   break
  }
  case 6:{
   const n=orders6[i],late=b*40,preN=n-a-late,mid=forecast6[i],radius=flex6[i],limit=[19,28,30,20][i]
   const wantA=seed?mid+10*((rand(seed,j+5)%(radius/5+1))-radius/10):[80,30,120,50][i]
   const wantN=n-wantA, cookedA=a+clamp(wantA-a,0,late)
   const cookedN=n-cookedA
   const time=11+.2*late
   const sold=Math.min(cookedA,wantA)+Math.min(cookedN,wantN)
   amounts(r,n,n,sold)
   r.timeOK=time<=limit;r.onTime=r.timeOK?sold:0
   charge('Grundschicht',65)
   charge('Backen aller Sorten',n*.8)
   charge('Spätes Füllen · 0,24 € je Stück',late*.24)
   u.natural='bakery';u.title=['Der Marillentrend.','Die Reisegruppe.','Ein Ball im Rathaus.','Wochenendbrunch.'][i]
   u.story='Von '+pieces(n)+' werden '+fmt(mid-radius)+' bis '+fmt(mid+radius)+' mit Marille bestellt. Der Rest mit Nuss. Zeitfenster '+minute(limit)+'.'
   u.hint='Wer Marille will, nimmt keine Nuss. Der flexible Teil bekommt erst nach Auftragseingang seine Füllung.'
   u.fields=[offer('bakery','b','Später füllen',[
    ['0 Stk.','11 min'],['40 Stk.','19 min'],['80 Stk.','27 min'],['120 Stk.','35 min']
   ]),scale('cafe','a','Marille vorab','Stk.',n-late,10)]
   u.facts=[['Marille fix',pieces(a)],['Nuss fix',pieces(preN)],['Flexibel',pieces(late)]]
   u.plot={title:'Marille · mögliche Stückzahlen',rows:[
    {name:'Bestellbereich',from:mid-radius,amount:mid+radius,text:fmt(mid-radius)+'–'+fmt(mid+radius)},
    {name:'Dein Bereich',from:a,amount:a+late,text:late?fmt(a)+'–'+fmt(a+late):fmt(a)}
   ],note:'Die flexible Charge erweitert den Bereich nach rechts. Das kostet '+minute(.2*late)+' zusätzlich zur Grundzeit von 11 min. Das Zeitfenster beträgt '+minute(limit)+'.'}
   u.action='Aufträge öffnen'
   u.forecast='Marille möglich '+(late?fmt(a)+' bis ':'')+pieces(a+late)+' · '+minute(time)
   u.formula='Bandbreite Marille = Vorproduktion bis Vorproduktion + flexible Charge'
   u.method='Du backst für die gesamte Bestellmenge. Erst nach der Mengenmeldung teilst du die neutralen Kipferl automatisch passend zu. Spätes Füllen kostet 0,24 € und 0,2 min pro Stück zusätzlich zu 11 min. Ein nicht passendes Kipferl wird nicht verkauft. Grundschicht 65 €, Backkosten 0,80 €/Stück, Erlös 2 €/Stück.'
   r.success=r.sold===n&&r.timeOK
   r.notes=[['Marille bestellt',pieces(wantA)],['Nuss bestellt',pieces(wantN)],['Übrig',pieces(r.waste)]]
   r.reasoning='Gefüllt wurden '+fmt(cookedA)+' mit Marille und '+fmt(cookedN)+' mit Nuss. Davon passen '+pieces(sold)+'. Die Zeit beträgt '+minute(time)+' bei '+minute(limit)+' Zusage.'
   r.lesson=!r.timeOK?'Der spätere Entkopplungspunkt senkt das Sortenrisiko, kostet aber Reaktionszeit. Reduziere die flexible Charge so weit wie nötig.'
    :r.waste?'Der Plan ließ '+(late?fmt(a)+' bis ':'')+pieces(a+late)+' mit Marille zu. Die Bestellung lag außerhalb. Verschiebe oder vergrößere den flexiblen Bereich.'
    :'Der Entkopplungspunkt passt. Bis zur Sortenzuordnung ist das Gebäck für beide Varianten einsetzbar. So funktioniert Postponement.'
   pins.bakery.value=pieces(n);pins.cafe.value='Marille';pins.market.value='Nuss'
   pins.cafe.about='Noch ist nur das Intervall bekannt. Wie viele neutrale Kipferl brauchst du zwischen '+(mid-radius)+' und '+(mid+radius)+' Marillenwünschen?'
   pins.market.about='Für die zweite Sorte bleiben im Plan '+pieces(preN)+' gesetzt. Die Kostenseite bestraft zu viel Flexibilität, die Lieferseite zu wenig.'
   break
  }
  case 7:{
   const n=supplierD[i],maxBuy=[60,140,60,120][i],fixed=[48,48,48,45][i]+48*b
   const v=[.6,.6,.6,.9][i],s=[1.2,1.2,1.2,1.5][i],capacity=[150,150,150,120][i]+90*b
   const purchased=Math.min(n-a,maxBuy)
   const setup=a>0||b?fixed:0
   const limit=fixed/(s-v)
   amounts(r,n,a+purchased)
   r.overhead=money2(setup+v*a+s*purchased)
   charge('Rüsten der eigenen Linie',setup)
   charge('Eigenfertigung',v*a);charge('Fremdbezug',s*purchased)
   charge('Vertrieb und Verwaltung',20)
   u.natural='market';u.title=['Ein kleiner Auftrag.','Mittagsansturm.','Die Großbestellung.','Der Butterpreis steigt.'][i]
   u.story='Auftrag über '+pieces(n)+'. Eigene Linie '+euros(fixed-48*b)+' fix und '+euros(v)+' je Stück. Partnerbäckerei bis '+pieces(maxBuy)+' für je '+euros(s)+'.'
   u.facts=[['Eigenkapazität',pieces(capacity)],['Partner liefert',pieces(purchased)],['Kosten',euros(r.overhead)]]
   u.costs={fixed,variable:v,price:s,internal:capacity,external:maxBuy}
   u.fields=[scale('bakery','a','Selbst herstellen','Stk.',Math.min(n,capacity),10)]
   if(n>150)u.fields.unshift(offer('market','b','Kapazität',[
    ['Bestehende Linie','150 Stk.'],['Zusatzlinie','+90 Stk. · +48 € fix']
   ]))
   u.forecast='Lieferbar '+fmt(r.sold)+' von '+pieces(n)
   u.hint='Der Partner liefert automatisch den Rest bis zu seinem Limit. Bei reinem Zukauf ohne Zusatzlinie entfällt das Rüsten.'
   u.action='Auftrag vergeben'
   u.formula='Kritische Menge = Fixkosten / (Fremdpreis − variable Eigenkosten)'
   u.method='Bei einem positiven Nenner ist ab der kritischen Menge die volle Eigenfertigung mindestens so günstig wie reiner Zukauf, sofern beides möglich ist. Vergleiche bei Engpässen die zulässigen Mischungen. Die Zusatzlinie wird zusammen mit der Hauptlinie fix reserviert. Zuzüglich 20 € Vertrieb je Tag, Erlös 2 €/Stück.'
   r.success=r.sold===n&&r.overhead<=[74,135,214,157][i]
   r.notes=[['Selbst gebacken',pieces(a)],['Zukauf',pieces(purchased)],['Kosten',euros(r.overhead)]]
   r.reasoning='Indifferenz bei '+euros(fixed)+' / ('+euros(s)+' − '+euros(v)+') = '+pieces(Math.round(limit))+'. Dein Mix kostet '+euros(setup)+' + '+euros(money2(v*a))+' + '+euros(money2(s*purchased))+'.'
   r.lesson=r.sold<n?'Der Partner hat sein Limit erreicht. Die rechnerisch günstigste Variante muss auch die erforderliche Menge schaffen.'
    :n>150?'Der Partner liefert die Spitzenmenge ohne zusätzliches Rüsten. Vergleiche die vermiedenen Fixkosten mit den höheren variablen Kosten der letzten 60 Stück.'
    :n<limit?'Hier liegt die Nachfrage unter der kritischen Menge. Rüstkosten sind auf wenige Stück zu verteilen.':'Hier liegt die Nachfrage über der kritischen Menge. Ist schon gerüstet, spart jedes selbst gebackene Stück die Differenz der variablen Preise.'
   pins.bakery.value=pieces(a);pins.market.value=pieces(purchased)
   pins.market.about='Die Partnerbäckerei am Markt kann höchstens '+pieces(maxBuy)+' zusagen. Externer Preis je Stück '+euros(s)+'.'
   break
  }
  case 8:{
   const n=[90,170,140][i],cap=[100,200,200][a],fixed=[26,20,60][a]
   const unit=money2([1,.72,.85][a]-.18*b)
   amounts(r,n,Math.min(cap,n))
   r.capital=(a===1?1050:500)+200*b
   charge('Fixkosten je Standort',fixed)
   charge('Variable Kosten · '+euros(unit)+' je Stück',r.made*unit)
   u.natural='depot';u.title=['Das kleine Ecklokal.','Der große Bahnhof.','Die Filiale im Park.'][i]
   u.story='Die Filiale braucht '+pieces(n)+'. Verkaufe für 2 € je Stück und wähle Ofen und Vorrat für diese Filiale.'
   u.fields=[
    offer('bakery','a','Anlage und Tageskapazität',[
     ['Bestand','100 Stk.'],['Kauf','200 Stk.'],['Miete','200 Stk.']
    ]),
    offer('depot','b','Einkauf',[
     ['Kleine Lose','kein Zusatz'],['Mengenrabatt','−0,18 €/Stk. · +200 € Kapital']
    ])
   ]
   u.facts=[['Fixkosten',euros(fixed)],['Variabel je Stk.',euros(unit)],['Kapital',euros(r.capital)]]
   u.forecast='Verkauf '+pieces(r.sold)+' · Ergebnis '+euros(money2(r.revenue-fixed-unit*r.sold))
   u.hint='Alle drei Filialen arbeiten gleichzeitig. Der ROI des Verbunds ergibt sich aus der Summe der Gewinne geteilt durch die Summe der Kapitalbeträge.'
   u.formula='ROI = Gewinn / Umsatz × Umsatz / Gesamtkapital'
   u.method='Vergleiche drei Filialen für dieselbe Modellperiode. Bestehender Ofen 26 € fix, 1 €/Stück, 500 € Kapital. Neukauf 20 € fix, 0,72 €/Stück, 1.050 € Kapital. Miete 60 € fix, 0,85 €/Stück, 500 € Kapital. Großlose senken die Stückkosten, binden aber je 200 € zusätzlich. Keine Zinsen oder Steuern. Eine Runde plant eine weitere Filiale, alle Kapitalbeträge addieren sich.'
   u.action='Filiale planen'
   const g=money2(r.revenue-fixed-unit*r.sold)
   r.success=r.sold===n&&g>0
   r.notes=[['Gewinn',euros(g)],['Umsatzrendite',pct(100*g/r.revenue)],['Umschlag',fmt(r.revenue/r.capital,3)+'×']]
   r.reasoning='ROI dieser Filiale = '+euros(g)+' / '+euros(r.capital)+' = '+pct(100*g/r.capital)+'. Nutze im Verbund die Summen, keinen Durchschnitt der Prozentsätze.'
   r.lesson=r.sold<n?'Das kleine Modell schont das Kapital, begrenzt aber den Umsatz. Die nicht belieferten Gäste zählen gegen dein Serviceziel.'
    :b?'Der Rabatt steigert die Marge. Mehr Vorrat drückt gleichzeitig den Kapitalumschlag. Der ROI erfasst beide Seiten.'
    :a===1?'Der Kauf spart laufende Kosten. Damit der ROI steigt, muss der Gewinn relativ stärker zulegen als das gebundene Kapital.':'Kapital zu schonen erhöht bei gleichem Umsatz den Umschlag. Prüfe zusätzlich, ob der Verbund das Gewinnziel erreicht.'
   pins.bakery.value=pieces(cap);pins.depot.value=euros(r.capital)
   pins.depot.about='Ein großes Los bindet pro Filiale zusätzlich 200 € in Vorräten. Der Abschlag von 0,18 € gilt für jedes gefertigte Stück.'
   break
  }
  case 0:{
   const stock=last?.stock??14
   const loyalty=last?(last.sold===last.order&&last.timeOK?1:-1):0
   const need=stockSource(j,seed)+loyalty
   const event=rand(seed,3+j*9)%5
   const future=j<6?stockSource(j+1,seed):0
   const cap=[100,150,200][c]
   const made=Math.min(10*(stock+b),cap,need*10)
   const left=stock+b-made/10
   const delay=event===1?10:event===4?5:0
   const duration=Math.ceil(9+(e?22:34)/Math.sqrt(d)+delay)
   const promise=32+rand(seed,j*9+4)%8
   const surcharge=event===2?5:3.5
   const fixed=event===3?70:52
   const regular=a?(event===0?2:6):0
   const transport=14+11*e+(d-1)*6
   r.timeOK=duration<=promise
   amounts(r,10*need,made,made,made*(r.timeOK?2:1.55))
   r.onTime=r.timeOK?made:0;r.locations=d;r.stock=left+a;r.supply=a
   charge('Grundschicht',fixed)
   charge('Backen inkl. Mehl',.8*made)
   charge('Sonderschicht',[0,20,45][c])
   charge('Lieferung der Mühle',regular)
   charge('Eilmehl je kg '+euros(surcharge),b*surcharge)
   charge('Restmehl · 0,80 € je kg',left*.8)
   charge('Fahrzeug und Lager',transport)
   u.title=['Mühlenrabatt','Baustelle am Gürtel','Engpass in der Mühle','Feiertagszuschlag','Nieselregen'][event]
   u.story=['Die Mühle fährt heute für nur 2 €.','Ein Umweg verlängert jede Tour um 10 min.','Eilmehl kostet heute 5 € Aufpreis je kg.','Die Grundschicht kostet heute 70 € statt 52 €.','Rechne mit 5 min zusätzlicher Fahrzeit.'][event]+(j<6?' Morgen etwa '+pieces(future*10)+'.':' Heute zählt das letzte Geschäft.')
   u.hint=j===6?'Am letzten Tag brauchst du kein Mehl für morgen. Prüfe die letzte Tour und die verbleibende Zeitreserve.':
    'Alles pünktlich geliefert? Morgen zehn Gäste mehr, sonst zehn weniger. 1 kg Mehl reicht für zehn Stück.'
   u.fields=[scale('mill','b','Eilmehl heute','kg',20,1,0,'Aufpreis '+euros(surcharge)+' pro kg.')]
   if(j<6)u.fields.push(scale('mill','a','Mehl für morgen','kg',24,1,0,'Mühlenfahrt '+euros(event===0?2:6)+' je Bestellung.'))
   u.fields.push(
    offer('bakery','c','Kapazität',[
      ['100 Stück','Basis'],['150 Stück','+20 €'],['200 Stück','+45 €']
    ]),
    scale('depot','d','Lagerzahl','Lager',5,1,1,'Je zusätzliches Lager 6 € täglich.'),
    offer('cafe','e','Fuhrpark',[
     ['Lastenrad','14 €'],['Transporter','25 €']
    ])
   )
   u.routes='depots'
   if(!e)u.vehicle='bike'
   if(event===4)u.event='rain'
   if(event===1)u.event='detour'
   u.plot={title:'Was begrenzt die Lieferung?',rows:bars(['Mehl reicht für','Kapazität','Lieferung'],[10*(stock+b),cap,made],pieces,need*10),note:'Auftrag '+pieces(need*10)+' (Strich). Deine Fahrt dauert '+minute(duration)+' bei höchstens '+minute(promise)+' vereinbarter Zeit.'}
   u.facts=[['Mehl morgens',kilo(stock)],['Auftrag',pieces(10*need)],['Frist',minute(promise)]]
   u.action=j===6?'Woche abschließen':'Tag abrechnen'
   u.forecast=pieces(made)+' in '+minute(duration)+' · '+kilo(r.stock)+(j===6?' übrig':' morgen')
   u.formula='Deckung = Minimum aus Bedarf, Mehlvorrat × 10 und Tageskapazität'
   u.method='Eine Woche ab 250 € Rücklage. Verkauf zu 2 €/Stück oder bei Verspätung 1,55 €. Kosten 52 € pro Tag und 0,80 €/Stück inklusive Mehl. Jede reguläre Lieferung kostet 6 €, Eilmehl 3,50 €/kg Aufpreis. Rest vor Zugang 0,80 €/kg. Wetter und Aktionen ändern diese Werte. Zeit in Minuten = 9 + (34 beim Rad, 22 beim Wagen) / √Lagerzahl, plus Umweg, aufgerundet. Bei negativer Rücklage endet die Woche sofort. Verbleibendes Mehl wird nicht verkauft.'
   r.success=r.timeOK&&r.sold===r.order
   r.notes=[['Geliefert',pieces(r.sold)],['Fahrt',minute(duration)],['Rest vor Zugang',kilo(left)]]
   r.reasoning='Du lieferst '+pieces(r.sold)+' von '+pieces(r.order)+' in '+minute(duration)+' mit einer Zusage von '+minute(promise)+'.'+(j<6?' Bestätigt für morgen sind '+pieces((future+(r.success?1:-1))*10)+'.':'')
   r.lesson=!r.timeOK?'Die Verspätung kostet '+euros(money2(.45*r.sold))+' Erlös. Vergleiche diesen Betrag mit dem Aufpreis für einen Transporter oder ein weiteres Lager.'
     :r.sold<r.order?'Schnell genug, doch es fehlen '+pieces(r.order-r.sold)+'. Heute begrenzte '+(cap<=made?'die Schichtkapazität':'der Mehlbestand')+' die Menge.'
     :'Pünktlich und vollständig. Prüfe, wie viel Kapazität und Zeitreserve du für dasselbe Ergebnis wirklich gebraucht hättest.'
   pins.mill.value='+'+kilo(a);pins.depot.value=fmt(d)+' aktiv';pins.bakery.value=pieces(made);pins.cafe.value=minute(duration);pins.market.value=pieces(need*10)
   pins.mill.about='Mit Eilmehl hast du '+kilo(stock+b)+' verfügbar. Der reguläre Zugang kommt erst zur nächsten Frühschicht.'
   pins.depot.about='Tageskosten für Lager und Fuhrpark '+euros(transport)+'. Jede Zusatzfläche senkt die Tourdauer etwas weniger.'
   pins.bakery.about='Die Backstube hat heute '+pieces(cap)+' Kapazität. Teurer wird jede Erhöhung, auch ohne Auslastung.'
   pins.cafe.about='Vereinbart sind maximal '+minute(promise)+'. Die Prognose beträgt '+minute(duration)+'.'
   pins.market.about='Die Stammkundschaft ändert die heutige Grundnachfrage von '+pieces((need-loyalty)*10)+' um '+fmt(10*loyalty)+' Stück.'
   break
  }
 }
 if(pins.market.value==='Verkauf')pins.market.value='Absatz'
 if(pins.cafe.value==='Bestellung')pins.cafe.value=pieces(r.order)
 if(pins.bakery.value==='Produktion')pins.bakery.value=pieces(r.made)
 r.cost=money2(sum(r.expenses.map(x=>x[1])))
 r.profit=money2(r.revenue-r.cost)
 // Keep amounts and short units together, especially on narrow phones.
 const glue=(s:string)=>s.replace(/(\d) (Stück|Stk\.|€|kg|min|km²?|%)/g,'$1\u00a0$2')
 for(const key of ['story','hint','method','forecast'] as const)u[key]=glue(u[key])
 r.lesson=glue(r.lesson)
 r.reasoning=glue(r.reasoning)
 return out
}

const weight=(x:number)=>clamp(x,0,1)
function atLeast(label:string,n:number,t:number,format:(x:number)=>string=fmt):Goal{
 return {label,value:format(n),target:'≥ '+format(t),met:n+1e-8>=t,progress:weight(n/t)}
}
function atMost(label:string,n:number,t:number,format:(x:number)=>string=fmt):Goal{
 return {label,value:format(n),target:'≤ '+format(t),met:n<=t+1e-8,progress:weight(n/t)}
}
const goalsFor=(id:Id,rs:Review[],profit:number,cover:number,capital:number):Goal[]=>{
 const stock=rs.at(-1)?.stock??0, onTime=rs.filter(r=>r.timeOK).length
 const cost=money2(sum(rs.map(r=>r.overhead)))
 const service=(n=100)=>atLeast('Mengendeckung',cover,n,pct)
 const kpi=(n:number)=>atLeast('Gewinn',profit,n,euros)
 const deadline=(n:number)=>({...atLeast('Frist gehalten',onTime,n,fmt),target:n+' von '+n})
 switch(id){
  case 0:return [service(95),{...atLeast('Pünktliche Tage',onTime,6),target:'≥ 6 von 7'},kpi(180)]
  case 1:return [service(97),kpi(190)]
  case 2:return [service(),atMost('Nebenkosten',cost,41,euros),atMost('Endbestand',stock,2,kilo)]
  case 3:{
   const ramp=ripple(rs)
   return [service(98),{label:'Varianzfaktor',value:ramp===null?'–':fmt(ramp,2),target:'≤ 1,00',met:ramp!==null&&ramp<=1+1e-8,progress:weight(ramp??0)},
    {label:'Endbestand',value:rs.length?kilo(stock):'13 kg',target:'13–14 kg',met:stock>=13&&stock<=14,progress:weight((rs.length?stock:13)/14)}]
  }
  case 4:return [deadline(3),atMost('Logistikkosten',cost,282,euros)]
  case 5:return [{...atLeast('Pünktlich',sum(rs.map(r=>r.extra)),6),target:'6 von 6'},atMost('Fahrtkosten',cost,112,euros)]
  case 6:return [service(98),deadline(4)]
  case 7:return [service(),atMost('Make + Buy',cost,580,euros)]
  case 8:return [service(),kpi(325),atLeast('ROI gesamt',capital?100*profit/capital:0,18.5,pct)]
 }
}
function stars(id:Id,rs:Review[],profit:number,won:boolean){
 if(!won)return 0
 const cost=money2(sum(rs.map(r=>r.overhead)))
 const zeroWaste=rs.every(r=>r.waste===0)
 switch(id){
  case 0:return 1+Number(profit>=245)+Number(profit>=310&&rs.every(r=>r.success))
  case 1:return 1+Number(rs.every(r=>r.order===r.sold))+Number(zeroWaste&&profit>=216)
  case 2:return 1+Number(cost<=36)+Number(cost<=34.5&&rs.at(-1)?.stock===0)
  case 3:return 1+Number((ripple(rs)??2)<1)+Number(ripple(rs)===0&&rs.at(-1)?.stock===13)
  case 4:return 1+Number(cost<=277)+Number(cost<=271)
  case 5:return 1+Number(cost<=109)+Number(cost<=100)
  case 6:return 1+Number(zeroWaste)+Number(zeroWaste&&profit>=352)
  case 7:return 1+Number(cost<=573)+Number(cost<=567)
  case 8:return 1+Number(profit>=345)+Number(profit>=355)
 }
}
export function model(run:Run):Model{
 const rounds:Report[]=[],rs:Review[]=[]
 for(const [j,p] of run.turns.entries()){
  const entry=evaluate(run.id,run.seed,rs,p,run.turns[j-1])
  rounds.push(entry);rs.push(entry.data)
 }
 const end=isEnd(run.id,rs)
 const review=(run.report||end)&&rounds.length>0
 const view=review?rounds[rounds.length-1]:evaluate(run.id,run.seed,rs,run.draft,run.turns.at(-1))
 if(review&&run.id===6){
  const {cafe,market}=view.ui.pins
  cafe.value=view.data.notes[0][1]
  market.value=view.data.notes[1][1]
  cafe.about='Für diese Runde wurden '+cafe.value+' mit Marille bestellt.'
  market.about='Die Gäste haben '+market.value+' mit Nuss verlangt.'
 }
 const profit=money2(sum(rs.map(r=>r.profit)))
 const sales=money2(sum(rs.map(r=>r.revenue)))
 const capital=sum(rs.map(r=>r.capital))
 const orders=sum(rs.map(r=>r.order))
 const cover=orders?100*sum(rs.map(r=>r.sold))/orders:0
 const goals=goalsFor(run.id,rs,profit,cover,capital)
 const won=end&&goals.every(g=>g.met)
 const score=stars(run.id,rs,profit,won)
 return {rounds,view,review,end,won,score,goals,capital,profit,sales,cover,supplies:sum(rs.map(r=>r.supply))}
}
export function challenge(id:Id):string{
 return [
  'Erwirtschafte 180 € in sieben Tagen. Mindestens 95 % der Menge und sechs pünktliche Tage zählen.',
  'Liefere mindestens 97 % der Menge und erreiche 190 € Gewinn in drei Tagen.',
  'Liefere alles. Höchstens 41 € Nebenkosten und zum Schluss maximal 2 kg Rest.',
  'Decke 98 % der Menge, halte den Varianzfaktor bei höchstens 1 und schließe mit 13 bis 14 kg ab.',
  'Halte alle drei Zeitfenster. Zusammen stehen 282 € für die Logistik bereit.',
  'Liefere alle sechs Aufträge pünktlich und bleibe bei höchstens 112 € Fahrtkosten.',
  'Liefere 98 % der bestellten Sorten und halte alle vier Fristen.',
  'Decke alle Aufträge und gib höchstens 580 € für Eigenfertigung und Zukauf aus.',
  'Versorge alle Gäste. Erziele insgesamt 325 € Gewinn und 18,5 % ROI.'
 ][id]
}
export const medals=[
 '245 € Gewinn bringen den zweiten Stern. Für den dritten brauchst du 310 € und sieben vollständige, pünktliche Tage.',
 'Zweiter Stern bei voller Menge. Für alle drei brauchst du mindestens 216 € und keine Reste.',
 'Je ein weiterer Stern bei maximal 36 € und maximal 34,50 € Nebenkosten mit leerem Lager.',
 'Für den zweiten Stern muss der Faktor unter 1 liegen. Für alle drei bei 0 und am Ende genau 13 kg auf Lager.',
 'Der zweite Stern kostet höchstens 277 €, der dritte höchstens 271 €.',
 'Bis zu 109 € reichen für zwei Sterne. Für alle drei bleiben 100 €.',
 'Ohne Rest gibt es den zweiten Stern. Für den dritten musst du dabei mindestens 352 € verdienen.',
 'Für zwei Sterne gilt ein Limit von 573 €, für alle drei von 567 €.',
 'Der zweite Stern verlangt mindestens 345 €, der dritte mindestens 355 € Gewinn.'
]
