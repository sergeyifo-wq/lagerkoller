import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {batch,initialStats,score,seconds} from '../src/sorter.ts'
import {mark,fresh,weak,validate,idChapter,pending} from '../src/store.ts'
import {sectionOf} from '../src/topics.ts'
const all=n=>JSON.parse(readFileSync(new URL('../src/content/'+n+'.json',import.meta.url),'utf8'))
const cards=all('memes'),book=all('buch'),qs=all('questions')
test('Alle 64 Lernabschnitte führen vom Bild zur Buchseite und zur Aufgabe',()=>{
 assert.equal(cards.length,64)
 assert.equal(new Set(cards.flatMap(m=>[m.real,m.cap])).size,128)
 for (const [i,m] of cards.entries()){
  assert.equal(m.id,i+1)
  assert.equal((m.ch-1)*4+m.part,m.id)
  assert.ok(existsSync(new URL('../public/bild/m'+m.id+'.webp',import.meta.url)))
  assert.equal(new Set(m.options).size,3)
  assert.ok(m.options[m.key])
  assert.ok(m.joke&&m.explain&&m.alt)
  const p=book[4+(m.ch-1)*8+m.part]
  assert.equal(p.route,'/lernen#kapitel/'+m.ch+'/'+m.part)
  assert.ok(p.links.some(l=>l.to==='/lernen#feed/'+m.id))
  assert.ok(qs.find(q=>q.ch===m.ch&&sectionOf(q)===m.part),'Übungsziel · '+m.id)
 }
})
test('Jede Schicht hat beide Antworten und korrekte Kapitelgrenzen',()=>{
 for(let c=1;c<=16;c++){
  const set=batch('rush',c,[])
  assert.equal(set.length,8)
  assert.equal(new Set(set.map(x=>x.id+':'+x.truth)).size,8)
  assert.equal(set.filter(x=>x.truth).length,4)
  assert.ok(set.every(x=>cards[x.id-1].ch===c))
  assert.ok(set.slice(0,4).every((x,i)=>x.id===set[4+i].id&&x.truth!==set[4+i].truth))
 }
 for(let i=0;i<100;i++){
  const set=batch('all',0,[])
  assert.equal(new Set(set.map(x=>cards[x.id-1].ch)).size,16)
  assert.equal(set.filter(x=>x.truth).length,8)
  assert.equal(batch('chill',0,[]).length,12)
 }
})
test('Jede Variante einer falschen Aussage bleibt separat wiederholbar',()=>{
 const set=batch('review',0,[-61,2,-31,31],61)
 assert.deepEqual(set[0],{id:61,truth:false})
 assert.deepEqual(set.map(x=>x.id*(x.truth?1:-1)).sort((a,b)=>a-b),[-61,-31,2,31])
 let s=fresh()
 for(const key of ['a16-1c','m8-3','a8-3','a8-3c'])s=mark(s,key,false)
 assert.deepEqual(weak(s),[[8,3],[16,1]])
 s=mark(s,'a8-3c',true)
 assert.ok(pending(s,'a8-3')&&!pending(s,'a8-3c'))
 assert.equal(idChapter('m8-3'),8)
})
test('Nur echte Treffer geben Punkte und verlorene Herzen zurück',()=>{
 let s=score(initialStats(),false,true,.3)
 assert.equal(s.lives,2);assert.equal(s.score,0)
 for(let i=1;i<=4;i++)s=score(s,true,true,1)
 assert.equal(s.lives,3);assert.equal(s.score,720)
 assert.equal(s.peak,4);assert.equal(s.hits,4)
 s=score(s,false,true,0)
 assert.equal(s.lives,2);assert.equal(s.hits,4);assert.equal(s.streak,0)
 assert.equal(score(initialStats(),true,false,1).score,100)
 assert.deepEqual([0,4,8,12,16,24].map(seconds),[15,13,11,9,8,8])
})
test('Meme-Fortschritt überlebt Export, ungültige Daten werden abgelehnt',()=>{
 const feed={cursor:64,combo:3,best:9,high:350,rounds:2,sound:false,saved:[13,11,26],lines:{13:['MENGE','PRO ZEIT']},recall:true}
 const s={...fresh(),feed}
 assert.deepEqual(validate(JSON.parse(JSON.stringify(s))),s)
 for (const bad of [{cursor:-1},{saved:[1,1]},{saved:[65]},{high:Infinity},{rounds:0.1},{sound:1},{lines:{13:['','ABC']}},{lines:{65:['A','B']}},{lines:{1:['A','B','C']}},{recall:'true'}]){
  assert.throws(()=>validate({...s,feed:{...feed,...bad}}))
 }
})
