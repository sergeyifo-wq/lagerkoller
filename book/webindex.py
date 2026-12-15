"""The index for the browser reader is derived exclusively from the public edition."""
from core import *
import pymupdf as fitz
from urllib.parse import urlparse
assert web_mode
doc=fitz.open(output/'logistikmanagement.pdf')
night=fitz.open(output/'logistikmanagement-nacht.pdf')
toc=doc.get_toc()
assert len(doc)==len(night)==len(toc)==168 and toc==night.get_toc()
def box(r):return [round(n,3) for n in r]
def line(s):return ' '.join(s.split())
def pages(source):
 records=[]
 for p,(level,label,n) in zip(source,toc):
  assert p.number==n-1
  links=[]
  for a in p.get_links():
   rect=a['from']
   caption=line(p.get_text(clip=rect+(-2,-2,2,2)))
   if a['kind']==fitz.LINK_GOTO:
    dest=a['page']+1
    assert 1<=dest<=168
    title='Seite '+str(dest)+' · '+toc[dest-1][1]
   else:
    dest=a['uri']
    uri=urlparse(dest)
    assert uri.scheme=='https' and uri.hostname in (urlparse(base).hostname,'link.springer.com','research.wu.ac.at')
    if dest.startswith(base+'/'):dest=re.sub(r'^/(lernen|spiel)/(?=#|$)',r'/\1',dest[len(base):])
    title=('Zur Website' if dest.startswith('/') else 'Quelle')+' · '+(caption or str(dest))
   links.append(dict(rect=box(rect),to=dest,title=title))
  fields=[]
  for f in p.widgets():
   assert f.field_value in ('','Off')
   fields.append(dict(rect=box(f.rect),name=f.field_name,label=f.field_label or f.field_name,limit=f.text_maxlen))
  body=line(p.get_text(clip=fitz.Rect(0,0,W,800)))
  records.append(dict(name=label,text=body,links=links,fields=fields,route=page_route(n)))
 return records
info=pages(doc)
other=pages(night)
for i,(day,nightpage) in enumerate(zip(info,other)):
 assert i==0 or day['text']==nightpage['text']
 assert day['fields']==nightpage['fields'] and len(day['links'])==len(nightpage['links'])
 for a,b in zip(day['links'],nightpage['links']):
  assert a['to']==b['to']
  if a['rect']!=b['rect']:a['night']=b['rect']
assert sum(len(p['fields']) for p in info)==187
assert sum(len(p['links']) for p in info)==1228+1+16+64
datafile=data/'buch.json'
datafile.write_text(json.dumps(info,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('Buchindex',datafile.stat().st_size,'Bytes ·',len(info),'Seiten')

from workshop import models
from express import kern,forms1,forms2,spoken
from extras import game
bounds=json.loads((root/'check/web-pdfinfo.json').read_text(encoding='utf-8'))['bounds']
def references(n):
 rows=[]
 for pg,x,y,w,h,t in bounds:
  if pg!=n or x!=43 or y<115 or y>=(675 if n==165 else 638):continue
  if h>=14:rows.append([t,''])
  elif rows:rows[-1][1]=(rows[-1][1]+' '+t).strip()
 return rows
def norm(s):return s.lower().replace('ä','a').replace('ö','o').replace('ü','u')
glossary=sorted([[a,d,l['id']] for l in ls for a,d in l['terms']],key=lambda t:norm(t[0]))
supplement=dict(models=models,kern=kern,forms=[forms1,forms2],spoken=spoken,glossary=glossary,game=game,refs=[references(165),references(166)])
assert all(len(entries)==6 and all(head and body for head,body in entries) for entries in supplement['refs'])
(data/'lesetexte.json').write_text(json.dumps(supplement,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
