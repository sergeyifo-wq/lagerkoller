import {SiteLink} from './site.tsx'
import {useState,useEffect,type ReactNode} from 'react'
import {ArrowRight,ArrowDown,BookOpen,RotateCcw,Calculator,Truck,TrendingUp,Hourglass,Network,Factory,ChartSpline,Percent,Lightbulb,ChartBar,ChevronsRight} from 'lucide-react'
import {lesson,pad,chapter,labs,labIds,labFor} from './data.ts'
import {Top} from './Tools.tsx'
import {numberOf} from './store.ts'
import {production,freight,roiCases,dupont,processTime,whip,network,makeBuy,interest} from './math.ts'
import './labs.css'

type Field=[string,string,number,number,number,number]
type Activity={caption:string,info:string,challenge:string,fields:Field[],solution:string}
const activities:Activity[]=[
 {caption:'Wer bremst die Frühschicht?',info:'Die Linie läuft bereits. Alle Stationen arbeiten parallel an aufeinanderfolgenden Stücken. Der Ausschuss fällt am Schluss an.',fields:[
 ['Formen','Stk./h',60,210,5,120],['Ofen','Stk./h',60,210,5,150],['Verpacken','Stk./h',60,210,5,100],['Arbeitszeit','h',2,10,0.5,6],['Gutanteil','%',70,100,1,95],['Auftrag','Stk.',300,1200,10,720]],
 challenge:'Was bringt ein stärkerer Ofen? Erhöhe danach die Packleistung auf 140 Stück je Stunde.',solution:'Solange die Verpackung bei 100 liegt, bringt mehr Ofenleistung keine zusätzliche Ware. Mit 140 am Packtisch begrenzt das Formen auf 120. Aus 720 Stück werden rechnerisch 684 gute Kipferl.'},
 {caption:'Jeder Kilometer kostet',info:'Ein Frachtführer hat zehn Tonnen Kapazität. Auf leeren Kilometern fährt er ohne Erlös. Für die Monatsrechnung zählen alle Kilometer.',fields:[
 ['Gesamtstrecke','km',2000,6500,5,4000],['Leerfahrten','km',0,2000,5,500],['Ø Last bei Beladung','t',1,10,0.5,6],['Erlös je Lastkilometer','€',1,3.5,0.01,2.2],['Dieselpreis','€/l',1,3,0.01,1.6],['Verbrauch','l/100 km',12,34,0.5,20],['Personalzeit','h',80,240,1,160],['Stundensatz','€/h',15,45,1,25],['Fahrzeugkosten','€',500,2500,50,1500]],
 challenge:'Lade auch auf 100 bisher leeren Kilometern Ware zu. Wie verändern sich Erlös, Dieselaufwand und Gewinn?',solution:'Bei gleicher Strecke und gleichem Verbrauch bleiben die Dieselkosten gleich. Je zusätzlich belegtem Kilometer kommen 2,20 € hinzu. Mit 400 leeren Kilometern steigt der Gewinn von 920 € auf 1.140 €.'},
 {caption:'Der Weg zum ROI',info:'Alle Beträge in Tausend Euro. Zinsen und Steuern als positive Abzüge eingeben. Die Aufwandsgruppen überschneiden sich nicht. Die Aufteilung des Bäckereikapitals ist eine Modellannahme.',fields:[
 ['Umsatz','Tsd. €',100,2500,5,1300],['Wareneinsatz','Tsd. €',0,1200,5,300],['Weitere variable Kosten','Tsd. €',0,900,5,400],['Fixkosten inkl. AfA','Tsd. €',0,600,5,150],['Zinsbelastung','Tsd. €',0,200,5,100],['Steuern','Tsd. €',0,180,5,50],['Anlagevermögen','Tsd. €',10,2000,5,1400],['Bestände','Tsd. €',0,600,5,300],['Forderungen','Tsd. €',0,600,5,200],['Sonstiges Umlaufvermögen','Tsd. €',0,400,5,100]],
 challenge:'Senke den Lagerbestand der Bäckerei um 200 Tsd. €. Was ändert sich bei unverändertem Gewinn?',solution:'Die Kapitalbindung sinkt von 2.000 auf 1.800 Tsd. €. Die Marge bleibt gleich, der Umschlag steigt. Der ROI legt von 15 auf 16,67 % zu, also um rund 1,67 Prozentpunkte.'},
 {caption:'Wo warten die Körbe?',info:'Die Grenze reicht vom Eingang bis zur Übergabe. Im stationären Betrieb gilt Little für die Mittelwerte. Im Modell zählt nur die Bearbeitung als wertschöpfend.',fields:[
 ['Bearbeiten','min',1,24,1,8],['Interner Transport','min',0,18,1,4],['Warten','min',0,72,1,42],['Durchsatz','Körbe/h',5,80,1,30]],
 challenge:'Die Ladetür öffnet pünktlicher. Reduziere die Wartezeit von 42 auf 18 Minuten. Was bleibt gleich?',solution:'Die Durchlaufzeit fällt von 54 auf 30 Minuten. Bei unverändert 30 Körben pro Stunde sinkt der mittlere Bestand von 27 auf 15 Körbe. Die kürzere Zeit schafft im Modell keinen zusätzlichen Durchsatz.'},
 {caption:'Kleine Welle, große Bestellung',info:'Vier Wochen mit je 100 Kisten im Mittel. Die Stufen verstärken Abweichungen vom Mittelwert. Ein gemeinsames Kassensignal ersetzt beim Vorlieferanten einen Teil des schwankenden Bestellsignals.',fields:[
 ['Absatzimpuls','Kisten',0,15,1,10],['Reaktion Handel','×',1,3,0.1,3],['Reaktion Vorlieferant','×',1,2,0.1,2],['Anteil Kassensignal','%',0,100,5,0]],
 challenge:'Vergleiche bei 0 und 100 % Kassensignal die Varianz des Vorlieferanten mit der des Endabsatzes.',solution:'Die Quote fällt von 36 auf 4. Bei 100 % sieht der Vorlieferant den tatsächlichen Impuls, verstärkt ihn aber weiterhin selbst mit dem Faktor 2. Ohne Impuls ist die Varianzquote nicht definiert.'},
 {caption:'Ein, vier oder neun Depots?',info:'Wurzelmodell für gleichartige Standorte und unabhängige regionale Nachfragen. Die Distanz folgt k × √(Fläche ÷ Lagerzahl). Die Transportangebote sind feste Monatspreise bei gleichem Service.',fields:[
 ['Reserve bei einem Depot','Kisten',20,300,5,100],['Kostensatz','€/Kiste',0.5,5,0.25,1],['Versorgungsgebiet','km²',100,2500,25,400],['Geometriefaktor k','',0.25,1.5,0.05,0.5],['IT nur im Vierernetz','€/Monat',0,900,10,0]],
 challenge:'Welches Angebot gewinnt bei 350 € monatlichen IT-Kosten im Vierernetz? Bei welchem Aufpreis herrscht Gleichstand?',solution:'Ohne IT kostet das Vierernetz 2.580 € und das Einzeldepot 2.900 €. Ab 320 € Zusatzkosten besteht Gleichstand oder ein Vorteil für das Einzeldepot. Bei 350 € gewinnt es um 30 €.'},
 {caption:'Maschine oder Liefervertrag?',info:'Alle Beträge beziehen sich auf ein Jahr und dieselbe Qualität. Make nutzt Fläche, die sonst Ertrag bringen könnte. Der entgangene Deckungsbeitrag gehört zur Eigenfertigung.',fields:[
 ['Planmenge','Stück',0,20000,100,12500],['Fixkosten Make','€',0,8000,100,4200],['Variabel Make','€/Stk.',0.2,1.6,0.05,0.6],['Fixkosten Buy','€',0,8000,100,600],['Buy inkl. Fracht','€/Stk.',0.2,1.6,0.05,1],['Entgangener Beitrag','€',0,3500,100,0]],
 challenge:'Die Fläche könnte 1.600 € Deckungsbeitrag aus Mohnstrudel bringen. Wann kippt die Entscheidung für 12.500 Schachteln?',solution:'Ohne Zusatznutzen liegt Make um 1.400 € vorn. Genau dieser entgangene Beitrag führt zum Gleichstand. Bei 1.600 € kostet Make wirtschaftlich 13.300 € und Buy 13.100 €.'},
 {caption:'Wenn Zinsen selbst Zinsen tragen',info:'Im einfachen Modell werden Zinsen entnommen und gesammelt. Im zweiten bleiben sie liegen. Beide Linien zeigen die Gesamtsumme inklusive Startkapital. Steuern und Inflation bleiben außen vor.',fields:[
 ['Startkapital','€',1,1000,1,100],['Jahreszins','%',0,6,0.1,2],['Laufzeit','Jahre',0,150,1,150]],
 challenge:'Setze das Startkapital auf 1 €. Wie viel davon ist nach 150 Jahren bei 2 % wirklich Zinsertrag?',solution:'Ohne Wiederanlage erhältst du 3 € Zinsen. Bei Wiederanlage beträgt das Endkapital rund 19,4996 €. Nach Abzug von 1 € Startkapital bleiben rund 18,4996 € Zinsertrag.'}
]
const f=(n:number,d=2)=>n.toLocaleString('de-DE',{maximumFractionDigits:d})
const money=(n:number)=>f(n)+' €'
const icons=[Factory,Truck,ChartBar,Hourglass,ChartSpline,Network,TrendingUp,Percent]
const colors=['var(--chart-1,#086965)','var(--chart-2,#ba3627)','var(--chart-3,#81501b)','var(--chart-4,#2d5983)']
type Row=[string,string]
function DataRows({rows}:{rows:Row[]}){
 return <dl className="labrows">{rows.map(([t,v])=><div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
}
function Legend({labels}:{labels:string[]}){
 return <div className="legend">{labels.map((l,i)=><span key={l}><i style={{background:colors[i]}}/>{l}</span>)}</div>
}
function Chart({series,ticks,labels,unit,xName,cursor}:{series:number[][],ticks:string[],labels:string[],unit:string,xName:string,cursor?:number}){
 const top=Math.max(1,...series.flat())*1.1
 const x=(t:number)=>88+452*t, y=(v:number)=>264-224*v/top
 const short=(n:number)=>n>=1e6?f(n/1e6,1)+' M':n>=10000?f(n/1000,1)+' k':f(n,1)
 return <figure className="labplot"><figcaption>{unit} · {xName}</figcaption>
 <svg role="img" aria-label={labels.join(' und ')+' in '+unit+' nach '+xName} viewBox="0 0 577 313">
 {[0,.25,.5,.75,1].map(t=><g key={t}><text x="77" y={y(top*t)+6} textAnchor="end">{short(top*t)}</text><path d={'M88 '+y(top*t)+'H540'} stroke="var(--lab-grid,#d7d2c0)" strokeWidth="1.5"/></g>)}
 {ticks.map((v,i)=><text key={i} x={x(i/Math.max(1,ticks.length-1))} y="291" textAnchor="middle">{v}</text>)}
 {cursor!=null&&cursor<=1&&cursor>=0&&<path d={'M'+x(cursor)+' 40V264'} stroke="var(--lab-marker,#162d3f)" strokeDasharray="5 6" strokeWidth="2.5"/>}
 {series.map((line,i)=><g key={i} stroke={colors[i]} strokeWidth="4" strokeLinejoin="round" fill="none">
 <polyline strokeDasharray={i===1?'12 5':i===2?'5 5':undefined} points={line.map((v,k)=>x(k/Math.max(line.length-1,1))+','+y(v)).join(' ')}/>
 {line.length<10&&line.map((v,k)=><circle key={k} cx={x(k/(line.length-1))} cy={y(v)} r={7-i} fill="var(--lab-dot,#fcf6e5)"/>)}
 </g>)}</svg><Legend labels={labels}/></figure>
}
function Line({ns,labels,unit}:{ns:number[],labels:string[],unit:string}){
 const total=ns.reduce((a,b)=>a+b)
 return <figure className="stackplot"><div>{ns.map((n,i)=><span key={i} style={{width:100*n/total+'%',background:colors[i]}}>{n/total>.12&&f(n)}</span>)}</div><Legend labels={labels.map((t,i)=>t+' · '+f(ns[i])+' '+unit)}/></figure>
}
function Art({ch,values:v}:{ch:number,values:number[]}){
 function frame(head:string,body:ReactNode,rows:Row[],note:string){
  return <div className="labresult"><div className="tag">Dein Ergebnis</div><h2 aria-live="polite">{head}</h2>{body}<DataRows rows={rows}/><div className="tip"><Lightbulb/><div>{note}</div></div></div>
 }
 if(ch===3){
  const a=production(v)
  return frame(f(a.good,3)+' gute Stück im Mittel',<div className="capacity">{a.rates.map((n,i)=><div key={i} className={a.rate===n?'stop':''}><strong>{['Formen','Backen','Verpacken'][i]}</strong><div><i style={{width:n/210*100+'%'}}/></div><b>{n}/h</b></div>)}</div>,
  [['Engpass',a.bottleneck],['Kapazität in der Schicht',a.rate+' × '+f(v[3])+' = '+f(a.out)+' Stk.'],['Gute Stück',f(a.out)+' × '+f(v[4])+' %'],[a.gap>0?'Fehlmenge im Mittel':'Reserve im Mittel',f(Math.abs(a.gap),3)+' Stk.']],
  a.gap>0?'Bei unveränderter Rate fehlen rechnerisch '+f(60*a.gap/a.rate/(v[4]/100))+' Minuten. Für ganze Stück und Schwankungen brauchst du noch Reserve.':'Die Menge reicht im Erwartungswert. Zeit und Qualitätsreserven entscheiden, wie sicher die Zusage ist.')
 }
 if(ch===4){
  const a=freight(v)
  return frame(money(a.profit)+' Ergebnis',<Line ns={[a.paid,v[1]]} labels={['Last','Leer']} unit="km"/>,
   [['Verkehrsleistung',f(a.tkm)+' tkm'],['Auslastung auf Lastfahrten',f(a.utilization)+' %'],['Erlös',money(a.revenue)],['Diesel',f(a.fuel)+' l · '+money(a.fuelCost)],['Treibstoffproduktivität',f(a.productivity)+' km/l'],['Personal',money(a.wages)],['Gesamtkosten inkl. Fahrzeug',money(a.cost)],['Wirtschaftlichkeit',f(a.ratio,3)],['Umsatzrendite',a.margin===null?'Bei 0 € Umsatz undefiniert':f(a.margin)+' %']],
   'Ein zusätzlicher Lastkilometer statt eines Leerkilometers bringt bei gleichem Verbrauch '+money(v[3])+' mehr Erlös. Die Ladung in Tonnen verändert hier die Verkehrsleistung. Der Tarif gilt pro Kilometer.')
 }
 if(ch===5){
  const a=dupont(v)
  return frame(f(a.roi)+' % ROI',<figure className="roitree">
   <div><div><b>{f(a.profit)}</b><span>Gewinn</span></div><i>÷</i><div><b>{f(v[0])}</b><span>Umsatz</span></div>
   <div><b>{f(v[0])}</b><span>Umsatz</span></div><i>÷</i><div><b>{f(a.capital)}</b><span>Kapital</span></div></div>
   <div><div><b>{f(a.margin)} %</b><span>Marge</span></div><i>×</i><div><b>{f(a.turnover,3)}</b><span>Umschlag</span></div></div>
   <div><div><b>{f(a.roi)} %</b><span>Return on Investment</span></div></div>
   </figure>,[['Betrieblicher Aufwand',f(a.costs)+' Tsd. €'],['Betriebserfolg',f(a.operating)+' Tsd. €'],['Betriebliche Wirtschaftlichkeit',a.eff==null?'Ohne Aufwand undefiniert':f(a.eff)],['Umlaufvermögen',f(a.current)+' Tsd. €'],['Kontrollrechnung',f(a.profit)+' ÷ '+f(a.capital)+' × 100 = '+f(a.roi)+' %']],
   'Der Umsatz kürzt sich heraus. Für die Multiplikation zählen die ungerundeten Werte.'+(a.profit<0?' Bei Verlust macht weniger Kapital die Rendite stärker negativ.':' Umsatz allein sagt wenig über die Kapitalrendite.'))
 }
 if(ch===6){
  const a=processTime(v)
  return frame(f(a.time)+' Minuten Durchlaufzeit',<Line ns={v.slice(0,3)} labels={['Bearbeiten','Transport','Warten']} unit="min"/>,
   [['Anteil wertschöpfender Zeit',f(a.eff)+' %'],['Zeit in Stunden',f(a.time/60,4)+' h'],['Mittlerer Bestand',v[3]+' × '+a.time+' / 60 = '+f(a.stock)+' Körbe'],['Zeitänderung gegenüber 54 min',f(-a.saved)+' %']],
   'Die Rechnung braucht deckungsgleiche Prozessgrenzen. Prüfe, ob die bisherige Schlange beim Kunden oder bei einem Partner wieder auftaucht.')
 }
 if(ch===7){
  const a=whip(v)
  const names=['Absatz','Handel','Vorlieferant']
  return frame(a.factors[2]===null?'Konstanter Absatz':f(a.factors[2]!)+'-fache Varianz',<Chart series={a.series} ticks={['1','2','3','4']} labels={names} unit="Kisten" xName="Woche"/>,
    names.map((t,i)=>[t+' · Spanne / Varianz',f(a.spans[i])+' / '+f(a.vars[i],3)]),a.vars[0]?'Varianz in Kisten². Die letzte Varianz geteilt durch die erste ergibt '+f(a.vars[2],3)+' / '+f(a.vars[0])+' = '+f(a.factors[2]!,3)+'. Die Spanne in Kisten wächst mit dem einfachen Faktor.':'Alle vier Werte sind gleich. Das Verhältnis 0 ÷ 0 ist undefiniert. Setze einen Absatzimpuls größer null.')
 }
 if(ch===13){
  const a=network(v)
  return frame(a.winners.length>1?'Gleichstand bei '+money(a.low):a.winners[0].n+(a.winners[0].n===1?' Depot':' Depots')+' für '+money(a.low),
  <div className="mininets">{a.plans.map(p=><div key={p.n} className={a.winners.includes(p)?'bestnet':''}>
   <svg viewBox="0 0 120 120" aria-hidden="true">{Array.from({length:p.n},(_,i)=>{const n=Math.sqrt(p.n),x=(i%n+.5)*120/n,y=(Math.floor(i/n)+.5)*120/n;return <g key={i} transform={'translate('+x+' '+y+')'}>
    <rect x={-60/n} y={-60/n} width={120/n} height={120/n} stroke="#7ea294" fill="none" strokeDasharray="4 2"/>
    <path d="M-12 -4L0 -12 12 -4V10H-12Z" fill="var(--chart-1,#176d64)" stroke="var(--lab-house,#142d3e)"/><path d="M-6 10V0H6V10M-5 4H5" fill="var(--lab-door,#fff7e7)" stroke="var(--lab-house,#142d3e)"/></g>})}</svg>
    <b>{p.n===1?'1 Depot':p.n+' Depots'}</b><span>Ø {f(p.distance)} km</span><strong>{money(p.cost)}</strong></div>)}</div>,
   a.plans.map(p=>[p.n+' × Standort · '+f(p.safety)+' Kisten',f(p.transport)+' + '+f(p.building)+' + '+f(p.safety*v[1])+(p.it?' + '+f(p.it):'')+' €']),
   'Je Zeile addierst du Transport, Gebäude, Reserve und ggf. IT. Die Reserve ist die Summe über alle Lager. Fläche und k ändern hier nur die Distanz. Ein Preis pro Kilometer ist nicht vereinbart.')
 }
 if(ch===15){
  const a=makeBuy(v),qty=v[0]
  const seq=Array.from({length:41},(_,i)=>i*500)
  return frame(Math.abs(a.diff)<.001?'Gleichstand':(a.diff>0?'Buy':'Make')+' spart '+money(Math.abs(a.diff)),<Chart series={[seq.map(a.make),seq.map(a.buy)]} ticks={['0','5.000','10.000','15.000','20.000']} labels={['Make','Buy']} unit="Euro pro Jahr" xName="Stückzahl" cursor={qty/20000}/>,
  [['Make inkl. entgangenem Beitrag',money(a.make(qty))],['Buy inkl. Fracht',money(a.buy(qty))],['Schnittpunkt',a.cross===null?a.fix===0?'Identische Kosten':'Parallele Geraden':a.cross<0?'Nur bei negativer Menge':f(a.cross)+' Stück']],
  'Die gestrichelte Senkrechte zeigt die Planmenge. '+(a.cross===null?'Bei identischen Stücksätzen zählt allein der fixe Unterschied.':'Für den Schnittpunkt rechnest du ('+f(a.fix)+' €) ÷ ('+f(a.delta)+' €/Stk.). Prüfe auch Kapazität und Lieferfähigkeit.'))
 }
 const a=interest(v),t=v[2],max=Math.max(4,Math.ceil(t/4)*4)
 const seq=Array.from({length:max+1},(_,i)=>i)
 return frame(f(a.compound(t),4)+' € Endkapital',<Chart series={[seq.map(a.linear),seq.map(a.compound)]} ticks={Array.from({length:5},(_,i)=>String(i*max/4))} labels={['Zinsen entnehmen','Zinsen wiederanlegen']} unit="Euro" xName="Jahre" cursor={t/max}/>,
 [['Einfacher Zinsertrag',f(a.simpleYield,4)+' €'],['Zinsertrag bei Wiederanlage',f(a.compoundYield,4)+' €'],['Zusätzlicher Ertrag',f(a.bonus,4)+' €']],
 'Der senkrechte Strich markiert die gewählte Laufzeit. Beim Endkapital bleibt der Anfangsbetrag dabei. Für den reinen Zinsertrag ziehst du ihn ab.')
}
function FieldControl({field,data,set}:{field:Field,data:number,set:(n:number)=>void}){
 const [label,unit,min,max,step]=field
 const [temp,edit]=useState(String(data).replace('.',','))
 useEffect(()=>edit(String(data).replace('.',',')),[data])
 const tune=()=>{const v=numberOf(temp);if(Number.isFinite(v)){const n=Number(Math.max(min,Math.min(max,min+Math.round((v-min)/step)*step)).toFixed(4));set(n);edit(String(n).replace('.',','))}else edit(String(data).replace('.',','))}
 return <div className="dials"><div><span>{label}{unit?' · '+unit:''}</span><input aria-label={label+' als Zahl'} type="text" inputMode="decimal" value={temp} onChange={e=>edit(e.target.value)} onBlur={tune} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></div>
 <input aria-label={label} type="range" min={min} max={max} step={step} value={data} onChange={e=>set(+e.target.value)}/></div>
}
export default function Labs({start}:{start:number}){
 const ch=labIds.includes(start)?start:5
 const pos=labFor(ch),active=activities[pos]
 const [values,set]=useState(active.fields.map(f=>f[5]))
 const [preset,pick]=useState(0)
 const change=(i:number,n:number)=>set(v=>v.map((a,j)=>j===i?n:a))
 const brief=()=>{
  const v=values
  if(ch===3)return 'Gute Stück · '+f(production(v).good,3)
  if(ch===4)return 'Ergebnis · '+money(freight(v).profit)
  if(ch===5)return 'ROI · '+f(dupont(v).roi)+' %'
  if(ch===6)return 'Mittlerer Bestand · '+f(processTime(v).stock)+' Körbe'
  if(ch===7){const x=whip(v).factors[2];return 'Varianzquote · '+(x===null?'undefiniert':f(x))}
  if(ch===13){const x=network(v);return x.winners.map(a=>String(a.n)).join(' / ')+' Depot'+(x.winners[0].n===1?'':'s')+' · '+money(x.low)}
  if(ch===15){const x=makeBuy(v).diff;return Math.abs(x)<.001?'Gleichstand':(x>0?'Buy':'Make')+' spart '+money(Math.abs(x))}
  return 'Endkapital · '+f(interest(v).compound(v[2]),4)+' €'
 }
 return <><Top tag="Acht interaktive Modelle" title="Rechenwerkstatt">Verändere einen Wert und beobachte, was mit dem Ergebnis passiert. Schätze zuerst, dann rechne nach.</Top>
 <nav className="labtabs" aria-label="Modell auswählen">{labIds.map((n,i)=>{const I=icons[i];return <SiteLink key={n} className="minibtn" aria-current={ch===n?'page':undefined} href={'#labor/'+n}><I/>{labs[i]}</SiteLink>})}</nav>
 <div className="labhead"><div className="tag">Modell {pad(pos+1)} · {lesson(ch).short}</div><h2>{active.caption}</h2><p>{active.info}</p></div>
 <div className="labbody"><aside className="panel"><div className="between"><h3>Eingaben</h3><button className="jump small" onClick={()=>set(ch===5?roiCases[preset].values:active.fields.map(f=>f[5]))}><RotateCcw/> Zurücksetzen</button></div>
 {ch===5&&<label className="field below">Rechenfall<select value={preset} onChange={e=>{pick(+e.target.value);set(roiCases[+e.target.value].values)}}>{roiCases.map((p,i)=><option key={i} value={i}>{p.name}</option>)}</select></label>}
 <div className="mobileanswer">{brief()}</div><div className="sliders">{active.fields.map((field,i)=><FieldControl key={i} field={field} data={values[i]} set={n=>change(i,n)}/>)}</div>
 <p className="mini">Die Zahlenfelder übernehmen mit Enter den nächsten zulässigen Reglerwert.</p></aside>
 <section className="panel laboutput"><Art ch={ch} values={values}/><div className="tryit"><div className="tag">Probier’s mit den Startwerten{ch===5?' der Bäckerei':''}</div><p>{active.challenge}</p><details><summary>Auflösen</summary><p>{active.solution}</p></details></div>
 <div className="actions below"><SiteLink className="btn green" href={'#training/'+ch}>Kapitel üben <ArrowRight/></SiteLink><SiteLink href={chapter(ch)} className="jump"><BookOpen/> Theorie</SiteLink><SiteLink href={"#lesen/"+(133+pos)} className="jump">Im Buch · S. {133+pos}</SiteLink></div></section>
 </div></>
}
