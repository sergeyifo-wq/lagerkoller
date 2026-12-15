import type {Question} from './contract.ts'

// Each row is a chapter. Entry i points from exercise i+1 to the most
// relevant section (1–4). Codes are stable across the printed and web sets.
const sections:number[][]=[
 [1,2,1,3,4,3,4,1,2,2,4,3,2,4,3,3,3,3],
 [1,3,1,4,2,3,4,1,1,2,3,4,4,2,2,4,2,4],
 [2,1,4,4,3,2,4,2,3,2,4,2,2,3,4,4,4,4],
 [1,2,3,3,4,3,2,3,2,4,1,3,4,4,4,2,4,3],
 [1,3,2,3,1,3,4,3,1,3,4,4,3,3,3,4,2,3],
 [1,1,2,2,3,4,4,1,1,4,4,2,2,3,2,2,2,2],
 [1,4,1,3,2,4,2,4,1,2,1,4,2,1,4,4,4,1],
 [1,2,1,3,4,4,4,1,1,3,4,3,4,2,4,1,2,4],
 [2,1,2,4,4,4,1,3,1,4,4,1,3,4,2,1,4,2],
 [1,2,2,3,4,4,3,1,4,4,3,2,4,4,2,3,3,4],
 [1,1,1,2,4,4,4,2,4,2,4,1,1,2,1,3,4,4],
 [1,2,2,3,1,2,4,3,3,3,2,2,3,2,2,4,2,3],
 [1,2,3,4,4,3,3,1,1,2,2,3,2,4,4,3,3,4],
 [1,2,2,3,3,4,3,2,1,3,3,3,4,4,3,3,3,1],
 [1,1,4,4,3,1,1,1,3,4,3,4,4,1,4,1,2,2],
 [3,3,3,1,2,4,1,3,3,4,4,3,2,3,4,4,1,4]
]
export function sectionOf(q:Question){
 return sections[q.ch-1]?.[Number(q.id.split('-')[1])-1]??1
}
// Mission number to chapter subsection. A new task should practise
// the decision a player missed, even with no previous quiz history.
export const missionSection=[0,4,2,4,4,2,2,4,3]
