from core import *
cards=[line.split('|') for line in (root/'book/faltkarten.txt').read_text(encoding="utf-8").splitlines() if '|' in line]
assert len(cards)==len({r[1] for r in cards})==96
assert all(len(r)==3 for r in cards)
from personality import coverart
def cover(b):coverart(b,'cards')
def guide(b):
 b.start('Drucken, spielen, wiederholen',clean=True)
 b.rect(0,0,W,7,teal)
 b.sign('Lagerkoller    /    Spielanleitung',32,33,red,12)
 b.text('Kaffee holen. Karten mischen.',32,56,F,27,ink,mw=W-64)
 b.text('Du brauchst einen Stift, eine Schere und ein paar Minuten.',32,96,G,12)
 b.rect(32,136,W-64,136,cream,10)
 for i,(tag,label) in enumerate([('01    Ausschneiden','Schneide an den durchgezogenen Linien entlang. Du erhältst sechs Streifen.'),('02    Falten','Falte die rechte Hälfte an der gestrichelten Linie nach hinten. Beide Seiten zeigen nach außen.'),('03    Üben','Lies den Fall, nenne den Begriff und erkläre deine Antwort. Erst dann umdrehen.')]):
  x=47+i*173
  b.sign(tag,x,151,teal,10.6,151,track=.67)
  b.rect(x,175,84 if i<2 else 42,27,white,2,ink,.8)
  if i<2:
   b.line(x+42,175,x+42,202,red,.9,[2,1.7])
   b.text('!',x+63,179,S,15,teal,'c')
  if i==0:
   b.line(x-6,205,x+89,205,ink,.65)
   for xx in [0,5]:b.dot(x+98+xx,205,2.4,cream,ink,.9)
   b.line(x+96,205,x+85,201,ink,.8);b.line(x+96,205,x+85,209,ink,.8)
  if i==1:b.arrow(x+76,209,x+17,209,teal,1,4.5)
  if i==2:
   b.arrow(x+52,188,x+74,188,teal,1.3,4)
   b.rect(x+83,175,42,27,teal,2)
   b.text('!',x+104,179,S,15,white,'c')
  b.text('?',x+21,179,S,15,red,'c')
  b.boxtext(label,x,217,154,47,G,9.2,ink,1.21,'l','t',8.8)
 b.text('Drucke die Seiten 3–18 einseitig auf A4 oder wähle nur deine Wunschkapitel.',32,283,B,10,ink,mw=W-64)
 for j,(tag,body) in enumerate([
  ('Allein in der Bim','Mische ein Kapitel. Pro Karte hast du 45 Sekunden. Einen Punkt gibt es für den Begriff, einen für die Begründung oder die Rechnung mit Einheit. Schaffst du 10 von 12 Punkten?'),
  ('Duell im Kaffeehaus','Zieht abwechselnd je fünf Karten aus mindestens zwei Kapiteln. Die andere Person prüft die Antwort. Pro Karte sind zwei Punkte möglich. Bei Gleichstand gibt es eine Stichfrage für beide.')]):
  x=32+j*273
  b.text(tag,x,322,S,15,ink)
  b.boxtext(body,x,349,252,80,G,10.25,ink,1.35,'l','t')
 b.line(32,436,W-32,436,teal)
 b.sign('Kapitel 01 bis 08    /    Antippen',32,451,teal,11.3)
 b.sign('Kapitel 09 bis 16    /    Antippen',311,451,teal,11.3)
 b.sign('Seite',280,451,teal,10,42,'r')
 b.sign('Seite',W-34,451,teal,10,42,'r')
 for i,l in enumerate(ls):
  x=32+(i//8)*279;y=477+i%8*26
  b.label(wrapnum(i+1),x,y,25,18,palette[i//4],white,9.5,B,3)
  b.text(l['short'],x+34,y+3,B,10.4,ink,mw=182)
  b.text(str(i+3),x+248,y+3,B,10,teal,'r')
  b.internal(i+3,x,y-2,251,22)
 b.rect(32,703,W-64,100,ink,9)
 b.sign('Zweite Runde',49,719,gold,11)
 b.boxtext('Karten mit weniger als zwei Punkten kommen morgen wieder dran. Der QR-Code öffnet die digitale Kartei. Dort gehst du den umgekehrten Weg und erklärst den vorgegebenen Begriff.',49,740,W-204,53,G,10.5,white,1.32,'l','t')
 b.qr('/lernen#karten',W-122,714,77)
def sheet(b,l):
 k=l['id'];p=k+2;idx=(k-1)//4
 accent=palette[idx];tint=tints[idx]
 b.start(wrapnum(k)+' · '+l['short'],clean=True,page=p)
 b.rect(0,0,W,H,white)
 x0=26;mid=W/2;w=mid-x0;ww=w-25
 b.sign('Lagerkoller    /    '+wrapnum(k)+'    /    '+l['short'],x0,23,accent,11,224,'l',.67)
 b.sign('Hier falten',mid,23,muted,9.3,70,'c',.5)
 b.line(mid,37,mid,50,muted,.9,[2,2])
 b.text('Zur Anleitung',W-50,22,B,9.2,teal,'r')
 b.internal(2,W-149,18,102,24)
 b.text(wrapnum(p),W-26,21,D,12,ink,'r')
 y0=50;h=124
 for j,(term,definition) in enumerate(l['terms']):
  tag,question,note=cards[(k-1)*6+j]
  y=y0+j*h
  x=x0+12;r=mid+12
  b.label(wrapnum(k)+'·'+str(j+1),x,y+11,31,15,accent,white,8.3,B,3)
  b.sign(chapters[k-1],x+38,y+14,accent,9.4,129,'l',.7)
  b.line(mid-75,y+18.6,mid-15,y+18.6,accent,.65)
  for n in range(6):b.dot(mid-75+12*n,y+18.6,3 if j==n else 1.65,accent if j==n else white,accent,.7)
  b.text(tag,x,y+34,S,13.4,ink,mw=ww)
  b.boxtext(question,x,y+58,ww,59,G,10.6,ink,1.3,'l','t',9.4)
  b.text(term,r,y+11,S,13.4,accent,mw=ww)
  b.boxtext(definition,r,y+33,ww,45,G,9.9,ink,1.27,'l','t',9.2)
  b.rect(r,y+80,ww,33,tint,4)
  b.rect(r,y+80,2.4,33,accent)
  b.boxtext(note,r+9,y+82,ww-16,29,B,9.5,ink,1.2,'l','c',9)
 for j in range(7):
  y=y0+h*j
  b.line(x0,y,W-x0,y,'#555f64',.57)
  b.line(x0-5,y,x0-2,y,ink,.68);b.line(W-x0+2,y,W-x0+5,y,ink,.68)
 for x in [x0,W-x0]:b.line(x,y0,x,y0+6*h,'#555f64',.57)
 b.line(mid,y0,mid,y0+6*h,muted,.74,[3,3])
 b.text('Sechs Streifen ausschneiden. Rechte Hälfte nach hinten falten.',x0,807,G,8.8,muted)
 b.text('Karteikarten online  →',W-x0,806,B,9.3,teal,'r')
 b.url(base+'/lernen#karten/'+str(k),W-x0-122,800,123,20)
def build():
 target=output/('lernkarten.pdf' if web_mode else 'Lagerkoller-Lernkarten.pdf')
 b=Book(target)
 b.c.setTitle('Lagerkoller · Die Lernkarten')
 b.c.setSubject('Logistikmanagement in 96 Fällen · Karten zum Falten für eine oder zwei Personen')
 cover(b);guide(b)
 for l in ls:sheet(b,l)
 assert b.n==18
 b.c.showPage()
 b.c.save()
 (root/('check/web-karteninfo.json' if web_mode else 'check/karteninfo.json')).write_text(json.dumps(dict(bounds=b.bounds,qrs=b.qrs,urls=b.urls,links=b.targets),ensure_ascii=False),encoding='utf-8')
 print('96 cards • 18 pages •',target.name, target.stat().st_size)
 import pymupdf as fitz
 with fitz.open(output/'lernkarten.pdf') as coverdoc:
  coverdoc[0].get_pixmap(matrix=fitz.Matrix(.86,.86)).save(root/'check/webbilder/karten.png')
if __name__=='__main__':build()
