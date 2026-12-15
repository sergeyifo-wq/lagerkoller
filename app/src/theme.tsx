import {useSyncExternalStore} from 'react'
import {Monitor, MoonStar, Sun} from 'lucide-react'

type Choice='light'|'dark'|'system'
const key='lagerkoller.theme'
const media=matchMedia('(prefers-color-scheme: dark)')
const palette=document.documentElement
const meta=document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
const listeners=new Set<()=>void>()
function fromStorage():Choice {
  try {
    const value=localStorage.getItem(key)
    if(value==='dark'||value==='light'||value==='system')return value
  } catch { /* Browsing without persistent storage still allows switching. */ }
  return 'dark'
}
let choice=fromStorage()
function paint(){
  const actual=choice==='system'?(media.matches?'dark':'light'):choice
  palette.dataset.theme=actual
  if(meta)meta.content=actual==='dark'?'#101014':'#f5f4ed'
  listeners.forEach(l=>l())
}
function choose(next:Choice){
  choice=next
  try {
    localStorage.setItem(key,next)
  } catch { /* Keep the active setting in this tab. */ }
  paint()
}
function watch(fn:()=>void){
  listeners.add(fn)
  return ()=>{listeners.delete(fn)}
}
paint()
media.addEventListener('change',()=>{if(choice==='system')paint()})
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){choice=fromStorage();paint()}
})
window.addEventListener('pageshow',e=>{
  if(e.persisted){choice=fromStorage();paint()}
})

export function useDark(){
  return useSyncExternalStore(watch,()=>palette.dataset.theme==='dark')
}

export function ThemeButton(){
  const dark=useDark()
  return <button type="button" className="wl-theme" role="switch"
    aria-label="Dunkelmodus" aria-checked={dark}
    title={dark?'Hellen Modus einschalten':'Dunkelmodus einschalten'}
    onClick={()=>choose(dark?'light':'dark')}>
    {dark?<Sun size={21} aria-hidden="true"/>:<MoonStar size={20} aria-hidden="true"/>}
  </button>
}

const modes=[['system','Wie Gerät',Monitor],['light','Hell',Sun],['dark','Dunkel',MoonStar]] as const
export function ThemePicker(){
  const selected=useSyncExternalStore(watch,()=>choice)
  return <section className="panel wl-appearance" aria-labelledby="wl-appearance-title">
    <div><h3 id="wl-appearance-title">Darstellung</h3><p className="mini">Gilt für Lernen, Buch und Spiel in diesem Browser.</p></div>
    <div className="tabset" role="group" aria-label="Farbschema">
      {modes.map(([id,label,Icon])=><button type="button" key={id} aria-pressed={selected===id} onClick={()=>choose(id)}>
        <Icon size={16} aria-hidden="true"/>{label}
      </button>)}
    </div>
  </section>
}
