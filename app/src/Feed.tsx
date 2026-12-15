import {SiteLink, SiteImage} from './site.tsx'
import {useEffect,useRef,useState,type CSSProperties,type TouchEvent} from 'react'
import {ArrowRight,ArrowLeft,Check,X,Bookmark,CloudDownload,ChevronDown,Flame,Gem,BookOpen,Shuffle,RotateCcw,Volume2,VolumeX,Search,Gamepad2,ClipboardList,CheckCircle2,ArrowUpRight,Layers3,ChevronRight,GraduationCap,Zap,Brain,MousePointer2,Images,Timer} from 'lucide-react'
import {useProgress,route} from './context.tsx'
import {chapter,lessons,pad,questions,groups,group} from './data.ts'
import {memes,meme,pageOf,pic,mixed,code,getFeed,heroes,highlight,solved,wrong,aura,sections,type Meme} from './memes.ts'
import {mark, type Progress} from './store.ts'
import {sectionOf} from './topics.ts'
import {playCue} from './feedback.ts'
import {Recall,Remix} from './Remix.tsx'
import {PenLine,TextCursorInput,ListChecks} from 'lucide-react'
import './feed.css'
const selectLetters='ABC'
const allOptions=['Für dich','Gemerkt','Fehler','Kompakt']
export const useSound=()=>{
 const {s,set}=useProgress()
 const audio=getFeed(s).sound
 return {audio,toggle:()=>{if(!audio)playCue(true); set(x=>({...x,feed:{...getFeed(x),sound:!audio}}))}}
}

export function SoundButton(){
 const {audio,toggle}=useSound()
 return <button aria-pressed={audio} onClick={toggle} className="lk-icon" aria-label="Soundeffekte" title={audio?'Ton ausschalten':'Ton einschalten'}>{audio?<Volume2/>:<VolumeX/>}</button>
}

// Balance narrow and wide glyphs. The same picture can appear full size, in
// a lesson, or in a phone-size library without losing the caption.
let measure:CanvasRenderingContext2D|null
function captionWidth(line:string) {
 measure??=document.createElement('canvas').getContext('2d')
 if(!measure)return line.length*0.49
 measure.font='100px Anton,sans-serif'
 return measure.measureText(line).width/100
}
function lineStyle(line:string):CSSProperties{
 return {fontSize:Math.min(9.2,92/captionWidth(line))+'cqw'}
}
export function MemePicture({m,priority=false}:{m:Meme,priority?:boolean}){
 const [,redraw]=useState(false)
 useEffect(()=>{let mounted=true;document.fonts.load('48px Anton').then(()=>{if(mounted)redraw(true)}).catch(()=>{});return()=>{mounted=false}},[])
 return <figure className="meme-image" data-meme={m.id}>
  <SiteImage alt={m.alt} src={pic(m.id)} fetchPriority={priority?'high':'auto'} loading={priority?'eager':'lazy'} draggable={false}/>
  <figcaption><span style={lineStyle(m.top)}>{m.top}</span><span style={lineStyle(m.bottom)}>{m.bottom}</span></figcaption>
 </figure>
}
export async function downloadMeme(m:Meme,src:string){
 await document.fonts.load('90px Anton')
 const raw=new Image()
 raw.src=src
 await raw.decode()
 const can=document.createElement('canvas')
 const w=can.width=1200,h=can.height=900
 const pen=can.getContext('2d')
 if(!pen)throw Error('Kein Bildexport')
 const scale=Math.max(w/raw.naturalWidth,h/raw.naturalHeight)
 pen.drawImage(raw,(w-raw.naturalWidth*scale)/2,(h-raw.naturalHeight*scale)/2,raw.naturalWidth*scale,raw.naturalHeight*scale)
 pen.lineJoin='round';pen.strokeStyle='#09090b';pen.fillStyle='#fff';pen.textAlign='center'
 for(const [k,line] of [m.top,m.bottom].entries()){
  const fs=Math.min(110,1104/captionWidth(line))
  pen.font=fs+'px Anton,sans-serif';pen.textBaseline=k?'bottom':'top';pen.lineWidth=fs*.117
  pen.strokeText(line,w/2,k?h-22:22);pen.fillText(line,w/2,k?h-22:22)
 }
 const a=document.createElement('a')
 a.download='Lagerkoller-'+pad(m.id)+'-'+m.name.replace(/[^\p{L}0-9]+/gu,'-')+'.jpg'
 a.href=can.toDataURL('image/jpeg',.92)
 a.click()
}
const filters=['','gemerkt','fehler','kompakt']
function matching(s:Progress,filter:string){
 if(filter==='fehler')return wrong(s).map(m=>m.id)
 if(filter==='gemerkt')return getFeed(s).saved
 if(filter==='kompakt')return highlight
 if(filter.startsWith('k'))return memes.filter(m=>m.ch===Number(filter.slice(1))).map(m=>m.id)
 return mixed
}
function resume(s:Progress){
 const last=getFeed(s).cursor
 if(!s.seen[code(meme(last))])return last
 const i=mixed.indexOf(last)
 return [...mixed.slice(i+1),...mixed.slice(0,i+1)].find(id=>!s.seen[code(meme(id))])??last
}
function filtered(filter:string,n?:number){return ['feed',filter,n].filter(Boolean).join('/')}
const praise=['Sauber geliefert!','Aura im Plus.','Du hast gekocht.','Direkt ins Langzeitlager.','Chef der Rampe.']
const nope=['Fast. Zurück aufs Band.','Paket falsch sortiert.','Klassische Prüfungsfalle.','Kurzer Lagerkoller.']
function Spark(){
 return <span className="lk-spark" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i} style={{'--dir':i*25+'deg','--dist':(44+(i%5)*14)+'px'} as CSSProperties}/>)}</span>
}
export function Feed({id,extra}:{id:string,extra:string[]}){
 const {s,set}=useProgress()
 const feed=getFeed(s)
 const filter=filters.includes(id)||/^k([1-9]|1[0-6])$/.test(id)?id:''
 const [order]=useState(()=>matching(s,filter))
 const [current]=useState(()=>{const n=filter?Number(extra[0]):Number(id)||resume(s);return order.includes(n)?n:order[0]})
 const m=meme(current),pos=order.indexOf(current)
 const selected=feed.saved.includes(m.id)
 const [editing,editor]=useState(false)
 const lines=feed.lines?.[m.id]
 const display=lines?{...m,top:lines[0],bottom:lines[1]}:m
 const recall=!!feed.recall
 const revealMode=()=>set(x=>({...x,feed:{...getFeed(x),recall:!recall}}))

 const key=code(m),got=solved(s),mistakes=wrong(s).length
 const [answer,choose]=useState(-1)
 const [earned,earn]=useState(0)
 const [notice,announce]=useState('')
 const [finish,complete]=useState(false)
 const stage=useRef<HTMLDivElement>(null)
 const touch=useRef([0,0])
 const seen=answer!==-1,good=answer===m.key
 const [wasMiss]=useState(()=>!!s.seen[key]?.miss)
 const currentList=matching(s,filter)
 const contextual=!!filter&&filter[0]==='k'
 const remaining=filter==='fehler'||filter==='gemerkt'?currentList.length:order.filter(id=>!s.seen[code(meme(id))]||s.seen[code(meme(id))].miss).length
 const isEnd=pos===order.length-1||!currentList.length
 const task=questions.find(q=>q.ch===m.ch&&sectionOf(q)===m.part)
 const counted=useRef(false)
 useEffect(()=>{
  if(!filter&&current&&feed.cursor!==current)set(x=>({...x,feed:{...getFeed(x),cursor:current}}))
 },[current,filter,set])
 useEffect(()=>{
  if(!notice)return
  const tm=setTimeout(()=>announce(''),2400);return()=>clearTimeout(tm)
 },[notice])
 function chooseOne(i:number){
  if(seen||counted.current||!current||finish)return
  counted.current=true
  choose(i)
  const correct=m.key===i
  if(feed.sound)playCue(correct)
  earn(correct&&!s.seen[key]?.wins?10:0)
  set(x=>{
   const f=getFeed(x)
   const prev=Object.entries(x.seen).filter(([id])=>/^m[0-9]+-/.test(id)).sort((a,b)=>b[1].last-a[1].last)[0]
   const combo=correct?f.combo+Number(prev?.[0]!==key||!!prev?.[1].miss):0
   return {...mark(x,key,correct),feed:{...f,combo,best:Math.max(f.best,combo)}}
  })
 }
 function save(){
  set(x=>{const f=getFeed(x);return {...x,feed:{...f,saved:f.saved.includes(current)?f.saved.filter(id=>id!==current):[current,...f.saved]}}})
  announce(selected?'Aus Merkliste entfernt':'In deiner Merkliste')
 }
 function move(step:number){
  if(!current||finish)return
  if(step>0&&isEnd){complete(true);window.scrollTo(0,0);return}
  const index=(pos+step+order.length)%order.length
  const target=order[index]
  if(!currentList.length||target===current){complete(true);return}
  route(filtered(filter,target))
 }
 function random(){
  const possible=currentList.filter(id=>id!==current)
  const fresh=possible.filter(id=>!s.seen[code(meme(id))])
  const pool=fresh.length?fresh:possible
  if(pool.length)route(filtered(filter,pool[Math.floor(Math.random()*pool.length)]))
 }
 function swipe(e:TouchEvent){
  const pt=e.changedTouches[0]
  const dx=pt.clientX-touch.current[0],dy=pt.clientY-touch.current[1]
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1)
 }
 useEffect(()=>{
  function keydown(e:KeyboardEvent){
   if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.repeat||editing||!current||finish||/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement)?.tagName))return
   if(/^[1-3a-c]$/i.test(e.key)&&!seen&&!recall){e.preventDefault();chooseOne(/^\d$/.test(e.key)?Number(e.key)-1:selectLetters.indexOf(e.key.toUpperCase()))}
   else if(e.key==='ArrowRight'){e.preventDefault();move(1)}
   else if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}
  }
  window.addEventListener('keydown',keydown)
  return ()=>window.removeEventListener('keydown',keydown)
 })
 function restart(){
  if(!currentList.length){route('feed');return}
  const first=currentList[0]
  if(current!==first){route(filtered(filter,first));return}
  counted.current=false;choose(-1);complete(false)
 }
 function listButton(){
  return <label className="lk-picker"><Layers3 size={17}/><span>{contextual?pad(m.ch)+' · '+sections[m.ch-1]:filter==='kompakt'?'16 Kernfragen':'Alle Kapitel'}</span><ChevronDown size={16}/>
    <select aria-label="Kapitel im Feed" value={filter} onChange={e=>route(filtered(e.target.value))}>
     {filters.map((v,i)=><option key={v} value={v}>{i===0?'Alle Kapitel':i===3?'16 Kernfragen':allOptions[i]}</option>)}
     {lessons.map(l=><option key={l.id} value={'k'+l.id}>{pad(l.id)} · {l.short}</option>)}
    </select>
   </label>
 }
 return <div className="lk-feed">
  <div className="lk-mast">
   <div><div className="lk-course"><i/>Logistikmanagement</div><h1>Meme-Feed<svg viewBox="0 0 42 39" fill="none" aria-hidden="true"><path d="M5 22 9 6m5 21L31 8M20 34l17-4" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/></svg></h1></div>
   <div className="lk-totals">
    <SiteLink href="#stand" title="Richtige Memes in Folge"><Flame/><b>{feed.combo}</b> <span>Serie</span></SiteLink>
    <SiteLink href="#stand" title="10 Aura pro gelöstem Meme, 5 pro Arcade-Thema"><Gem/><b>{aura(s)}</b> <span>Aura</span></SiteLink>
    <SiteLink className="lk-progress" href="#stand"><div><span>Gelöst</span><strong>{got} / 64</strong></div><i><i style={{width:100*got/64+'%'}}/></i></SiteLink>
   </div>
  </div>
  <div className="lk-filters">
   <nav aria-label="Feed-Auswahl">
    <SiteLink href="#feed" aria-current={!filter||contextual?'page':undefined}><Images/>Für dich</SiteLink>
    <SiteLink href="#feed/gemerkt" aria-current={filter==='gemerkt'?'page':undefined}><Bookmark/>Gemerkt{feed.saved.length>0?<b>{feed.saved.length}</b>:null}</SiteLink>
    <SiteLink href="#feed/fehler" aria-current={filter==='fehler'?'page':undefined}><RotateCcw/>Fehler{mistakes>0?<b>{mistakes}</b>:null}</SiteLink>
    {filter==='kompakt'&&<SiteLink href="#feed/kompakt" aria-current="page"><Zap/>Kompakt</SiteLink>}
   </nav>
   {listButton()}
  </div>
  {!current||finish?<section className="lk-empty" role="status">
    <SiteImage alt="" src={pic(finish?50:filter==='fehler'?51:16)}/>
    <div><div className="tag">{filter==='fehler'?'Fehlerliste':filter==='gemerkt'?'Merkliste':'Meme-Feed'}</div>
    <h2>{finish?(remaining&&filter!=='gemerkt'?'Runde durch. Noch was offen?':'Feierabend!'):filter==='fehler'?'Keine offenen Meme-Fehler.':'Hier ist noch Luft.'}</h2>
    <p>{finish?'Du hast insgesamt '+got+' von 64 Memes gelöst. '+(mistakes?mistakes+' warten in der Fehlerliste.':'Deine Meme-Fehlerliste ist leer.'):filter==='fehler'?'Wenn eine Antwort danebenliegt, kannst du sie hier gezielt nachholen.':'Tippe beim Bild auf das Lesezeichen. So findest du deine Favoriten hier wieder.'}</p>
    <div className="actions">{finish&&currentList.length>0&&<button className="btn red" onClick={restart}>Nochmal <RotateCcw/></button>}{!!filter&&<SiteLink className="btn green" href="#feed">Zum Feed <ArrowRight/></SiteLink>}{finish&&mistakes>0&&filter!=='fehler'&&<SiteLink className="btn line" href="#feed/fehler">Fehler üben</SiteLink>}<SiteLink className="jump" href="#arcade">Zur Arcade <Gamepad2/></SiteLink></div></div>
  </section>:<>
  <div className="lk-stage" ref={stage}>
   <div className="meme-wrap" onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={swipe}>
    <MemePicture m={display} priority/>
   </div>
   <section className={'lk-question'+(seen?' resolved':'')} aria-live="polite">
    <div className="lk-ch"><SiteLink href={'#kapitel/'+m.ch+'/'+m.part} title="Zum passenden Lernabschnitt"><span>Kap. {pad(m.ch)}</span>{sections[m.ch-1]}</SiteLink>
    <div className="lk-modebtns">{!seen&&<button className="lk-icon lk-mode" aria-pressed={recall} aria-label="Frei antworten" title={recall?'Zurück zur Auswahl':'Ohne Auswahl antworten'} onClick={revealMode}>{recall?<ListChecks/>:<TextCursorInput/>}</button>}<SoundButton/></div></div>
    {!seen&&recall?<Recall m={m} onGrade={pass=>chooseOne(pass?m.key:-2)}/>:!seen?<><h2>{m.q}</h2>
    <div className="lk-choices">{m.options.map((o,i)=><button onClick={()=>chooseOne(i)} key={i}><b>{selectLetters[i]}</b><span>{o}</span><ChevronRight aria-hidden="true"/></button>)}</div>
    <div className="lk-hint">{wasMiss?<><RotateCcw/> Zweiter Anlauf. Du packst das.</>:s.seen[key]?.wins?<><CheckCircle2/> Schon gelöst · Wiederholung</>:<><MousePointer2/> Wähle eine Antwort <span>· 1, 2, 3</span></>}<button onClick={revealMode}>Frei antworten</button></div></>:
    <div className={'lk-solution '+(good?'win':'fail')} role="status">
     <div className="lk-result">{good?<><CheckCircle2/>{praise[(feed.combo+current)%praise.length]} {earned?<b>+{earned} Aura<Spark/></b>:null}</>:<><X/>{nope[current%nope.length]}</>}</div>
     <h2>{m.options[m.key]}</h2>
     {!good&&<div className="lk-false">{answer===-2?"Zum Wiederholen markiert":"Deine Wahl · "+m.options[answer]}</div>}
     <p className="lk-mnemo">{m.joke}</p>
     <p>{m.explain}</p>
     <div className="lk-more"><SiteLink href={'#kapitel/'+m.ch+'/'+m.part}><GraduationCap/>Lektion</SiteLink><SiteLink href={'#lesen/'+pageOf(m)}><BookOpen/>S. {pageOf(m)}</SiteLink>{task&&<SiteLink href={'#training/'+m.ch+'/'+task.id}><ClipboardList/>Üben</SiteLink>}</div>
    </div>}
   </section>
  </div>
  <div className="lk-footbar">
   <div className="lk-actions">
    <button className={'lk-icon'+(selected?' is-saved':'')} aria-label="Meme merken" title={selected?'Von Merkliste entfernen':'Meme merken'} aria-pressed={selected} onClick={save}><Bookmark fill={selected?'currentColor':'none'}/></button>
    <button className="lk-icon" aria-label="Meme als Bild speichern" title="Meme als Bild speichern" onClick={async()=>{try{await downloadMeme(display,stage.current!.querySelector('img')!.src);announce('Meme als JPG erstellt')}catch{announce('Download nicht möglich')}}}><CloudDownload/></button>
    <button className={'lk-icon remix-toggle'+(lines?' is-saved':'')} aria-label="Eigene Eselsbrücke erstellen" title="Eigene Eselsbrücke erstellen" onClick={()=>editor(true)}><PenLine/><span>Remix</span></button>
    <button className="lk-icon" title="Zufälliges Meme" aria-label="Zufälliges Meme" disabled={currentList.length<2} onClick={random}><Shuffle/></button>
   </div>
   <span role="status" className={'lk-notice'+(notice?' open':'')}>{notice}</span>
   <div className="lk-move">
    <span className="lk-counter"><b>{pad(pos+1)}</b> / {pad(order.length)}</span>
    <button className="lk-icon" aria-label="Vorheriges Meme" title="Vorheriges Meme (←)" disabled={order.length<=1} onClick={()=>move(-1)}><ArrowLeft/></button>
    <button className="lk-next" onClick={()=>move(1)}>{isEnd?'Auswertung':'Nächstes Meme'} <ArrowRight/></button>
   </div>
  </div>
  </>}
  {editing&&<Remix m={m} close={()=>editor(false)}/>}
  <aside className="lk-explore">
   <h2>Weiterlernen</h2>
   <div>
   <SiteLink href="#express"><SiteImage alt="" src={pic(20)} loading="lazy"/><div><small>Cram-Modus</small><h3>Noch 5 Minuten?</h3></div><ArrowUpRight/></SiteLink>
   <SiteLink href="#arcade"><SiteImage alt="" src="/bild/boss.webp" loading="lazy"/><div><small>Arcade</small><h3>Fakt oder Cap?</h3></div><ArrowUpRight/></SiteLink>
   <SiteLink href="#plan"><SiteImage alt="" src={pic(6)} loading="lazy"/><div><small>16 Kapitel</small><h3>Ganzer Stoff</h3></div><ArrowUpRight/></SiteLink>
   </div>
  </aside>
 </div>
}

export function Library(){
 const {s}=useProgress()
 const next=s.read.includes(s.recent)?(lessons.find(l=>!s.read.includes(l.id))?.id??1):s.recent
 const [search,find]=useState('')
 const [bucket,filter]=useState(-1)
 const clean=(str:string)=>str.toLocaleLowerCase('de-AT').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ß/g,'ss')
 const results=lessons.filter(l=>(bucket===-1||bucket===group(l.id))&&clean(JSON.stringify([l.title,l.short,l.sections,l.terms,l.study,l.goals,pad(l.id),memes.filter(m=>m.ch===l.id)])).includes(clean(search.trim())))
 return <div className="lk-library">
   <div className="lk-mast"><div><div className="lk-course"><i/>{s.read.length} von 16 Kapiteln gelesen</div><h1>Lernstoff</h1></div>
    <SiteLink className="btn red" href={chapter(next)+(s.recent===next&&s.step?'/'+s.step:'')}>{s.recent!==1||!!s.step||s.read.length?'Weiter mit ':'Start mit '} Kapitel {pad(next)} <ArrowRight/></SiteLink>
   </div>
   <div className="lk-find"><label><Search/><input placeholder="Begriff oder Kapitel suchen" aria-label="Begriff oder Kapitel suchen" value={search} onChange={e=>find(e.target.value)}/></label>
    <div className="tabset">{['Alle',...groups].map((x,i)=><button key={x} aria-pressed={bucket===i-1} onClick={()=>filter(i-1)}>{x}</button>)}</div>
   </div>
   {!results.length&&<div className="panel">Dazu finde ich kein Kapitel. <button className="jump" onClick={()=>{find('');filter(-1)}}>Filter löschen</button></div>}
   <div className="lk-catalog">{results.map(l=>{
    const won=memes.filter(m=>m.ch===l.id&&s.seen[code(m)]?.wins).length
    return <article key={l.id}>
     <SiteLink href={chapter(l.id)}><div className="lk-teaser"><SiteImage src={pic(heroes[l.id-1])} loading="lazy" alt={meme(heroes[l.id-1]).alt}/><strong>{pad(l.id)}</strong>{s.read.includes(l.id)&&<b><Check/>Gelesen</b>}</div>
     <h2>{l.short}</h2><p>{l.title}</p></SiteLink>
     <div><SiteLink href={'#feed/k'+l.id}><Images/>{won}/4 Memes</SiteLink><SiteLink href={'#lesen/'+(5+(l.id-1)*8)}><BookOpen/>S. {5+(l.id-1)*8}</SiteLink><SiteLink href={chapter(l.id)} aria-label={'Kapitel '+l.id+' öffnen'}><ArrowRight/></SiteLink></div>
    </article>
   })}</div>
   <p className="mini below">Bedarfsermittlung vertieft die Beschaffung. Zins und Oikos bilden den Exkurs. <SiteLink href="#hinweise" className="jump">Quellen und Einordnung <ArrowRight/></SiteLink></p>
  </div>
}
