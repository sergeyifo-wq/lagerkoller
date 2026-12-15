import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fresh,mark,validate,pickExpress,weak,pending,numericOK,numberOf} from '../src/store.ts'
import {sectionOf} from '../src/topics.ts'
const get=(name)=>JSON.parse(readFileSync(new URL('../src/content/'+name+'.json',import.meta.url),'utf8'))
const bank=get('questions'),exams=get('exams')
test('Kapiteldaten und 288 Aufgaben ohne Dubletten',()=>{
 assert.equal(bank.length,288)
 for(const key of ['id','q','a'])assert.equal(new Set(bank.map(q=>q[key])).size,288)
 const terms=[]
 for(let i=1;i<=16;i++){
  const ch=String(i).padStart(2,'0'),l=get(ch),items=bank.filter(q=>q.ch===i)
  assert.equal(l.id,i);assert.equal(l.sections.length,4);assert.equal(l.terms.length,6);assert.equal(l.study.steps.length,4);assert.equal(l.summary.length,3)
  terms.push(...l.terms.map(x=>x[0]))
  assert.equal(items.length,18)
  items.forEach((q,j)=>{
   assert.equal(q.id,ch+'-'+String(j+1).padStart(2,'0'))
   if(j<7)assert.notEqual(q.kind,'mc')
   if(q.kind==='mc'){assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.options.length>=3)}
  })
 }
 assert.equal(terms.length,96)
 assert.equal(new Set(terms).size,96)
})
test('Alle 81 Rechenantworten, deutsche und internationale Eingabe',()=>{
 const items=bank.filter(q=>q.kind==='num')
 assert.equal(items.length,81)
 for(const q of items){
  assert.ok(numericOK(String(q.value),q),q.id)
  assert.ok(numericOK(q.value.toLocaleString('de-DE',{minimumFractionDigits:q.decimals}),q),q.id)
  assert.ok(!numericOK(String(q.value+1),q),q.id)
  for(const s of ['','   ','gar nichts','NaN','--3','1/0'])assert.ok(!numericOK(s,q))
 }
 for(const [id,value] of [['04-05','25.200'],['04-17','−600 €'],['16-02','1.124,86'],['05-14','19,05%'],['04-05','25 200']])assert.ok(numericOK(value,bank.find(q=>q.id===id)))
 assert.equal(numberOf('1.234.567,89'),1234567.89)
})
test('Beide Probeklausuren haben zehn Aufgaben und je 70 Punkte',()=>{
 assert.equal(exams.length,2)
 const all=new Set()
 for(const e of exams){assert.equal(e.items.length,10);assert.equal(e.items.flatMap(it=>it.rubric).reduce((a,r)=>a+r[0],0),70);e.items.forEach(it=>all.add(it.ch))}
 assert.equal(all.size,16)
})
test('Lernstand, Wiederholungsintervalle und Fehlerübernahme',()=>{
 const a=mark(fresh(),'c4-3',false,100)
 assert.equal(a.seen['c4-3'].due,100)
 const b=mark(a,'c4-3',true,105)
 assert.equal(b.seen['c4-3'].due,86400105)
 assert.equal(mark(b,'c4-3',true,300).seen['c4-3'].due,3*86400000+300)
 const c=mark(b,'g7-3',false,500)
 const d=mark(mark(c,'07-08',true,503),'07-09',true,508)
 assert.deepEqual(weak(c),[[7,2]])
 assert.ok(!pending(d,'g7-3'))
 assert.deepEqual(weak(d),[])
 assert.deepEqual(validate(JSON.parse(JSON.stringify(d))),d)
 for(const t of [{},null,[],{...d,completed:[12]},{...d,recent:'A'},{...d,seen:{'__x{}':{}}}])assert.throws(()=>validate(t))
})
test('Express prüft drei Formate und wiederholt Fehler mit neuen Aufgaben',()=>{
 for(let z=0;z<12;z++){
  let s=fresh(),h=[]
  for(let i=0;i<9;i++){
   const q=pickExpress(bank,s,h,[5,15,30][z%3])
   assert.ok(q)
   s=mark(s,q.id,i!==0);h.push(q)
  }
  assert.deepEqual(h.slice(0,3).map(q=>q.kind),['mc','num','open'])
  assert.deepEqual(h.slice(0,4).map(q=>q.ch),[4,5,6,4])
  assert.equal(sectionOf(h[0]),sectionOf(h[3]))
  assert.equal(new Set(h.map(q=>q.id)).size,h.length)
 }
})
test('Eine falsche Spielentscheidung führt zum passenden Unterthema',()=>{
 let s=mark(fresh(),'g15-2',false)
 const h=[4,5,6].map(ch=>bank.find(q=>q.ch===ch))
 const q=pickExpress(bank,s,h,15)
 assert.equal(q.ch,15)
 assert.equal(sectionOf(q),2)
})
