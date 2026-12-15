import {SiteLink, SiteImage} from './site.tsx'
import {useEffect,useRef,useState,type CSSProperties,type TouchEvent} from 'react'
import {ArrowRight,ArrowLeft,RotateCcw,Timer,Heart,Pause,Play,Zap,Gamepad2,CircleCheck,Truck,X,Check,Flame,Trophy,BookOpen,Images,Settings2,Sparkles,ChevronDown,Hourglass,ArrowUpRight} from 'lucide-react'
import {useProgress} from './context.tsx'
import {lessons,pad} from './data.ts'
import {meme,memes,pic,getFeed,claimCode} from './memes.ts'
import {mark} from './store.ts'
import {playCue} from './feedback.ts'
import {SoundButton,MemePicture} from './Feed.tsx'
import {batch,initialStats,score,seconds,type Shift,type Parcel} from './sorter.ts'
import './arcade.css'

const settings=[['chill','Training','Ohne Zeitdruck',BookOpen],['rush','Express','3 Leben · Timer',Timer],['all','Alle Kapitel','16 Pakete',Sparkles],['review','Fehler','Gezielt nachholen',RotateCcw]] as const
const labels={chill:'Training',rush:'Express',all:'Alle Kapitel',review:'Fehlerliste'}
function Boss({bad=false}:{bad?:boolean}){
 return <svg className="arc-boss" viewBox="0 0 170 150" fill="none" aria-hidden="true">
  <g strokeWidth="5" stroke="#181820" strokeLinejoin="round" strokeLinecap="round">
   <path d="M37 54Q19 37 26 15L65 32 102 29 141 11 137 52Q158 67 146 89Q126 109 88 107Q16 101 26 70Z" fill="#ff9f3c"/>
   <path d="m34 27 16 11-11 5ZM133 23l-16 13 13 4Z" fill="#ff7566" strokeWidth="3"/>
   <path d="m68 34 8 10m10-11v8m17-10-6 10" stroke="#984021"/>
   <path d="M50 54Q26 64 56 85q31 3 26-21Q75 43 50 54Zm66-3Q93 46 92 69q5 21 29 10 21-19-5-28Z" fill="#fff"/>
   <circle cx={bad?'60':'70'} cy="67" r="7" fill="#181820"/><circle cx={bad?'112':'104'} cy="65" r="7" fill="#181820"/>
   <path d="m80 80 7 6 6-7Z" fill="#181820"/><path d={bad?'M72 96Q87 83 105 93':'M74 89q14 15 26-1'} />
   <path d="m43 84-26-1m27 6-27 7m113-17 26-4m-26 10 23 5"/>
   <path d="M34 99 84 89 139 98 136 134 77 147 32 131Z" fill="#f3c27b"/>
   <path d="M33 99 77 111 139 98M77 111V145"/>
   <path d="m57 97 20 7 18-3-19-7" fill="#ffe1a3" strokeWidth="3"/>
   <path d="M29 80C3 85 17 130 40 112q19-22-11-32ZM134 79q-21 7 2 32 24 11 16-22-7-13-18-10Z" fill="#ffa139"/>
   <path d="m24 115 1-11m9 10 1-10m98-2 1 11m9-10 1 10" strokeWidth="3.5"/>
  </g>
 </svg>
}

type Launch={kind:Shift,ch:number,queue:Parcel[],previous:number}
export default function Arcade({mode,request}:{mode:string,request:number}){
 const {s}=useProgress(),f=getFeed(s)
 const miss=memes.flatMap(m=>[true,false].filter(t=>s.seen[claimCode(m,t)]?.miss).map(t=>t?m.id:-m.id))
 const [kind,pick]=useState<Shift>(mode==='fehler'&&miss.length?'review':'chill')
 const [ch,chapter]=useState(mode==='kapitel'&&lessons[request-1]?request:0)
 const next=(k:Shift,c:number):Launch=>({kind:k,ch:c,queue:batch(k,c,miss,request),previous:f.high})
 const [active,launch]=useState<Launch|undefined>(()=>mode==='fehler'&&miss.length?next('review',0):undefined)
 const [round,change]=useState(0)
 function start(k:Shift,c:number){
  const shift=next(k,k==='review'||k==='all'?0:c)
  if(shift.queue.length){change(n=>n+1);launch(shift);window.scrollTo(0,0)}
 }
 function quit(){launch(undefined);if(kind==='review'&&!miss.length)pick('chill');window.scrollTo(0,0)}
 if(active)return <Conveyor key={round} {...active} quit={quit} again={start} open={miss.length}/>
 return <div className="arc-home">
  <div className="lk-mast"><div><div className="lk-course"><i/>Logistikmanagement</div><h1>Arcade</h1></div>
   <div className="arc-score"><Trophy/>Rekord <b>{f.high}</b><SoundButton/></div></div>
  <div className="arc-feature">
   <div className="arc-promo">
    <SiteImage src="/bild/boss.webp" alt="Ein Nagetier vor einer gewaltigen Kipferllawine."/>
    <div><small>128 Aussagen · 16 Kapitel</small><h2>Fakt <em>oder</em><br/>Cap?</h2></div>
   </div>
   <div className="arc-setup">
    <div className="lk-course"><Gamepad2 size={19}/> Schicht wählen</div>
    <h2>Sortier die Pakete.</h2><p>Auf jedem steht eine Behauptung. Wische nach links für <strong>Cap (falsch)</strong>, nach rechts für <strong>Fakt (richtig)</strong>. Tasten und Klicks gehen auch.</p>
    <div className="arc-modes">{settings.map(([k,label,how,I])=><button key={k} disabled={k==='review'&&!miss.length} aria-pressed={kind===k} onClick={()=>pick(k)}><I/><div><b>{label}</b><small>{k==='review'?miss.length+' offen':how}</small></div></button>)}</div>
    {(kind==='rush'||kind==='chill')&&<label className="arc-topic"><Settings2/><select aria-label="Kapitel für die Arcade" value={ch} onChange={e=>chapter(+e.target.value)}>
     <option value={0}>Bunt gemischt · 12 Pakete</option>
     {lessons.map(l=><option key={l.id} value={l.id}>{pad(l.id)} · {l.short} · 8 Pakete</option>)}
    </select><ChevronDown/></label>}
    {kind==='all'&&<p className="arc-pick">Eine Aussage pro Kapitel. Kein Zeitlimit. Erkennst du auch die Zahlentricks?</p>}
    {kind==='review'&&<p className="arc-pick">Genau die Aussagen, an denen du zuletzt hängen geblieben bist. Ohne Zeitlimit.</p>}
    <button className="lk-next" onClick={()=>start(kind,ch)}><Play size={18} fill="currentColor"/>{labels[kind]} starten</button>
    <details><summary>Wie zählen die Punkte?</summary><p>Jeder Treffer bringt 100 Punkte. In einer Serie kommen je 20 dazu, bis zu 100 extra. Im Express gibt es maximal 50 Bonuspunkte für schnelles Sortieren pro Paket. Nach vier Treffern in Folge bekommst du ein verlorenes Herz zurück. Die Uhr startet bei 15 Sekunden und läuft alle vier Pakete zwei Sekunden kürzer.</p></details>
   </div>
  </div>
  <SiteLink className="arc-sim" href="/spiel">
    <SiteImage src={pic(26)} alt="Ein Papagei bringt im roten Wagen zu viele Pakete."/>
    <div><div className="lk-course"><Truck size={18}/>Wirtschaftssimulation</div>
    <h2>Kipferl & Co.</h2><p>Führe eine Wiener Bäckerei. Plane Touren, disponiere Bestände und rette das Frühstück. Acht Missionen und freies Spiel.</p>
    <span>{s.completed.length} / 8 Missionen geschafft</span></div>
    <strong>Zur Simulation <ArrowUpRight/></strong>
  </SiteLink>
 </div>
}
function Conveyor({kind,ch,queue:original,previous,again,quit,open}:Launch&{again:(k:Shift,ch:number)=>void,quit:()=>void,open:number}){
 const {s,set}=useProgress()
 const fast=kind==='rush'
 const [queue,items]=useState(original)
 const [index,show]=useState(0)
 const [stats,count]=useState(initialStats)
 const [outcome,setOutcome]=useState<'left'|'right'|'time'|null>(null)
 const [points,gain]=useState(0)
 const [paused,pause]=useState(false)
 const [end,summary]=useState(false)
 const [mistakes,memo]=useState<number[]>([])
 const [life,earned]=useState(false)
 const [newHigh,high]=useState(false)
 const startTouch=useRef([0,0])
 const lock=useRef(false)
 const interval=useRef(0)
 const max=seconds(index)
 const remaining=useRef(max*1000)
 const [time,tick]=useState(max*1000)
 const parcel=queue[index]
 const m=meme(parcel.id)
 const solved=outcome!==null
 const pass=outcome!==null&&outcome!=='time'&&(outcome==='right')===parcel.truth
 const last=index===queue.length-1||stats.lives===0
 function dispatch(side:'left'|'right'|'time'){
  if(lock.current||paused||end||solved)return
  lock.current=true
  if(fast&&interval.current&&performance.now()-interval.current>=remaining.current)side='time'
  const right=side!=='time'&&(side==='right')===parcel.truth
  const rest=fast?Math.max(0,remaining.current-(performance.now()-interval.current))/(max*1000):0
  const next=score(stats,right,fast,rest)
  if(getFeed(s).sound)playCue(right,!!next.streak&&next.streak%4===0)
  earned(next.lives>stats.lives);gain(next.score-stats.score)
  count(next);setOutcome(side)
  if(!right){
   memo(prev=>[...new Set([...prev,m.id])])
   if(!parcel.retry&&kind!=='review'&&!ch&&next.lives>0){
    items(prev=>{const out=prev.slice();out.splice(index+4,0,{...parcel,retry:true});return out})
   }
  }
  set(x=>mark(x,claimCode(m,parcel.truth),right))
 }
 function advance(){
  if(!solved||end)return
  if(last){
   const record=stats.score>previous&&kind!=='review'
   high(record);summary(true)
   set(x=>{const f=getFeed(x);return {...x,feed:{...f,rounds:f.rounds+1,high:kind==='review'?f.high:Math.max(f.high,stats.score)}}})
  }else{
   remaining.current=seconds(index+1)*1000;interval.current=0
   tick(remaining.current);lock.current=false;setOutcome(null);show(i=>i+1)
  }
  if(window.scrollY>35)window.scrollTo(0,0)
 }
 useEffect(()=>{
  if(end||solved||paused)return
  function freeze(){if(document.hidden)pause(true)}
  document.addEventListener('visibilitychange',freeze)
  const start=performance.now()
  interval.current=start
  function update(){
   if(document.hidden){pause(true);return}
   const r=Math.max(0,remaining.current-(performance.now()-start))
   tick(r)
   if(r<=0){dispatch('time');return}
   timer=window.setTimeout(update,50)
  }
  let timer=fast?window.setTimeout(update,50):0
  return()=>{
   clearTimeout(timer)
   if(fast&&interval.current===start)remaining.current=Math.max(0,remaining.current-(performance.now()-start))
   document.removeEventListener('visibilitychange',freeze)
  }
 },[index,paused,solved,end,fast])
 useEffect(()=>{
  function keys(e:KeyboardEvent){
   if(end||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
   if((e.key==='Escape'||e.key.toLowerCase()==='p')&&!solved){e.preventDefault();pause(!paused);return}
   if(paused)return
   if(solved&&(e.key===' '||e.key==='Enter')&&!/BUTTON|A/.test((e.target as HTMLElement).tagName)){e.preventDefault();advance()}
   if(solved)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();dispatch(e.key==='ArrowRight'?'right':'left')}
  }
  addEventListener('keydown',keys)
  return ()=>removeEventListener('keydown',keys)
 })
 function swipe(e:TouchEvent){
  const p=e.changedTouches[0]
  const dx=p.clientX-startTouch.current[0],dy=p.clientY-startTouch.current[1]
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)dispatch(dx>0?'right':'left')
 }
 if(end)return <section className="arc-end">
   <div className="arc-banner"><Boss bad={stats.lives===0}/><div>
    <div className="lk-course">{newHigh?'Neuer Rekord':labels[kind]+' · Schichtende'}</div>
    <h1>{stats.lives===0?'Band gestoppt.':mistakes.length?'Schicht geschafft!':'Null Fehlwürfe!'}</h1>
   </div></div>
   <div className="arc-results">
    <div><b>{stats.score}</b>Punkte</div><div><b>{stats.hits} / {index+1}</b>Richtig</div><div><b>{stats.peak}</b>Beste Serie</div>
   </div>
   <div className="actions">
    {open>0&&<button onClick={()=>again('review',0)} className="btn red"><RotateCcw/>Offene Fehler ({open})</button>}
    {kind!=='review'&&<button className="btn green" onClick={()=>again(kind,ch)}>Noch eine Schicht <ArrowRight/></button>}
    <button className="btn line" onClick={quit}>Zur Arcade</button>
   </div>
   {mistakes.length>0&&<div className="arc-errors"><h2>Hier hat’s geklemmt</h2><p>Diese Themen haben dir in der Runde Schwierigkeiten gemacht. Mit einem Klick kommst du zum passenden Meme.</p>{mistakes.map(n=><SiteLink href={'#feed/'+n} key={n}><SiteImage src={pic(n)} alt=""/><div><b>{meme(n).name}</b><span>{meme(n).real}</span></div><ArrowRight/></SiteLink>)}</div>}
   {mistakes.length===0&&<SiteLink href="#pruefung" className="jump below">Bereit für eine Probeklausur? <ArrowRight/></SiteLink>}
  </section>
 const phase=paused?'pause':!solved?'sort':pass?'win':'miss'
 return <section className={'arc-run '+phase}>
  <header><button className="jump" onClick={quit}><ArrowLeft/>Arcade</button><h1>Fakt oder Cap?</h1>
   <div><SoundButton/><button className="lk-icon" onClick={()=>pause(!paused)} disabled={solved} aria-label={paused?'Fortsetzen':'Pause'}>{paused?<Play/>:<Pause/>}</button></div>
  </header>
  <div className="arc-status">
   <div><span className="lk-course">{labels[kind]}</span><b>Paket {index+1} / {queue.length}</b></div>
   {fast&&<div className="arc-hearts" aria-label={stats.lives+' Leben'}>{[0,1,2].map(n=><Heart key={n} className={n<stats.lives?'alive':''}/>)}</div>}
   <div><Flame/> <b>{stats.streak}</b></div>
   <div><Trophy/> <b>{stats.score}</b></div>
  </div>
  <div className="arc-plant">
   <div className={'arc-timer'+(fast&&time<4000?' hurry':'')}><div><i style={{width:fast?time/(max*10)+'%':100*index/queue.length+'%'}}/></div>{fast&&<span>{Math.ceil(time/1000)} s</span>}</div>
   <div className="arc-floor" key={index} onTouchStart={e=>{startTouch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={swipe}>
    <div className="arc-rails" aria-hidden="true"><div/><div/></div>
    <div className="arc-sides" aria-hidden="true"><X/><Check/></div>
    {!paused&&<>
     <div className={'arc-load '+(outcome??'')} aria-hidden={solved}>
      <Boss bad={!!outcome&&!pass}/>
      <div className="arc-box">
       <div><div className="arc-label"><span>{parcel.retry?'RETOURE':'PAKET'} · {pad(m.ch)}.{m.part}</span><b/></div>
       <h2>{parcel.truth?m.real:m.cap}</h2></div>
      </div>
     </div>
     {solved&&<div className="arc-fact" role="status">
      <div className="arc-photo"><MemePicture m={m}/></div>
      <div><div className="arc-good">{pass?<><CircleCheck/>Richtig! +{points}</>:outcome==='time'?<>Zeit abgelaufen</>:<><X/>Falsch sortiert</>}{life&&<span> +1 Herz</span>}</div>
       <h2>{parcel.truth?'Fakt.':'Cap.'} {m.name}</h2>
       <p>{m.real}</p>
       {!pass&&<p className="mini">{m.explain}</p>}
       <div className="lk-more"><SiteLink href={'#kapitel/'+m.ch+'/'+m.part} target="_blank" rel="noopener"><BookOpen/>Lektion</SiteLink><SiteLink href={'#feed/'+m.id} target="_blank" rel="noopener"><Images/>Meme ansehen</SiteLink></div>
      </div>
     </div>}
    </>}
    {paused&&<div className="arc-stop"><Boss/><h2>Das Band steht.</h2><button className="lk-next" onClick={()=>pause(false)}><Play/>Fortsetzen</button><button className="jump" onClick={quit}>Schicht beenden</button></div>}
   </div>
  </div>
  {!paused&&(!solved?<div className="arc-throws">
   <button onClick={()=>dispatch('left')} aria-label="Cap – falsch"><ArrowLeft/><div>Cap <span>Falsch</span></div><X/></button>
   <button onClick={()=>dispatch('right')} aria-label="Fakt – richtig"><Check/><div>Fakt <span>Richtig</span></div><ArrowRight/></button>
  </div>:<button className="lk-next arc-advance" onClick={advance} autoFocus>{last?'Auswertung':'Nächstes Paket'} <ArrowRight/></button>)}
  <p className="mini">{paused?'Mit P setzt du das Spiel fort.':solved?pass?m.joke:'Präge dir die richtige Aussage ein. Die Uhr wartet auf dich.':'Wischen, antippen oder mit ← und → sortieren. P pausiert die Schicht.'}</p>
 </section>
}
