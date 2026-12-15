// Build an entirely self-contained app for file://. The deployed routes and
// the component source stay unchanged. Artwork and fonts live in the file.
import {build} from 'vite'
import {readFileSync, readdirSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('.',import.meta.url))
const outputFolder=resolve(root,'offline')
const asData=(file,type)=>'data:'+type+';base64,'+readFileSync(join(root,'public',file)).toString('base64')
const icon=asData('marke.svg','image/svg+xml')
const pictures={'/marke.svg':icon}
for(const file of readdirSync(join(root,'public/bild')).filter(f=>f.endsWith('.webp'))){
  pictures['/bild/'+file]=asData('bild/'+file,'image/webp')
}
const result=await build({
  configFile:false,root,publicDir:false,esbuild:{jsx:'automatic'},
  build:{write:false,assetsInlineLimit:10000000,modulePreload:false,sourcemap:false,cssCodeSplit:false,
    rollupOptions:{input:join(root,'src/main.tsx'),output:{inlineDynamicImports:true,format:'iife',name:'Lagerkoller'}}}
})
const {output}=Array.isArray(result)?result[0]:result
const chunks=output.filter(it=>it.type==='chunk')
const css=output.filter(it=>it.type==='asset'&&it.fileName.endsWith('.css')).map(it=>String(it.source)).join('\n')
if(chunks.length!==1||!css.includes('data:font')||/url\(["']?\/assets\//.test(css))throw new Error('Die Offline-Datei ist unvollständig.')
const js=chunks[0].code.replace(/<\/script/gi,'<\\/script')
const embedded={}
for(const name of ['logistikmanagement.pdf','logistikmanagement-nacht.pdf','lernkarten.pdf','memes.pdf']){
 embedded['/buch/'+name]=readFileSync(join(root,'public/buch',name)).toString('base64')
}
const documents='window.WL_PDF_FILES='+JSON.stringify(embedded)+';window.WL_LEGAL='+JSON.stringify(readFileSync(join(root,'public/lizenzen.txt')).toString('base64'))+';'+`
{
 const known=Object.create(null)
 window.WL_ASSET=(h)=>{
  const at=h.indexOf('#'),key=at<0?h:h.slice(0,at)
  if(!known[key]){
   const isPdf=key.endsWith('.pdf')
   const encoded=isPdf?window.WL_PDF_FILES[key]:window.WL_LEGAL
   if(!encoded)return '.'+h
   const raw=atob(encoded),b=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i)
   known[key]=URL.createObjectURL(new Blob([b],{type:isPdf?'application/pdf':'text/plain;charset=utf-8'}))
  }
  return known[key]+(at<0?'':h.slice(at))
 }
}
`
const html=readFileSync(join(root,'index.html'),'utf8')
  .replace('/marke.svg',icon)
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="/src/main.tsx"></script>',()=>'<script>'+documents+'globalThis.WL_ART='+JSON.stringify(pictures)+'</script><script>'+js+'</script>')
mkdirSync(outputFolder,{recursive:true})
writeFileSync(join(outputFolder,'Lagerkoller-offline.html'),html)
copyFileSync(join(root,'public/lizenzen.txt'),join(outputFolder,'Lizenzen.txt'))
mkdirSync(join(outputFolder,'buch'),{recursive:true})
for(const name of ['logistikmanagement.pdf','logistikmanagement-nacht.pdf','lernkarten.pdf','memes.pdf']){
 const source=join(root,'public/buch',name)
 copyFileSync(source,join(outputFolder,'buch',name))

}
console.log('Lagerkoller '+Object.keys(pictures).length+' Bilddateien, '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB. Fertig.')
