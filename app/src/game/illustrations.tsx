import { Star } from 'lucide-react'
import { calcVariance, euros, fmt, money2, pct, ripple, type Costs, type Model, type Plot, type Report } from './engine'

// Hedi, the shift supervisor. A crooked toque and round wire glasses.
export function Hedi({happy=true}:{happy?:boolean}){
 return <svg viewBox="0 0 100 102" className="kc-hedi" aria-hidden="true">
  <circle cx="49" cy="57" r="44" fill="#ffb940" stroke="#142f40" strokeWidth="2"/>
  <g stroke="#142f40" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
   <path fill="#f3e6ba" d="M18 88Q27 75 40 77L65 75Q78 77 82 86Q53 114 18 88Z"/>
   <path fill="#08736f" d="M33 95L37 78L43 78L41 97Q51 101 62 97L56 77L65 76L72 94Q53 106 33 95Z"/>
   <path fill="#ca402a" d="M40 77L48 88L58 89L66 74L49 78Z"/>
   <g transform="rotate(-8 49 53)">
    <path d="M34 79C29 85 11 80 13 66C5 62 8 52 15 47C11 37 25 27 33 32Q39 19 54 28Q76 18 84 47C97 49 95 64 87 66Q85 81 72 77L43 67Z" fill="#ede5d0"/>
    <path d="M27 48C18 40 13 59 26 61C28 82 53 89 71 75Q79 70 80 56C91 54 87 40 78 46Q75 29 58 29L39 35Z" fill="#efab78"/>
    <path d="M25 51Q36 48 36 37Q50 49 67 34Q68 46 79 46Q85 31 64 27L27 29Z" fill="#fdf9dc"/>
    <path fill="#fffcf4" d="M24 39L22 30C2 30 4 8 22 10C29 -2 43 2 49 10C65 2 75 10 75 19C87 19 86 31 78 35L75 42Q54 31 24 39Z"/>
    <path fill="none" d="M23 30Q46 20 78 35M32 20L34 26M61 21L59 27"/>
    <path d="M28 52L20 50M49 55Q54 52 59 55M78 52L82 48" fill="none"/>
    <ellipse cx="39" cy="55" rx="10" ry="9" fill="#ffdda0"/>
    <ellipse cx="68" cy="55" rx="10" ry="9" fill="#ffdda0"/>
    <g fill="#152f40" stroke="none">
     <ellipse cx="42" cy="54" rx="2.6" ry="3.9"/>
     <ellipse cx="70" cy="54" rx="2.6" ry="3.9"/>
    </g>
    <g fill="none"><path d="M34 44L40 42M68 43L74 44M55 58L60 62L55 64"/>
     <path d={happy?'M45 68Q55 77 65 67':'M47 72Q55 68 61 71'}/>
    </g>
    <path d="M28 64L34 65M74 63L77 62" stroke="#c43828" strokeWidth="4"/>
   </g>
  </g>
 </svg>
}

export function Stars({score}:{score:number}){
 return <span className="kc-stars" role="img" aria-label={score+' von 3 Sternen'}>
  {[1,2,3].map(n=><Star key={n} size={21} strokeWidth={2} fill={score>=n?'#ffbf35':'transparent'}/>)}
 </span>
}

export function Wave({state}:{state:Pick<Model,'rounds'>}){
 const rs=state.rounds.map(r=>r.data),v=ripple(rs)
 if(!rs.length)return null
 const demand=rs.map(r=>r.order/10),supply=rs.map(r=>r.supply)
 return <figure className="kc-wave">
  <figcaption>Bedarf & Bestellung in kg
   <strong>Faktor {v===null?'ab Tag 2':fmt(v,2)}</strong>
  </figcaption>
  <svg role="img" aria-label={'Bedarf in kg '+demand.join(', ')+'. Bestellungen in kg '+supply.join(', ')} viewBox="0 0 304 110">
   {[0,5,10,15,20].map(n=><g key={n}>
    <text x="0" y={94-n*4} fill="currentColor" fontSize="11">{n}</text>
    <path d={'M20 '+(90-n*4)+'H296'} stroke="currentColor" opacity=".21"/>
   </g>)}
   {rs.map((_,i)=><text key={i} x={30+64*i} y="108" textAnchor="middle" fill="currentColor" fontSize="11">T{i+1}</text>)}
   {[demand,supply].map((row,j)=><g key={j} stroke={j===0?'var(--chart-1,#006a66)':'var(--chart-2,#bc3526)'} fill="none" strokeWidth="2.7">
    <polyline strokeDasharray={j?'6 3':undefined} points={row.map((n,i)=>(30+64*i)+','+(90-4*n)).join(' ')}/>
    {row.map((n,i)=>j?<rect key={i} x={27+i*64} y={87-4*n} width="6" height="6" fill="var(--lab-dot,#fffdf3)"/>:<circle key={i} cx={30+i*64} cy={90-4*n} r="4" fill="var(--chart-1,#006a66)"/>)}
   </g>)}
  </svg>
  <div><span>● Bedarf</span><span>□ Bestellung</span></div>
  <small>Varianz der Bestellung {fmt(calcVariance(supply),2)} kg² · Varianz des Bedarfs {fmt(calcVariance(demand),2)} kg²</small>
 </figure>
}

export function DuPont({state}:{state:Pick<Model,'profit'|'sales'|'capital'>}){
 const {profit,sales,capital}=state
 if(!capital||!sales)return null
 return <figure className="kc-tree">
  <figcaption>Alle geplanten Filialen</figcaption>
  <div><span>Gesamt-ROI<strong>{pct(100*profit/capital)}</strong></span></div>
  <section><span>Umsatzrendite<strong>{pct(100*profit/sales)}</strong></span><b>×</b><span>Kapitalumschlag<strong>{fmt(sales/capital,3)}×</strong></span></section>
  <small>{euros(profit)} Gewinn · {euros(sales)} Umsatz · {euros(capital)} Kapital</small>
 </figure>
}

function VolumePlot({plot}:{plot:Plot}){
 const max=Math.max(1,...plot.rows.flatMap(row=>[row.amount,row.limit??0]))
 return <figure className="kc-volume">
  <figcaption>{plot.title}</figcaption>
  {plot.rows.map(({name,amount,limit,text,from=0},i)=><div key={i}>
    <span>{name}<b>{text}</b></span>
    <div className="kc-track" aria-hidden="true">
     <i style={{left:'min('+from/max*100+'%,100% - 4px)',width:(amount-from)/max*100+'%',minWidth:amount===from?4:0}}/>
     {limit!==undefined&&<b style={{left:'clamp(0px,'+limit/max*100+'% - 2px,100% - 4px)'}}/>}
    </div>
   </div>)}
  <small>{plot.note}</small>
 </figure>
}

function Crossing({costs,cases}:{costs:Costs;cases:number}){
 const {fixed,price,variable,internal,external}=costs
 const point=fixed/(price-variable)
 const nx=Math.ceil(Math.max(cases,point*1.35)/20)*20,ny=Math.ceil(nx*price/20)*20
 const sx=(n:number)=>36+260*n/nx,sy=(n:number)=>134-113*n/ny
 const crossing=money2(price*point)
 return <figure className="kc-volume kc-crossing">
  <figcaption>Kostenvergleich je Menge</figcaption>
  <svg viewBox="0 0 310 160" role="img" aria-label={'Kosten in Euro. Gleiche Kosten von '+euros(crossing)+' bei '+fmt(Math.round(point))+' Stück.'}>
   {[0,ny/2,ny].map(n=><g key={n}>
    <text x="29" y={sy(n)+4} fontSize="11" fill="currentColor" textAnchor="end">{n}</text>
    <path d={'M36 '+sy(n)+'H296'} fill="none" stroke="#cec5ad" strokeWidth="1.2"/>
   </g>)}
   {[0,nx/2,nx].map(n=><text x={sx(n)} y="148" textAnchor="middle" fill="currentColor" fontSize="11" key={n}>{n}</text>)}
   <path d="M36 17V134H296" fill="none" stroke="currentColor" strokeWidth="1.3"/>
   <text x="20" y="12" fontSize="11" fill="currentColor">€</text>
   <text x="240" y="157" fontSize="11" fill="currentColor">Stück</text>
   <path d={'M36 '+sy(fixed)+'L296 '+sy(fixed+nx*variable)} fill="none" stroke="var(--chart-1,#076963)" strokeWidth="3"/>
   <path d={'M36 134L296 '+sy(nx*price)} fill="none" stroke="var(--chart-2,#bd3424)" strokeDasharray="5 3" strokeWidth="3"/>
   <path d={'M'+sx(point)+' '+sy(crossing)+'V134'} stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2"/>
   <circle cx={sx(point)} cy={sy(crossing)} r="5" stroke="currentColor" strokeWidth="2" fill="#ffbf35"/>
   <text x={sx(point)} y={sy(crossing)-14} fontSize="12" fontWeight="800" textAnchor="middle" fill="currentColor">{fmt(point)} Stk.</text>
  </svg>
  <div><span>━ Eigenfertigung</span><span>┄ Zukauf</span></div>
  <small>Reine Kostenlinien ohne Kapazitätsgrenzen. Prüfe für deine {cases} Stück beide Limits. Du schaffst selbst {internal}, die Partnerbäckerei höchstens {external} Stück.</small>
 </figure>
}

export function CasePlot({entry}:{entry:Report}){
 const {plot,costs}=entry.ui
 if(plot)return <VolumePlot plot={plot}/>
 if(costs)return <Crossing costs={costs} cases={entry.data.order}/>
 return null
}

export function Preview({state}:{state:Model}){
 const {rounds,view,review}=state
 const result=review?rounds:[...rounds,view]
 const total=(key:'capital'|'profit'|'revenue')=>money2(result.reduce((sum,r)=>sum+r.data[key],0))
 const roi=view.data.capital>0
 return <>
  <p className="kc-preview-name">{review?'Letzte Abrechnung':'Vorschau mit deinem aktuellen Plan'}</p>
  {view.ui.plot||view.ui.costs?<CasePlot entry={view}/>:
    roi?<DuPont state={{profit:total('profit'),capital:total('capital'),sales:total('revenue')}}/>:
    <Wave state={{rounds:result}}/>}
 </>
}
