import {siteUrl} from './site.tsx'
import moduleFile from 'pdfjs-dist/legacy/build/pdf.min.mjs?url'
import workerFile from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import type {PDFDocumentProxy} from 'pdfjs-dist'
import {bookFile} from './BookShelf.tsx'
import type {BookState} from './store.ts'

type Pdf=typeof import('pdfjs-dist')
export type BookDoc={pdf:PDFDocumentProxy,lib:Pdf}
declare global { interface Window { WL_PDF_FILES?:Record<string,string> } }
const local=location.protocol==='file:'
let runtime:Promise<Pdf>|undefined

function moduleUrl(asset:string){
 if(!asset.startsWith('data:'))return asset
 const data=decode(asset.slice(asset.indexOf(',')+1))
 return URL.createObjectURL(new Blob([data],{type:'text/javascript'}))
}
function decode(s:string){
 const text=atob(s)
 const data=new Uint8Array(text.length)
 for(let i=0;i<text.length;i++)data[i]=text.charCodeAt(i)
 return data
}
async function loadLibrary():Promise<Pdf>{
 const url=moduleUrl(moduleFile)
 const pdf:Pdf=await import(/* @vite-ignore */ url)
 const worker=moduleUrl(workerFile)
 // file: pages have opaque origins. Import the worker library here so PDF.js
 // can render without attempting a cross-origin worker on the local disk.
 if(local)await import(/* @vite-ignore */ worker)
 pdf.GlobalWorkerOptions.workerSrc=worker
 return pdf
}
// The package can also be opened from file://. Browsers block fetch() on
// sibling local files, so the offline build provides an on-demand data script.
async function offlineBytes(name:string){
 if(!window.WL_PDF_FILES?.[name]){
  await new Promise<void>((ok,fail)=>{
   const src=document.createElement('script')
   src.src='.'+name+'.js'
   src.onload=()=>{src.remove();ok()}
   src.onerror=()=>{src.remove();fail(Error('Buchordner fehlt'))}
   document.head.appendChild(src)
  })
 }
 return decode(window.WL_PDF_FILES![name])
}
export async function openBook(dark:boolean,signal:AbortSignal):Promise<BookDoc>{
 const file=bookFile(dark)
 const lib=await (runtime??=loadLibrary().catch(e=>{runtime=undefined;throw e}))
 signal.throwIfAborted()
 const data=local?await offlineBytes(file):await fetch(siteUrl(file),{signal}).then(async r=>{
  if(!r.ok)throw Error('Das Dokument ist nicht verfügbar.')
  return new Uint8Array(await r.arrayBuffer())
 })
 signal.throwIfAborted()
 const task=lib.getDocument({data,useWasm:false,useWorkerFetch:false,enableXfa:false})
 const destroy=()=>{void task.destroy().catch(()=>{})}
 signal.addEventListener('abort',destroy,{once:true})
 const pdf=await task.promise
 if(pdf.numPages!==168){destroy();throw Error('Unvollständige Ausgabe')}
 return {pdf,lib}
}
export async function saveBook(pdf:PDFDocumentProxy,fields:BookState['fields'],dark:boolean){
 const map=await pdf.getFieldObjects()
 if(!map)throw Error('Die Felder fehlen.')
 let count=0
 for(const [name,widgets] of map){
  const value=fields[name]
  for(const field of widgets){
   const {id} = field as {id:string}
   if(!id)continue
   const stored=pdf.annotationStorage
   stored.remove(id)
   if(value!==undefined&&value!==''&&value!==false){
    stored.setValue(id,{value})
    count++
   }
  }
 }
 if(!count)throw Error('Keine Einträge.')
 const bytes=await pdf.saveDocument()
 const target=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 const download=document.createElement('a')
 download.href=target
 download.download='Lagerkoller-Meine-Antworten'+(dark?'-Nacht':'')+'.pdf'
 document.body.appendChild(download)
 download.click()
 download.remove()
 window.setTimeout(()=>URL.revokeObjectURL(target),60000)
}
