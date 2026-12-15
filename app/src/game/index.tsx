import {SiteLink, SiteImage} from '../site.tsx'
import {meme,pic} from '../memes.ts'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, BookOpen, Calculator, ChevronDown, CircleHelp, Dice5, ListChecks, ReceiptText, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import type { GameProps } from '../contract'
import { createRun, dispatch, fromHash, MISSIONS, model, newSeed, pieces, playSeed, proceed, readGame, update, type Id, type Key, type Point, type Run, type Save } from './engine'
import { GoalStrip, Outcome, Planning, freeGroup } from './controls'
import { Hedi } from './illustrations'
import { Kipferl, Vienna } from './city'
import { GamePanel, idLabel, unitFor, type Panel } from './panel'
import { useBells } from './sound'
import './game.css'
import './night.css'

const reducedMotion='(prefers-reduced-motion: reduce)'
function withRun(s:Save,id:Id,run=s.runs[id]??createRun(id,playSeed(id))):Save{
 return {...s,current:id,runs:{...s.runs,[id]:run}}
}
function hydrate(raw:unknown,hash=''){
 const clean=readGame(raw)
 return withRun(clean,fromHash(hash)??clean.current)
}
const selectMission=(id:Id)=>{
 if(fromHash(location.hash)===undefined)return
 const suffix=id?'#mission/'+id:'#frei'
 if(location.hash!==suffix)history.replaceState(history.state,'',location.pathname+location.search+suffix)
}

export default function Game({saved,completed,onSave,onResult}:GameProps){
 const [save,setSave]=useState(()=>hydrate(saved,location.hash))
 const [panel,setPanel]=useState<Panel|null>(null)
 const [pin,setPin]=useState<Point|null>(null)
 const [group,setGroup]=useState(0)
 const [replay,setReplay]=useState(0)
 const [reduced,setReduced]=useState(()=>window.matchMedia(reducedMotion).matches)
 const previous=useRef(saved),received=useRef<unknown>(null),initial=useRef(false)
 const heading=useRef<HTMLHeadingElement>(null),desk=useRef<HTMLDivElement>(null)
 const shortcut=useRef<HTMLButtonElement>(null)
 const move=useRef<'turn'|'shift'|Key|null>(null)
 const lock=useRef(false)
 const ring=useBells()
 const {current:id}=save,run=save.runs[id]!,m=MISSIONS[id],state=model(run)
 const shiftMeme=meme([38,12,58,28,52,46,54,60,19][id])
 const {review,end,view:{ui:u,data:r}}=state
 const day=run.turns.length+(review?0:1)
 const still=reduced||save.still
 const active=id===0?(['mill','bakery','depot'] as const)[group]:id===5&&run.draft.a===1?'market':u.natural
 const achieved=new Set(completed.filter(n=>Number.isInteger(n)&&n>=1&&n<=8)).size
 const task=end?'Zum Ergebnis':review?'Zur Abrechnung':
   id===2?'Mehl disponieren':id===3?'Bestellung planen':id===4?'Liefernetz planen':
   id===5?'Tour planen':id===6?'Füllung planen':id===8?'Filiale planen':pieces(r.order)+' planen'
 function jumpToTask(){
  heading.current?.focus({preventScroll:true})
  heading.current?.closest('.kc-ticket')?.scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
 }
 function replayTour(){
  if(!review||id!==5)return
  setPin(null)
  // Move first so the player sees the van depart. This only replays the
  // illustration. Never dispatch a second turn or change learning progress.
  shortcut.current?.focus({preventScroll:true})
  desk.current?.querySelector('.kc-world')?.scrollIntoView({block:'start',behavior:'instant'})
  setReplay(n=>n+1)
 }
 function store(next:Save){
  received.current=next
  setSave(next)
  onSave(next)
 }
 function commit(next:Run){
  store(withRun(save,next.id,next))
 }
 function open(next:Panel){
  setPin(null)
  setPanel(next)
 }
 function refresh(where:'turn'|'shift'){
  setPin(null);setGroup(0);setPanel(null);setReplay(0)
  move.current=where
 }
 function start(n:Id){
  refresh('shift')
  selectMission(n)
  store(withRun(save,n))
  ring('next',save.sound)
 }
 function reset(random:boolean){
  refresh('shift')
  let seed=run.seed
  if(random){
   seed=newSeed()
   if(id!==0&&seed%m.days===run.seed%m.days)seed=seed%9_999_998+1
  }
  commit(createRun(id,seed))
  ring('next',save.sound)
 }
 function send(){
  if(run.report||lock.current)return
  lock.current=true
  const next=dispatch(run),played=model(next)
  let fresh=withRun(save,id,next)
  const score=Math.max(save.stars[id]??0,played.score)
  if(score)fresh={...fresh,stars:{...save.stars,[id]:score}}
  refresh('turn')
  store(fresh)
  // Only the player's final campaign action counts. Loading a report and
  // completing a sandbox week must never emit a second study result.
  if(played.end&&id!==0)onResult(id,played.won,m.chapter)
  ring(played.end?played.won?'win':'lose':played.view.data.success?'done':'poor',save.sound)
 }
 function edit(k:Key,value:number,quiet=false){
  if(review)return
  if(id===3&&k==='b'&&value===1)move.current='a'
  commit(update(run,k,value))
  if(!quiet)ring('choose',save.sound)
 }
 function tap(p:Point|null){
  setPin(p)
  if(!p||review)return
  if(id===5&&(p==='cafe'||p==='market'))edit('a',p==='cafe'?0:1)
  if(id===0)setGroup(freeGroup(p))
 }
 function plan(p:Point){
  const key=id===5&&p==='market'?'a':u.fields.find(f=>f.point===p)?.key
  if(!key)return
  move.current=key
  setPin(null)
  if(id===0)setGroup(freeGroup(p))
 }
 function advance(undo=false){
  refresh('turn')
  commit(undo?{...run,turns:run.turns.slice(0,-1),report:false}:proceed(run))
  ring(undo?'choose':'next',save.sound)
 }
 useEffect(()=>{
  const media=window.matchMedia(reducedMotion)
  const change=()=>setReduced(media.matches)
  media.addEventListener('change',change)
  return ()=>media.removeEventListener('change',change)
 },[])
 useEffect(()=>{
  const jump=()=>{
   const to=fromHash(location.hash)
   if(to!==undefined&&to!==id)start(to)
  }
  window.addEventListener('hashchange',jump)
  return ()=>window.removeEventListener('hashchange',jump)
 })
 useEffect(()=>{
  if(!initial.current){
   initial.current=true
   if(fromHash(location.hash)!==undefined||id===0){
    received.current=save
    onSave(save)
   }
  }
  if(saved===previous.current)return
  previous.current=saved
  if(received.current===saved)return
  const imported=hydrate(saved)
  // Storage events from the learning section need not close an open ledger.
  if(JSON.stringify(imported)===JSON.stringify(save))return
  setPanel(null);setGroup(0);setPin(null);setReplay(0)
  setSave(imported)
  selectMission(imported.current)
 },[saved])
 useLayoutEffect(()=>{
  lock.current=false
  const destination=move.current
  move.current=null
  if(!destination)return
  const input=destination!=='shift'&&destination!=='turn'
  const narrow=window.matchMedia('(max-width:950px)').matches
  const focus=input?desk.current?.querySelector<HTMLElement>('[data-control="'+destination+'"] :is(button[aria-pressed=true],input[type=range]):not(:disabled)'):
    destination==='shift'&&narrow?shortcut.current:heading.current
  const place=input?focus:destination==='shift'?desk.current:narrow&&review?desk.current?.querySelector('.kc-advice'):heading.current?.closest('.kc-ticket')
  focus?.focus({preventScroll:true})
  const bounds=place?.getBoundingClientRect()
  if(bounds&&place&&((narrow&&destination==='turn'&&!review)||bounds.top<0||bounds.top>window.innerHeight*(input?.8:.38))){
   place.scrollIntoView({block:input?'center':'start',behavior:still?'instant':'smooth'})
  }
 })

 return <div ref={desk} className={'kco'+(still?' kc-still':'')} onKeyDown={e=>{if(e.key==='Escape')setPin(null)}}>
  <div className="kc-wrap">
   <div className="kc-toolbar">
    <div className="kc-brand">
     <span><svg viewBox="-54 -42 108 68" aria-hidden="true"><Kipferl/></svg></span>
     <h1>Kipferl & Co.</h1>
    </div>
    <div className="kc-selectors">
     <button type="button" className={'kc-button'+(id?' is-selected':'')} aria-haspopup="dialog" onClick={()=>open('picker')}>
      <ListChecks size={18}/><span>Schichten <b>{achieved}/8</b></span><ChevronDown size={16}/>
     </button>
     <button type="button" className={'kc-button'+(!id?' is-selected':'')} aria-pressed={id===0} onClick={()=>start(0)}>
      <Dice5 size={18}/>Freies Spiel
     </button>
    </div>
    <div className="kc-tools">
     <button type="button" className="kc-button kc-circle" aria-label="Ton" aria-pressed={save.sound}
      title={save.sound?'Ton ausschalten':'Ton einschalten'}
      onClick={()=>{store({...save,sound:!save.sound});ring('switch',!save.sound)}}>
      {save.sound?<Volume2 size={19}/>:<VolumeX size={19}/>}
     </button>
     <button type="button" className="kc-button kc-circle" title="Spielhilfe" aria-label="Spielhilfe" aria-haspopup="dialog" onClick={()=>open('guide')}><CircleHelp size={20}/></button>
    </div>
   </div>
   <div className="kc-board">
    <section className="kc-world" id="kc-world" aria-label="Liefernetz und Ziele">
     <button type="button" ref={shortcut} className="kc-jump" aria-controls="kc-task" onClick={jumpToTask}>
      <span>{replay&&id===5&&review?['1 Café · 2 Markt','1 Markt · 2 Café','Zwei Wagen parallel'][run.draft.a]:idLabel(id)+' · '+unitFor(id)+' '+day}</span><b>{task}<ArrowDown size={17}/></b>
     </button>
     <Vienna decision={u} id={id} day={day} still={still} served={review} locations={r.locations} celebrate={state.won} replay={replay}
       opened={pin} active={active} onPoint={tap} onPlan={plan}/>
     <GoalStrip state={state} open={()=>open('goals')}/>
    </section>
    <aside className="kc-advice">
     <SiteLink className="kc-meme" title="Meme zur Schicht" href={'/lernen#feed/'+shiftMeme.id}>
      <SiteImage src={pic(shiftMeme.id)} alt={shiftMeme.alt}/>
     </SiteLink>
     <div><b>{['Schichtbär','Packmeister','Mehlkatze','Chefkatze','Wurzelbiber','Versandpanda','Modetrend-Hamster','Buchhaltungsbär','Renditehund'][id]}</b><span>{u.title}</span><p>{review?r.lesson:u.hint}</p><SiteLink className="kc-punch" href={'/lernen#feed/'+shiftMeme.id}>{shiftMeme.joke} ↗</SiteLink></div>
    </aside>
    <section id="kc-task" aria-labelledby="kc-shift-title" className={'kc-ticket'+(review?' kc-report':'')+(end?' kc-final':'')}>
     <div className="kc-sheet">
      <div className="kc-ticket-top">
       <div><span>{idLabel(id)}</span><i/> {unitFor(id)} {day} / {m.days}</div>
       <button type="button" className="kc-link" aria-label="Schicht neu starten" title="Schicht neu starten" aria-haspopup="dialog" onClick={()=>open('restart')}><RotateCcw size={17}/></button>
      </div>
      <h2 tabIndex={-1} ref={heading} id="kc-shift-title">
       {end?state.won?'Wien ist versorgt!':'Da geht noch was!':review?'Abrechnung':id===0?u.title:m.title}
       {review&&<span className="kc-for-at"> · {unitFor(id)} {day}</span>}
      </h2>
      <div key={id+'-'+day+'-'+Number(review)} className="kc-turn">
       {review?<Outcome run={run} state={state} next={()=>advance()} undo={()=>advance(true)} reset={reset}
        picker={()=>open('picker')} start={start} ledger={()=>open('ledger')} replay={replayTour} still={still}/>:
        <Planning run={run} state={state} group={group} setGroup={n=>{setGroup(n);setPin(null)}} onEdit={edit} send={send}/>}
      </div>
      <div className="kc-bottom">
       <button type="button" className="kc-link" aria-haspopup="dialog" onClick={()=>open('formula')}><Calculator size={16}/>Rechenhilfe</button>
       {run.turns.length>0&&<button type="button" className="kc-link" aria-haspopup="dialog" onClick={()=>open('ledger')}><ReceiptText size={16}/>Kassenbuch</button>}
       {!end&&<SiteLink href={'/lernen#kapitel/'+m.chapter} className="kc-link"><BookOpen size={16}/>Kapitel {m.chapter}</SiteLink>}
      </div>
     </div>
    </section>
   </div>
  </div>
  {panel&&<GamePanel type={panel} close={()=>setPanel(null)} open={open} state={state} run={run} save={save}
    completed={completed} start={start} reset={reset} reduced={reduced} setStill={()=>store({...save,still:!save.still})}/>}
 </div>
}
