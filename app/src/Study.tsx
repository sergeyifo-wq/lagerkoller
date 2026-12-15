import {SiteLink} from './site.tsx'
import {useEffect,useRef,useState,lazy,Suspense} from 'react'
import {ArrowRight,ArrowLeft,Check,ChartNoAxesCombined,Timer,Map as MapIcon,LayoutGrid,ChevronRight,Clock,Lightbulb,Flag,BookOpen,TestTubeDiagonal,Play,Printer,RotateCcw,PencilLine} from 'lucide-react'
import {lessons,lesson,pad,chapter,group,groups,stops,scene,missions,labFor,labs,questions} from './data.ts'
import {useProgress,route} from './context.tsx'
import type {Visual,Lesson} from './contract.ts'
import answers from './content/antworten.json'
import {Overview,Glossary,Cards,Notes} from './Tools.tsx'
import {Training,Express,Mock} from './Practice.tsx'
import {Feed,Library,MemePicture} from './Feed.tsx'
import {heroes,meme,sectionMeme} from './memes.ts'
const Arcade=lazy(()=>import('./Arcade.tsx'))
import {BookShelf} from './BookShelf.tsx'
const Reader=lazy(()=>import('./Reader.tsx'))
const Labs=lazy(()=>import('./Labs.tsx'))
export default function Study({page,id,extra}:{page:string,id:string,extra:string[]}){
 const topic=lesson(Number(id))
 switch(page){
  case 'kapitel':return <Read l={topic} start={Number(extra[0])||0}/>
  case 'labor':return <Suspense fallback={<div className="wl-loading">Die Werkstatt öffnet …</div>}><Labs start={Number(id)}/></Suspense>
  case 'buch':return <BookShelf/>
  case 'lesen':return <Suspense fallback={<div className="wl-loading" role="status">Das Buch wird aufgeschlagen …</div>}><Reader page={Number.isInteger(+id)&&+id>=1&&+id<=168?+id:1}/></Suspense>
  case 'stand':return <Overview/>
  case 'glossar':return <Glossary/>
  case 'karten':return <Cards start={Number(id)||0}/>
  case 'training':return <Training start={id} request={extra[0]}/>
  case 'pruefung':return <Mock/>
  case 'express':return <Express/>
  case 'hinweise':return <Notes/>
  case 'plan':return <Library/>
  case 'arcade':return <Arcade mode={id} request={Number(extra[0])}/>
  default:return <Feed id={id} extra={extra}/>
 }
}
function Figure({v}:{v:Visual}){
 const [active,setActive]=useState<number|null>(null)
 const [hide,cover]=useState(false)
 const vals=v.rows.map(r=>Number(r[1].replace(',','.')))
 const bars=v.type==='bars'&&vals.every(Number.isFinite)
 return <figure className={'lessonfig '+v.type}><figcaption>{v.title}</figcaption>
 <button className="maskcontrol" type="button" aria-pressed={hide} onClick={()=>{cover(!hide);setActive(null)}}>{hide?'Alle Lösungen zeigen':'Zum Abfragen abdecken'}</button>
 <div>{v.rows.map(([label,txt],i)=><button type="button" key={i} onClick={()=>setActive(active===i?null:i)} aria-pressed={active===i} className={active===i?'hl':''}>
 {v.type==='flow'&&<b>{i+1}</b>}<strong>{label}</strong>
 {hide&&active!==i?<span className="concealed">Aufdecken +</span>:bars?<span className="hist"><i style={{width:Math.max(1,Math.abs(vals[i])*84/Math.max(1,...vals.map(Math.abs)))+'%'}}/>{vals[i].toLocaleString('de-AT')}</span>:<span>{txt}</span>}
 </button>)}</div>{!hide&&<p>{v.note}</p>}</figure>
}
function Read({l,start}:{l:Lesson,start:number}){
 const {s,set}=useProgress()
 const pg=Math.min(6,Math.max(0,Math.floor(start)))
 const [stepCount,expand]=useState(1)
 const [note,setNote]=useState('')
 const card=useRef<HTMLDivElement>(null)
 useEffect(()=>{set(x=>({...x,recent:l.id,step:pg}))},[l.id,pg,set])
 const list=['Einstieg',...l.sections.map(p=>p.head),'Fallbeispiel','Das bleibt hängen']
 const b=l.sections[pg-1]
 const read=s.read.includes(l.id)
 const lab=labFor(l.id)
 const bookPage=5+(l.id-1)*8+(pg===6?7:pg)
 function change(n:number){
  if(n!==pg)route('kapitel/'+l.id+'/'+n)
  requestAnimationFrame(()=>card.current?.focus({preventScroll:true}))
 }
 function finish(){
  if(!read)set(x=>({...x,read:[...new Set([...x.read,l.id])]}))
 }
 return <div className="reading">
  <aside><SiteLink className="jump small" href="#plan"><ArrowLeft/> Alle Kapitel</SiteLink>
   <div className="tag">Station {pad(l.id)} · {stops[l.id-1]}</div>
   <h3>{l.short}</h3>
   <div className="pglist">{list.map((t,i)=><button type="button" key={i} title={t} aria-label={t} onClick={()=>change(i)} aria-current={i===pg?'step':undefined}><b>{i===6&&read?<Check size={15}/>:i+1}</b><span>{t}</span></button>)}</div>
   <div className="sidecuts"><SiteLink href={"#feed/k"+l.id}><Play/>4 Memes</SiteLink><SiteLink href={"#lesen/"+bookPage} target="_blank" rel="noopener" title="Passende PDF-Seite in einem neuen Tab öffnen"><BookOpen/>Buch · S. {bookPage}</SiteLink><SiteLink href={'#training/'+l.id}><PencilLine/>Üben</SiteLink><SiteLink href={'#karten/'+l.id}><BookOpen/>Karten</SiteLink>{lab>=0&&<SiteLink href={'#labor/'+l.id}><TestTubeDiagonal/>{labs[lab]}</SiteLink>}</div>
  </aside>
  <article ref={card} tabIndex={-1} key={pg}>
    {pg===0?<><SiteLink href={'#feed/'+heroes[l.id-1]} className="intro-pic"><MemePicture m={meme(heroes[l.id-1])}/><span><Play size={16}/> Meme spielen</span></SiteLink>
    <div className="tag">{groups[group(l.id)]} · Kapitel {pad(l.id)}</div><h1>{l.title}</h1>
    <p className="lead">{l.intro}</p><blockquote>{l.problem}</blockquote>
    <h3>Das lernst du</h3><ul>{l.goals.map(t=><li key={t}>{t}</li>)}</ul><div className="tip"><Lightbulb/><div><strong>So punktest du</strong><p>{answers[l.id-1]}</p></div></div></>:b?<>
     <div className="tag">{l.short} · {pg} von 4</div><h1>{b.head}</h1>
     <SiteLink className="lesson-meme" href={'#feed/'+sectionMeme(l.id,pg).id}><MemePicture m={sectionMeme(l.id,pg)}/><div><h3>{sectionMeme(l.id,pg).joke}</h3><span className="jump">Meme testen <ArrowRight/></span></div></SiteLink>
     <p>{b.body[0]}</p><p>{b.body[1]}</p><Figure v={b.visual}/><p>{b.body[2]}</p>
     <div className="quizbox"><div className="tag">Kurz aus dem Kopf</div><h3>{b.recall[0]}</h3>
      <textarea aria-label="Deine Antwort" placeholder="Ein Satz genügt …" value={note} onChange={e=>setNote(e.target.value)}/>
      <details><summary>Mit der Lösung vergleichen</summary><p>{b.recall[1]}</p></details>
     </div></>:pg===5?<>
     <div className="tag">Schritt für Schritt · Praxisfall</div><h1>{l.study.title}</h1><p className="lead">{l.study.lead}</p>
     <div className="stepwise">{l.study.steps.map(([t,desc],i)=><section key={i}><b>{i+1}</b><div><h3>{t}</h3>{stepCount>i?<p>{desc}</p>:<button className="jump" onClick={()=>expand(i+1)} disabled={i>stepCount}>Schritt aufdecken <ChevronRight/></button>}</div></section>)}</div>
     {stepCount>=4?<><blockquote>{l.study.result}</blockquote><div className="tip"><Lightbulb/> {l.study.transfer}</div></>:<button className="btn line" onClick={()=>expand(4)}>Ganze Lösung</button>}
     </>:<>
     <div className="tag">Auf einen Blick</div><h1>{l.short}</h1>
     <ul className="keep">{l.summary.map(x=><li key={x}>{x}</li>)}</ul>
     <h3>Erklär’s dem Lehrling</h3><p>{l.teach}</p>
     <div className="tip danger"><Flag/><div><strong>Prüfungsfalle</strong><p>{l.pit}</p></div></div>
     <h3>Sechs Begriffe zum Abfragen</h3>{l.terms.map(([a,b])=><details key={a}><summary>{a}</summary><p>{b}</p></details>)}
     <div className="actions below"><SiteLink href={'#training/'+l.id} className="btn green" onClick={finish}>Kapitel üben <ArrowRight/></SiteLink>{lab>=0&&<SiteLink href={'#labor/'+l.id} className="btn line" onClick={finish}>Im Labor testen</SiteLink>}{missions.includes(l.id)&&<SiteLink href={'/spiel#mission/'+(missions.indexOf(l.id)+1)} onClick={finish} className="btn line"><Play/> Mission spielen</SiteLink>}</div>
     </>}
    <div className="actions readnav">{pg>0?<button className="btn line" onClick={()=>change(pg-1)}><ArrowLeft/>Zurück</button>:l.id>1?<SiteLink className="jump" href={chapter(l.id-1)}><ArrowLeft/>Kapitel {pad(l.id-1)}</SiteLink>:<span/>}
    {pg<6?<button className="btn" onClick={()=>change(pg+1)}>{pg===0?'Loslesen':'Weiter'} <ArrowRight/></button>:<SiteLink href={l.id<16?chapter(l.id+1):'#plan'} onClick={finish} className="btn red">{read?'Weiter':'Abschließen'} <Check/></SiteLink>}</div>
  </article>
 </div>
}
