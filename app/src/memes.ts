import all from './content/memes.json'
import type {Progress,FeedData} from './store.ts'
export const memes=all
export type Meme=typeof memes[number]
export const meme=(id:number)=>memes[id-1]??memes[27]
export const pic=(id:number)=>'/bild/m'+id+'.webp'
export const code=(m:Meme,kind:'m'|'a'='m')=>kind+m.ch+'-'+m.part
export const pageOf=(m:Meme)=>5+(m.ch-1)*8+m.part
export const sectionMeme=(ch:number,part:number)=>meme((ch-1)*4+part)
export const heroes=[1,6,12,16,19,24,28,32,33,38,43,45,52,53,57,64]
export const scene=heroes.map(id=>meme(id).alt)
export const highlight=[1,8,12,16,19,22,28,32,33,38,43,46,52,53,60,63]
export const claimCode=(m:Meme,truth=true)=>code(m,'a')+(truth?'':'c')
export const findMeme=(str:string)=>memes.find(m=>code(m)===str||claimCode(m)===str||claimCode(m,false)===str)
export const solved=(s:Progress)=>memes.filter(m=>s.seen[code(m)]?.wins).length
export const wrong=(s:Progress)=>memes.filter(m=>s.seen[code(m)]?.miss)
export const aura=(s:Progress)=>solved(s)*10+memes.filter(m=>s.seen[claimCode(m)]?.wins||s.seen[claimCode(m,false)]?.wins).length*5
export const baseFeed:FeedData={saved:[] as number[],cursor:28,combo:0,high:0,best:0,rounds:0,sound:false}
export function getFeed(s:Progress){return s.feed??baseFeed}
export const sections=['Wirtschaften','Management','Produktion','Kennzahlen','Kapital & ROI','Prozesse','Supply Chain','Fallstudien','Logistik','Wert & Erfolg','Strategie','Lieferservice','Netzwerke','Push & Pull','Beschaffung','Zins & Oikos']
const first=[28,1,16,43,33,22,57,46,52,12,19,64,53,8,38,30]
export const mixed=Array.from({length:4},(_,k)=>first.map(id=>id-((id-1)%4)+((id-1+k)%4))).flat()
