import {SiteLink, SiteImage} from './site.tsx'
import {aura,getFeed,heroes,pic,solved,wrong,findMeme} from './memes.ts'
import {useEffect,useRef,useState,type ChangeEvent,type ReactNode} from 'react'
import {ArrowRight,ArrowLeft,Check,ChartNoAxesCombined,Timer,CalendarDays,Truck,RefreshCw,Download,Upload,ChevronRight,Clock,Lightbulb,Flag,BookOpen,Layers3,Trash2,X,Search,RotateCcw,PencilLine} from 'lucide-react'
import {useProgress} from './context.tsx'
import {fresh,mark,shuffle,validate,pending,weak,idChapter,type Progress} from './store.ts'
import {lessons,lesson,pad,chapter,group,groups,stops,glossary,questions,exams} from './data.ts'
import './tools.css'
import {ThemePicker} from './theme.tsx'
export function Top({tag,title,children,tools}:{tag:string,title:string,children?:ReactNode,tools?:ReactNode}){
 return <div className="sectiontop"><div><div className="tag"><i/>{tag}</div><h1>{title}</h1>{children&&<p>{children}</p>}</div>{tools}</div>
}
export function Meter({n,max,label}:{n:number,max:number,label:string}){
 return <div role="progressbar" aria-label={label} aria-valuenow={n} aria-valuemin={0} aria-valuemax={max} className="meter"><b style={{width:(n/Math.max(max,1)*100)+'%'}}/></div>
}
export function SelectChapter({ch,onChoose,all='Alle Kapitel'}:{ch:number,onChoose:(n:number)=>void,all?:string}){
 return <label className="field">Kapitel<select value={ch} onChange={e=>onChoose(+e.target.value)}><option value="0">{all}</option>
 {lessons.map(l=><option key={l.id} value={l.id}>{pad(l.id)} · {l.short}</option>)}</select></label>
}
const norm=(s:string)=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'')
export function Glossary(){
 const [query,search]=useState('')
 const [ch,choose]=useState(0)
 const filtered=glossary.filter(x=>(!ch||x.ch===ch)&&norm(x.term+' '+x.text+' '+lesson(x.ch).short).includes(norm(query))).sort((a,b)=>a.term.localeCompare(b.term,'de-AT'))
 return <><Top tag="Zum Nachschlagen" title="Glossar" tools={<SiteLink href={'#karten/'+ch} className="btn green"><Layers3/> Als Karten lernen</SiteLink>}>96 Begriffe verständlich erklärt. Suche auch nach Wörtern in den Erklärungen.</Top>
  <div className="finder panel"><label className="field">Suchbegriff<div><Search/><input placeholder="z. B. Rentabilität" type="search" value={query} onChange={e=>search(e.target.value)}/></div></label>
   <SelectChapter ch={ch} onChoose={choose}/><span role="status">{filtered.length} Treffer</span></div>
  {!filtered.length?<div className="tip below"><Search/>Kein Treffer. <button className="jump" onClick={()=>{choose(0);search('')}}>Filter löschen</button></div>:<div className="definitions">{filtered.map(x=><section key={x.id}><h3>{x.term}</h3><div><p>{x.text}</p><SiteLink className="jump small" href={chapter(x.ch)}>{pad(x.ch)} · {lesson(x.ch).short} <ChevronRight/></SiteLink></div></section>)}</div>}
 </>
}
export function Cards({start}:{start:number}){
 const {s,set}=useProgress()
 const [ch,choose]=useState(Number.isInteger(start)&&start>0&&start<=16?start:0)
 const [deck,load]=useState<string[]|null>(null)
 const [n,count]=useState(0)
 const [passed,pass]=useState(0)
 const [again,miss]=useState(0)
 const [back,flip]=useState(false)
 const all=glossary.filter(x=>!ch||x.ch===ch)
 const due=all.filter(x=>s.seen[x.id]?.due<=Date.now())
 const unseen=all.filter(x=>!s.seen[x.id])
 function deal(what:string){
  const cards=(what==='all'?shuffle(all):[...shuffle(due),...shuffle(unseen)]).slice(0,what==='short'?12:Infinity)
  load(cards.map(x=>x.id));count(cards.length);pass(0);miss(0);flip(false)
 }
 const card=glossary.find(x=>deck?.[0]===x.id)
 function judge(ok:boolean){
  if(!card||!back||!deck)return
  set(p=>mark(p,card.id,ok))
  const next=deck.slice(1)
  if(ok)pass(p=>p+1)
  else {next.splice(2,0,card.id);miss(p=>p+1)}
  flip(false);load(next)
 }
 useEffect(()=>{
  if(!card)return
  const press=(e:KeyboardEvent)=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
   if(e.code==='Space'&&!(e.target as HTMLElement)?.closest('button,a')){e.preventDefault();flip(!back)}
   if(back&&e.code==='ArrowRight'){e.preventDefault();judge(true)}
   if(back&&e.code==='ArrowLeft'){e.preventDefault();judge(false)}
  }
  window.addEventListener('keydown',press)
  return ()=>window.removeEventListener('keydown',press)
 })
 if(deck===null)return <><Top tag="Wiederholen mit Abstand" title="Karteikarten" tools={<SiteLink href="/buch/lernkarten.pdf" target="_blank" rel="noopener" className="btn line"><Layers3/> Druckkarten · PDF</SiteLink>}>Erkläre einen Begriff laut, dann dreh die Karte um. Alles, was noch wackelt, kommt im selben Stapel wieder.</Top>
  <div className="decksetup panel">
   <div><SelectChapter ch={ch} onChoose={choose}/>
    <div className="deckcounts">{[[due.length,'fällig'],[unseen.length,'neu'],[all.length-due.length-unseen.length,'für später']].map(([n,t])=><div key={t}><strong>{n}</strong> {t}</div>)}</div>
    <div className="actions">{due.length+unseen.length>0&&<button className="btn red" onClick={()=>deal('short')}>{Math.min(12,due.length+unseen.length)} Karten lernen <ArrowRight/></button>}<button className="btn line" onClick={()=>deal('all')}>Alle {all.length} mischen</button></div>
    <p className="mini below">Fällige Karten kommen zuerst. Nach richtigen Antworten wächst der Abstand auf 1, 3, 7, 14 und dann 30 Tage. Der Stapel ist jederzeit frei wählbar.</p>
   </div>
   <div className="deckart"><div><SiteImage src={pic(heroes[(ch||14)-1])} alt=""/><span className="tag">Kipferl & Co. · Lernkartei</span><h3>{ch?lesson(ch).short:'Alles im Kopf?'}</h3></div></div>
  </div></>
 if(!card)return <div className="compact"><Top tag="Stapel geschafft" title="Alles ausgeliefert!"/><div className="panel"><h3>{passed} von {n} Begriffen erklärt</h3><p className="below">{again?'Du hast '+again+' Wiederholungen gebraucht.':'Gleich im ersten Versuch.'} Für heute sitzt dieser Stapel. Den nächsten Termin merkt sich dein Browser.</p><div className="actions below"><button className="btn" onClick={()=>load(null)}>Neuer Stapel</button><SiteLink className="jump" href="#stand">Mein Stand <ArrowRight/></SiteLink></div></div></div>
 return <div className="compact"><div className="between sessionhead"><div className="tag"><Layers3/> {passed} von {n} geschafft</div><button className="jump small" onClick={()=>load(null)}><X/>Stapel schließen</button></div>
  <Meter n={passed} max={n} label="Karten erledigt"/>
  <button className={'flash '+(back?'reverse':'')} onClick={()=>flip(!back)} aria-pressed={back} key={card.id}><span className="tag">{pad(card.ch)} · {lesson(card.ch).short}</span>
   <strong key={String(back)}>{back?card.text:card.term}</strong><span><RefreshCw size={17}/> {back?'Zum Begriff':'Karte umdrehen'}</span></button>
  <div className="between"><button className="btn line" disabled={!back} onClick={()=>judge(false)}><ArrowLeft/> Nochmal</button><button className="btn green" disabled={!back} onClick={()=>judge(true)}>Gewusst <ArrowRight/></button></div>
  <p className="mini below">Nach dem Umdrehen kannst du dich selbst bewerten. Mit den Pfeiltasten geht’s auch.</p>
 </div>
}
function SaveData(){
 const {s,set,restart}=useProgress()
 const input=useRef<HTMLInputElement>(null)
 const [action,ask]=useState<'reset'|Progress|null>(null)
 const [error,warn]=useState('')
 function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(s,null,1)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='Lagerkoller-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 async function file(e:ChangeEvent<HTMLInputElement>){
  const f=e.target.files?.[0];if(!f)return
  e.target.value='';warn('');ask(null)
  try{
   if(f.size>8000000)throw Error('Datei zu groß')
   const parsed=validate(JSON.parse(await f.text()))
   if(parsed.run&&parsed.run.rated.some((row,i)=>row.length!==exams[parsed.run!.paper].items[i].rubric.length||row.some((p,j)=>p>exams[parsed.run!.paper].items[i].rubric[j][0])))throw Error()
   ask(parsed)
  }catch{warn('Die Datei enthält keinen passenden Lernstand. Dein bisheriger Stand bleibt erhalten.')}
 }
 return <div className="panel dataio"><h3>Dein Lernstand zum Mitnehmen</h3><p>Deine Remixe, Kapitel, Buchseiten, Lesezeichen, Antworten und Spielstände bleiben im lokalen Speicher dieses Browsers. Für ein anderes Gerät oder vor dem Löschen von Browserdaten kannst du sie als Datei sichern. Die Datei enthält deine Antworten.</p>
  <input type="file" ref={input} hidden accept=".json,application/json" onChange={file}/>
  <div className="actions"><button className="btn green" onClick={download}><Download/> Datei sichern</button><button className="btn line" onClick={()=>input.current?.click()}><Upload/> Datei laden</button><button className="jump small" onClick={()=>{warn('');ask('reset')}}><Trash2/> Alles zurücksetzen</button></div>
  {error&&<p role="alert">{error}</p>}
  {action&&<div className="tip danger below" role="alert"><Flag/><div><strong>{action==='reset'?'Alle Fortschritte auf diesem Gerät löschen?':'Den aktuellen Stand ersetzen?'}</strong><p>{action==='reset'?'Auch Bucheinträge, Lesezeichen, Probeklausuren und Spielstand gehen dabei verloren.':'Die Datei enthält '+action.read.length+' abgeschlossene Kapitel und '+action.completed.length+' gewonnene Missionen. Der aktuelle Stand wird überschrieben.'}</p>
   <div className="actions below"><button className="btn line" onClick={()=>ask(null)}>Abbrechen</button><button className="btn red" onClick={()=>{set(action==='reset'?fresh():action);restart()}}>{action==='reset'?'Endgültig löschen':'Stand ersetzen'}</button></div></div></div>}
 </div>
}
export function Overview(){
 const {s}=useProgress()
 const needs=weak(s)
 const misses=questions.filter(q=>s.seen[q.id]?.miss)
 const known=questions.filter(q=>s.seen[q.id]?.wins)
 const counted=glossary.filter(c=>s.seen[c.id]?.wins)
 const due=glossary.filter(c=>s.seen[c.id]?.due<=Date.now()).length
 const todo=Object.keys(s.seen).filter(k=>pending(s,k))
 return <><Top tag="Deine persönliche Bilanz" title="Mein Lernstand" tools={<SiteLink href="#express" className="btn red"><Timer/> Cram-Modus</SiteLink>}>Ein Häkchen gibt es für die erste richtige Lösung. Ein späterer Fehler landet trotzdem in der Wiederholung.</Top>
 <div className="lk-statbar"><SiteLink href="#feed"><b>{solved(s)}/64</b>Memes</SiteLink><SiteLink href="#feed/fehler"><b>{wrong(s).length}</b>Meme-Fehler</SiteLink><SiteLink href="#feed/gemerkt"><b>{getFeed(s).saved.length}</b>Gemerkt</SiteLink><SiteLink href="#arcade"><b>{getFeed(s).high}</b>Arcade-Rekord</SiteLink><SiteLink href="#feed"><b>{aura(s)}</b>Aura</SiteLink></div>
 <p className="mini">Die erste richtige Antwort bringt 10 Aura pro Meme und 5 pro Arcade-Thema. Deine beste Meme-Serie liegt bei {getFeed(s).best}. Gespielte Schichten in „Fakt oder Cap“ · {getFeed(s).rounds}.</p>
 <div className="statsgrid">{([[BookOpen,'Kapitel',s.read.length,16,'#plan'],[PencilLine,'Aufgaben',known.length,questions.length,'#training'],[Layers3,'Karten',counted.length,glossary.length,'#karten'],[Truck,'Missionen',s.completed.length,8,'/spiel']] as const).map(([Icon,label,n,max,url])=><SiteLink href={url} key={label} className="panel"><div className="tag"><Icon/> {label}</div><h2>{n} <small>/ {max}</small></h2><Meter n={n} max={max} label={label}/></SiteLink>)}</div>
 <div className="twocol below"><section className="panel"><div className="tag">Was noch hakt</div><h3>Deine Fehlerliste</h3>
 {needs.length===0?<p className="below">Momentan ist die Liste leer. Jede Aufgabe, bei der du noch Hilfe brauchst, findet hierher.</p>:<>
  <p className="mini below">Fehler aus Spiel oder Klausur gelten nach zwei verschiedenen, richtig gelösten Übungen zum Thema als aufgearbeitet. Karten, Memes, Arcade-Aussagen und Aufgaben kommen einzeln wieder.</p>
  {needs.map(([c])=><div key={c} className="trouble"><div className="between"><strong>{pad(c)} · {lesson(c).short}</strong><SiteLink className="jump small" href={'#training/'+c}>Üben <ArrowRight/></SiteLink></div>
    <div className="switches">{todo.filter(id=>idChapter(id)===c).map(id=>{
     const m=findMeme(id),g=id.startsWith('g'),card=id.startsWith('c'),paper=id.startsWith('p')
     return <SiteLink key={id} href={m?(id.startsWith('a')?'#arcade/fehler/':'#feed/')+m.id:g?'/spiel#mission/'+id.split('-')[1]:card?'#karten/'+c:paper?chapter(c):'#training/'+c+'/'+id} title={questions.find(x=>x.id===id)?.q}>{m?(id.startsWith('a')?'Fakt oder Cap '+(id.endsWith('c')?'II':'I')+' · ':'Meme · ')+m.name:g?'Mission '+id.split('-')[1]:card?glossary.find(x=>x.id===id)?.term:paper?'Klausur · nachlesen':id}</SiteLink>
    })}</div></div>)}
  {misses.length>0&&<SiteLink href="#training/errors" className="btn green below"><RotateCcw/> Fehler üben ({misses.length})</SiteLink>}
 </>}
 <div className="below"><SiteLink className="jump" href="#karten"><CalendarDays/>{due} Karten fällig <ArrowRight/></SiteLink></div>
 </section>
 <section className="panel"><div className="tag">Übungsbilanz · je 18 Aufgaben</div><h3>Treffer pro Kapitel</h3>
 <div className="topicrows">{lessons.map(l=>{const n=known.filter(q=>q.ch===l.id).length;return <SiteLink key={l.id} href={'#training/'+l.id}><span>{pad(l.id)} · {l.short}</span><Meter n={n} max={18} label={l.short}/><b>{n}</b></SiteLink>})}</div>
 </section></div>
 {s.book&&<div className="panel below"><div className="between"><h3>Selbstlernbuch</h3><SiteLink href={"#lesen/"+s.book.page} className="jump">Weiter auf Seite {s.book.page} <ArrowRight/></SiteLink></div><p className="mini">{s.book.marks.length} Lesezeichen · {Object.keys(s.book.fields).length} ausgefüllte Felder</p></div>}
 <div className="panel below"><div className="between"><h3>Probeklausuren</h3><SiteLink href="#pruefung" className="jump">{s.run&&!s.run.recorded?'Fortsetzen':'Zur Klausur'} <ArrowRight/></SiteLink></div>
 {s.papers.length===0?<p className="mini below">Hier erscheinen deine abgeschlossenen Selbstbewertungen.</p>:s.papers.slice().reverse().map((p,i)=><div className="between examrow" key={i}><span>{new Date(p.date).toLocaleDateString('de-AT')} · {p.title}</span><b>{p.score} / 70 Punkte</b></div>)}</div>
 <ThemePicker/>
 <SaveData/></>
}
export function Notes(){
 return <div className="compact notes"><Top tag="Zum Lernangebot" title="Quellen & Hinweise">Lagerkoller ist ein eigenständiges, inoffizielles Lernangebot zu den Grundlagen des Logistikmanagements.</Top>
 <section className="panel"><h3>Was du hier übst</h3><p>Die Memes sind eigens erstellte KI-Motive. Jeder der 64 Abschnitte hat eine Bildfrage, zwei Spielaussagen und einen Link zur Fachseite. Die Schauplätze sind Wiener Lernstationen. Kipferl & Co., die Figuren, Zahlenfälle und Prüfungsaufgaben sind didaktische Beispiele. Die Spielkarte vereinfacht Wege, Zeit und Kapazitäten. Für echte Prüfungen gelten die Angaben deiner Lehrveranstaltung.</p>
 <p>Die Probeklausuren üben offene Fragen und Rechnungen. Du vergibst Teilpunkte selbst anhand eines Vorschlags. Die Auswahlfragen im Training helfen dir beim Abrufen. Weder der Cram-Modus noch die Spielpunkte sagen eine Note voraus.</p>
 <h3>Fachlicher Hintergrund</h3>
 <ul><li>Kummer, Grün und Jammernegg (Hrsg.), <em>Grundzüge der Beschaffung, Produktion und Logistik</em>, 4. Auflage. Grundlagen, Prozesse, Supply Chain und Falltransfer orientieren sich an Kap. 1–6. <SiteLink href="https://research.wu.ac.at/de/publications/grundz%C3%BCge-der-beschaffung-produktion-und-logistik-15/">Bibliografie der WU</SiteLink></li>
 <li>Hans-Christian Pfohl, <em>Logistikmanagement. Konzeption und Funktionen</em>, 3. Auflage, 2016, besonders S. 1–18, 23–32, 47–74 und 79–95. Netzwerkmodelle ergänzend ab S. 97. <SiteLink href="https://link.springer.com/book/10.1007/978-3-662-48784-6">Zum Buch bei Springer</SiteLink></li>
 <li>Christof Schulte, <em>Logistik. Wege zur Optimierung der Supply Chain</em>, 7. Auflage, besonders S. 39–45. Beschaffung und Fremdvergabe ergänzend nach S. 261–262, 427–475, 510–514 und 620–640.</li></ul>
 <p>Kapitel 15 verbindet Beschaffung und Make or Buy. Die Bedarfsermittlung dient der Vertiefung. Kapitel 16 greift Zinseszins und ökologische Grenzen als Exkurs auf. Die Prioritäten im Express sind Lernempfehlungen.</p>
 <h3>Speicherung</h3><p>Deine Einträge im Buch bleiben im Lernstand. Eine gespeicherte PDF-Datei ist eine eigene Kopie. Änderungen darin werden nicht an die Website übertragen.</p><p>Aufgaben und Berechnungen laufen im Browser. Das Lernprogramm schickt deine Eingaben und Ergebnisse an keinen Server. Der Webhost erhält beim Aufrufen die üblichen Verbindungsdaten. Schriftarten und Bilder werden mit der Website ausgeliefert. Im privaten Modus oder nach dem Löschen der Websitedaten kann dein Fortschritt verloren gehen.</p><SiteLink className="jump" href="#stand">Lernstand sichern <ArrowRight/></SiteLink>
 <h3>Gestaltung</h3><p>Eigene Meme-Texte und KI-generierte Tiermotive. Die Spielkarte und die Figuren am Förderband sind eigens gezeichnet. Schriften Anton, DM Sans, Space Grotesk, Space Mono und Barlow Condensed unter SIL Open Font License. Symbole von Lucide. Die Leseansicht verwendet Mozilla PDF.js. <SiteLink href="/lizenzen.txt">Lizenztexte</SiteLink></p>
 </section></div>
}
