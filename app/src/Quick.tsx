import {SiteLink} from './site.tsx'
import {useState} from 'react'
import {ArrowRight,ArrowLeft,Check,Eye,EyeOff,Zap} from 'lucide-react'
import {MemePicture} from './Feed.tsx'
import {getFeed,highlight,meme,code,sections,pageOf} from './memes.ts'
import {pad} from './data.ts'
import {core,weak} from './store.ts'
import {useProgress} from './context.tsx'
import './quick.css'

export function Quick(){
 const {s}=useProgress()
 const [cards]=useState(()=>{
  const order=[...new Set([...weak(s).map(([ch])=>ch),...core])]
  return order.map(ch=>meme(highlight[ch-1]))
 })
 const [index,show]=useState(0)
 const [front,turn]=useState(true)
 const [later,again]=useState<number[]>([])
 const [deck,select]=useState(cards)
 const m=deck[index]
 function move(n:number){turn(true);show(n)}
 function answer(hard:boolean){
  if(hard)again(a=>[...new Set([...a,m.id])])
  else again(a=>a.filter(id=>id!==m.id))
  move(index+1)
 }
 function reset(review:boolean){
  select(review?cards.filter(m=>later.includes(m.id)):cards)
  again([]);move(0)
 }
 return <section className="lk-quickdeck">
  <div className="between">
   <div><div className="lk-course"><Zap size={16}/> Ohne Timer</div><h2>16 Kapitel in 16 Memes</h2></div>
   <SiteLink className="jump" href="#feed/kompakt">Als Quiz spielen <ArrowRight/></SiteLink>
  </div>
  {!m?<div className="panel"><h3>{later.length?later.length+' zum Nachholen':'Alle Karten geschafft.'}</h3>
   <div className="actions below">{later.length>0&&<button className="btn red" onClick={()=>reset(true)}>Wacklige wiederholen <ArrowRight/></button>}<button className="btn line" onClick={()=>reset(false)}>Alle 16 wiederholen</button></div>
  </div>:<div className="lk-flip" aria-live="polite">
   <button className="flip-img" onClick={()=>turn(!front)} aria-label={front?'Lösung aufdecken':'Zur Frage'}><MemePicture m={m}/></button>
   <div>
    <div className="between"><div className="tag">{pad(m.ch)} · {sections[m.ch-1]}</div><span className="mini">{index+1} / {deck.length}</span></div>
    {front?<><h3>{m.q}</h3><p className="mini">Erklär’s laut in einem Satz. Was müsste in deiner Antwort stehen?</p></>:<>
     <h3>{m.options[m.key]}</h3><p>{m.explain}</p><p className="mini">{m.joke} <SiteLink className="jump small" href={'#lesen/'+pageOf(m)}>S. {pageOf(m)}</SiteLink></p>
    </>}
    <div className="actions">
     {index>0&&<button className="lk-icon" onClick={()=>move(index-1)} aria-label="Vorige Kompaktkarte"><ArrowLeft/></button>}
     {front?<button className="btn red" onClick={()=>turn(false)}><Eye/>Lösung aufdecken</button>:<>
      <button className="btn line" onClick={()=>answer(true)}>Wackelt noch</button>
      <button className="btn green" onClick={()=>answer(false)}><Check/>Sitzt</button></>}
    </div>
   </div>
  </div>}
 </section>
}
