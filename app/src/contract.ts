export type Pair=[string,string]
export interface Visual{
 type:'flow'|'grid'|'table'|'bars'|'math'|'compare'
 title:string
 rows:Pair[]
 note:string
}
export interface Section{
 head:string
 body:string[]
 visual:Visual
 recall:Pair
}
export interface Lesson{
 id:number
 title:string
 short:string
 intro:string
 problem:string
 goals:string[]
 pit:string
 teach:string
 sections:Section[]
 study:{title:string,lead:string,steps:Pair[],result:string,transfer:string}
 terms:Pair[]
 summary:string[]
}
export interface Question{
 id:string
 ch:number
 q:string
 a:string
 kind:'open'|'mc'|'num'
 options?:string[]
 value?:number
 unit?:string
 decimals?:number
}
export interface ExamItem{
 ch:number
 title:string
 q:string
 rubric:[number,string][]
}
export interface Exam{
 title:string
 intro:string
 items:ExamItem[]
}
export interface GameProps{
 saved:unknown
 completed:number[]
 onSave:(state:unknown)=>void
 onResult:(mission:number,won:boolean,topic:number)=>void
}
