import {SiteLink, SiteImage, isGame, onPages} from './site.tsx'
import {lazy,Suspense,useState,useEffect,useCallback,useRef,type SetStateAction} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen,BookText,Gamepad2,Zap,ChartNoAxesCombined,BookMarked,TestTubeDiagonal,Route,Layers3,NotebookPen,PencilLine,Images} from 'lucide-react'
import '@fontsource/anton/latin-400.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/space-grotesk/latin-600.css'
import '@fontsource/space-mono/latin-700.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/dm-sans/latin-800.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import {fresh,validate,key,type Progress,mark} from './store.ts'
import {Shared} from './context.tsx'
import './base.css'
import './learn.css'
import './small.css'
import './dark.css'
import './brand.css'
import './quick.css'
import './remix.css'
import {ThemeButton} from './theme.tsx'
const Game=lazy(()=>import('./game/index.tsx'))
const Study=lazy(()=>import('./Study.tsx'))

const tabs=[['plan','Lernstrecke',Route],['labor','Rechenwerkstatt',TestTubeDiagonal],['training','Übungen',PencilLine],['karten','Karteikarten',Layers3],['pruefung','Probeklausur',NotebookPen],['glossar','Glossar',BookMarked]] as const
function start(){
 try{const json=localStorage.getItem(key); return {state:json?validate(JSON.parse(json)):fresh(),saved:true}}catch{return {state:fresh(),saved:false}}
}
function App(){
 const [first]=useState(start)
 const [s,update]=useState(first.state)
 const [saved,persist]=useState(first.saved)
 const [generation,renew]=useState(0)
 const [hash,setHash]=useState(location.hash)
 const activeSub=useRef<HTMLAnchorElement|null>(null)
 const ref=useRef(s)
 const set=useCallback((fn:SetStateAction<Progress>)=>{
  let latest=ref.current
  try {const raw=localStorage.getItem(key);if(raw)latest=validate(JSON.parse(raw))} catch{}
  const next=typeof fn==='function'?fn(latest):fn
  ref.current=next;update(next)
  try{localStorage.setItem(key,JSON.stringify(next));persist(true)}catch{persist(false)}
 },[])
 useEffect(()=>{
  const listen=(e:StorageEvent)=>{if(e.key===key&&e.newValue){try{const n=validate(JSON.parse(e.newValue));ref.current=n;update(n)}catch{}}}
  const jump=(event:HashChangeEvent)=>{
   setHash(location.hash)
   if(!isGame&&!(location.hash.startsWith('#lesen/')&&new URL(event.oldURL).hash.startsWith('#lesen/'))){
    window.scrollTo(0,0);document.getElementById('inhalt')?.focus({preventScroll:true})
   }
  }
  window.addEventListener('storage',listen)
  // The game handles its own mission fragments. A second listener here could
  // re-render the desk and unregister its listener while dispatching the event.
  if(!isGame)window.addEventListener('hashchange',jump)
  return ()=>{window.removeEventListener('storage',listen);window.removeEventListener('hashchange',jump)}
 },[])
 const saveGame=useCallback((game:unknown)=>set(p=>({...p,game})),[set])
 const result=useCallback((m:number,won:boolean,t:number)=>set(p=>({...mark(p,'g'+t+'-'+m,won),completed:won?[...new Set([...p.completed,m])]:p.completed})),[set])
 const [part,id,...rest]=hash.slice(1).split('/')
 const page=part||'feed'
 const primary=page==='kapitel'?'plan':page
 const lessonArea=!isGame&&tabs.some(t=>t[0]===primary)
 const navActive=isGame?'arcade':page==='lesen'?'buch':lessonArea&&page!=='pruefung'?'plan':page
 const destinations=[['feed','Meme-Feed','Feed',Images],['plan','Lernstoff','Stoff',BookOpen],['arcade','Arcade','Arcade',Gamepad2],['pruefung','Klausur','Klausur',NotebookPen],['buch','Buch','Buch',BookText]] as const
 const jumpTo=(p:string)=>(isGame?'/lernen':'')+'#'+p
 const express=!isGame&&page==='express'
 const mine=!isGame&&page==='stand'
 const book=!isGame&&(page==='buch'||page==='lesen')
 useEffect(()=>{
   document.title=(isGame?'Kipferl & Co.':express?'Cram-Modus':mine?'Mein Lernstand':book?'Selbstlernbuch · Logistikmanagement':page==='feed'?'Meme-Feed':page==='arcade'?'Arcade':tabs.find(t=>t[0]===primary)?.[1]??'Logistikmanagement')+' · Lagerkoller'
   if(activeSub.current&&window.innerWidth<900)activeSub.current.parentElement?.scrollTo({left:activeSub.current.offsetLeft-18,behavior:'instant'})
 },[primary,express,mine,book])
 return <Shared.Provider value={{s,set,saved,importKey:generation,restart:()=>renew(g=>g+1)}}>
  <SiteLink className="wl-skip" href="#inhalt" onClick={e=>{e.preventDefault();document.getElementById('inhalt')?.focus()}}>Zum Inhalt</SiteLink>
  <header className="wl-nav">
   <nav className="wl-top" aria-label="Hauptmenü">
    <SiteLink className="wl-brand" href={jumpTo('feed')} aria-label="Lagerkoller – zum Meme-Feed"><SiteImage width="42" height="42" src="/marke.svg" alt="" /><span>LAGERKOLLER</span></SiteLink>
    <div className="wl-mainlinks">
     {destinations.map(([name,title,small,I])=><SiteLink key={name} href={jumpTo(name)} className={navActive===name?'current':''} aria-current={navActive===name?'page':undefined} aria-label={title}><I size={18}/><span className="nav-full">{title}</span><span className="nav-mini">{small}</span></SiteLink>)}
    </div>
    <div className="wl-quick">
     <SiteLink className={'profile '+(mine?'current':'')} href={jumpTo('stand')} title="Mein Lernstand" aria-label="Mein Lernstand"><ChartNoAxesCombined size={21}/></SiteLink>
     <ThemeButton/>
     <SiteLink className={'wl-express '+(express?'current':'')} href={jumpTo('express')} aria-label="Cram-Modus"><Zap size={17} fill="currentColor"/><span>Cram<span className="wl-wide">-Modus</span></span></SiteLink>
    </div>
   </nav>
  </header>
  {lessonArea&&<nav aria-label="Lernmenü" className="wl-sub"><div>{tabs.map(([name,label,I])=><SiteLink key={name} ref={name===primary?activeSub:undefined} href={'#'+name} aria-current={name===primary?'page':undefined}><I size={17}/>{label}</SiteLink>)}</div></nav>}
  {!saved&&<div role="alert" className="wl-alert">Der lokale Lernstand ist nicht verfügbar. Sichere deinen Fortschritt unter „Mein Stand“ als Datei.</div>}
  <main className={isGame?'wl-game':'wl view-'+page.replace(/[^a-z]/g,'')} id="inhalt" tabIndex={-1}>
   <Suspense fallback={<div className="wl-loading" role="status">Die Frühschicht startet …</div>}>
   {isGame?<Game key={generation} saved={s.game} completed={s.completed} onSave={saveGame} onResult={result}/>:<Study key={(page==='lesen'?page:hash)+':'+generation} page={page} id={id||''} extra={rest}/>}
   </Suspense>
  </main>
  {!isGame&&<footer className="wl-foot"><div><SiteLink href="#feed"><SiteImage alt="" width="32" src="/marke.svg"/>Lagerkoller</SiteLink><span>Dein Fortschritt bleibt in diesem Browser.</span><SiteLink href="#arcade">Arcade</SiteLink><SiteLink href="#buch">PDFs</SiteLink><SiteLink href="#stand">Daten & Lernstand</SiteLink><SiteLink href="#hinweise">Quellen & Hinweise</SiteLink>{onPages&&<SiteLink href="/Lagerkoller-Offline.zip" download>Offline-Paket</SiteLink>}</div></footer>}
 </Shared.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
