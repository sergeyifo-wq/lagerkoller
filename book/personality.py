from core import *
memos=read('memes.json')
heroes=[1,6,12,16,19,24,28,32,33,38,43,45,52,53,57,64]
charcoal='#141419'
lime='#ccfa4b'
purple='#bda3ff'
snow='#f8f7f2'
solid='#24242b'
violet='#673abb'
def bars(b,x,y,n=3,f=lime,h=11):
 for k in range(n):
  t=x+k*h*.72
  b.path([(t,y+h),(t+.33*h,y),(t+.79*h,y),(t+.46*h,y+h)],f)
def coverart(b,kind):
 isbook=kind=='book'
 labels={
 'book':('Selbstlernbuch','Lagerkoller · Das Selbstlernbuch','poster','Ein Kipferl mehr.','Was kann schon schiefgehen?','16 Kapitel     /     112 Aufgaben mit Lösungen     /     2 Probeklausuren'),
 'memes':('Meme-Deck','Lagerkoller · Das Meme-Deck','m43','Die Kuh hat Cash.','Kannst du auch erklären, warum?','64 Bildfragen     /     Lösungen und Eselsbrücken     /     16 Kapitel'),
 'cards':('Lernkarten','Lagerkoller · Die Lernkarten','m45','Kurier mit Flügeln.','Und wer organisiert den Versand?','96 Fälle     /     Ausschneiden und falten     /     Allein oder zu zweit')}
 label,heading,picture,slogan,hook,fine=labels[kind]
 b.start(heading,clean=True,page=1)
 bg=charcoal if night_mode else (snow if isbook else (purple if kind=='memes' else lime))
 title=lime if night_mode else charcoal
 pill=purple if night_mode or kind=='cards' else lime
 hi=purple if night_mode else (violet if isbook else charcoal)
 b.rect(0,0,W,H,bg)
 bars(b,30,30,3,hi,13)
 b.text('LOGISTIKMANAGEMENT',67,29,MN,14,hi,'l',296,1.3)
 b.rect(W-199,20,168,34,pill,9)
 b.text((label+('   /   Nacht' if night_mode else '')).upper(),W-115,30,MN,12,charcoal,'c',149,.62)
 txt='LAGERKOLLER'
 sz=(W-52)/width(txt,A,1)
 b.text(txt,W/2,80,A,sz,title,'c')
 b.image(picture,0,205,W,440,(.49,.47))
 b.rect(0,642,W,H-642,charcoal)
 b.rect(0,642,W,8,pill)
 for i in range(43):
  x=14*i
  b.path([(x,650),(x+5,642),(x+11,642),(x+6,650)],charcoal)
 b.text(slogan.upper(),30,676,A,38,lime,'l',W-61)
 b.text(hook,31,725,S,25,snow,'l',W-64)
 b.line(32,773,W-32,773,'#4e4d59',1)
 b.text(fine,33,791,B,13,snow,'l',W-62)
 b.internal(3 if isbook else 2,0,0,W,H)
from fontTools.pens.basePen import BasePen
class Outline(BasePen):
 def __init__(self,glyphs,path):
  super().__init__(glyphs)
  self.p=path
 def _moveTo(self,p):self.p.moveTo(*p)
 def _lineTo(self,p):self.p.lineTo(*p)
 def _curveToOne(self,a,b,c):self.p.curveTo(*a,*b,*c)
 def _closePath(self):self.p.close()
@functools.lru_cache(None)
def faceof(face):
 font=Inspect(fonts[face])
 return font.getGlyphSet(),font.getBestCmap(),font['head'].unitsPerEm
def memeart(b,m,x,y,w,h,r=8):
 b.image('m'+str(m['id']),x,y,w,h,(.5,.49),r)
 for j,label in enumerate([m['top'],m['bottom']]):
  sz=min(w*.092,w*.90/width(label,A,1))
  height=.86*sz
  top=y+w*.034 if not j else y+h-height-w*.034
  left=x+(w-width(label,A,sz))*.5
  c=b.c
  c.saveState();c.setLineJoin(1);c.setLineWidth(sz*.122)
  c.setFillColor(colors.white);c.setStrokeColor(colors.HexColor('#0d0d0d'))
  # Outline the type as paths so the caption remains searchable just once.
  c.saveState();c.translate(left,H-top-height)
  for face,t in parts(label,A):
   glyphs,cmap,units=faceof(face)
   scale=sz/units
   c.saveState();c.scale(scale,scale);c.setLineWidth(units*.108)
   for ch in t:
    glyph=glyphs[cmap[ord(ch)]]
    if not ch.isspace():
     contour=c.beginPath()
     glyph.draw(Outline(glyphs,contour))
     c.drawPath(contour,stroke=1,fill=0)
    c.translate(width(ch,face,units),0)
   c.restoreState()
   c.translate(width(t,face,sz),0)
  c.restoreState()
  obj=c.beginText(left,H-top-height);obj.setTextRenderMode(0)
  for face,t in parts(label,A):
   obj.setFont(face,sz);obj.textOut(t)
  c.drawText(obj);c.restoreState()
 b.url(base+'/lernen#feed/'+str(m['id']),x,y,w,h)
