import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fresh,validate} from '../src/store.ts'

const json = name=>JSON.parse(readFileSync(new URL('../src/content/'+name+'.json',import.meta.url),'utf8').replace(/^\uFEFF/,''))
const pages=json('buch')
const fields=pages.flatMap(p=>p.fields)
test('Buch und Lernstrecke verwenden für jede Station dieselben Seiten',()=>{
 assert.equal(pages.length,168)
 for(let i=1;i<=16;i++){
  const first=4+(i-1)*8
  const lesson=json(String(i).padStart(2,'0'))
  assert.ok(pages[first].name.endsWith(lesson.short))
  for(let n=0;n<6;n++)assert.equal(pages[first+n].route,'/lernen#kapitel/'+i+'/'+n)
  for(let n=1;n<5;n++)assert.equal(pages[first+n].name,lesson.sections[n-1].head)
  const printed=json('questions').filter(q=>q.ch===i).slice(0,7)
  assert.deepEqual(pages[first+6].fields.map(f=>f.name),printed.map(q=>'Aufgabe_'+q.id))
  assert.equal(pages[first+6].route,'/lernen#training/'+i)
 }
 assert.deepEqual(pages.slice(132,140).map(p=>p.route),[3,4,5,6,7,13,15,16].map(i=>'/lernen#labor/'+i))
 assert.equal(pages[140].route,'/lernen#express')
 assert.equal(pages[166].route,'/spiel')
 assert.equal(pages[167].route,'/lernen#stand')
})
test('Öffentliche Arbeitsblätter haben vollständige Sprungziele und eigene Felder',()=>{
 assert.equal(fields.length,187)
 assert.equal(new Set(fields.map(f=>f.name)).size,187)
 const links=pages.flatMap(p=>p.links)
 assert.equal(links.filter(l=>typeof l.to==='number').length,936)
 assert.equal(links.filter(l=>typeof l.to==='string').length,373)
 for(const link of links){
  if(typeof link.to==='number')assert.ok(Number.isInteger(link.to)&&link.to>=1&&link.to<=168)
  else assert.match(link.to,/^(?:\/(?:lernen|spiel)(?:#|$)|https:\/\/(?:link\.springer\.com|research\.wu\.ac\.at)\/)/)
  for(const [x,y,a,b] of [link.rect,link.night].filter(Boolean))assert.ok(x>=0&&y>=0&&a>x&&a<596&&b>y&&b<843)
 }
 for(const file of ['lernkarten','memes','logistikmanagement','logistikmanagement-nacht']){
  const d=readFileSync(new URL('../public/buch/'+file+'.pdf',import.meta.url))
  assert.equal(d.subarray(0,5).toString(),'%PDF-')
 }
 const text=json('lesetexte')
 assert.equal(text.models.length,8);assert.equal(text.glossary.length,96)
 assert.equal(text.game.length,8)
})
test('Lernstand bleibt mit und ohne Buch kompatibel',()=>{
 const state=fresh()
 assert.deepEqual(validate(state),state)
 const book={page:168,marks:[1,35,141,168],text:true,fields:Object.fromEntries(fields.map(f=>[f.name,f.limit?'7':true]))}
 assert.deepEqual(validate({...state,book}).book,book)
 for(const invalid of [{page:0},{page:169},{marks:[2.5]},{marks:[0]},{fields:{ABC:'a'.repeat(81)}},{fields:{constructor:true}},{text:2}])assert.throws(()=>validate({...state,book:{...book,...invalid}}))
})
