import sharp from "sharp"
import {fileURLToPath} from 'node:url'
import {readFileSync,statSync} from "node:fs"
import assert from "node:assert/strict"
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
for(const key of ['tag','nacht','memes','karten']){
 await sharp('../check/webbilder/'+key+'.png').webp({quality:90}).toFile('public/bild/buch-'+key+'.webp')
}
const book=JSON.parse(readFileSync('src/content/buch.json','utf8'))
assert.equal(book.length,168)
for(let id=1;id<=64;id++){
 const n=5+Math.floor((id-1)/4)*8+(id-1)%4+1
 assert(book[n-1].links.some(x=>x.to==='/lernen#feed/'+id))
}
for(const name of ['logistikmanagement','logistikmanagement-nacht','memes','lernkarten'])assert(statSync('public/buch/'+name+'.pdf').size>100000)
console.log("Alle 64 Meme-Links im Buch sind vorhanden.")
