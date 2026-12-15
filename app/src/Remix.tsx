import {useEffect,useRef,useState} from 'react'
import {Check,CloudDownload,Eye,PenLine,RotateCcw,Trash2,X} from 'lucide-react'
import {getFeed, type Meme} from './memes.ts'
import {useProgress} from './context.tsx'
import {MemePicture,downloadMeme} from './Feed.tsx'

export function Remix({m,close}:{m:Meme,close:()=>void}){
 const {s,set}=useProgress()
 const initial=getFeed(s).lines?.[m.id]
 const [top,changeTop]=useState(initial?.[0]??m.top)
 const [bottom,changeBottom]=useState(initial?.[1]??m.bottom)
 const [message,tell]=useState('')
 const popup=useRef<HTMLDialogElement>(null)
 const draft={...m,top:top.trim().toLocaleUpperCase('de-AT'),bottom:bottom.trim().toLocaleUpperCase('de-AT')}
 const tooLong=draft.top.length>46||draft.bottom.length>46
 const valid=!!draft.top&&!!draft.bottom&&!tooLong
 useEffect(()=>{
  const el=popup.current!
  el.showModal()
  const scroll=document.body.style.overflow
  document.body.style.overflow='hidden'
  return()=>{el.close();document.body.style.overflow=scroll}
 },[])
 function persist(remove=false){
  set(x=>{
   const f=getFeed(x)
   const lines={...f.lines}
   if(remove||draft.top===m.top&&draft.bottom===m.bottom)delete lines[m.id]
   else lines[m.id]=[draft.top,draft.bottom]
   return {...x,feed:{...f,lines}}
  })
  close()
 }
 return <dialog ref={popup} className="lk-remix" aria-labelledby="rm-title" onCancel={close} onClick={e=>{if(e.target===popup.current)close()}}>
  <section>
   <div className="between"><div><div className="lk-course"><PenLine size={15}/>Meme-Werkstatt</div><h2 id="rm-title">Deine Eselsbrücke</h2></div>
    <button className="lk-icon" onClick={close} aria-label="Werkstatt schließen"><X/></button>
   </div>
   <div className="rm-grid">
    <div><MemePicture m={draft} priority/><p className="mini">{m.real}</p></div>
    <div className="rm-lines">
     <p>Erfinde einen eigenen Merksatz für <b>{m.name}</b>. Die Frage und die Fachlösung bleiben gleich.</p>
     <label>Oben <input value={top} onChange={e=>changeTop(e.target.value)} maxLength={46} placeholder="Was passiert?"/></label>
     <label>Unten <input value={bottom} onChange={e=>changeBottom(e.target.value)} maxLength={46} placeholder="Was ist der Witz?"/></label>
     <div className="actions">
      <button className="btn red" onClick={()=>persist()} disabled={!valid}><Check/>Im Feed speichern</button>
      <button className="btn line" aria-label="Eigenes Meme als Bild speichern" title="Als JPG speichern" disabled={!valid} onClick={async()=>{try{await downloadMeme(draft,popup.current!.querySelector('img')!.src);tell('Bild erstellt.')}catch{tell('Kein Bildexport möglich.')}}}><CloudDownload/> JPG</button>
     </div>
     <div className="between">
      <button className="jump small" onClick={()=>{changeTop(m.top);changeBottom(m.bottom)}}><RotateCcw/>Originaltext</button>
      {initial&&<button className="jump small" onClick={()=>persist(true)}><Trash2/>Eigenen Text löschen</button>}
     </div>
     <p className="mini" role="status">{tooLong?'Kürze die Zeile auf 46 Zeichen. Ein ß wird in Großschrift zu SS.':message||'Nur in diesem Browser und in deiner Lernstandsdatei.'}</p>
    </div>
   </div>
  </section>
 </dialog>
}

export function Recall({m,onGrade}:{m:Meme,onGrade:(pass:boolean)=>void}){
 const [draft,write]=useState('')
 const [reveal,show]=useState(false)
 return <div className="lk-recall">
  {!reveal?<><h2>{m.q}</h2>
   <textarea rows={3} maxLength={700} aria-label="Eigene Antwort" value={draft} onChange={e=>write(e.target.value)} placeholder="Antworte laut oder schreib deine Begründung auf …"/>
   <button className="btn line" onClick={()=>show(true)}><Eye/>Mit der Lösung vergleichen</button></>:<>
    <h2>{m.options[m.key]}</h2><p>{m.explain}</p>
    {!!draft.trim()&&<details><summary>Meine Antwort</summary><p>{draft}</p></details>}
    <p className="mini">Konntest du den Kern erklären und das Ergebnis begründen?</p>
    <div className="actions">
     <button className="btn line" onClick={()=>onGrade(false)}><RotateCcw/>Noch üben</button>
     <button className="btn red" onClick={()=>onGrade(true)}><Check/>Gewusst</button>
    </div>
   </>}
 </div>
}
