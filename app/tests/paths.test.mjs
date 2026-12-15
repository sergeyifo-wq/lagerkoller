import test from 'node:test'
import assert from 'node:assert/strict'
import {webPath} from '../src/webPath.ts'

test('Buch, Lernstrecke, Lizenz und Bilder unter einem gemeinsamen Projektpfad',()=>{
 const paths=['/buch/memes.pdf#page=5','/lizenzen.txt','/marke.svg','/bild/m28.webp']
 for(const path of paths){
  assert.equal(webPath(path,'/lagerkoller/'),'/lagerkoller'+path)
  assert.equal(webPath(path,'/'),path)
 }
 for(const route of ['/lernen','/spiel']){
  for(const hash of ['','#mission/7','#lesen/39']){
   assert.equal(webPath(route+hash,'/lagerkoller/'),'/lagerkoller'+route+'/'+hash)
   assert.equal(webPath(route+hash,'/'),route+hash)
  }
 }
 for(const url of ['#feed/7','https://research.wu.ac.at/','//example.org/', 'blob:abc'])
  assert.equal(webPath(url,'/lagerkoller/'),url)
})
