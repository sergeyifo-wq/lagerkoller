/// <reference types="vite/client" />
import type { Lesson, Question, Exam } from './contract.ts'
import qs from './content/questions.json'
import papers from './content/exams.json'
const files = import.meta.glob<{default:Lesson}>('./content/[0-1][0-9].json',{eager:true})
export const lessons=Object.values(files).map(m=>m.default).sort((a,b)=>a.id-b.id)
export const questions=qs as unknown as Question[]
export const exams=papers as unknown as Exam[]
export const groups=['Grundlagen','Vom Prozess zur Kette','Logistik & Strategie','Netze & Beschaffung']
export const stops=['Karlsplatz','Stadtpark','Favoriten','Margareten','Schottentor','Westbahnhof','Neubau','Ottakring','Freudenau','Landstraße','Innere Stadt','Praterstern','Donauinsel','Donaustadt','Floridsdorf','Kahlenberg']
export {scene} from './memes.ts'
export const lesson=(id:number)=>lessons[id-1]??lessons[0]
export const pad=(n:number)=>String(n).padStart(2,'0')
export const chapter=(n:number)=>'/lernen#kapitel/'+n
export const group=(id:number)=>Math.floor((id-1)/4)
export const glossary=lessons.flatMap(l=>l.terms.map(([term,text],index)=>({id: 'c'+l.id+'-'+index,ch:l.id,term,text})))
export const missions=[3,15,7,13,12,14,15,5]
export const labIds=[3,4,5,6,7,13,15,16]
export const labs=['Takt & Engpass','Frachtführer','DuPont-ROI','Prozesszeit','Bullwhip','Standortnetz','Make or Buy','Zinseszins']
export const labFor=(n:number)=>labIds.indexOf(n)
