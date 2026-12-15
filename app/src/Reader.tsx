import {SiteLink} from './site.tsx'
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {ArrowLeft,ArrowRight,ArrowUpRight,Bookmark,BookMarked,ChevronLeft,ChevronRight,Download,FileText,LibraryBig,List,Minus,Plus,RotateCcw,Search,X} from 'lucide-react'
import {useDark} from './theme.tsx'
import {useProgress,route} from './context.tsx'
import {bookFile,bookName} from './BookShelf.tsx'
import {openBook,saveBook,type BookDoc} from './pdf.ts'
import type {BookState} from './store.ts'
import index from './content/buch.json'
import Comfort from './Comfort.tsx'
import './reader.css'

const count=index.length
const clean=(s:string)=>s.toLocaleLowerCase('de-AT').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/\s+/g,' ').trim()
const fullText=index.map(p=>clean(p.text))
const major=index.map((_,i)=>i+1).filter(n=>n<=4||(n<=132&&(n-5)%8===0)||(n>=133&&n<=145)||[148,151,154,157,165,167,168].includes(n))
const levels=[.68,.82,1,1.2,1.45,1.75,2,2.5,3]
function pageRoute(n:number){return '#lesen/'+n}
function targetName(route:string){
 if(route.includes('#kapitel/'))return 'Zur Lektion'
 if(route.includes('#training/'))return 'Aufgaben üben'
 if(route.includes('#labor/'))return 'Modell testen'
 if(route.includes('#express'))return 'Express starten'
 if(route.includes('#pruefung'))return 'Klausur üben'
 if(route.includes('#glossar'))return 'Zum Glossar'
 if(route.includes('#stand'))return 'Mein Stand'
 if(route.includes('#hinweise'))return 'Zu den Quellen'
 if(route.startsWith('/spiel'))return 'Zum Spiel'
 return 'Zum Buch'
}
function rectangle(r:number[]):CSSProperties{
 return {left:r[0]/5.95276+'%',top:r[1]/8.4189+'%',width:(r[2]-r[0])/5.95276+'%',height:(r[3]-r[1])/8.4189+'%'}
}
type PageInfo=typeof index[number]
type Props={page:number,book:BookDoc,dark:boolean,fields:BookState['fields'],write:(name:string,value:string|boolean)=>void,zoom:number,query:string,fail:()=>void}

function Sheet({page,book,dark,fields,write,zoom,query,fail}:Props){
 const sheet=useRef<HTMLDivElement>(null)
 const layers=useRef<HTMLDivElement>(null)
 const [width,measure]=useState(0)
 const [painted,ready]=useState(0)
 const [revision,refresh]=useState(0)
 const record=index[page-1]
 useLayoutEffect(()=>{
  const e=sheet.current!
  const resize=()=>measure(Math.round(e.getBoundingClientRect().width))
  const observer=new ResizeObserver(resize);observer.observe(e);resize()
  return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  if(!width)return
  let alive=true
  let cancel=()=>{}
  const paint=async()=>{
   const p=await book.pdf.getPage(page)
   if(!alive)return
   const scale=width/p.getViewport({scale:1}).width
   const viewport=p.getViewport({scale})
   const ratio=Math.min(2450/width,Math.max(1.65,devicePixelRatio))
   const canvas=document.createElement('canvas')
   canvas.setAttribute('aria-hidden','true')
   canvas.width=Math.ceil(viewport.width*ratio);canvas.height=Math.ceil(viewport.height*ratio)
   const task=p.render({canvas,viewport,transform:[ratio,0,0,ratio,0,0],annotationMode:book.lib.AnnotationMode.DISABLE})
   cancel=()=>task.cancel()
   await task.promise
   if(!alive)return
   const text=document.createElement('div')
   text.className='wl-pdf-text'
   text.style.setProperty('--total-scale-factor',String(scale))
   text.style.setProperty('--scale-factor',String(scale))
   const layer=new book.lib.TextLayer({textContentSource:await p.getTextContent(),container:text,viewport})
   if(!alive)return
   cancel=()=>layer.cancel()
   await layer.render()
   if(!alive)return
   layers.current?.replaceChildren(canvas,text)
   ready(page)
   refresh(i=>i+1)
  }
  void paint().catch(e=>{if(alive){console.warn('Leseseite',e);fail()}})
  return ()=>{alive=false;cancel()}
 },[book,page,width,fail])
 useEffect(()=>{
  const pattern=clean(query)
  layers.current?.querySelectorAll('span').forEach(e=>{
   e.classList.toggle('pdf-hit',pattern.length>=2&&clean(e.textContent||'').includes(pattern))
  })
 },[query,revision])
 return <div className="paper-viewport" ref={sheet} style={{width:(100*zoom)+'%'}} role="region" aria-label={'Buchseite '+page+' · '+record.name} aria-busy={painted!==page}>
  <div ref={layers} className="pdf-layers" style={{visibility:painted===page?'visible':'hidden'}}/>
  {painted!==page?<div className="paper-pending" role="status">Seite {page} wird geladen …</div>:<>
   {record.links.map((item,k)=>{
    const dest=item.to
    const box=rectangle(dark&&'night' in item&&item.night?item.night:item.rect)
    const external=typeof dest==='string'&&dest.startsWith('https://')
    const href=typeof dest==='number'?pageRoute(dest):dest
    return <SiteLink className="paper-area" key={k} href={href} aria-label={item.title} title={item.title} style={box} target={external?'_blank':undefined} rel={external?'noopener':undefined}/>
   })}
   {record.fields.map((f,i)=>{
    const v=fields[f.name]
    return <input key={page+'-'+i} className="paper-field" data-name={f.name} aria-label={f.label} title={f.label} autoComplete="off"
      style={{...rectangle(f.rect),fontSize:width*9/595.276}} {...(f.limit?
       {type:'text',maxLength:f.limit,value:typeof v==='string'?v:'',onChange:(e:React.ChangeEvent<HTMLInputElement>)=>write(f.name,e.target.value)}:
       {type:'checkbox',checked:v===true,onChange:(e:React.ChangeEvent<HTMLInputElement>)=>write(f.name,e.target.checked)})}/>
   })}
  </>}
 </div>
}
function SearchResult({record,match}:{record:PageInfo,match:number}){
 const start=Math.max(0,match-35)
 return <small>{start?'… ':''}{record.text.slice(start,start+99)}{record.text.length>start+99?' …':''}</small>
}

function NavList({page,query,search,marks,close,changed}:{page:number,query:string,search:(s:string)=>void,marks:number[],close:()=>void,changed:()=>void}){
 const [savedOnly,filter]=useState(false)
 const term=clean(query)
 const found=term.length>=2?fullText.flatMap((s,i)=>s.includes(term)?[i+1]:[]):savedOnly?marks:major
 const list=useRef<HTMLDivElement>(null)
 const active=found.includes(page)?page:found.filter(n=>n<=page).at(-1)
 useEffect(()=>{
  const container=list.current
  const elem=container?.querySelector<HTMLAnchorElement>('[aria-current]')
  if(!container)return
  if(term||!elem){container.scrollTop=0;return}
  container.scrollTop=Math.max(0,elem.offsetTop-70)
 },[term,savedOnly,active])
 return <aside className="reader-aside" id="buchsuche" aria-label="Buchnavigation">
  <div className="reader-label"><SiteLink className="jump small" href="#buch"><ArrowLeft/> Buchübersicht</SiteLink><button type="button" className="reader-close" aria-label="Navigation schließen" onClick={close}><X size={19}/></button></div>
  <label className="reader-find"><Search size={19}/><input type="search" autoComplete="off" placeholder="Im Buch suchen …" aria-label="Im Buch suchen" value={query} onChange={e=>search(e.target.value)}/></label>
  {term.length>=2?<div className="result-count" role="status">{found.length===1?'1 Seite':found.length+' Seiten'} gefunden</div>:<div className="tabset"><button type="button" aria-pressed={!savedOnly} onClick={()=>filter(false)}><List/> Inhalt</button><button type="button" aria-pressed={savedOnly} onClick={()=>filter(true)}><Bookmark/> Merkliste ({marks.length})</button></div>}
  <div className="reader-menu" ref={list}>
   {found.length===0&&<p className="mini">{term?'Versuch es mit einem kürzeren Wort.':'Über das Lesezeichen oben kannst du Seiten hier ablegen.'}</p>}
   {found.map(n=><SiteLink key={n} aria-current={n===active?(page===n?'page':'location'):undefined} href={pageRoute(n)} onClick={changed}>
    <b>{n}</b><span>{index[n-1].name}{term.length>=2&&<SearchResult record={index[n-1]} match={fullText[n-1].indexOf(term)}/>}</span></SiteLink>)}
  </div>
 </aside>
}
function Tool({children,label,action,pressed,disabled,extra=''}:{children:ReactNode,label:string,action:()=>void,pressed?:boolean,disabled?:boolean,extra?:string}){
 return <button type="button" className={'reader-tool '+extra} title={label} aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={action}>{children}</button>
}
function ReaderError({link,retry}:{link:string,retry:()=>void}){
 return <div className="panel reader-error" role="alert"><h3>Das Buch lädt hier gerade nicht.</h3>
  <p>Öffne die PDF-Datei direkt. Im Offline-Paket muss der Ordner „buch“ neben der HTML-Datei liegen.</p>
  <div className="actions below"><SiteLink className="btn red" href={link} target="_blank" rel="noopener">PDF öffnen <ArrowUpRight/></SiteLink><button type="button" className="btn line" onClick={retry}><RotateCcw/> Erneut versuchen</button></div>
 </div>
}
const emptyBook=():BookState=>({page:1,marks:[],fields:{}})
export default function Reader({page}:{page:number}){
 const {s,set,saved}=useProgress()
 const state=s.book??emptyBook()
 const [menu,show]=useState(()=>matchMedia('(min-width: 951px)').matches)
 const [paperZoom,paperScale]=useState(2)
 const [fontZoom,fontScale]=useState(2)
 const flow=state.text===true
 const zoom=flow?fontZoom:paperZoom
 const setZoom=flow?fontScale:paperScale
 const fontSize=16+fontZoom
 const [query,search]=useState('')
 const [volume,loaded]=useState<(BookDoc&{dark:boolean})|null>(null)
 const [error,warn]=useState(false)
 const [retry,again]=useState(0)
 const [writing,busy]=useState(false)
 const [notice,message]=useState('')
 const [fail]=useState(()=>()=>warn(true))
 const dark=useDark()
 const url=bookFile(dark)
 const link=url+'#page='+page
 const doc=volume?.dark===dark?volume:null
 const data=index[page-1]
 const marked=state.marks.includes(page)
 const total=Object.keys(state.fields).length
 const find=useRef<HTMLButtonElement>(null)
 const scroll=useRef<HTMLDivElement>(null)
 const input=useRef<HTMLInputElement>(null)
 function modify(fn:(v:BookState)=>BookState){set(p=>({...p,book:fn(p.book??emptyBook())}))}
 function mark(){modify(v=>({...v,page,marks:v.marks.includes(page)?v.marks.filter(m=>m!==page):[...v.marks,page].sort((a,b)=>a-b)}))}
 function field(name:string,value:string|boolean){
  modify(v=>{
   const fields={...v.fields}
   if(value===false||value==='')delete fields[name];else fields[name]=value
   return {...v,page,fields}
  })
 }
 function navigate(n:number){if(n>=1&&n<=count&&n!==page)route('lesen/'+n)}
 function closeMenu(){show(false);find.current?.focus({preventScroll:true})}
 function selectPage(){
  if(!matchMedia('(min-width: 951px)').matches)closeMenu()
 }
 useEffect(()=>{
  warn(false);loaded(null);message('')
  const abort=new AbortController()
  void openBook(dark,abort.signal).then(result=>{
   if(!abort.signal.aborted)loaded({...result,dark})
  }).catch(e=>{if(!abort.signal.aborted){console.warn('Buch',e);warn(true)}})
  return ()=>abort.abort()
 },[dark,retry])
 useLayoutEffect(()=>{
  document.title='S. '+page+' · '+data.name+' · Lagerkoller'
  set(p=>({...p,book:{...(p.book??emptyBook()),page}}))
  if(scroll.current)scroll.current.scrollLeft=0
  window.scrollTo({top:0,behavior:'instant'})
  message('')
 },[page,set,data.name])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key==='Escape'&&menu){closeMenu();return}
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable]'))return
   if(e.key==='+'||e.key==='-'){
    e.preventDefault();setZoom(Math.min(levels.length-1,Math.max(0,zoom+(e.key==='+'?1:-1))))
   }
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();navigate(page+(e.key==='ArrowRight'?1:-1));selectPage()
   }
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 async function download(){
  if(!doc||writing)return
  busy(true);message('')
  try{await saveBook(doc.pdf,state.fields,dark);message('Deine Kopie enthält die Einträge aus der Leseansicht.')}
  catch{message('Der PDF-Export ist fehlgeschlagen. Unter „Mein Stand“ kannst du deine Antworten als Datei sichern.')}
  finally{busy(false)}
 }
 return <div className={'book-reader'+(menu?' has-menu':'')}>
  <div className="reader-toolbar">
   <div className="reader-set">
    <button className="reader-tool" ref={find} aria-controls="buchsuche" aria-expanded={menu} title="Inhalt und Suche" aria-label="Inhalt und Suche" onClick={()=>show(!menu)}>{menu?<List/>:<Search/>}</button>
    <SiteLink className="reader-tool shelf-back" href="#buch" title="Buchübersicht" aria-label="Buchübersicht"><LibraryBig/></SiteLink>
   </div>
   <div className="reader-set pager">
    <Tool action={()=>navigate(page-1)} label="Vorherige Seite" disabled={page===1}><ChevronLeft/></Tool>
    <form onSubmit={e=>{e.preventDefault();const n=Number(input.current?.value);if(Number.isInteger(n))navigate(n);if(input.current){input.current.value=String(page);input.current.blur()}}}>
     <input key={page} ref={input} inputMode="numeric" pattern="[0-9]{1,3}" maxLength={3} defaultValue={page} aria-label="Seite" onBlur={e=>e.target.value=String(page)} onFocus={e=>e.target.select()}/> <span>/ {count}</span>
    </form>
    <Tool action={()=>navigate(page+1)} label="Nächste Seite" disabled={page===count}><ChevronRight/></Tool>
   </div>
   <div className="reader-set magnify">
    <Tool action={()=>setZoom(zoom-1)} label="Verkleinern" disabled={!zoom}><Minus/></Tool>
    <button className="scale-reset" title={flow?'Schriftgröße zurücksetzen':'An Breite anpassen'} aria-label={flow?'Schriftgröße zurücksetzen':'An Breite anpassen'} onClick={()=>setZoom(2)}>{flow?fontSize+' px':Math.round(levels[zoom]*100)+' %'}</button>
    <Tool action={()=>setZoom(zoom+1)} label="Vergrößern" disabled={zoom===levels.length-1}><Plus/></Tool>
   </div>
   <div className="reader-set right">
    <Tool action={mark} label={marked?'Lesezeichen entfernen':'Lesezeichen setzen'} pressed={marked}><Bookmark fill={marked?'currentColor':'none'}/></Tool>
    <SiteLink className="reader-tool pdf-direct" href={link} target="_blank" rel="noopener" title={'PDF auf Seite '+page+' öffnen'} aria-label="PDF öffnen"><FileText/><span>PDF öffnen</span></SiteLink>
    <SiteLink className="reader-tool pdf-blank" href={url} download={bookName(dark)} title="Leere PDF herunterladen" aria-label="Leere PDF herunterladen"><Download/></SiteLink>
   </div>
  </div>
  <div className="reader-grid">
   {menu&&<NavList page={page} marks={state.marks} query={query} search={search} close={closeMenu} changed={selectPage}/>}
   <div className="reader-main">
    <div className="reader-context"><h1 aria-live="polite">{data.name}</h1><div className="tabset reader-view" role="group" aria-label="Leseansicht">
      <button type="button" aria-pressed={!flow} onClick={()=>modify(v=>({...v,page,text:false}))}>PDF</button>
      <button type="button" aria-pressed={flow} onClick={()=>modify(v=>({...v,page,text:true}))}>Großschrift</button>
     </div><SiteLink href={data.route} className="jump small">{targetName(data.route)} <ArrowUpRight/></SiteLink></div>
    {total>0&&<div className="reader-save"><span><BookMarked/>{total} {total===1?'Eintrag':'Einträge'}{saved?' im Lernstand':''}</span><button type="button" className="jump small" disabled={!doc||writing||error} onClick={download}><Download/>{writing?'Speichert …':'PDF mit Antworten'}</button></div>}
    {notice&&<p role="status" className="mini reader-notice">{notice}</p>}
    {flow?<><Comfort key={page} page={page} dark={dark} book={doc} fields={state.fields} write={field} size={fontSize}/>{error&&<ReaderError link={link} retry={()=>again(k=>k+1)}/>}</>:error?<ReaderError link={link} retry={()=>again(k=>k+1)}/>:!doc?<div className="reader-pending" role="status">Das Buch wird aufgeschlagen …</div>:<div className="reader-scroll" ref={scroll}>
     <Sheet book={doc} dark={dark} page={page} zoom={levels[zoom]} fields={state.fields} write={field} query={query} fail={fail}/>
    </div>}
    <div className="reader-steps">
     <button type="button" disabled={page===1} className="jump" onClick={()=>navigate(page-1)}><ArrowLeft/> Zurück</button>
     <SiteLink className="jump small" href="#buch">Zum Buch</SiteLink>
     <button type="button" disabled={page===count} className="jump" onClick={()=>navigate(page+1)}>Weiter <ArrowRight/></button>
    </div>
    <p className="mini reader-note">Die Pfeiltasten blättern. Mit + und − passt du die Größe an. „Großschrift“ ordnet den Stoff für schmale Bildschirme neu. Lesezeichen und Formularfelder gehören zu deinem <SiteLink href="#stand">Lernstand</SiteLink>. Externe PDF-Dateien sind separate Kopien.</p>
   </div>
  </div>
 </div>
}
