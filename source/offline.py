"""Build the portable study kit using only the Python standard library."""
from pathlib import Path
import csv, io, json, zipfile, random

root=Path(__file__).resolve().parents[1]
src=root/'source'
app=root/'app'
def content(key):
 return json.loads((app/'src/content'/f'{key}.json').read_text('utf-8-sig'))
def tsv(rows,n):
 assert len(rows)==n and len({r[0] for r in rows})==n
 s=io.StringIO(newline='')
 w=csv.writer(s,delimiter='\t',lineterminator='\n',quoting=csv.QUOTE_MINIMAL)
 for front,back,tag in rows:
  cells=[' '.join(t.strip().split()) for t in (front,back,tag)]
  assert all(t and not t.startswith('#') for t in cells)
  w.writerow(cells)
 data=s.getvalue()
 assert len(list(csv.reader(io.StringIO(data),delimiter='\t')))==n
 assert all(len(line)==3 for line in csv.reader(io.StringIO(data),delimiter='\t'))
 return data.encode('utf8')
def extra():
 def tag(ch,key):return f'Lagerkoller::Kapitel_{ch:02} Lagerkoller::{key}'
 terms=[]
 for ch in range(1,17):
  for key,explain in content(f'{ch:02}')['terms']:
   terms.append((key,explain,tag(ch,'Begriffe')))
 memes=[(f"Bildfrage {v['id']:02} · {v['q']}",f"{v['options'][v['key']]} — {v['explain']}  {v['joke']}",tag(v['ch'],'Memes')) for v in content('memes')]
 train=[]
 for item in content('questions'):
  a=item['a']
  q=item['id']+' · '+item['q']
  if item['kind']=='mc':
   opts=item['options'][:]
   random.Random('Lagerkoller-'+item['id']).shuffle(opts)
   q+='  '+'  /  '.join(f'{chr(65+i)}) {option}' for i,option in enumerate(opts))
   right=item['options'][0]
   a=f'{chr(65+opts.index(right))}) {right} — {a}'
  train.append((q,a,tag(item['ch'],{'mc':'Auswahl','num':'Rechnen','open':'Offene_Fragen'}[item['kind']])))
 return {'96-Begriffe.tsv':tsv(terms,96),'64-Bildfragen.tsv':tsv(memes,64),'288-Uebungen.tsv':tsv(train,288)}
books={
 'logistikmanagement.pdf':'Lagerkoller-Logistikmanagement.pdf',
 'logistikmanagement-nacht.pdf':'Lagerkoller-Logistikmanagement-Nacht.pdf',
 'memes.pdf':'Lagerkoller-Meme-Deck.pdf',
 'lernkarten.pdf':'Lagerkoller-Lernkarten.pdf'}
def package():
 cards=extra()
 html='Lagerkoller-offline.html'
 orig=app/'offline'/html
 assert orig.stat().st_size>24000000
 for name in books:
  assert (app/'public/buch'/name).read_bytes()==(app/'dist/buch'/name).read_bytes()
 zipname=app/'dist/Lagerkoller-Offline.zip'
 with zipfile.ZipFile(zipname,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:
  z.write(orig,html)
  z.write(src/'LIESMICH.txt','LIESMICH.txt')
  z.write(app/'public/lizenzen.txt','Lizenzen.txt')
  for name,filename in books.items():z.write(app/'public/buch'/name,'PDF/'+filename)
  for file,data in cards.items():z.writestr('Kartenimport/'+file,data)
 with zipfile.ZipFile(zipname) as z:
  assert z.testzip() is None
  assert len(z.namelist())==10
  assert z.read(html)==orig.read_bytes()
  for name,filename in books.items():
   assert z.read('PDF/'+filename)==(app/'public/buch'/name).read_bytes()
 print('ZIP geprüft, 448 Karten und vier Dokumente.')
if __name__=='__main__':package()
