import type {Question} from './contract.ts'
import {sectionOf,missionSection} from './topics.ts'
export const key='lagerkoller.v1'
export type Rec={wins:number,tries:number,streak:number,due:number,last:number,miss:boolean}
export type Attempt={score:number,date:number,title:string}
export type RunningPaper={paper:number,end:number,answers:string[],done:boolean,rated:number[][],recorded:boolean}
export type BookState={page:number,text?:boolean,marks:number[],fields:Record<string,string|boolean>}
export type FeedData={lines?:Record<number,[string,string]>,recall?:boolean,saved:number[],cursor:number,combo:number,high:number,best:number,rounds:number,sound:boolean}
export type Progress={version:1,feed?:FeedData,read:number[],completed:number[],seen:Record<string,Rec>,recent:number,step?:number,game:unknown,papers:Attempt[],run?:RunningPaper,book?:BookState}
export function fresh():Progress{return {version:1,read:[],completed:[],seen:{},recent:1,game:null,papers:[]}}
const between=(v:unknown,lo:number,hi:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi
export function validate(data:unknown):Progress{
 const d=data as Progress
 if(!d||(d.step!=null&&(!Number.isInteger(d.step)||!between(d.step,0,6)))||d.version!==1||!d.seen||typeof d.seen!=='object'||Array.isArray(d.seen)||!Array.isArray(d.papers)||!Number.isInteger(d.recent)||!between(d.recent,1,16))throw Error('Kein gültiger Lernstand')
 for(const [a,limit] of [[d.read,16],[d.completed,8]] as const)if(!Array.isArray(a)||!a.every(n=>between(n,1,limit)&&Number.isInteger(n)))throw Error('Ungültiger Fortschritt')
 for(const [id,r] of Object.entries(d.seen)){
  if(!/^[a-zA-Z0-9_-]{1,28}$/.test(id)||['__proto__','constructor','prototype'].includes(id)||!r||![r.wins,r.tries,r.streak,r.due,r.last].every(n=>between(n,0,1e15))||r.wins>r.tries||typeof r.miss!=='boolean')throw Error('Ungültige Übungsdaten')
 }
 if(!d.papers.every(t=>t&&typeof t.title==='string'&&between(t.score,0,70)&&between(t.date,0,1e15)))throw Error('Ungültige Ergebnisse')
 if(d.feed!==undefined){
  const f=d.feed,ok=(n:number)=>Number.isInteger(n)&&between(n,1,64)
  if(!f||!ok(f.cursor)||!Array.isArray(f.saved)||f.saved.length>64||!f.saved.every(ok)||new Set(f.saved).size!==f.saved.length||typeof f.sound!=='boolean'||![f.high,f.combo,f.best,f.rounds].every(n=>Number.isInteger(n)&&between(n,0,1e12)))throw Error('Ungültiger Meme-Stand')
  if(f.recall!==undefined&&typeof f.recall!=='boolean')throw Error('Ungültiger Modus')
  if(f.lines!==undefined&&(!f.lines||typeof f.lines!=='object'||Array.isArray(f.lines)||Object.entries(f.lines).some(([id,pair])=>!ok(Number(id))||String(Number(id))!==id||!Array.isArray(pair)||pair.length!==2||pair.some(line=>typeof line!=='string'||!line.trim()||line.length>64))))throw Error('Ungültiger Meme-Text')
 }
 const book=d.book
 if(book!==undefined){
  const validPage=(n:unknown)=>Number.isInteger(n)&&between(n,1,168)
  if(!book||(book.text!==undefined&&typeof book.text!=='boolean')||!validPage(book.page)||!Array.isArray(book.marks)||book.marks.length>168||!book.marks.every(validPage)||!book.fields||typeof book.fields!=='object'||Array.isArray(book.fields)||Object.keys(book.fields).length>187)throw Error('Ungültige Buchdaten')
  for(const [name,value] of Object.entries(book.fields)){
   if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,60}$/.test(name)||['constructor','prototype'].includes(name)||!(typeof value==='boolean'||(typeof value==='string'&&value.length<=80)))throw Error('Ungültige Bucheinträge')
  }
 }
 const p=d.run
 if(p&&(![0,1].includes(p.paper)||!between(p.end,1,1e15)||!Array.isArray(p.answers)||p.answers.length!==10||!p.answers.every(x=>typeof x==='string')||!Array.isArray(p.rated)||p.rated.length!==10||!p.rated.every(a=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&between(x,-1,70)))||typeof p.recorded!=='boolean'||typeof p.done!=='boolean'))throw Error('Ungültiger Prüfungsstand')
 return {...d,read:[...new Set(d.read)],completed:[...new Set(d.completed)]}
}
export function mark(s:Progress,id:string,correct:boolean,now=Date.now()):Progress{
 const r=s.seen[id]
 const streak=correct?(r?.streak??0)+1:0
 const next:Rec={tries:(r?.tries??0)+1,wins:(r?.wins??0)+Number(correct),miss:!correct,last:now,streak,due:now+[0,1,3,7,14,30][Math.min(5,streak)]*86400000}
 return {...s,seen:{...s.seen,[id]:next}}
}
export const shuffle=<T>(a:T[]):T[]=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b}
export function numberOf(input:string){
 let s=input.trim().replace(/[\s\u00a0\u202f]/g,'').replace(/−/g,'-').replace(/[%€]$/,'')
 if(s.includes(','))s=s.replace(/(?<=\d)\.(?=\d\d\d(?:\.|,))/g,'').replace(',','.')
 if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s))return NaN
 return Number(s)
}
export function numericOK(input:string,q:Question){
 const n=numberOf(input)
 if(q.value==null)return false
 const tol=0.5*10**-(q.decimals??2)+1e-8
 const alt=/^[−+-]?[1-9]\d{0,2}(?:\.\d{3})+[€%]?$/.test(input.replace(/\s/g,''))?numberOf(input.replace(/\./g,'')):NaN
 return (Number.isFinite(n)&&Math.abs(q.value-n)<=tol)||(Number.isFinite(alt)&&Math.abs(q.value-alt)<=tol)
}
export function idChapter(id:string){
 if(/^[gcpma]/.test(id))return Number(id.slice(1).split('-')[0])
 return Number(id.split('-')[0])
}
export function pending(state:Progress,id:string){
 const r=state.seen[id]
 if(!r?.miss)return false
 if(!/^[gp]/.test(id))return true
 return Object.entries(state.seen).filter(([k,a])=>/^\d/.test(k)&&idChapter(k)===idChapter(id)&&a.last>r.last&&!a.miss).length<2
}
export function weak(state:Progress){
 const ranked=new Map<number,number>()
 for(const [id,r] of Object.entries(state.seen)){
  const c=idChapter(id)
  if(c>=1&&c<=16&&pending(state,id))ranked.set(c,(ranked.get(c)??0)+(id.startsWith('g')?2:1))
 }
 return [...ranked.entries()].sort((a,b)=>b[1]-a[1])
}
export const core=[4,5,6,7,15,11,13,2,12,3,9,10,14,1,8,16]
export function priority(q:Question,s:Progress,now=Date.now()){
 const r=s.seen[q.id]
 return (r?.miss?85:!r?24:r.due<=now?16:-5)+(16-core.indexOf(q.ch))*0.7
}
export function pickExpress(items:Question[],s:Progress,history:Question[],minutes:number){
 const completed=new Set(history.map(q=>q.id))
 const pool=items.filter(q=>!completed.has(q.id))
 if(!pool.length)return undefined
 const weakNow=weak(s)
 const gameTopics=Object.keys(s.seen).filter(id=>/^[gma]/.test(id)&&pending(s,id)).map(id=>[idChapter(id),id.startsWith('g')?missionSection[Number(id.split('-')[1])]:parseInt(id.split('-')[1],10)])
 const recently=history.slice(-2).map(h=>h.ch)
 const repeat=history.slice(0,-2).reverse().find(q=>s.seen[q.id]?.miss&&!recently.includes(q.ch)&&!history.slice(history.indexOf(q)+1).some(l=>l.ch===q.ch))
 const k=history.length
 const target=([4,5,6] as number[])[k]??repeat?.ch
 const prefer=(['mc','num','open'] as const)[k]??(minutes===5?'mc':k%4===0?'num':k%3===0?'open':'mc')
 const ranked=pool.map(q=>{
  const c=weakNow.find(([i])=>i===q.ch)?.[1]??0
  let weight=priority(q,s)+Math.random()*14
  weight+=q.ch===target?340:0
  weight+=q.kind===prefer?(k<3?170:17):0
  if(repeat&&q.ch===target){
   if(sectionOf(q)===sectionOf(repeat))weight+=170
   if(q.kind===repeat.kind)weight+=45
  }
  if(k>=3&&gameTopics.some(([ch,sec])=>ch===q.ch&&sec===sectionOf(q)))weight+=48
  if(minutes===5&&q.q.length>165)weight-=18
  weight+=Math.min(c,3)*18
  weight-=recently.includes(q.ch)?140:0
  weight-=history.filter(h=>h.ch===q.ch).length*19
  if(minutes===5&&q.kind==='open'&&k>2)weight-=22
  return {weight,q}
 })
 return ranked.sort((a,b)=>b.weight-a.weight)[0].q
}
