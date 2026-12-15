import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import {
 campaign,createRun,readGame,update,dispatch,proceed,model,ripple,calcVariance,fromHash,stockSource,money2
} from '../src/game/engine.ts'

const optimal = {
 1:[[120,1],[140,2],[130,3]],
 2:[[22,0],[0,0],[13,0],[0,0]],
 3:[[11,1],[11,1],[11,1],[11,1],[11,1]],
 4:[[1,1],[3,1],[5,1]],
 5:[[0,0],[1,0],[2,1]],
 6:[[40,1],[30,2],[50,2],[50,1]],
 7:[[0,0],[140,0],[150,0],[120,0]],
 8:[[0,0],[2,1],[2,1]]
}
function book(r,a,b,c,d,e){
 for(let [k,n] of Object.entries({b,a,c,d,e}))if(n!==undefined)r=update(r,k,n)
 return dispatch(r)
}
function verify(r){
 const s=model(r)
 assert.ok(s.rounds.length<=7)
 for(const x of s.rounds){
  const res=x.data
  for(const entry of Object.values(res).filter(v=>typeof v==='number'))assert.ok(Number.isFinite(entry))
  assert.ok(res.sold>=0&&res.sold<=res.order&&res.sold<=res.made)
  assert.ok(res.stock>=0 && res.waste===res.made-res.sold)
  assert.ok(res.onTime<=res.sold)
  assert.equal(money2(res.expenses.reduce((a,[,v])=>a+v,0)),res.cost)
  assert.equal(money2(res.revenue-res.cost),res.profit)
  assert.ok(!JSON.stringify(x).match(/NaN|undefined|Infinity|\.\./))
 }
 if(s.won)assert.ok(s.end&&s.goals.every(g=>g.met))
 assert.equal(readGame({v:1,current:r.id,runs:{[r.id]:r}}).runs[r.id].report,r.report)
 assert.deepEqual(readGame({v:1,current:r.id,runs:{[r.id]:r}}).runs[r.id],r)
 return s
}
function solve(id,seed=0,st=optimal[id]){
 let r=createRun(id,seed)
 for(let i=0;i<st.length;i++){
  const plan=st[(i+seed)%st.length]
  r=book(r,...plan)
  verify(r)
  assert.equal(r,dispatch(r))
  if(i<st.length-1)r=proceed(r)
 }
 assert.equal(r,proceed(r))
 return verify(r)
}
test('Eight complete three-star campaign runs using only valid purchases and capacities',()=>{
 for(const id of campaign){
  const s=solve(id)
  console.log(id,s.won,s.score,s.goals.map(g=>g.value))
  assert.ok(s.won)
  assert.equal(s.score,3)
 }
})
test('Café deadlines and joint transport measured separately from quantity',()=>{
 const s=solve(5,0,[[0,0],[1,0],[0,0]])
 assert.equal(s.cover,100)
 assert.equal(s.won,false)
 assert.equal(s.goals[0].value,'4')
})
test('Interconnected wages, procurement, capital turnover and order variance',()=>{
 assert.equal(solve(1).profit,217)
 assert.equal(solve(2).rounds[0].data.stock,22)
 assert.equal(solve(2).rounds[1].data.stock,7)
 assert.equal(ripple(solve(3).rounds.map(r=>r.data)),0)
 assert.equal(calcVariance([1,2,3]),2/3)
 assert.equal(solve(8).capital,1900)
 assert.equal(solve(8).profit,356.3)
 const state=solve(8)
 assert.equal(money2(state.profit/state.sales*state.sales/state.capital),money2(state.profit/state.capital))
 assert.equal(solve(7).goals[1].value,'567 €')
})
test('Reordered campaign variants can be completed despite surprise flavour demand',()=>{
 for(const id of campaign)for(let seed=1;seed<=34;seed++){
  const p=id===2?Array.from({length:4},(_,j)=>[j===((3+seed)%4)?0:[15,7,13,10][j],0]):optimal[id]
  const s=solve(id,seed,p)
  assert.equal(s.won,true,'id '+id+' seed '+seed)
 }
})
test('Empty and corrupted saves are normalized and bad hashes ignored',()=>{
 for(const i of [undefined,null,123,'x',{'-1':NaN},[],{}])assert.equal(readGame(i).current,1)
 for(const id of campaign){
  const j={id,seed:10.1,turns:Array(300).fill({a:Infinity,b:-10}),draft:{a:'x',b:'alert(1)'},report:false}
  const parsed=readGame({v:1,current:id,runs:{[id]:j}})
  assert.equal(model(parsed.runs[id]).end,true)
  assert.equal(parsed.runs[id].report,true)
  assert.ok(model(parsed.runs[id]).rounds.length<=5)
  assert.equal(fromHash('#mission/'+id),id)
 }
 assert.equal(fromHash('#frei'),0)
 assert.equal(fromHash('#mission/09'),undefined)
 assert.equal(fromHash('#mission/08#'),undefined)
})
const rng=(()=>{
 let state=404
 return n=>((state=(Math.imul(state,1664525)+1013904223)>>>0)%n)
})()
test('2,700 random legal sessions and 900 default sessions terminate, mostly unsuccessfully',()=>{
 for(const id of [0,...campaign]){
  let breakdown=[0,0]
  for(let seed=0;seed<400;seed++){
   let r=createRun(id,seed),normal=seed<100
   for(let round=0;round<7;round++){
    if(!normal)for(const f of model(r).view.ui.fields){
     let n=0
     if(f.choices)n=rng(f.choices.length)
     else{const [min,max,step]=f.limits;n=min+step*rng((max-min)/step+1)}
     r=update(r,f.key,n)
    }
    r=dispatch(r)
    if(model(r).end)break
    r=proceed(r)
   }
   const s=verify(r)
   assert.ok(s.end)
   if(s.won)breakdown[normal?0:1]++
  }
  console.log('Mode '+id+' default '+breakdown[0]+'/100, random '+breakdown[1]+'/300')
  assert.equal(breakdown[0],0)
  assert.ok(breakdown[1]<120)
 }
})
test('A feasible week using only the stock orders and visible cost forecasts',()=>{
 let wins=0,stars=0
 for(let seed=0;seed<128;seed++){
  let r=createRun(0,seed)
  for(let day=0;day<7;day++){
   const status=model(r),amount=status.view.data.order/10
   const prior=status.rounds.at(-1)?.data.stock??14
   const emergency=Math.max(0,amount-prior)
   const delivery=day===6?0:Math.max(0,stockSource(day+1,seed)+1-(prior+emergency-amount))
   let winner=null,max=-1000
   for(let d=1;d<=5;d++)for(let e=0;e<=1;e++){
    const attempt=book(r,delivery,emergency,amount<=10?0:amount<=15?1:2,d,e)
    const result=model(attempt).view.data
    if(result.success&&result.profit>max){winner=attempt;max=result.profit}
   }
   assert.ok(winner)
   r=day===6?winner:proceed(winner)
  }
  const score=verify(r)
  if(score.won)wins++
  if(score.score===3)stars++
 }
 console.log('Sandbox wins '+wins+'/128, all stars '+stars)
 assert.ok(wins>=100)
 assert.ok(stars>0)
})

test('The flavour order is secret until opening, then appears in the station reports',()=>{
 const snapshots=[]
 for(let seed=0;seed<=60;seed+=4){
  const run=createRun(6,seed)
  const before=model(run)
  const after=model(dispatch(run))
  snapshots.push([before.view.ui,after.view.data.notes[0][1]])
  assert.equal(after.view.ui.pins.cafe.value,after.view.data.notes[0][1])
  assert.equal(after.view.ui.pins.market.value,after.view.data.notes[1][1])
 }
 assert.ok(new Set(snapshots.map(x=>x[1])).size>1)
 for(const [ui] of snapshots)assert.deepEqual(ui,snapshots[0][0])
})
test('One-time data purchase remains active and is charged exactly once',()=>{
 let r=update(createRun(3,0),'b',1)
 assert.equal(update(r,'b',0).draft.b,1)
 for(let i=0;i<5;i++){
  r=dispatch(update(r,'a',11))
  if(i<4)r=proceed(r)
 }
 const bills=model(r).rounds.flatMap(o=>o.data.expenses)
 assert.deepEqual(bills.filter(([k])=>k.includes('Kassenverbund')).map(([,v])=>v),[8])
})
test('Damaged imported weeks stop on bankruptcy and cannot dispatch duplicate turns',()=>{
 const badPlan={a:0,b:0,c:2,d:5,e:1}
 const hostile={v:1,current:0,runs:{0:{id:0,turns:Array(900).fill(badPlan),report:false,seed:-1}},stars:{0:7,99:10}}
 const clean=readGame(hostile)
 assert.equal(clean.runs[0].seed,0)
 assert.equal(clean.runs[0].report,true)
 assert.equal(clean.stars[0],3)
 assert.equal(clean.stars[99],undefined)
 const state=model(clean.runs[0])
 assert.ok(state.end&&state.profit< -250&&!state.won)
 assert.ok(state.rounds.length<7)
 assert.deepEqual(readGame(clean),clean)
 assert.equal(proceed(clean.runs[0]),clean.runs[0])
 assert.equal(dispatch(clean.runs[0]),clean.runs[0])
})
test('Free week service feedback affects the next order by ten guests in either direction',()=>{
 let r=createRun(0,843)
 const need=model(r).view.data.order/10
 let backed=update(r,'b',Math.max(0,need-14))
 backed=update(backed,'c',2)
 backed=update(backed,'d',5)
 backed=update(backed,'e',1)
 const win=dispatch(backed)
 const miss=dispatch(update(r,'d',1))
 assert.equal(model(win).view.data.success,true)
 assert.equal(model(miss).view.data.success,false)
 assert.equal(model(proceed(win)).view.data.order-model(proceed(miss)).view.data.order,20)
})
