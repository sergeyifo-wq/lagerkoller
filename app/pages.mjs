// Real entry points preserve the hash when a reader follows a link from a PDF.
import {mkdirSync,writeFileSync,readFileSync,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const html=readFileSync('dist/index.html','utf8')
assert.ok(html.includes('src="/lagerkoller/assets/'))
assert.ok(html.includes('href="/lagerkoller/marke.svg"'))
for (const name of ['lernen','spiel']) {
  mkdirSync('dist/'+name,{recursive:true})
  copyFileSync('dist/index.html','dist/'+name+'/index.html')
}
writeFileSync('dist/.nojekyll','')
