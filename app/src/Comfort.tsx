import {SiteLink, SiteImage} from './site.tsx'
import {MemePicture} from './Feed.tsx'
import {meme,sectionMeme,pic,heroes} from './memes.ts'
import {useEffect,useRef} from 'react'
import {ArrowRight,ArrowUpRight} from 'lucide-react'
import {lessons,questions,exams,pad,scene,stops} from './data.ts'
import tips from './content/antworten.json'
import extra from './content/lesetexte.json'
import index from './content/buch.json'
import type {BookState} from './store.ts'
import type {BookDoc} from './pdf.ts'

type Props={page:number,dark:boolean,book:BookDoc|null,fields:BookState['fields'],write:(name:string,value:string|boolean)=>void}
const go=(n:number)=>'#lesen/'+n
const start=(ch:number)=>go(5+8*(ch-1))
function SeeChapter({ch}:{ch:number}){
 return <SiteLink className="jump small" href={start(ch)}>Kapitel {pad(ch)} <ArrowRight/></SiteLink>
}
function LabGraphic({book,page,name}:{book:BookDoc,page:number,name:string}){
 const frame=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  let alive=true
  let cancel=()=>{}
  const render=async()=>{
   const p=await book.pdf.getPage(page)
   if(!alive)return
   const c=document.createElement('canvas')
   c.width=1536;c.height=684
   c.setAttribute('role','img');c.setAttribute('aria-label',name+' · Diagramm zum Rechenbeispiel')
   const task=p.render({canvas:c,viewport:p.getViewport({scale:3}),transform:[1,0,0,1,-125,-611],annotationMode:book.lib.AnnotationMode.DISABLE})
   cancel=()=>task.cancel()
   await task.promise
   if(alive)frame.current?.replaceChildren(c)
  }
  void render().catch(()=>{})
  return ()=>{alive=false;cancel()}
 },[book,page,name])
 return <div className="flow-chart" ref={frame}/>
}
function Chapter({id,part,fields,write}:Props&{id:number,part:number}){
 const l=lessons[id-1]
 const section=l.sections[part-1]
 const task=l.study
 if(part===0)return <>
  <SiteLink className="lk-flow-meme" href={"#feed/"+heroes[id-1]}><MemePicture m={meme(heroes[id-1])}/><span className="jump">Meme spielen <ArrowRight/></span></SiteLink>
  <div className="tag">{stops[id-1]} · Station {pad(id)}</div><h2>{l.title}</h2><p>{l.intro}</p><blockquote>{l.problem}</blockquote>
  <h3>Das lernst du</h3><ul>{l.goals.map(t=><li key={t}>{t}</li>)}</ul><p><strong>So punktest du. </strong>{tips[id-1]}</p>
  <h3>Erklär’s dem Lehrling</h3><p>{l.teach}</p>
 </>
 if(section)return <>
  <p className="mini">{sectionMeme(id,part).joke} <SiteLink className="jump small" href={"#feed/"+sectionMeme(id,part).id}>Meme spielen <ArrowRight/></SiteLink></p>
  <p>{section.body[0]}</p><p>{section.body[1]}</p>
  <div className="flow-table"><h3>{section.visual.title}</h3>{section.visual.rows.map(([a,b],n)=><div key={n}><strong>{a}</strong><span>{b}</span></div>)}<p className="mini">{section.visual.note}</p></div>
  <p>{section.body[2]}</p><h3>Kurz aus dem Kopf</h3>
  <details><summary>{section.recall[0]}</summary><p>{section.recall[1]}</p></details>
 </>
 if(part===5)return <><p>{task.lead}</p>{task.steps.map(([h,b],i)=><section key={h}><h3>{i+1}. {h}</h3><p>{b}</p></section>)}<blockquote>{task.result}</blockquote><p>{task.transfer}</p></>
 return <>
  <p>{part===6?'Notiere pro Aufgabe bis zu 80 Zeichen. Die Lösungen stehen auf der nächsten Seite.':'Vergleiche den Rechenweg und die Begründung. Wo hättest du einen Punkt verschenkt?'}</p>
  {questions.filter(q=>q.ch===id).slice(0,7).map(q=>{
   const name='Aufgabe_'+q.id
   return <section key={name}><div className="tag">{q.id}</div>
    {part===6?<label>{q.q}<input className="flow-answer" maxLength={80} data-name={name} aria-label={'Kurzantwort '+q.id} placeholder="Deine Antwort" value={String(fields[name]??'')} onChange={e=>write(name,e.target.value)}/></label>
    :<><strong>{q.q}</strong><p>{q.a}</p></>}</section>
  })}
  {part===6?<><blockquote><strong>Prüfungsfalle. </strong>{l.pit}</blockquote><SiteLink href={go(5+8*(id-1)+7)} className="jump">Zu den Lösungen <ArrowRight/></SiteLink></>:<><h3>Das bleibt hängen</h3><ul>{l.summary.map(line=><li key={line}>{line}</li>)}</ul></>}
 </>
}

function Special(props:Props){
 const {page,book,dark,fields,write}=props
 const data=index[page-1]
 if(page===1)return <><SiteImage className="flow-cover" alt="Lagerkoller Grundlagen des Logistikmanagements" src={dark?'/bild/buch-nacht.webp':'/bild/buch-tag.webp'}/><SiteLink href="#lesen/3" className="jump">Zum Inhaltsverzeichnis <ArrowRight/></SiteLink></>
 if(page===2)return <><h2>Die Kipferl müssen um acht da sein.</h2><p>Um sechs läutet bei Anna das Telefon. Ein Hotel hat doppelt so viele Gäste wie erwartet. „Dann backen wir halt mehr“, ruft jemand. Anna schaut auf das volle Packband. Hier beginnt Logistikmanagement.</p>
  <blockquote>Wie bekommt der Gast sein Frühstück, ohne dass anderswo die Kosten, Bestände oder Wartezeiten aus dem Ruder laufen?</blockquote>
  <h3>Pro Kapitel ein Durchgang</h3><ol><li>Triff zuerst eine Entscheidung zum Einstiegsfall.</li><li>Lies die vier Bausteine. Sag die Antworten laut, bevor du sie aufdeckst.</li><li>Rechne den Praxisfall vor dem ersten Lösungsschritt selbst. Notiere Größen, Einheiten und Formel.</li><li>Löse die sieben Aufgaben. Vergleiche deine Ergebnisse mit der Folgeseite.</li></ol><p>In der Leseansicht kannst du deine Antworten eintragen und als eigene PDF sichern. Die Schaltfläche neben dem Seitentitel führt zur passenden Übung.</p></>
 if(page===3)return <div className="flow-toc">{data.links.filter(l=>typeof l.to==='number'&&l.rect[1]<800).map((l,k)=><SiteLink key={k} href={go(+l.to)}><span>{index[+l.to-1].name}</span><b>S. {l.to}</b></SiteLink>)}</div>
 if(page===4)return <>
  <h2>90 Minuten für 70 Punkte</h2><p>In der schriftlichen Abschlussklausur kommen offene Fragen und Rechnungen vor. Mitarbeit und Wissenschecks zählen mit je 15 weiteren Punkten separat. Die beiden Probeklausuren verwenden eine eigene Punkteverteilung.</p>
  <blockquote>5 Minuten überfliegen, 75 Minuten bearbeiten, 10 Minuten prüfen.</blockquote>
  <h3>Was du vorbereiten solltest</h3><p>Die markierte BLP-Inhaltsübersicht nennt 1.1–1.7, 2.1–2.4, 3.1–3.6, 4.1–4.7 und 5.1–5.3. Die beiden Fälle in 6.1 und 6.2 werden in Kapitel 8 behandelt.</p>
  <p>Die Einführung nennt die Kapitel 7 und 8 des Lehrbuchs. Die Terminliste nennt 7 und 10. Darum behandelt Kapitel 15 Beschaffung und Make or Buy als Kern und Bedarfsermittlung als Ergänzung.</p>
  <p>Für Strategie, Service und Netze zählen die Themen bei Pfohl, Schulte und in den Foliensätzen. Zins und ökologische Grenzen stehen als Exkurs in Kapitel 16. Die Fundstellen beginnen auf Seite 165.</p>
  <p>Definiere bei offenen Fragen den Begriff, erkläre den Zusammenhang und zeige die Wirkung an einer konkreten Entscheidung. Nenne eine überprüfbare Kennzahl.</p><SiteLink className="jump" href="#lesen/141">Morgen Klausur? Zum Express <ArrowRight/></SiteLink>
 </>
 if(page<=132)return <Chapter {...props} id={Math.floor((page-5)/8)+1} part={(page-5)%8}/>
 if(page<=140){
  const [name,title,lead,steps,question,answer]=extra.models[page-133] as [string,string,string,string[][],string,string]
  return <><h2>{title}</h2><p>{lead}</p>{book&&<LabGraphic book={book} page={page} name={name}/>}
   {steps.map(([h,t])=><section key={h}><h3>{h}</h3><p>{t}</p></section>)}
   <details><summary>{question}</summary><p>{answer}</p></details></>
 }
 if(page===141)return <><h2>Noch eine Bim bis zur Klausur?</h2><p>Eine Minute pro Frage. Antworte zuerst laut, dann öffne die Lösung.</p>
  {(extra.kern as [string,string,number][]).map(([q,a,ch],j)=><details key={q}><summary>{j+1}. {q}</summary><p>{a}</p><SeeChapter ch={ch}/></details>)}
  <p>Bei 15 Minuten übst du noch die Formeln auf S. 142 und 143 mit eigenen Zahlen. Für 30 Minuten nimm die mündlichen Fälle auf S. 144 und deine größte Lücke im Labor dazu.</p></>
 if(page<=144){
  const tasks=page===144?extra.spoken:extra.forms[page-142]
  return <>{(tasks as [string,string,string,number][]).map(([title,t,solution,id])=><section key={title}>
   <h3>{title}</h3>{page===144?<p>{t}</p>:<blockquote>{t}</blockquote>}
   <details><summary>{page===144?'Antwort vergleichen':'Worauf kommt es an?'}</summary><p>{solution}</p></details><SeeChapter ch={id}/>
  </section>)}</>
 }
 if(page<=156){
  const n=page<151?0:1, step=(page-145)%6, exam=exams[n], slice=step%3
  const entries=[[0,1,2],[3,4,5,6],[7,8,9]][slice]
  const points=(i:number)=>exam.items[i].rubric.reduce((sum,[v])=>sum+v,0)
  function score(i:number){
   const f=data.fields[i]
   return <label className="flow-score">{f.label} <input data-name={f.name} type="text" inputMode="numeric" maxLength={2} value={String(fields[f.name]??'')} onChange={e=>write(f.name,e.target.value)}/></label>
  }
  return <><div className="tag">Probeklausur {n?'B':'A'} · {step<3?'Aufgaben':'Selbstkontrolle'}</div>
   {step===0&&<p>{exam.intro}</p>}
   {step===3&&<p>Die Punkte sind ein Vorschlag. Gib dir auch Teilpunkte für richtige Zwischenschritte. Sinngleiche Begründungen zählen ebenfalls.</p>}
   {entries.map((i,j)=><section key={i}><h3>{i+1}. {exam.items[i].title}</h3><p className="mini">{points(i)} Punkte</p>
    {step<3?<p>{exam.items[i].q}</p>:<>{exam.items[i].rubric.map(([pt,text],k)=><p key={k}><strong>+{pt} </strong>{text}</p>)}{score(j)}</>}
   </section>)}
   {step===2&&<blockquote>Stopp! Prüfe alle zehn Antworten, Vorzeichen und Einheiten. Die nächste Seite enthält Lösungen.</blockquote>}
   {step>=3&&<div>{score(entries.length)} von {step===5?70:entries.reduce((s,i)=>s+points(i),0)} Punkten</div>}</>
 }
 if(page<=164)return <>{(extra.glossary as [string,string,number][]).slice((page-157)*12,(page-156)*12).map(([term,text,ch])=><section key={term}><h3>{term}</h3><p>{text}</p><SeeChapter ch={ch}/></section>)}</>
 if(page<=166)return <>
  {extra.refs[page-165].map(([head,text])=><section key={head}><h3>{head}</h3><p>{text}</p></section>)}
  <p>Die Übungen und Probeklausuren sind eigene Beispiele. Maßgeblich sind die aktuellen Angaben der Lehrveranstaltung.</p>
  <SiteLink className="jump" href="#hinweise">Literatur und Quellenlinks <ArrowUpRight/></SiteLink>
 </>
 if(page===167)return <><p>Notiere deine Erwartung vor der Auslieferung. Ändere beim zweiten Versuch nur einen Hebel und erkläre den Unterschied.</p>
  {(extra.game as [string,string,number][]).map(([title,question,id],j)=><section key={title}><h3>{j+1}. {title}</h3><p>{question}</p><div className="actions"><SiteLink href={'/spiel#mission/'+(j+1)} className="jump">Spielen <ArrowUpRight/></SiteLink><SeeChapter ch={id}/></div></section>)}</>
 const last=data.fields.at(-1)!
 return <><p>Setz nach dem Lesen den ersten Haken. Den zweiten verdienst du dir mit einer freien Erklärung. Der dritte folgt, wenn du am nächsten Tag eine Aufgabe ohne Hilfe lösen kannst.</p>
  {lessons.map((l,i)=><section key={l.id}><h3><SiteLink href={start(l.id)}>{pad(l.id)} · {l.short}</SiteLink></h3><div className="flow-checks">
   {['Gelesen','Erklärt','Gelöst'].map((t,j)=>{
    const f=data.fields[3*i+j]
    return <label key={f.name}><input data-name={f.name} type="checkbox" checked={fields[f.name]===true} onChange={e=>write(f.name,e.target.checked)}/>{t}</label>
   })}</div></section>)}
   <label>Was ist noch offen? <input className="flow-answer" data-name={last.name} maxLength={last.limit} placeholder="Aufgabennummer und Grund" value={String(fields[last.name]??'')} onChange={e=>write(last.name,e.target.value)}/></label>
  </>
}
export default function Comfort(props:Props&{size:number}){
 return <article className="comfort" style={{fontSize:props.size+'px'}}><Special {...props}/></article>
}
