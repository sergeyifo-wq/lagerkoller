import { ArrowRight, BadgeCheck, CircleAlert, Check, ChevronRight, Minus, Plus, RotateCcw, Route, Target, Undo2 } from 'lucide-react'
import { euros, fmt, medals, MISSIONS, money2, pct, pieces, type Field, type Id, type Key, type Model, type Note, type Point, type Run } from './engine'
import { Stars } from './illustrations'
import { StudyLinks, unitFor } from './panel'

export function GoalStrip({state,open}:{state:Model,open:()=>void}){
 const started=state.rounds.length>0
 const name='Ziele öffnen. '+state.goals.map(g=>g.label+(started?' aktuell '+g.value+'.':'')+' Ziel '+g.target+'.').join(' ')
 const target=(s:string)=>!started?s:/^\d+ von /.test(s)?s.replace(/^\d+ /,''):'Ziel '+s
 return <button type="button" className={'kc-goals kc-goals-'+state.goals.length} onClick={open} aria-label={name} aria-haspopup="dialog">
  <span className="kc-goal-heading"><Target size={23}/>Ziele</span>
  {state.goals.map(g=><span key={g.label} className={'kc-goal'+(started&&g.met?' is-met':state.end?' is-short':'')}>
   <span>{g.label}</span>
   <span>{started&&<strong>{g.value} </strong>}<span>{target(g.target)}</span>{started&&g.met&&<Check size={15}/>}</span>
  </span>)}
  <ChevronRight className="kc-goals-arrow" size={18}/>
 </button>
}

export function Facts({facts,neck=false}:{facts:Note[],neck?:boolean}){
 const min=neck?Math.min(...facts.map(([,v])=>parseInt(v,10))):-1
 return <dl className="kc-facts">
  {facts.map(([name,value],i)=>{
   const isNeck=neck&&parseInt(value,10)===min
   return <div key={i} className={isNeck?'is-neck':''}><dt>{name}{isNeck&&<span className="kc-for-at">, Engpass</span>}</dt><dd>{value}</dd></div>
  })}
 </dl>
}

type Edit=(key:Key,value:number,quiet?:boolean)=>void

function Adjustment({field,value,onEdit}:{field:Field,value:number,onEdit:Edit}){
 const {choices,limits,label,key,hint,unit}=field
 const [min,max,step]=limits??[0,0,1],p=max>min?100*(value-min)/(max-min):0
 const display=fmt(value)+(unit?' '+unit:'')
 return <div className="kc-input" data-control={key} role="group" aria-labelledby={'kc-label-'+key}>
  <div className="kc-input-name">
   <span id={'kc-label-'+key}>{label}</span>{limits&&<output htmlFor={'kc-slider-'+key}>{display}</output>}
  </div>
  {limits&&<div className="kc-slider">
    <button type="button" aria-label={label+' verringern'} onClick={()=>onEdit(key,value-step)} disabled={value<=min}><Minus size={17}/></button>
    <input id={'kc-slider-'+key} type="range" min={min} max={max} step={step} value={value}
     disabled={min===max} aria-labelledby={'kc-label-'+key} aria-valuetext={display}
     onChange={e=>onEdit(key,Number(e.target.value),true)}
     style={{background:'linear-gradient(to right,var(--kc-track-on,#08716b) '+p+'%,var(--kc-track-off,#d1d1bc) '+p+'%) center / 100% 7px no-repeat'}}/>
    <button type="button" aria-label={label+' erhöhen'} onClick={()=>onEdit(key,value+step)} disabled={value>=max}><Plus size={17}/></button>
   </div>}
  {choices&&<div className={'kc-options kc-options-'+choices.length}>
   {choices.map((o,i)=><button type="button" key={o.label} aria-pressed={i===value} onClick={()=>onEdit(key,i)}>
    <b>{o.label}</b><span>{o.note}</span>
   </button>)}
  </div>}
  {hint&&<small>{hint}</small>}
 </div>
}

const groups=['Einkauf','Backstube','Tour']
export const freeGroup=(point:Point)=>point==='mill'?0:point==='bakery'?1:2
type PlanningProps={run:Run;state:Model;group:number;setGroup:(i:number)=>void;onEdit:Edit;send:()=>void}
export function Planning({run,state,group,setGroup,onEdit,send}:PlanningProps){
 const {id,draft}=run,{ui:u,data:r}=state.view
 const fields=u.fields.filter(f=>id!==0||freeGroup(f.point)===group)
 return <>
  <p className="kc-story">{u.story}</p>
  <Facts facts={u.facts} neck={id===1}/>
  {id===0&&<div role="group" aria-label="Planungsbereich" className="kc-tabs">
   {groups.map((g,i)=><button type="button" key={g} aria-pressed={i===group} onClick={()=>setGroup(i)}>{i+1} {g}</button>)}
  </div>}
  <div className="kc-edits">{fields.map(f=><Adjustment key={f.key} field={f} value={draft[f.key]} onEdit={onEdit}/>)}</div>
  <div className="kc-forecast" aria-live="polite">
   <ArrowRight size={18}/><span>{u.forecast}
    {id===0&&<small>Kapazität {[100,150,200][draft.c]} Stk. · {draft.d} Lager · {draft.e?'Transporter':'Lastenrad'} · Rücklage {euros(money2(250+state.profit))}</small>}
    {id===3&&draft.b===1&&run.turns.at(-1)?.b!==1&&<small>8 € einmalig. Die Verbindung bleibt bis zum Ende aktiv.</small>}
    {id===8&&<small>ROI im Verbund nach diesem Plan {pct(100*(state.profit+r.profit)/(state.capital+r.capital))}</small>}
   </span>
  </div>
  <button type="button" className="kc-primary" onClick={send}>{u.action}<ArrowRight size={21}/></button>
 </>
}

const rescue=[
 'Prüfe die Fahrzeit vor dem Abrechnen. Liefere genug für alle Gäste und plane den morgigen Mehlbedarf mit dem Stammkundenbonus.',
 'Vergleiche den Auftrag mit jeder Station. Verstärke den Engpass, dann stelle die Bestellmenge am Backplan ein.',
 'Vergleiche für jeden Einkauf die gesparte Anfahrt mit den Lagerkosten. Prüfe dabei schon den Bedarf von übermorgen.',
 'Plane mit dem Durchschnitt von 11 kg und beobachte den Puffer. Große Sprünge kosten dich den Varianzfaktor.',
 'Teste die beiden Fahrzeuge jeweils mit der kleinsten Lagerzahl, die noch schnell genug ist. Vergleiche dann die Gesamtkosten.',
 'Prüfe jeweils beide Reihenfolgen mit einem Wagen. Reserviere dir das Budget für zu enge Doppelfristen.',
 'Plane die sichere Mindestmenge an Marille vorab. Der flexible Teil soll den möglichen Mehrbedarf abdecken und in die Frist passen.',
 'Prüfe die kritische Menge. Bei der Großbestellung zählt die Alternative aus eigener Grundlast und zugekaufter Spitze.',
 'Betrachte den ROI aller Filialen zusammen. Auch eine teurere Miete kann durch weniger gebundenes Kapital helfen.'
]

type OutcomeProps={run:Run;state:Model;next:()=>void;undo:()=>void;reset:(newGame:boolean)=>void;picker:()=>void;start:(id:Id)=>void;ledger:()=>void;replay:()=>void;still:boolean}
export function Outcome({run,state,next,undo,reset,picker,start,ledger,replay,still}:OutcomeProps){
 const {view:{data:r},end,won,score}=state,{id}=run
 const day=state.rounds.length,series=unitFor(id)
 const below=state.goals.filter(g=>!g.met)
 const bankrupt=id===0&&state.profit< -250
 return <>
  {end&&<div className={'kc-award'+(won?' is-gold':'')} role="status">
   {won?<><Stars score={score}/><b>{score===3?'Meisterleistung!':'Alle Ziele erreicht!'}</b></>:<><CircleAlert size={18}/>{bankrupt?'Rücklage aufgebraucht':below.length===1?'Ein Ziel ist noch offen':below.length+' Ziele sind noch offen'}</>}
  </div>}
  {!end&&<p className={'kc-stamp'+(r.success?'':' is-caution')}>
   {r.success?<BadgeCheck size={18}/>:<CircleAlert size={18}/>}
   {series} {day} abgerechnet · {pieces(r.sold)} verkauft
  </p>}
  {id===5&&<button type="button" className="kc-button kc-replay" onClick={replay} aria-controls="kc-world">
   <Route size={19}/>{still?'Tour auf der Karte ansehen':'Tour noch einmal ansehen'}
  </button>}
  {end?<ul className="kc-results">
   {state.goals.map(g=><li key={g.label} className={g.met?'':'is-short'}>
    {g.met?<Check size={16}/>:<CircleAlert size={16}/>}<span>{g.label}</span><b>{g.value}</b><span>{g.target}</span>
   </li>)}
  </ul>:<Facts facts={r.notes}/>}
  <button type="button" className="kc-bookline" aria-haspopup="dialog" onClick={ledger}>
   <span>
    Erlös {euros(end?state.sales:r.revenue)} − Kosten {euros(end?money2(state.sales-state.profit):r.cost)}
    <strong>{end?'Gesamtgewinn':'Gewinn'} {euros(end?state.profit:r.profit)}</strong>
   </span>
   <ChevronRight size={17}/>
  </button>
  {!end&&<p className="kc-lesson">{r.reasoning}</p>}
  {end&&<p className="kc-lesson">{won?
   score<3?medals[id]:id===0?'Eine volle Woche geschafft. Teste deine Strategie mit neuen Tagesereignissen.':MISSIONS[id].tag+' sitzt. Erkläre jetzt ohne Karte, warum deine Strategie aufgegangen ist.':
   rescue[id]}</p>}
  {end?<div className="kc-actions">
   {won?<button type="button" className="kc-primary" onClick={id===0?()=>reset(true):id===8?picker:()=>start((id+1) as Id)}>
    {id===0?'Neue Woche':id===8?'Zum Schichtplan':'Weiter zu Schicht 0'+(id+1)}<ArrowRight size={20}/>
   </button>:<button type="button" className="kc-primary" onClick={()=>reset(false)}><RotateCcw size={19}/>Noch einmal versuchen</button>}
   {won?<button type="button" className="kc-button kc-block" onClick={()=>reset(false)}><RotateCcw size={16}/>Gleiche Aufgaben wiederholen</button>:
    <button type="button" className="kc-link kc-block" onClick={picker}>Andere Schicht wählen<ArrowRight size={16}/></button>}
  </div>:<>
   <button type="button" className="kc-primary" onClick={next}>Weiter zu {series} {day+1}<ArrowRight size={20}/></button>
   <button type="button" className="kc-link kc-block" onClick={undo}><Undo2 size={16}/>{series} {day} neu planen</button>
  </>}
  {end&&<StudyLinks id={id}/>}
 </>
}
