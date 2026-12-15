import {shuffle} from './store.ts'

export type Parcel={id:number,truth:boolean,retry?:boolean}
export type Shift='rush'|'chill'|'review'|'all'
export type Stats={score:number,lives:number,streak:number,peak:number,hits:number}
export const initialStats=():Stats=>({score:0,lives:3,streak:0,peak:0,hits:0})
export const seconds=(n:number)=>Math.max(8,15-Math.floor(n/4)*2)
export function score(s:Stats,pass:boolean,fast:boolean,remaining:number):Stats{
 const streak=pass?s.streak+1:0
 const lives=fast?Math.min(3,Math.max(0,s.lives+(pass?(streak%4===0?1:0):-1))):3
 const bonus=fast?Math.ceil(50*Math.min(1,Math.max(0,remaining))):0
 return {lives,streak,hits:s.hits+Number(pass),peak:Math.max(s.peak,streak),score:s.score+(pass?100+Math.min(5,streak-1)*20+bonus:0)}
}
export function batch(kind:Shift,ch:number,ids:number[],start=0):Parcel[]{
 if(kind==='review'){
  const errors=shuffle(ids).sort((a,b)=>Number(Math.abs(b)===start)-Number(Math.abs(a)===start))
  return errors.map(id=>({id:Math.abs(id),truth:id>0}))
 }
 const chapters=shuffle(Array.from({length:16},(_,i)=>i+1))
 const pool=ch?shuffle([1,2,3,4]).map(i=>(ch-1)*4+i):chapters.map(c=>(c-1)*4+Math.floor(Math.random()*4)+1)
 const terms=ch?pool:pool.slice(0,kind==='all'?16:12)
 const flags=shuffle(terms.map((_,i)=>Boolean(i%2)))
 const out=terms.map((id,i)=>({id,truth:flags[i]}))
 // Separate the two variants of a topic to make guessing harder.
 return ch?[...out,...out.map(p=>({id:p.id,truth:!p.truth}))]:out
}
