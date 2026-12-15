import {SiteLink, SiteImage} from './site.tsx'
import {useEffect,useState} from 'react'
import {ArrowRight,ArrowLeft,Check,X,Timer,Clock,Lightbulb,Flag,BookOpen,Layers3,PencilLine,ClipboardCheck,AlarmClock,Calculator,Info,Eye,Send,LockKeyhole} from 'lucide-react'
import {useProgress} from './context.tsx'
import {mark,type RunningPaper} from './store.ts'
import {lesson,pad,chapter,exams} from './data.ts'
import {Top,Meter} from './Tools.tsx'
import {TimerBox,toTop} from './Practice.tsx'
import type {ExamItem} from './contract.ts'
const points=(item:ExamItem)=>item.rubric.reduce((acc,r)=>acc+r[0],0)
const sum=(values:number[])=>values.reduce((a,b)=>a+Math.max(0,b),0)
const freshPaper=(paper:number):RunningPaper=>({paper,end:Date.now()+90*60000,done:false,answers:exams[paper].items.map(()=>''),rated:exams[paper].items.map(it=>it.rubric.map(()=>-1)),recorded:false})
export function Mock(){
 const {s,set}=useProgress()
 const r=s.run
 const [idx,go]=useState(0)
 const [confirm,ask]=useState(false)
 const [report,show]=useState(!!r?.recorded)
 const [choose,select]=useState(false)
 const [first,prepare]=useState(-1)
 function patch(fn:(r:RunningPaper)=>RunningPaper){
  set(p=>p.run&&!p.run.recorded?{...p,run:fn(p.run)}:p)
 }
 function submit(){
  patch(x=>({...x,done:true}));ask(false);go(0);toTop()
 }
 useEffect(()=>{if(r&&!r.done&&r.end<=Date.now())submit()},[r?.end])
 if(!r||choose&&r.recorded)return <>
 <Top tag="Dressprobe · 90 Minuten" title="Probeklausur" tools={<SiteLink href="#lesen/145" className="btn line">Im Buch · S. 145–156</SiteLink>}>10 Aufgaben, 70 Punkte, offene Fragen und Rechnungen. Versuch es am Stück. Nach der Abgabe vergibst du selbst Teilpunkte anhand der Musterlösung.</Top>
 <div className="twocol paperchoices">{exams.map((exam,i)=><section className="panel" key={i}>
  <SiteImage alt="" src={'/bild/m'+(i?43:6)+'.webp'}/><div className="tag">Probeklausur {i?'B':'A'} · 70 Punkte</div><h3>{exam.title}</h3>
  <p>{exam.intro}</p>
  {first===i?<div className="tip below"><Clock/><div><strong>Bereit für 90 Minuten?</strong><p>Die Uhr läuft bei einem Seitenwechsel weiter. Die Abgabe sperrt die Antworten. {r&&'Beim Neustart bleiben frühere Punktzahlen gespeichert. Der alte Antwortbogen wird ersetzt.'}</p><div className="actions below"><button className="btn red" onClick={()=>{const run=freshPaper(i);set(p=>({...p,run}));go(0);show(false);select(false);prepare(-1);toTop()}}>Jetzt starten</button><button className="jump" onClick={()=>prepare(-1)}>Zurück</button></div></div></div>:<button className="btn green below" onClick={()=>prepare(i)}>Klausur {i?'B':'A'} wählen <ArrowRight/></button>}
 </section>)}</div>
 <div className="tip below"><Info/><div>Die Beispiele wurden für dieses Lernangebot entwickelt. Du kannst im Browser oder auf Papier schreiben. Bei jeder Aufgabe stehen die maximalen Punkte. Tipps und Lösungen folgen nach der Abgabe.</div></div></>
 const paper=exams[r.paper]
 const items=paper.items
 const done=r.done
 const completed=r.recorded
 const index=Math.min(idx,items.length-1)
 const current=items[index]
 const rated=r.rated[index]
 const solved=r.answers.filter(a=>!!a.trim()).length
 const attempted=r.rated.filter(a=>a.every(n=>n>=0)).length
 const total=sum(r.rated.flat())
 const noScore=r.rated.findIndex(a=>a.includes(-1))
 const label='Klausur '+(r.paper?'B':'A')
 function navigate(i:number){go(i);ask(false);toTop()}
 function answer(value:string){
  if(Date.now()>=r!.end){submit();return}
  patch(x=>x.done?x:{...x,answers:x.answers.map((v,i)=>i===index?value:v)})
 }
 function rate(row:number,points:number){
  patch(x=>({...x,rated:x.rated.map((a,i)=>i===index?a.map((v,j)=>j===row?points:v):a)}))
 }
 function zero(){
  patch(x=>({...x,rated:x.rated.map((a,i)=>i===index?a.map(v=>v<0?0:v):a)}))
 }
 function finish(){
  if(noScore!==-1||completed)return
  set(p=>{
   const round=p.run
   if(!round||round.recorded||!round.done||round.rated.some(a=>a.includes(-1))||round.end!==r!.end)return p
   const score=sum(round.rated.flat())
   let next={...p}
   items.forEach((it,i)=>{next=mark(next,'p'+it.ch+'-'+r!.paper+'_'+i,sum(round.rated[i])===points(it))})
   return {...next,run:{...round,recorded:true},papers:[...next.papers,{score,date:Date.now(),title:paper.title}]}
  });show(true);toTop()
 }
 if(report&&completed)return <div className="compact"><Top tag={label+' · Selbstbewertung'} title="Deine Auswertung"/><div className="panel finishbox">
  <div className="scoreline"><div>{total}<small> / 70</small></div><div><h3>{paper.title}</h3><span>{(100*total/70).toLocaleString('de-AT',{maximumFractionDigits:1})} % der Übungspunkte</span></div></div>
  <p>Öffne eine Aufgabe für deinen Lösungsvergleich. Im Express erhalten Kapitel mit Punktverlusten mehr Gewicht.</p>
  <div className="topicrows">{items.map((it,i)=><button onClick={()=>{show(false);navigate(i)}} key={i}><span>{pad(i+1)} · {it.title}</span><b>{sum(r.rated[i])} / {points(it)} <ArrowRight size={16}/></b></button>)}</div>
  <div className="actions below"><button className="btn green" onClick={()=>{select(true);toTop()}}>Weitere Klausur <ArrowRight/></button><SiteLink className="btn line" href="#express"><Timer/> Express</SiteLink></div>
 </div></div>
 return <><div className="between sessionhead"><div className="tag"><ClipboardCheck/>{label} · {completed?'Nachbesprechung':done?'Selbstbewertung':paper.title}</div>
 {done?<div className="timebox">{total} / 70 Punkte</div>:<TimerBox end={r.end} limit={300} expire={submit}/>}
 </div>
 <div className="paperframe"><aside><div className="papertrack">{items.map((it,i)=><button key={i} title={it.title} aria-label={'Aufgabe '+(i+1)+' · '+it.title} className={(done?r.rated[i].every(n=>n>-1):!!r.answers[i].trim())?'solved':''} aria-current={i===index?'step':undefined} onClick={()=>navigate(i)}>{i+1}</button>)}</div>
 <div className="mini">{done?attempted+' von 10 bewertet':solved+' von 10 mit Notizen'}</div><Meter n={done?attempted:solved} max={10} label="Bearbeitete Aufgaben"/>
 {!done?<><p className="mini below">Die Uhr läuft bei einem Seitenwechsel weiter. Du kannst bis zur Abgabe alle Antworten ändern.</p><button className="btn red below" onClick={()=>ask(true)}><Send/> Abgeben</button></>:completed?<button className="btn green below" onClick={()=>{show(true);toTop()}}>Zur Bilanz</button>:<button className="btn green below" disabled={noScore!==-1} onClick={finish}>Bilanz sichern</button>}
 </aside><article className="panel">
 {confirm&&!done&&<div role="alert" className="tip danger above"><Flag/><div><strong>Jetzt abgeben?</strong><p>{10-solved} Antworten ohne Notizen. Nach der Abgabe kannst du den Text nur noch lesen.</p><div className="actions below"><button className="btn red" onClick={submit}>Endgültig abgeben</button><button className="jump" onClick={()=>ask(false)}>Zurück</button></div></div></div>}
 <div className="between"><div className="tag">Aufgabe {pad(index+1)} / 10</div><strong>{points(current)} Punkte · ca. {Math.round(90*points(current)/70)} Min.</strong></div>
 <h2>{current.title}</h2><p className="lead">{current.q}</p>
 {!done?<><label className="field below">Deine Antwort<textarea value={r.answers[index]} maxLength={8000} onChange={e=>answer(e.target.value)} placeholder="Begründung, Rechenweg, Einheit und Ergebnis …"/></label><p className="mini">Die Eingabe wird mit deinem Lernstand gespeichert. Maximal 8.000 Zeichen.</p></>:<>
 <div className="yourtext"><h4>Deine Antwort</h4><p>{r.answers[index]||'Keine Notizen im Browser. Vergleiche bei Bedarf mit deinem Papierbogen.'}</p></div>
 <h3>Lösung & Teilpunkte</h3>{!completed&&<p className="mini">Wähle für jeden Punkt im Lösungsschlüssel die erreichte Zahl. Auch eine fachlich gleichwertige Formulierung zählt.</p>}
 {current.rubric.map(([max,t],j)=><section key={j} className="criterion"><p>{t}</p><div className="switches" role="group" aria-label={'Kriterium '+(j+1)}>{!completed&&Array.from({length:max+1},(_,n)=><button key={n} className="minibtn" aria-pressed={rated[j]===n} onClick={()=>rate(j,n)}>{n}</button>)}<b>{rated[j]===-1?'–':rated[j]} / {max} {max===1?'Punkt':'Punkte'}</b></div></section>)}
 <div className="between below"><SiteLink href={chapter(current.ch)} target="_blank" rel="noopener" className="jump small"><BookOpen/>{lesson(current.ch).short} ↗</SiteLink>
 {!completed&&rated.includes(-1)&&<button className="jump small" onClick={zero}>Hier offene Kriterien mit 0 werten</button>}</div>
 </>}
 <div className="between readnav"><button className="btn line" disabled={!index} onClick={()=>navigate(index-1)}><ArrowLeft/> Zurück</button>
 {done&&completed&&index===9?<button className="btn" onClick={()=>{show(true);toTop()}}>Bilanz <ArrowRight/></button>:done&&!completed&&noScore===-1?<button className="btn green" onClick={finish}>Bilanz sichern <Check/></button>:index<9?<button className="btn" onClick={()=>navigate(index+1)}>Weiter <ArrowRight/></button>:done?<button className="btn" onClick={()=>navigate(noScore)}>Offene Kriterien <ArrowRight/></button>:<button className="btn red" onClick={()=>{ask(true);toTop()}}>Abgeben <Send/></button>}</div>
 </article></div></>
}
