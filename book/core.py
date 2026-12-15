from pathlib import Path
import json,math,re,functools,sys
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.graphics.barcode import qrencoder as qr
from reportlab.lib.utils import ImageReader
from fontTools.ttLib import TTFont as Inspect
root=Path(__file__).resolve().parents[1]
art=root/'art'
output=root/'build'
data=root/'app/src/content'
read=lambda f:json.loads((data/str(f)).read_text(encoding="utf-8-sig"))
ls=[read(f'{i:02}.json') for i in range(1,17)]
qs=read('questions.json')
exams=read('exams.json')
base='https://sergeyifo-wq.github.io/lagerkoller'
def site_url(url):
 # Static Pages uses a directory for each of the two entry points.
 if url.startswith(base+'/'):
  return base+re.sub(r'^/(lernen|spiel)(?=#|$)',r'/\1/',url[len(base):])
 return url
chapters=['Karlsplatz','Stadtpark','Favoriten','Margareten','Schottentor','Westbahnhof','Neubau','Ottakring','Freudenau','Landstraße','Innere Stadt','Praterstern','Donauinsel','Donaustadt','Floridsdorf','Kahlenberg']
groups=['Grundlagen','Vom Prozess zur Kette','Logistik & Strategie','Netze & Beschaffung']
W,H=A4
M=43
U=W-2*M
N=168
ink='#18171f'; dark='#111014';teal='#37631b';red='#6636bd';gold='#ccfa4b';cream='#fff0cc';paper='#fffefa';white='#ffffff';muted='#524f5e';line='#d6d4df';pale='#f2f1f5';mint='#eef7de';rose='#f0e9ff';orange='#99451c';blue='#275c97';slate='#eaf2fe'
palette=[red,teal,blue,orange]
tints=[rose,mint,slate,cream]
G='DMSans';B='DMBold';S='SpaceGrotesk';F=S;A='Anton';MN='SpaceMono';D='Barlow';X='Segoe';Z='Symbol'
fonts={G:art/'dm-sans400.ttf',B:art/'dm-sans700.ttf',S:art/'space-grotesk.ttf',A:art/'anton.ttf',MN:art/'space-mono.ttf',D:art/'barlow-condensed700.ttf',X:Path('C:/Windows/Fonts/segoeui.ttf'),Z:Path('C:/Windows/Fonts/seguisym.ttf')}
coverage={}
for k,p in fonts.items():
 coverage[k]=set(Inspect(p).getBestCmap())
 pm.registerFont(TTFont(k,str(p)))
@functools.lru_cache(maxsize=60000)
def parts(s,font):
 a=[]
 for c in s:
  f=next((k for k in [font,X,Z] if ord(c) in coverage[k]),None)
  if not f:raise ValueError(('unsupported',c,hex(ord(c))))
  if a and a[-1][0]==f:a[-1][1]+=c
  else:a.append([f,c])
 return a
@functools.lru_cache(maxsize=80000)
def width(s,font,size):
 return sum(pm.stringWidth(t,f,size) for f,t in parts(str(s),font))
def clean(s):
 s=str(s).strip()
 s=re.sub(r'(?<=\d) (?=(?:%|€|kg|km|l|t|km²|m²|h|tkm|Tsd\.|Stk\.|min)(?![a-zA-Z]))','\u00a0',s)
 s=s.replace('z. B.','z.\u00a0B.').replace('Mio. €','Mio.\u00a0€').replace('Tsd. €','Tsd.\u00a0€')
 return s
@functools.lru_cache(maxsize=45000)
def wrap(s,w,font=G,size=11):
 result=[]
 for para in clean(s).split('\n'):
  line=''
  for word in para.split(' '):
   seg=line+' '+word if line else word
   if width(seg,font,size)<=w+.01:line=seg;continue
   if line:result.append(line)
   while width(word,font,size)>w+.01:
    cuts={'Prozessmanagement':7,'Logistikmanagement':8,'Netzwerkgestaltung':8,'Marktleistungsanteil':14,'Wirtschaftlichkeit':11,'Standardbedarf':8,'Kundenauftragsentkopplungspunkt':14}
    n=len(word)-1
    if word in cuts:n=cuts[word]
    while n>1 and width(word[:n]+'-',font,size)>w:n-=1
    if n<2: raise ValueError(('Box too small',w,word))
    result.append(word[:n]+'-')
    word=word[n:]
   line=word
  if line:result.append(line)
 if len(result)>1 and width(result[-1],font,size)<w*.19:
  prev=result[-2].split(' ')
  if len(prev)>3 and width(prev[-1]+' '+result[-1],font,size)<w*.94:
   result[-1]=prev[-1]+' '+result[-1];result[-2]=' '.join(prev[:-1])
 return result
def th(s,w,font=G,size=11,lh=1.36):
 return len(wrap(str(s),w,font,size))*lh*size
def fit(s,w,h,font=G,size=11,lh=1.36,minimum=8.5):
 while size>=minimum-.001:
  if th(s,w,font,size,lh)<=h+.01:return size
  size=round(size-.15,2)
 raise ValueError(('will not fit',s,w,h,font,size,lh))
def best(maxsize,minsize,calc,budget):
 sz=maxsize
 while sz>=minsize-.001:
  if calc(sz)<=budget+.05:return sz
  sz=round(sz-.1,2)
 raise ValueError(('text overflow',current,sz+0.1,calc(sz+.1),budget))
night_mode='nacht' in sys.argv
web_mode=True
if web_mode:
 from reportlab import rl_config
 rl_config.useA85=0
 rl_config.invariant=1
 output=root/'app/public/buch'
 output.mkdir(exist_ok=True,parents=True)
def page_route(n):
 if 5<=n<=132:
  l,pg=divmod(n-5,8)
  return f'/lernen#kapitel/{l+1}/{pg}' if pg<6 else f'/lernen#training/{l+1}'
 if 133<=n<=140:return '/lernen#labor/'+str([3,4,5,6,7,13,15,16][n-133])
 if 141<=n<=144:return '/lernen#express'
 if 145<=n<=156:return '/lernen#pruefung'
 if 157<=n<=164:return '/lernen#glossar'
 if n in (165,166):return '/lernen#hinweise'
 if n==167:return '/spiel'
 if n==168:return '/lernen#stand'
 return '/lernen#buch'
foreground={};background={}
if night_mode:
 from night import inks
 foreground,background=inks(ink,dark,teal,red,gold,cream,paper,white,muted,line,pale,mint,rose,orange,blue,slate)
def col(c):return colors.HexColor(foreground.get(c,c))
def area(c):return colors.HexColor(background.get(c,c))
def chapterpage(i):return 5+8*(i-1)
def sec(i):return (i-1)//4
def wrapnum(n):return str(n).zfill(2)
@functools.lru_cache(None)
def image_asset(name):return ImageReader(str((root/'check/webbilder' if web_mode else art)/(name+'.jpg')))
@functools.lru_cache(None)
def qrmatrix(value):
 q=qr.QRCode(None,qr.QRErrorCorrectLevel.M)
 q.addData(value)
 # Mask 4 on the codes that had unreliable detection at some print sizes.
 if value in {base+'/lernen/#'+r for r in ('training/5','training/7','karten','kapitel/9')}:
  q.version=q.calculate_version()
  q.makeImpl(False,4)
 else:q.make()
 return [[q.isDark(r,c) for c in range(q.getModuleCount())] for r in range(q.getModuleCount())]
current=0
class Book:
 def __init__(self,path):
  self.c=canvas.Canvas(str(path),pagesize=A4,pageCompression=1)
  self.c.setTitle('Lagerkoller · Grundlagen des Logistikmanagements'+(' · Nacht' if night_mode else '')+(' · Webausgabe' if web_mode else ''))
  self.c.setSubject('Selbstlernbuch mit Wiener Fallbeispielen, Rechenwerkstatt, Cram-Modus und zwei Probeklausuren')
  self.c.setAuthor('')
  self.c.setCreator('Lagerkoller')
  self.n=0;self.targets=[];self.bounds=[];self.qrs=[];self.layout=[];self.urls=[];self.labels=[];self.metrics=[];self.linktxt=[]
 def fill(self,c):self.c.setFillColor(col(c))
 def rect(self,x,y,w,h,fill=None,r=0,stroke=None,sw=.8):
  if w<0 or h<0:raise ValueError((self.n,x,y,w,h))
  if fill:self.c.setFillColor(col(fill) if min(w,h)<=5 and fill in palette else area(fill))
  if stroke:self.c.setStrokeColor(col(stroke));self.c.setLineWidth(sw)
  if r:self.c.roundRect(x,H-y-h,w,h,min(r,h/2,w/2),fill=int(bool(fill)),stroke=int(bool(stroke)))
  else:self.c.rect(x,H-y-h,w,h,fill=int(bool(fill)),stroke=int(bool(stroke)))
 def line(self,x,y,x2,y2,c=line,sw=.8,dash=None):
  self.c.setStrokeColor(col(c));self.c.setLineWidth(sw)
  if dash:self.c.setDash(dash)
  self.c.line(x,H-y,x2,H-y2)
  if dash:self.c.setDash([])
 def path(self,pts,fill=None,stroke=None,sw=1,close=True):
  p=self.c.beginPath();p.moveTo(pts[0][0],H-pts[0][1])
  for x,y in pts[1:]:p.lineTo(x,H-y)
  if close:p.close()
  if fill:self.c.setFillColor(col(fill) if len(pts)==3 else area(fill))
  if stroke:self.c.setStrokeColor(col(stroke));self.c.setLineWidth(sw)
  self.c.drawPath(p,stroke=int(bool(stroke)),fill=int(bool(fill)))
 def dot(self,x,y,r,fill=ink,stroke=None,sw=1):
  self.c.setFillColor(area(fill))
  if stroke:self.c.setStrokeColor(col(stroke));self.c.setLineWidth(sw)
  self.c.circle(x,H-y,r,fill=1,stroke=int(bool(stroke)))
 def arrow(self,x,y,xx,yy,c=teal,sw=1.5,head=5):
  a=math.atan2(yy-y,xx-x)
  self.line(x,y,xx-(head*.8)*math.cos(a),yy-(head*.8)*math.sin(a),c,sw)
  self.path([(xx,yy),(xx-head*math.cos(a-.52),yy-head*math.sin(a-.52)),(xx-head*math.cos(a+.52),yy-head*math.sin(a+.52))],c)
 def image(self,name,x,y,w,h,position=(.5,.5),radius=0):
  a=image_asset('poster-nacht' if night_mode and name=='poster' and (art/'poster-nacht.jpg').is_file() else name);iw,ih=a.getSize();scale=max(w/iw,h/ih)
  iw*=scale;ih*=scale
  self.c.saveState()
  path=self.c.beginPath()
  if radius:path.roundRect(x,H-y-h,w,h,radius)
  else:path.rect(x,H-y-h,w,h)
  self.c.clipPath(path,stroke=0,fill=0)
  self.c.drawImage(a,x-(iw-w)*position[0],H-y-ih+(ih-h)*position[1],iw,ih)
  self.c.restoreState()
 def text(self,s,x,y,font=G,size=11,c=ink,align='l',mw=None,track=0):
  s=str(s);meas=width(s,font,size)+max(0,len(s)-1)*track
  if mw is not None and meas>mw+.01:
   size=size*(mw-max(0,len(s)-1)*track)/width(s,font,size)
   meas=mw
  if size<6.95:raise ValueError(('tiny',self.n,s,size))
  if align=='c':x-=meas/2
  if align=='r':x-=meas
  if x<-.5 or x+meas>W+.5 or y<0 or y+size>H:raise ValueError(('offpage',self.n,s,x,y,meas,size))
  bline=y+size*(.84 if font!=D else .8)
  self.bounds.append([self.n,round(x,2),round(y,2),round(meas,2),round(size,2),s])
  self.fill(c)
  obj=self.c.beginText(x,H-bline)
  if track:obj.setCharSpace(track)
  for f,t in parts(s,font):
   obj.setFont(f,size);obj.textOut(t)
  if track:obj.setCharSpace(0)
  self.c.drawText(obj)
  return y+size
 def para(self,s,x,y,w,font=G,size=11,c=ink,lh=1.36,align='l',limit=None):
  lines=wrap(str(s),w,font,size)
  end=y+len(lines)*lh*size
  if limit is not None and end>limit+.5:raise ValueError(('overflow',self.n,round(end,1),round(limit,1),str(s)[:90]))
  for tx in lines:
   self.text(tx,x+({'l':0,'r':w,'c':w/2}[align]),y,font,size,c,align)
   y+=lh*size
  return end
 def boxtext(self,s,x,y,w,h,font=G,size=11,c=ink,lh=1.34,align='l',valign='c',minimum=8.5):
  sz=fit(str(s),w,h,font,size,lh,minimum)
  txh=th(str(s),w,font,sz,lh)
  return self.para(s,x,y+(h-txh)*{'t':0,'c':.5,'b':1}[valign],w,font,sz,c,lh,align)
 def sign(self,s,x,y,c=red,size=11,mw=None,align='l',track=.95):
  self.text(str(s).upper(),x,y,D,size,c,align,mw,track)
 def label(self,s,x,y,w,h,fill=ink,fg=paper,size=10,font=B,r=5):
  self.rect(x,y,w,h,fill,r)
  self.text(s,x+w/2,y+(h-size)/2-.2,font,size,fg,'c',w-9)
 def num(self,s,x,y,r=12,fill=teal,c=white,sz=13):
  self.dot(x,y,r,fill)
  self.text(s,x,y-sz*.5,D,sz,c,'c',r*1.6)
 def internal(self,page,x,y,w,h):
  assert 1<=page<=N
  self.targets.append((self.n,page))
  self.c.linkRect('',f'page{page}',(x,H-y-h,x+w,H-y),relative=0,thickness=0)
 def field(self,key,description,x,y,w,h,maxcount=76,size=9.5,bg=paper):
  self.c.acroForm.textfield(name=key,tooltip=description,x=x,y=H-y-h,width=w,height=h,fontSize=size,fontName='Helvetica',textColor=col(ink),borderColor=col('#acbdb4'),fillColor=area(bg),borderWidth=.55,borderStyle='underlined',fieldFlags='',maxlen=maxcount)
 def url(self,value,x,y,w,h):
  value=site_url(value)
  self.urls.append((self.n,value))
  self.c.linkURL(value,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
 def qr(self,path,x,y,size):
  value=site_url(path if path.startswith('https') else base+path)
  mat=qrmatrix(value);step=size/(len(mat)+8)
  self.rect(x,y,size,size,'#fefefe' if night_mode else white,2)
  self.fill(dark)
  p=self.c.beginPath()
  for r,row in enumerate(mat):
   a=0
   while a<len(row):
    if not row[a]:a+=1;continue
    j=a+1
    while j<len(row) and row[j]:j+=1
    p.rect(x+(4+a)*step,H-y-(r+5)*step,(j-a)*step+.02,step+.02);a=j
  self.c.drawPath(p,stroke=0,fill=1)
  self.qrs.append([self.n,value,x,y,size])
  self.url(value,x,y,size,size)
 def stripe(self,x,y,w,c=red,h=6):
  self.rect(x,y,w,h,c)
  for i in range(int(w/15)):
   l=x+15*i
   self.path([(l,y+h),(l+4,y),(l+10,y),(l+6,y+h)],cream)
 def start(self,label=None,level=0,tag='',name='',accent=teal,section='',clean=False,page=None):
  global current
  if self.n:self.c.showPage()
  self.n+=1;current=self.n
  if page is not None:assert self.n==page,(self.n,page,label)
  self.labels.append(label or name or tag)
  self.c.bookmarkPage(f'page{self.n}')
  if label:self.c.addOutlineEntry(label,f'page{self.n}',level=level,closed=level==0)
  self.rect(0,0,W,H,paper)
  if clean:return
  self.rect(0,0,W,4,accent)
  self.sign(tag or 'Lagerkoller',M,24,accent,10.5,217)
  self.text(name,W-M,24,B,9,muted,'r',268)
  self.line(M,44,W-M,44,line,.7)
  self.line(M,801,W-M,801,line,.7)
  self.text('LAGERKOLLER',M,808,A,11,ink)
  self.text('Inhalt',M+86,810,B,9,teal)
  self.internal(3,M-5,804,127,24)
  self.text('Cram',M+135,810,B,9,teal)
  self.internal(141,M+126,804,53,24)
  self.text('Glossar',M+192,810,B,9,teal)
  self.internal(157,M+184,804,58,24)
  if web_mode:
   self.text('Online  →',M+254,810,B,9,teal)
   self.url(base+page_route(self.n),M+246,804,62,24)
  self.sign(section,W-M-43,809,muted,9.3,153,'r',.72)
  self.text(f'{self.n:03}',W-M,807,D,13,accent,'r')
 def cap(self,small,title,maxwidth=U,y=64,accent=red,maxsize=31,available=66):
  self.sign(small,M,y,accent,11.8,maxwidth)
  y+=20
  s=fit(title,maxwidth,available,F,maxsize,1.08,23)
  return self.para(title,M,y,maxwidth,F,s,ink,1.08)
 def finish(self):
  assert self.n==N,self.n
  self.c.showPage();self.c.save()
  folder=root/'check'
  (folder/(('web-' if web_mode else '')+('nightinfo.json' if night_mode else 'pdfinfo.json'))).write_text(json.dumps(dict(bounds=self.bounds,targets=self.targets,qrs=self.qrs,urls=self.urls,labels=self.labels,layout=self.layout,metrics=self.metrics),ensure_ascii=False),encoding='utf-8')
  print(f'{self.n} pages • {len(self.targets)} internal links • {len(self.urls)} URLs • {len(self.qrs)} QRs')
