"""Lagerkoller. The printable deck works even without a network connection."""
from personality import *
def overview(b):
 b.start('Deck und Fortschritt',clean=True)
 b.rect(0,0,W,162,charcoal)
 bars(b,M,29,3,lime)
 b.text('DAS MEME-DECK',M+33,28,MN,12,purple,track=.9)
 b.text('SO BLEIBT’S HÄNGEN',M,60,A,38,lime,mw=U)
 b.para('Decke den unteren Teil ab. Wähle A, B oder C und begründe deine Antwort. Vergleiche dann mit der Lösung. Erst wenn du den Grund kennst, setz unten ein Häkchen.',M,115,U,B,11.3,snow,1.35,limit=156)
 b.text('Kapitel und Startseite',M,189,S,21,ink)
 b.text('GEKONNT',W-M-56,195,MN,10,teal,'c',115,1)
 for i,l in enumerate(ls):
  y=229+30*i
  if i%2==0:b.rect(M-6,y-2,U+12,29,pale,5)
  b.text(wrapnum(i+1),M+5,y+5,MN,11.5,red)
  b.text(l['short'],M+37,y+5,B,12.4,ink,mw=262)
  page=3+i*4
  b.text('S. '+str(page)+'   →',M+358,y+5,B,11.3,teal,'r')
  b.internal(page,M,y,364,27)
  for j in range(4):
   x=W-M-111+j*31;mid=i*4+j+1
   b.c.acroForm.checkbox(name='meme'+str(mid),tooltip='Meme '+str(mid)+' · '+memos[mid-1]['name'],x=x,y=H-y-20,size=14,borderWidth=.8,borderColor=col(muted),textColor=col(teal),fillColor=colors.white,buttonStyle='check',checked=False,forceBorder=True)
 b.rect(M,719,U,92,rose,8)
 b.qr('/lernen#feed/kompakt',M+9,726,78)
 b.text('Wenig Zeit?',M+101,732,S,16,red)
 b.para('Der QR-Code startet eine Frage pro Kapitel. Das Bild auf jeder Lernseite öffnet genau diese Frage im Feed. Der Link „Im Lernbuch“ führt zum ausführlichen Lernbuch im Browser.',M+101,758,U-118,G,10.6,ink,1.36,limit=809)
def one(b,m):
 mid=m['id'];ch=m['ch'];part=m['part'];mark=palette[sec(ch)]
 l=ls[ch-1];target=chapterpage(ch)+part
 label=wrapnum(mid)+' · '+m['name']
 b.start(label,clean=True,page=mid+2)
 bars(b,M,25,3,mark)
 b.text('MEME '+wrapnum(mid)+' / 64',M+34,25,MN,11.2,mark,track=.34)
 b.text(wrapnum(ch)+'   /   '+l['short'],W-M,25,B,11.6,muted,'r',320)
 memeart(b,m,M,53,U,338,11)
 b.sign('Dein Tipp',M,412,mark,12.3,160)
 b.text('A, B oder C?',W-M,412,B,10,muted,'r')
 b.boxtext(m['q'],M,435,U,67,S,16.3,ink,1.19,'l','c',12)
 for j,option in enumerate(m['options']):
  y=508+j*29.5
  b.label('ABC'[j],M,y,23,22,pale,charcoal,11.5,MN,5)
  b.text(option,M+34,y+5,B,12.5,ink,'l',U-35)
 b.line(M,612,W-M,612,muted,.9,[3,3])
 b.rect(W/2-64,602,128,19,paper)
 b.sign('Hier abdecken',W/2,606,muted,10.7,120,'c')
 b.rect(M,630,U,145,tints[sec(ch)],9)
 b.label('ABC'[m['key']],M+13,644,26,25,mark,white,13,MN,6)
 b.text(m['name'],M+51,646,S,17.5,mark,'l',U-67)
 b.boxtext(m['joke'],M+15,675,U-30,32,B,11.9,ink,1.22,'l','c',10)
 b.boxtext(m['explain'],M+15,711,U-30,55,G,11.1,ink,1.32,'l','t',9.7)
 b.text('Deck & Häkchen',M,798,B,10.7,red)
 b.internal(2,M-3,786,103,30)
 b.text('Im Lernbuch · S. '+str(target)+'  →',W/2,798,B,10.7,teal,'c')
 b.url(base+'/lernen#lesen/'+str(target),W/2-78,786,156,30)
 if mid<64:
  b.text('Weiter   →',W-M,798,B,10.7,mark,'r')
  b.internal(mid+3,W-M-83,786,87,30)
 else:
  b.text('Zur Arcade   →',W-M,798,B,10.7,mark,'r')
  b.url(base+'/lernen#arcade',W-M-95,786,99,30)
def make():
 path=output/'memes.pdf'
 b=Book(path)
 b.c.setTitle('Lagerkoller · Das Meme-Deck')
 b.c.setSubject('Logistikmanagement in 64 Bildfragen mit Lösungen')
 coverart(b,'memes')
 overview(b)
 for m in memos:one(b,m)
 assert b.n==66
 b.c.showPage()
 b.c.save()
 (root/'check/web-memeinfo.json').write_text(json.dumps(dict(bounds=b.bounds,qrs=b.qrs,urls=b.urls,links=b.targets),ensure_ascii=False),encoding='utf8')
 print(b.n,'pages',path.name,path.stat().st_size)
 import pymupdf as fitz
 with fitz.open(output/'memes.pdf') as coverdoc:
  coverdoc[0].get_pixmap(matrix=fitz.Matrix(.86,.86)).save(root/'check/webbilder/memes.png')
if __name__=='__main__':make()
