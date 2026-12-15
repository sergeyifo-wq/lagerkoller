import {SiteLink, SiteImage} from './site.tsx'
import {Quick} from './Quick.tsx'
import {useEffect,useState,useRef} from 'react'
import {ArrowRight,ArrowLeft,Check,X,Timer,CalendarDays,Truck,RefreshCw,Download,Upload,ChevronRight,Clock,Lightbulb,Flag,BookOpen,Layers3,Trash2,Search,RotateCcw,PencilLine,ClipboardCheck,AlarmClock,Pause,FastForward,SquareCheck,Calculator,Info,Eye} from 'lucide-react'
import {useProgress} from './context.tsx'
import {mark,shuffle,weak,numberOf,numericOK,priority,pickExpress,core,type Progress} from './store.ts'
import {lessons,lesson,pad,chapter,group,groups,stops,glossary,questions,exams,labFor,labs} from './data.ts'
import type {Question} from './contract.ts'
import {sectionOf} from './topics.ts'
import {Top,Meter,SelectChapter} from './Tools.tsx'
import './practice.css'
export {Mock} from './Mock.tsx'
export type Answer={q:Question,ok:boolean}
const names={open:'Offene Frage',num:'Rechenaufgabe',mc:'Eine Antwort auswählen'}
const tabNames={all:'Gemischt',open:'Offene Fragen',num:'Rechnen',mc:'Auswahl'}
export const toTop=()=>{window.scrollTo(0,0);document.getElementById('inhalt')?.focus({preventScroll:true})}
export function TimerBox({end,expire,limit}:{end:number,expire:()=>void,limit:number}){
 const [now,tick]=useState(Date.now)
 const callback=useRef(expire);callback.current=expire
 useEffect(()=>{
  let done=false
  const next=()=>{if(done)return;const t=Date.now();tick(t);if(end<=t){done=true;callback.current()}}
  const interval=setInterval(next,400)
  document.addEventListener('visibilitychange',next);next()
  return ()=>{clearInterval(interval);document.removeEventListener('visibilitychange',next)}
 },[end])
 const left=Math.max(0,Math.ceil((end-now)/1000))
 return <span className={'timebox '+(left<limit?'hurry':'')} role="timer"><Clock size={17}/>{pad(Math.floor(left/60))}∶{pad(left%60)}</span>
}
function Problem({q,finish,next,last,short,index}:{q:Question,finish:(ok:boolean)=>void,next:()=>void,last:boolean,short:boolean,index:number}){
 const [input,edit]=useState('')
 const [choices]=useState(()=>shuffle(q.options||[]))
 const [show,reveal]=useState(false)
 const [score,rate]=useState<boolean|null>(null)
 const [error,warn]=useState('')
 const lab=labFor(q.ch)
 const section=lesson(q.ch).sections[sectionOf(q)-1]
 const feedback=useRef<HTMLDivElement>(null)
 const complete=useRef(false)
 function grade(correct:boolean){
  if(complete.current)return
  complete.current=true
  rate(correct);reveal(true);finish(correct)
 }
 function submit(){
  if(show)return
  if(q.kind==='num'){
   const v=numberOf(input)
   if(!Number.isFinite(v)&&!numericOK(input,q)){warn('Bitte gib einen Zahlenwert ein, z. B. 19,05. Die Einheit steht daneben.');return}
   grade(numericOK(input,q))
  }else if(q.kind==='mc'){if(input)grade(input===q.options?.[0])}
  else reveal(true)
 }
 useEffect(()=>{if(show&&feedback.current){const box=feedback.current.getBoundingClientRect();if(box.bottom>innerHeight-30)feedback.current.scrollIntoView({block:'nearest'})}},[show,score])
 return <section className="panel problem">
 <div className="between"><div className="tag">{names[q.kind]}</div><span className="mini">{q.id} · {lesson(q.ch).short}</span></div>
 <h2>{q.q}</h2>
 <form onSubmit={e=>{e.preventDefault();submit()}}>
 {q.kind==='mc'?<div className="choices" role="group" aria-label="Antwort auswählen">{choices.map((c,i)=><button type="button" aria-pressed={input===c} key={c} disabled={show} onClick={()=>edit(c)} className={show&&c===q.options?.[0]?'right':show&&c===input?'wrong':''}><b>{String.fromCharCode(i+65)}</b><span>{c}</span>{show&&c===q.options?.[0]?<Check/>:show&&c===input?<X/>:null}</button>)}</div>:q.kind==='num'?<>
 <label className="field">{q.decimals?'Ergebnis auf '+q.decimals+(q.decimals===1?' Nachkommastelle':' Nachkommastellen'):'Ergebnis als ganze Zahl'}<span className="numeric"><input type="text" inputMode="decimal" autoComplete="off" maxLength={32} placeholder="Dein Ergebnis" aria-invalid={Boolean(error)} value={input} onChange={e=>{edit(e.target.value);warn('')}} readOnly={show}/><b>{q.unit}</b></span></label>
 {!show&&<button type="button" className="signed" aria-label="Vorzeichen wechseln" onClick={()=>{edit(input.startsWith('-')||input.startsWith('−')?input.slice(1):'-'+input.replace(/^\+/,''));warn('')}}>± Vorzeichen wechseln</button>}
 {error&&<p role="alert" className="invalid">{error}</p>}</>:<label className="field">{short?'Deine Antwort · auch mündlich möglich':'Deine Antwort oder Stichwörter'}<textarea placeholder={short?'Sag die Antwort laut oder notiere sie …':'Schreib deine Begründung hier auf …'} readOnly={show} value={input} onChange={e=>edit(e.target.value)}/></label>}
 {!show&&<div className="actions below"><button className="btn green" type="submit" disabled={q.kind!=='open'&&!input.trim()}>{q.kind==='open'?'Antwort vergleichen':'Antwort prüfen'} <ArrowRight/></button>
 {q.kind!=='open'&&<button type="button" className="jump small" onClick={()=>grade(false)}>Weiß ich noch nicht</button>}</div>}
 </form>
 {show&&<div className="respond" ref={feedback}><div className={'explain '+(score==null?'model':score?'good':'oops')} role="status"><h3>{score===null?<><ClipboardCheck/> Lösungsvorschlag</>:score?<><Check/> Genau!</>:<><RotateCcw/> Noch einmal üben</>}</h3><p>{q.a}</p>
 {score===null&&<p className="small">Hast du die zentralen Punkte in eigenen Worten erklärt? Bewerte dich selbst.</p>}
 {score===false&&short&&<p className="small"><strong>Merkhilfe</strong> · {section.visual.note}</p>}
 {!short&&<div className="switches"><SiteLink href={chapter(q.ch)+'/'+sectionOf(q)} target="_blank" rel="noopener" className="jump small"><BookOpen/>{section.head} ↗</SiteLink>{lab>=0&&<SiteLink href={'#labor/'+q.ch} target="_blank" rel="noopener" className="jump small"><Calculator/>{labs[lab]} ↗</SiteLink>}</div>}
 </div>
 {score==null?<div className="actions"><button type="button" className="btn line" onClick={()=>grade(false)}><RotateCcw/> Noch unsicher</button><button type="button" className="btn green" onClick={()=>grade(true)}><Check/> Gewusst</button></div>:<button className="btn" onClick={next}>{last?'Zur Auswertung':'Nächste Aufgabe'} <ArrowRight/></button>}</div>}
 </section>
}
function Result({attempts,repeat,back,minutes,expired}:{attempts:Answer[],repeat:(q:Question[])=>void,back:()=>void,minutes:number,expired:boolean}){
 const wrong=attempts.filter(x=>!x.ok)
 const correct=attempts.length-wrong.length
 const weakIds=[...new Set(wrong.map(x=>x.q.ch))]
 const strong=[...new Set(attempts.map(x=>x.q.ch))].filter(ch=>!weakIds.includes(ch))
 return <div className="compact"><Top tag={minutes?minutes+' Minuten · Cram-Modus':'Übung beendet'} title={expired?'Die Zeit ist um.':attempts.length&&correct===attempts.length?'Punktlandung!':'Deine Auswertung'}/>
 <section className="panel finishbox"><div className="scoreline"><div>{correct}<small> / {attempts.length}</small></div><div><h3>{attempts.length?'richtig oder gewusst':'Noch keine Wertung'}</h3><p>{wrong.length?wrong.length+' zum Wiederholen':attempts.length?'Alle abgegebenen Antworten sitzen.':'Es zählen nur abgeschlossene Aufgaben.'}</p></div></div>
 {expired&&<p className="mini">Die Uhr hat die Runde beendet. Unbewertete Antworten bleiben aus der Bilanz.</p>}
 {strong.length>0&&<div className="below"><strong>In dieser Runde sicher</strong><p>{strong.map(c=>lesson(c).short).join(' · ')}</p></div>}
 {weakIds.length>0&&<><h3 className="below">Hier lohnt sich der zweite Blick</h3>{weakIds.map(c=><div className="recap" key={c}><SiteLink className="jump" href={chapter(c)}>{pad(c)} · {lesson(c).short} <ArrowRight/></SiteLink><p>{lesson(c).pit}</p>
 {wrong.filter(x=>x.q.ch===c).map(({q})=><details key={q.id}><summary>{q.id} · {q.q}</summary><p>{q.a}</p></details>)}</div>)}</>}
 <div className="actions below">{wrong.length>0&&<button className="btn green" onClick={()=>repeat(wrong.map(a=>a.q))}><RotateCcw/> Fehler wiederholen</button>}<button className="btn line" onClick={back}>{minutes?'Neue Expressrunde':'Neue Übungen'}</button><SiteLink href="#stand" className="jump">Mein Stand <ArrowRight/></SiteLink></div>
 </section></div>
}
type Session={pool:Question[],minutes:number}
function Drill({pool,minutes,back,repeat}:{pool:Question[],minutes:number,back:()=>void,repeat:(q:Question[])=>void}){
 const {s,set}=useProgress()
 const [end]=useState(()=>Date.now()+minutes*60000)
 const [q,choose]=useState(()=>minutes?pickExpress(questions,s,[],minutes)!:pool[0])
 const [hist,record]=useState<Answer[]>([])
 const [i,advance]=useState(0)
 const [done,summary]=useState(false)
 const [expired,expire]=useState(false)
 const [confirm,ask]=useState(false)
 function endNow(timeout=false){expire(timeout);summary(true);toTop()}
 function accept(ok:boolean){
  if(minutes&&Date.now()>=end){endNow(true);return}
  set(p=>mark(p,q.id,ok));record(h=>[...h,{q,ok}])
 }
 function next(){
  const item=minutes?pickExpress(questions,s,hist.map(a=>a.q),minutes):pool[i+1]
  if(!item||minutes&&Date.now()>=end){endNow(!!minutes&&Date.now()>=end);return}
  advance(i+1);choose(item);ask(false);toTop()
 }
 if(done)return <Result attempts={hist} minutes={minutes} expired={expired} back={back} repeat={repeat}/>
 const former=hist.slice(0,i).find(x=>!x.ok&&x.q.ch===q.ch)
 return <div className="compact">
  <div className="between sessionhead"><div className="tag">{minutes?<><Timer/>{i<3?'Kurzcheck '+(i+1)+'/3':former?'Neuer Fall zum Fehler':'Express · Aufgabe '+(i+1)}</>:<>Aufgabe {i+1} von {pool.length}</>}</div>
   {minutes>0&&<TimerBox end={end} expire={()=>endNow(true)} limit={45}/>}
   <button className="jump small" onClick={()=>ask(!confirm)}><X/> Beenden</button></div>
  {!minutes&&<Meter label="Bewertete Aufgaben" n={hist.length} max={pool.length}/>}
  {confirm&&<div className="tip below"><Flag/><div>Jetzt auswerten? Abgeschlossene Antworten bleiben gespeichert.<div className="actions below"><button className="minibtn" onClick={()=>ask(false)}>Weiterüben</button><button className="minibtn" onClick={()=>endNow()}>Auswerten</button></div></div></div>}
  <Problem key={q.id} q={q} index={i} finish={accept} next={next} last={!minutes&&i+1===pool.length} short={!!minutes}/>
  <div className="between mini below"><span>{hist.filter(a=>a.ok).length} gewusst · {hist.filter(a=>!a.ok).length} unsicher</span>{!!minutes&&<span>Die Uhr läuft auch im Hintergrund.</span>}</div>
 </div>
}
export function Training({start,request}:{start:string,request?:string}){
 const {s}=useProgress()
 const [ch,choose]=useState(lessons.some(l=>l.id===+start)?+start:0)
 const [kind,pick]=useState<keyof typeof tabNames>('all')
 const [filter,show]=useState(start==='errors'?'errors':'all')
 const [len,size]=useState(start==='errors'?0:10)
 const [id,find]=useState('')
 const [active,play]=useState<Session|null>(()=>{
  const q=questions.find(x=>x.id===request)
  return q?{pool:[q],minutes:0}:null
 })
 const [generation,renew]=useState(0)
 function begin(pool:Question[]){play({pool,minutes:0});renew(g=>g+1);toTop()}
 if(active)return <Drill key={generation} {...active} back={()=>{play(null);toTop()}} repeat={begin}/>
 const matches=questions.filter(q=>(!ch||q.ch===ch)&&(kind==='all'||q.kind===kind)&&(filter==='all'||(filter==='errors'?s.seen[q.id]?.miss:!s.seen[q.id])))
 const ready=matches.length
 const exact=questions.find(q=>q.id===id.trim())
 const errors=questions.filter(q=>s.seen[q.id]?.miss).length
 function startDrill(){
  const now=Date.now()
  const stock=shuffle(matches).sort((a,b)=>{const weight=(q:Question)=>s.seen[q.id]?.miss?3:!s.seen[q.id]?2:s.seen[q.id].due<=now?1:0;return weight(b)-weight(a)})
  begin(stock.slice(0,len||ready))
 }
 return <><Top tag="288 Aufgaben · mit Lösungen" title="Übungsraum" tools={<SiteLink href="#pruefung" className="btn line"><ClipboardCheck/> Probeklausur</SiteLink>}>Stell dir eine Runde zusammen. Fehler haben Vorrang, danach kommen neue Aufgaben.</Top>
 <div className="setupgrid"><section className="panel"><div className="fieldpair"><SelectChapter ch={ch} onChoose={choose}/><label className="field">Auswahl<select value={filter} onChange={e=>show(e.target.value)}><option value="all">Alle Aufgaben</option><option value="new">Unbekannte</option><option value="errors">Nur Fehler</option></select></label></div>
 <h4>Aufgabentyp</h4><div className="switches">{(Object.keys(tabNames) as (keyof typeof tabNames)[]).map(k=><button key={k} aria-pressed={k===kind} onClick={()=>pick(k)} className="minibtn">{tabNames[k]}</button>)}</div>
 <h4>Rundenlänge</h4><div className="switches">{[5,10,20,0].map(n=><button key={n} className="minibtn" aria-pressed={len===n} onClick={()=>size(n)}>{n?'Bis zu '+n:'Alle'}</button>)}</div>
 <p className="mini below" role="status">{ready?ready+' Aufgaben passen zu deiner Auswahl.':'Keine passenden Aufgaben. Ändere einen Filter oder wähle ein anderes Kapitel.'}</p>
 <div className="actions below"><button className="btn red" onClick={startDrill} disabled={!ready}>Runde starten ({Math.min(len||ready,ready)}) <ArrowRight/></button>
 {errors>0&&<button className="jump small" onClick={()=>begin(shuffle(questions.filter(q=>s.seen[q.id]?.miss)))}><RefreshCw/> Alle {errors} Fehler üben</button>}</div></section>
 <div className="address panel"><SiteImage src="/bild/m24.webp" alt="Eine schwarze Katze räumt das Büro um"/><h3>Eine bestimmte Aufgabe?</h3><p className="mini">Gib die Nummer aus dem Buch oder deiner Fehlerliste ein.</p>
 <form onSubmit={e=>{e.preventDefault();if(exact)begin([exact])}}><label className="field">Aufgabennummer<input type="text" value={id} placeholder="z. B. 04-05" onChange={e=>find(e.target.value)} maxLength={5}/></label><button aria-label="Aufgabe öffnen" type="submit" className="btn green" disabled={!exact}><ArrowRight/></button></form>
 {id.length===5&&<p className="mini" role="status">{exact?lesson(exact.ch).short:'Diese Nummer ist nicht vergeben.'}</p>}
 </div></div>
 <div className="tip below"><Lightbulb/><p>Bei offenen Fragen vergleichst du selbst mit dem Lösungsvorschlag. Die Rechenaufgaben akzeptieren Komma oder Punkt als Dezimalzeichen. Lass Tausendertrennzeichen im Zweifel weg.</p></div></>
}
const fast=[
 ['Wirtschaftlichkeit','Leistung ÷ Kosten. 1,53 bedeutet 1,53 € bewertete Leistung pro 1 € Kosten. Der Überschuss beträgt 0,53 € je Kosten-Euro.'],
 ['DuPont-ROI','Gewinn ÷ Umsatz × Umsatz ÷ eingesetztes Kapital. Bei 5 % Marge und 3 Umschlägen ergibt sich 15 % ROI. Immer die Gewinnbasis angeben.'],
 ['Prozess','Durchlaufzeit umfasst auch Warten. Prozesseffizienz = wertschöpfende Zeit ÷ Durchlaufzeit. Kaizen verbessert laufend, BPR entwirft den Ablauf neu.'],
 ['Bullwhip','Bestellschwankungen nehmen Richtung Vorlieferant zu. Bei Losbildung helfen kleinere, dafür häufigere Bestellungen. Kassendaten verbessern die gemeinsame Prognose.'],
 ['Make or Buy','Kostenlinien gleichsetzen. Bei höheren Fixkosten der Eigenfertigung und geringerem Stückkostensatz ist der Schnittpunkt ΔFix ÷ Stückvorteil. Prüfe Kapazität, Qualität und Ausfallrisiko.'],
 ['Strategie','Bei Ansoff zuerst Markt und Produkt als neu oder bestehend einordnen. Dann eine Logistikfolge nennen, etwa zusätzliche Zustellgebiete bei Markterschließung.'],
 ['Lager & Distanz','Unter gleichen Bedingungen skaliert der gesamte Sicherheitsbestand mit √n und die mittlere Entfernung mit 1/√n. Vier statt eines Lagers verdoppeln die Reserve und halbieren die Distanz.'],
 ['Ebenen','Strategisch legt das Netz fest, taktisch die Kapazitäten einer Saison, operativ die Tour von heute. Zeit und Entscheidungsspielraum zusammen erklären.']
]
export function Express(){
 const {s}=useProgress()
 const [length,select]=useState(5)
 const [active,play]=useState<Session|null>(null)
 const [generation,renew]=useState(0)
 const [preview,quick]=useState(false)
 const [card,view]=useState(0)
 const focus=weak(s).map(([id])=>id)
 const custom=focus.slice(0,4)
 const cheat=[...custom.map(ch=>[lesson(ch).short,lesson(ch).summary.join(' ')]),...fast]
 function launch(session:Session){renew(g=>g+1);play(session);toTop()}
 if(active)return <Drill key={generation} {...active} back={()=>{play(null);toTop()}} repeat={q=>launch({pool:q,minutes:0})}/>
 return <><div className="sprint"><div><div className="tag"><Timer/> Last-Minute-Training</div><h1>Cram-Modus</h1><p>Drei kurze Aufgaben prüfen Kennzahlen, ROI und Prozesse. Danach kommen deine Schwachstellen aus Memes, Übungen, Karten, Klausur und Spiel dran.</p>
 <div className="durations">{[5,15,30].map((n,i)=><button key={n} aria-pressed={length===n} onClick={()=>select(n)}><b>{n} <small>Min.</small></b><span>{['Zwischen zwei Bims','Eine Kaffeepause','Eine ganze Runde'][i]}</span></button>)}</div>
 <div className="actions"><button className="btn gold" onClick={()=>launch({pool:[],minutes:length})}>Jetzt {length} Minuten üben <ArrowRight/></button><button className="jump" onClick={()=>{quick(!preview);view(0)}}>{preview?'Merkkarten schließen':'Erst kurz nachlesen'} <BookOpen/></button></div>
 </div><div className="speedpic"><SiteImage src="/bild/m52.webp" alt="Ein Biber entdeckt das Wurzelgesetz"/></div></div>
 {preview&&<div className="quickcard panel below" aria-live="polite"><div className="between"><div className="tag">Merkkarte {card+1} von {cheat.length} {card<custom.length?'· Dein Thema':''}</div><button className="jump" onClick={()=>quick(false)} aria-label="Merkkarten schließen"><X/></button></div>
 <h2>{cheat[card][0]}</h2><p>{cheat[card][1]}</p><div className="between below"><button className="jump" onClick={()=>view(card-1)} disabled={!card}><ArrowLeft/> Zurück</button><button className="btn green" onClick={()=>card+1<cheat.length?view(card+1):launch({pool:[],minutes:length})}>{card+1<cheat.length?'Nächste Karte':length+' Minuten starten'} <ArrowRight/></button></div></div>}
 <Quick/>
 <div className="twocol below"><section className="panel"><div className="tag">Empfohlene Themen</div><h3>{focus.length?'Deine nächste Wiederholung':'Damit legst du los'}</h3><div className="expresslist">{[...new Set([...focus,...core])].slice(0,length===5?4:length===15?6:9).map(c=><SiteLink key={c} href={chapter(c)}><b>{pad(c)}</b> {lesson(c).short} {focus.includes(c)&&<Flag size={16}/>} <ChevronRight size={17}/></SiteLink>)}</div><p className="mini below">Die Fahne markiert offene Fehler. Die Reihenfolge ist eine Lernempfehlung, die tatsächlichen Prüfungsfragen sind unbekannt.</p></section>
 <section className="panel"><div className="tag">So nutzt du die Zeit</div><h3>{length} Minuten ohne Umwege</h3><ol className="howto"><li><strong>Ruf ab.</strong> Lies die Merkkarten bei Bedarf vorab. Sobald du startest, läuft die Uhr auch im Hintergrund.</li><li><strong>Vergleiche.</strong> Antworte bei offenen Fragen laut oder in Stichwörtern. Die Lösung zeigt dir, was zählen würde.</li><li><strong>Übertrage.</strong> Wenn Zeit bleibt, kommt nach einem Fehler ein anderer Fall aus demselben Kapitel. {length===5?'Kurze Auswahlfragen haben nach dem Einstieg Vorrang.':'Es wechseln sich Rechenfälle, offene Fragen und Auswahlaufgaben ab.'}</li><li><strong>Hol nach.</strong> Wiederhole am Ende die Fehler ohne Zeitdruck. Die Uhr stoppt automatisch nach {length} Minuten.</li></ol><SiteLink className="jump below" href="#lesen/141"><BookOpen/> Express im Buch · S. 141–144</SiteLink></section></div>
 </>
}
