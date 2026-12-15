import {SiteLink, SiteImage} from './site.tsx'
import {BookOpenText,Bookmark,ArrowUpRight,Download,ChevronRight,Sun,MoonStar,Layers3,Timer,NotebookPen,Calculator,BookA,Truck,CalendarCheck2,FlaskConical} from 'lucide-react'
import {useProgress} from './context.tsx'
import {useDark} from './theme.tsx'
import {lessons,groups,pad} from './data.ts'
import './books.css'

export const bookFile=(night:boolean)=>night?'/buch/logistikmanagement-nacht.pdf':'/buch/logistikmanagement.pdf'
export const bookName=(night:boolean)=>night?'Lagerkoller-Logistikmanagement-Nacht.pdf':'Lagerkoller-Logistikmanagement.pdf'
const aids=[
 [4,'Prüfungsrahmen',CalendarCheck2],[133,'Rechenwerkstatt',FlaskConical],[141,'Cram-Modus',Timer],
 [142,'Formeln & Checklisten',Calculator],[145,'Probeklausur A',NotebookPen],[151,'Probeklausur B',NotebookPen],
 [157,'Glossar',BookA],[165,'Quellen',BookOpenText],[167,'Spielmissionen',Truck],[168,'Lernplan',CalendarCheck2]
] as const

export function BookShelf(){
 const {s}=useProgress()
 const dark=useDark()
 const url=bookFile(dark)
 const last=s.book?.page??1
 const marks=s.book?.marks??[]
 return <div className="wl-books">
  <section className="bookshelf">
   <div className="cover-stage">
    <svg viewBox="0 0 520 470" aria-hidden="true" fill="none" preserveAspectRatio="xMidYMid slice">
     <g stroke="currentColor" strokeWidth="4" strokeDasharray="9 10" strokeLinecap="round">
      <path d="M-20 354 Q91 358 90 251 V140 Q88 70 189 67 H340 Q437 64 438 151 L438 286 Q439 404 276 404 L48 404"/>
      <path d="M419 332 L540 249"/>
     </g>
     {[[90,190],[438,151],[418,333],[48,404],[70,320]].map(([x,y])=><circle key={x} cx={x} cy={y} r={8} strokeWidth="4" stroke="currentColor" fill="var(--cream)"/>)}
    </svg>
    <SiteLink className="book-cover" href="#lesen/1" aria-label="Buch ab dem Umschlag lesen">
     <SiteImage src={dark?'/bild/buch-nacht.webp':'/bild/buch-tag.webp'} alt="Lagerkoller. Eine Staplerkatze flüchtet vor einer Lawine von Kipferln." width="512" height="725"/>
    </SiteLink>
   </div>
   <div className="shelf-copy">
    <div className="tag"><i/> Selbstlernbuch · 168 Seiten</div>
    <h1>Lagerkoller<br/><em>Das Lernbuch</em></h1>
    <p>In 16 Kapiteln vom ersten Kipferl zum ganzen Liefernetz. Öffne die Memes direkt auf der Seite, löse 112 Aufgaben und schreib zwei Probeklausuren.</p>
    <div className="actions">
     <SiteLink className="btn red" href={'#lesen/'+last}><BookOpenText/>{last>1?'Weiterlesen · S. '+last:'Hier lesen'}</SiteLink>
     <SiteLink className="btn line pdf-open" href={url} target="_blank" rel="noopener">PDF öffnen <ArrowUpRight/></SiteLink>
    </div>
    <div className="book-downloads">
     <SiteLink href={url} className="jump pdf-download" download={bookName(dark)}><Download/>{dark?'Nachtfassung':'Helle Ausgabe'} herunterladen</SiteLink>
     <SiteLink className="mini" href={bookFile(!dark)} target="_blank" rel="noopener">{dark?<Sun/>:<MoonStar/>}{dark?'Helle Ausgabe':'Nachtfassung'} <ArrowUpRight/></SiteLink>
    </div>
   </div>
  </section>
  {(last>1||marks.length>0)&&<div className="bookmarks"><Bookmark size={18}/><SiteLink href="#lesen/1">Von vorn lesen</SiteLink>{marks.length>0&&<><span>Deine Lesezeichen</span>{marks.map(n=><SiteLink key={n} href={'#lesen/'+n}>S. {n}</SiteLink>)}</>}</div>}
  <div className="lk-shelf">
   <article><SiteLink href="/buch/memes.pdf" target="_blank" rel="noopener" aria-label="Meme-Deck öffnen"><SiteImage src="/bild/buch-memes.webp" alt="Meme-Deck mit der Cash Cow"/></SiteLink><div>
    <div className="tag">66 Seiten</div><h2>Das Meme-Deck</h2><p>64 Bilder, je eine Frage und eine Lösung zum Abdecken. Hake auf Seite 2 ab, was sitzt.</p>
    <div><SiteLink className="jump" href="/buch/memes.pdf" target="_blank" rel="noopener">PDF öffnen <ArrowUpRight/></SiteLink><SiteLink href="/buch/memes.pdf" className="jump" download="Lagerkoller-Meme-Deck.pdf" aria-label="Meme-Deck herunterladen"><Download/></SiteLink></div>
   </div></article>
   <article><SiteLink href="/buch/lernkarten.pdf" target="_blank" rel="noopener" aria-label="Lernkarten öffnen"><SiteImage src="/bild/buch-karten.webp" alt="Lernkarten mit der Kuriergans"/></SiteLink><div>
    <div className="tag">18 Seiten</div><h2>Die Lernkarten</h2><p>96 kurze Fälle zum Ausschneiden und Falten. Die Lösung fährt auf der Rückseite mit.</p>
    <div><SiteLink className="jump" href="/buch/lernkarten.pdf" target="_blank" rel="noopener">PDF öffnen <ArrowUpRight/></SiteLink><SiteLink href="/buch/lernkarten.pdf" className="jump" download="Lagerkoller-Lernkarten.pdf" aria-label="Lernkarten herunterladen"><Download/></SiteLink></div>
   </div></article>
  </div>
  <div className="shelf-toc">
   <section>
    <div className="tag">Inhaltsverzeichnis</div><h2>Deine 16 Kapitel</h2>
    <div className="toc-groups">{groups.map((label,j)=><div className={'toc-group g'+j} key={label}>
      <h3>{label}</h3>
      {lessons.slice(j*4,j*4+4).map(l=>{
        const n=5+(l.id-1)*8
        return <SiteLink key={l.id} href={'#lesen/'+n} title={l.title}><b>{pad(l.id)}</b><span>{l.short}</span><small>S. {n}</small><ChevronRight/></SiteLink>
      })}
    </div>)}</div>
   </section>
   <section className="toc-extras"><div className="tag">Zum Nachschlagen</div><h2>Prüfung & Praxis</h2>
    <div>{aids.map(([n,t,I])=><SiteLink href={'#lesen/'+n} key={n}><I/>{t}<small>S. {n}</small><ChevronRight/></SiteLink>)}</div>
   </section>
  </div>
  <p className="mini below">Die Leseansicht merkt sich Seite, Lesezeichen und Einträge in diesem Browser. Sichere sie unter <SiteLink className="jump small" href="#stand">Mein Stand</SiteLink>. Die PDF-Vorlagen hier haben leere Antwortfelder. Änderungen in einer heruntergeladenen Datei bleiben in dieser Kopie.</p>
 </div>
}
