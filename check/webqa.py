from pathlib import Path
import cv2,numpy as np,pymupdf as fitz,json,math,sys,itertools,collections
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).parent
dark='nacht' in sys.argv
doc=fitz.open(root.parent/'app/public/buch'/('logistikmanagement-nacht.pdf' if dark else 'logistikmanagement.pdf'))
info=json.loads((root/('web-nightinfo.json' if dark else 'web-pdfinfo.json')).read_text(encoding="utf-8"))
kind='nacht' if dark else 'tag'
if 'cards' in sys.argv or 'memes' in sys.argv:
 kind='karten' if 'cards' in sys.argv else 'meme'
 doc=fitz.open(root.parent/'app/public/buch'/('lernkarten.pdf' if kind=='karten' else 'memes.pdf'))
 info=json.loads((root/f'web-{kind}info.json').read_text('utf8'))
 info['targets']=info['links']
assert len(doc)==dict(tag=168,nacht=168,meme=66,karten=18)[kind]
print(kind,doc.name,flush=True)

issues=[];tot=collections.Counter()
by=collections.defaultdict(list)
for n,x,y,w,h,t in info['bounds']:by[n].append((x,y,w,h,t))
for n,boxes in by.items():
 for (x,y,w,h,t),(X,Y,W,H,T) in itertools.combinations(boxes,2):
  dx=min(x+w,X+W)-max(x,X);dy=min(y+h,Y+H)-max(y,Y)
  if dx>1.3 and dy>1.75 and min(dx*dy/(w*h),dx*dy/(W*H))>=0:

   issues.append(('overlap',n,t,T,round(dx,2),round(dy,2)))
print('Potential overlaps',len(issues),issues[:4],flush=True)
qrresults=[];detector=cv2.QRCodeDetector()
for n,expected,x,y,size in info['qrs']:
 ok=False;values=[]
 for scale in [4.5,6.1,8]:
  clip=fitz.Rect(x-1,y-1,x+size+1,y+size+1)
  pix=doc[n-1].get_pixmap(matrix=fitz.Matrix(scale,scale),clip=clip,colorspace=fitz.csGRAY)
  data=np.frombuffer(pix.samples,dtype=np.uint8).reshape((pix.height,pix.width))
  value,_,_=detector.detectAndDecode(data)
  values.append(value)
  if value==expected:ok=True;break
 if not ok:issues.append(('qr',n,expected,values))
 qrresults.append([expected,ok])
print('QR decode',sum(1 for x,q in qrresults if q),len(qrresults),flush=True)
root=root/('web-'+kind)
root.mkdir(exist_ok=True)
content=(root/'pages');content.mkdir(exist_ok=True)
borders=[]
actualTargets=[];actualUrls=[]
for j,p in enumerate(doc):
 n=j+1
 text=p.get_text()
 if len(text)<(90 if n==1 else 320 if kind in ["meme","karten"] else 600):issues.append(('short',n,len(text)))
 if '\ufffd' in text or '\u0000' in text:issues.append(('bad character',n))
 if kind in ("nacht","tag") and n!=1 and str(n).zfill(3) not in text:issues.append(('folio',n))
 for a in p.get_links():
  link_type=a.get('kind');tot[link_type]+=1
  if link_type==fitz.LINK_GOTO:actualTargets.append((n,a['page']+1))
  elif link_type==fitz.LINK_URI:actualUrls.append((n,a['uri']))
  else:issues.append(('kind',n,link_type))
  if not p.rect.contains(a['from']):issues.append(('linkbounds',n,a['from']))
 for x,y,X,Y,t,*_ in p.get_text('words'):
  if x<0 or y<0 or X>p.rect.width+.5 or Y>p.rect.height+.5:issues.append(('offpage',n,t))
 if 'quick' not in sys.argv:
  pix=p.get_pixmap(matrix=fitz.Matrix(1.38,1.38),alpha=False)
  pix.save(content/f'page-{n:03}.png')
  if n%42==0:print('rendered',n,flush=True)
for category,actual,k in [('links',actualTargets,'targets'),('uri',actualUrls,'urls')]:
 expected=collections.Counter(map(tuple,info[k]))
 real=collections.Counter(actual)
 if expected!=real:issues.append((category,'missing',list((expected-real).items())[:12],'extras',list((real-expected).items())[:12]))
widgets=[]
for i,p in enumerate(doc):
 for widget in p.widgets():
  widgets.append(widget.field_name)
  for x,y,w,h,t in by[i+1]:
   r=fitz.Rect(x,y,x+w,y+h)
   if (widget.rect&r).get_area()>1:issues.append(('overlap: field',i+1,widget.field_name,t))
assert len(widgets)==dict(tag=187,nacht=187,meme=64,karten=0)[kind],len(widgets)
assert len(set(widgets))==len(widgets)
print('Widgets',len(widgets),'TOC',len(doc.get_toc()),'Links',tot,flush=True)
print('All issues',len(issues))
(root/'pdfissues.txt').write_text('\n'.join(str(t) for t in issues),encoding='utf-8')
(root/'qrscan.json').write_text(json.dumps(qrresults,ensure_ascii=False),encoding='utf-8')
print(issues[:6])
if 'quick' not in sys.argv:
 f=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',14)
 for sheet in range(math.ceil(len(doc)/12)):
  grid=Image.new('RGB',(4*191,3*287),'#d0d5d4')
  draw=ImageDraw.Draw(grid)
  for k in range(12):
   n=1+sheet*12+k
   if n>len(doc):break
   im=Image.open(content/f'page-{n:03}.png')
   im.thumbnail((183,259),Image.Resampling.LANCZOS)
   x=4+(k%4)*191;y=5+(k//4)*287
   grid.paste(im,(x,y))
   draw.text((x+76,y+262),str(n),font=f,fill='#172e3c')
  grid.save(root/f'proof{sheet+1:02}.jpg',quality=92,optimize=True)
 print('Contact sheets created')
