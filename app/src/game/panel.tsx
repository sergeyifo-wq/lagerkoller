import {SiteLink} from '../site.tsx'
import { useLayoutEffect, useRef } from 'react'
import { Images, ArrowRight, BookOpen, Check, ChevronRight, CircleCheck, CircleDashed, Dice5, ListOrdered, RotateCcw, Star, X, Zap } from 'lucide-react'
import { campaign, challenge, euros, fmt, medals, MISSIONS, model, money2, pct, pieces, type Id, type Model, type Report, type Run, type Save } from './engine'
import { CasePlot, DuPont, Preview, Wave } from './illustrations'

export type Panel='guide'|'picker'|'ledger'|'formula'|'restart'|'goals'
const titles:Record<Panel,string>={
 guide:'So spielst du',picker:'Schichtplan',ledger:'Kassenbuch',formula:'Rechenhilfe',restart:'Neu anfangen?',goals:'Schichtziele'
}
export const unitFor=(id:Id)=>id===8?'Filiale':'Tag'
export const idLabel=(id:Id)=>id?'Schicht 0'+id:'Freies Spiel'

export function StudyLinks({id}:{id:Id}){
 const c=MISSIONS[id].chapter
 return <div className="kc-reads">
  <SiteLink href={'/lernen#kapitel/'+c}><BookOpen size={16}/>Kapitel {c} lernen</SiteLink>
  <SiteLink href={'/lernen#feed/k'+c}><Images size={16}/>Memes spielen</SiteLink>
  <SiteLink href="/lernen#express"><Zap size={16}/>Cram-Modus</SiteLink>
 </div>
}

function Criteria({id,state}:{id:Id,state:Model}){
 const {rounds,goals,cover,sales,profit}=state
 const requested=rounds.reduce((n,r)=>n+r.data.order,0),delivered=rounds.reduce((n,r)=>n+r.data.sold,0)
 return <>
  <p>{challenge(id)}</p>
  <ul className="kc-criteria">{goals.map((g,i)=><li key={i}>
    {rounds.length&&g.met?<CircleCheck size={18}/>:<CircleDashed size={18}/>}
    <span>{g.label}<small>Ziel {g.target}</small></span><strong>{rounds.length?g.value:'–'}</strong>
   </li>)}
  </ul>
  <p>{requested?'Du hast '+fmt(delivered)+' von '+pieces(requested)+' verkauft. Deine Mengendeckung beträgt '+pct(cover)+'.':'Die Mengendeckung ist die insgesamt verkaufte Menge geteilt durch die insgesamt bestellte Menge.'}</p>
  {rounds.length>0&&<p>Bei {euros(sales)} Umsatz hast du {euros(profit)} Gewinn erzielt.{id===0&&' Deine Rücklage beträgt '+euros(money2(250+profit))+'.'}</p>}
  {id===3&&<Wave state={state}/>}
  {id===8&&<DuPont state={state}/>}
  <p className="kc-bonus"><Star size={19} fill="#ffbf35"/><span>Ein Stern für alle erreichten Ziele. {medals[id]}</span></p>
  <small>Es zählt der Stand am Ende. Die Anzeige unter der Karte erfasst nur abgeschlossene {id===8?'Filialen':'Tage'}.</small>
 </>
}

function LedgerEntry({entry,i,id,open}:{entry:Report,i:number,id:Id,open:boolean}){
 const {ui,data:r}=entry
 return <details className="kc-entry" open={open}>
  <summary><ChevronRight size={17}/><span>{unitFor(id)} {i+1} · {ui.title}</span><strong>{euros(r.profit)}</strong></summary>
  <p>{ui.story}</p>
  <p className="kc-math">{r.reasoning}</p>
  <CasePlot entry={entry}/>
  <table>
   <caption>{pieces(r.sold)} verkauft, {pieces(r.made)} hergestellt bzw. beschafft</caption>
   <tbody>
    <tr><th>Verkaufserlös</th><td>{euros(r.revenue)}</td></tr>
    {r.expenses.map(([name,amount],j)=><tr key={j}><td>{name}</td><td>−{euros(amount)}</td></tr>)}
    <tr><th>Kosten gesamt</th><td>{euros(r.cost)}</td></tr>
   </tbody>
   <tfoot><tr><th>Gewinn</th><td>{euros(r.profit)}</td></tr></tfoot>
  </table>
  <p>{r.lesson}</p>
  <details className="kc-sub"><summary><ChevronRight size={16}/>Annahmen & Formel</summary>
   <div className="kc-math">{ui.formula}</div><p>{ui.method}</p>
  </details>
 </details>
}

function Ledger({id,state}:{id:Id,state:Model}){
 return <>
  <p className="kc-subtitle">{MISSIONS[id].title} · {state.rounds.length} von {MISSIONS[id].days}</p>
  {id===3&&<Wave state={state}/>}
  {id===8&&<DuPont state={state}/>}
  <div className="kc-ledger">
   {[...state.rounds].reverse().map((entry,i)=><LedgerEntry key={i} entry={entry} id={id} i={state.rounds.length-1-i} open={i===0}/>)}
  </div>
  <p className="kc-aggregate"><span>Gewinn gesamt</span><strong>{euros(state.profit)}</strong></p>
  {id===0&&<p>Rücklage inkl. 250 € Startguthaben <strong>{euros(money2(250+state.profit))}</strong></p>}
  <small>Alle Zahlen sind Spielannahmen. Die Rechnung verwendet ungerundete Kennzahlen. Einzelne Kostenbuchungen sind auf Cent gerundet.</small>
 </>
}

type PanelProps={
 type:Panel;close:()=>void;open:(key:Panel)=>void;state:Model;run:Run;save:Save;completed:number[];
 start:(id:Id)=>void;reset:(newGame:boolean)=>void;setStill:()=>void;reduced:boolean
}

export function GamePanel({type,close,open,state,run,save,completed,start,reset,setStill,reduced}:PanelProps){
 const {id}=run,m=MISSIONS[id],u=state.view.ui
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const d=ref.current
  if(!d)return
  d.showModal()
  return ()=>d.close()
 },[])
 useLayoutEffect(()=>{
  const box=ref.current
  if(box?.open){box.scrollTop=0;box.querySelector<HTMLButtonElement>('.kc-close')?.focus()}
 },[type])
 return <dialog ref={ref} className={'kc-panel kc-panel-'+type} onCancel={e=>{e.preventDefault();close()}}
   onClick={e=>{if(e.target===ref.current)close()}} aria-labelledby="kc-overlay-title">
  <div>
   <header>
    <h2 id="kc-overlay-title">{titles[type]}</h2>
    <button className="kc-button kc-circle kc-close" type="button" aria-label="Schließen" onClick={close}><X size={20}/></button>
   </header>
   <div className="kc-body">
   {type==='picker'&&<>
    <p>Alle Schichten sind offen. Du kannst jederzeit wechseln und später weiterspielen.</p>
    <div className="kc-shifts">
     {[...campaign,0 as Id].map(n=>{
      const s=MISSIONS[n],record=save.runs[n]
      const done=completed.includes(n)||Boolean(save.stars[n])
      return <button type="button" key={n} className={n===id?'is-here':''} aria-current={n===id?'true':undefined} onClick={()=>start(n)}>
       <span>{n?'0'+n:<Dice5 size={22}/>}</span>
       <span><b>{s.title}</b><small>{s.tag} · {s.days} {n===8?'Filialen':'Tage'}</small>
        {!!record?.turns.length&&<small>{model(record).end?'Auswertung':unitFor(n)+' '+(record.turns.length+(record.report?0:1))}</small>}
       </span>
       {done&&<span className="kc-done" aria-label={'Geschafft, '+(save.stars[n]||1)+' Sterne'}><Star size={15} fill="#ffbf35"/>{save.stars[n]||1}</span>}
       <ChevronRight size={18}/>
      </button>
     })}
    </div>
   </>}
   {type==='guide'&&<>
    <p>Grüß dich in Wien! Du leitest die Bäckerei. Hedi gibt Tipps und du bestimmst, wie viele Kipferl am Ende wirklich ankommen.</p>
    <ol className="kc-how">
     <li><b>Auftrag lesen.</b> Schau auf Mengen, Zeiten und die Ziele unter der Karte. Über die Ortsschilder findest du den Stand jeder Station.</li>
     <li><b>Plan ändern.</b> Wähle eine Option oder verschiebe den Regler mit den Pfeiltasten. Die Vorschau zeigt sofort, was sich ändert.{id===0&&' Plane Einkauf, Backstube und Tour in den drei Reitern.'}</li>
     <li><b>Ausführen.</b> Die rote Taste schließt die Runde ab. Das Kassenbuch zeigt alle Rechenschritte. Zwischendurch kannst du die letzte Runde noch ändern.</li>
    </ol>
    <h3>{idLabel(id)} · {m.tag}</h3>
    <p>{m.aim} {challenge(id)}</p>
    {id===0&&<p>Im freien Spiel hängen Vorrat, Kapazität, Tour und Nachfrage zusammen. Start mit 250 € Rücklage. Bei negativer Rücklage schließt die Bäckerei.</p>}
    <p>Für eine schnelle Wiederholung öffne den Cram-Modus. Deinen Spielstand speichert dieser Browser pro Schicht.</p>
    <div className="kc-row">
     <button type="button" className="kc-button" onClick={()=>open('goals')}><Star size={17}/>Sterne & Ziele</button>
     <button type="button" className="kc-button" onClick={()=>open('restart')}><RotateCcw size={16}/>Neustart</button>
    </div>
    <button type="button" role="switch" aria-checked={save.still||reduced} disabled={reduced} className="kc-switch" onClick={setStill}>
     <span>{(save.still||reduced)&&<Check size={16}/>}</span>Bewegung reduzieren{reduced?' (System)':''}
    </button>
    <StudyLinks id={id}/>
   </>}
   {type==='restart'&&<>
    <p><b>{m.title}</b></p>
    <p>Der aktuelle Durchlauf wird ersetzt. Deine Sterne und alle anderen Schichten bleiben erhalten.</p>
    <button type="button" className="kc-primary" onClick={()=>reset(false)}><RotateCcw size={18}/>Gleiche Aufgaben</button>
    <button type="button" className="kc-button kc-block" onClick={()=>reset(true)}><Dice5 size={19}/>{id===0?'Neue Woche':'Reihenfolge mischen'}</button>
    <button type="button" className="kc-link kc-block" onClick={close}>Zurück zum Spiel</button>
   </>}
   {type==='goals'&&<>
    <h3>{m.title}</h3>
    <Criteria id={id} state={state}/>
    <div className="kc-row">
     {state.rounds.length>0&&<button type="button" className="kc-button" onClick={()=>open('ledger')}><ListOrdered size={16}/>Kassenbuch</button>}
     <button type="button" className="kc-button" onClick={close}>Weiterspielen<ArrowRight size={16}/></button>
    </div>
   </>}
   {type==='formula'&&<>
    <h3>{m.tag}</h3>
    <p>{m.aim}</p>
    <div className="kc-math">{u.formula}</div>
    <Preview state={state}/>
    <p>{u.method}</p>
    <p><b>Dein Ziel</b><br/>{challenge(id)}</p>
    <small>Rechenmodell für das Spiel. Alle Preise und Auftragsdaten sind Übungswerte.</small>
    <StudyLinks id={id}/>
   </>}
   {type==='ledger'&&<Ledger id={id} state={state}/>}
   </div>
  </div>
 </dialog>
}
