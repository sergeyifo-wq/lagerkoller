from core import *
def maxp(item):return sum(r[0]for r in item['rubric'])
def arow(b,it,i,x,y,w,sz,ac,paint=False):
 if paint:
  b.label(str(i+1).zfill(2),x,y,30,22,ac,white,12,D,4)
  b.text(it['title'],x+40,y+3,S,13.8,ink,mw=w-135)
  b.sign('/ '+str(maxp(it))+' P.',x+w,y+5,ac,10.7,48,'r')
  b.field('Klausur_'+('A' if b.n<154 else 'B')+'_'+str(i+1),'Punkte Aufgabe '+str(i+1),x+w-58,y+1,28,16,2,10.3)
 y+=31
 for points,t in it['rubric']:
  if paint:
   b.text('+'+str(points),x+14,y+1,B,10.5,teal,'c')
   b.para(t,x+40,y,w-40,G,sz,ink,1.26)
  y+=th(t,w-40,G,sz,1.26)+4
 return y
def mockpages(b):
 for e,exam in enumerate(exams):
  ac=red if e==0 else teal;p=145+e*6
  title='Probeklausur '+('A' if not e else 'B')
  sets=[range(0,3),range(3,7),range(7,10)]
  for j,ids in enumerate(sets):
   items=[exam['items'][n]for n in ids]
   pts=sum(maxp(it)for it in items)
   b.start(title+' · '+exam['title'] if not j else 'Aufgaben '+str(ids[0]+1)+' bis '+str(ids[-1]+1),0 if j==0 else 1,tag=title+'    /    Aufgaben',name='90 Minuten    ·    70 Punkte    ·    Seite '+str(j+1)+' von 3',accent=ac,section='Aufgabenbogen '+('A' if e==0 else 'B'),page=p+j)
   b.sign('Aufgaben '+str(ids[0]+1)+' bis '+str(ids[-1]+1)+'    /    '+str(pts)+' Punkte',M,62,ac,11.3)
   b.text(exam['title'] if j==0 else ['','Der zweite Auftrag','Die letzte Lieferung'][j],M,83,F,24.5,ink,mw=U-88 if not j else U)
   if not j:
    b.qr('/lernen#pruefung',W-M-65,49,57 if night_mode else 61)
    b.text('Online üben',W-M-35,109,B,8.65,teal,'c')
    b.url(base+'/lernen#pruefung',W-M-68,107,65,13)
    b.rect(M,124,U,84,tints[e],8)
    b.boxtext(exam['intro'],M+13,133,U-26,65,G,11.25,ink,1.35)
    y=229
   else:
    y=132
   bottom=690 if j==2 else 716
   # By task, reserve one block for the reasoning and the final number
   def taskht(sz):return sum(th(it['q'],U,G,sz,1.38)+48 for it in items)
   size=best(11.45,10.35,taskht,bottom-y-10*len(items))
   extra=(bottom-y-taskht(size))/len(items)
   for i,it in zip(ids,items):
    b.label(str(i+1).zfill(2),M,y,32,24,ac,white,13,D,5)
    b.text(it['title'],M+42,y+3,S,14.4,ink,mw=U-132)
    b.text(str(maxp(it))+' Punkte',W-M,y+5,B,10.8,ac,'r')
    y=b.para(it['q'],M,y+34,U,G,size,ink,1.38)
    count=max(1,int((extra+3)//17))
    for k in range(count):b.line(M,y+9+k*17,W-M,y+9+k*17,line,.62,[2,2])
    y+=14+extra
   if j==2:
    b.rect(M,704,U,82,ink,7)
    b.sign('Stopp    /    Abgabe',M+15,714,gold,10.9)
    b.para('Kontrolliere alle zehn Aufgaben. Stimmen Vorzeichen, Einheiten und Bezugsgrößen? Vergleiche erst danach mit den Lösungen auf Seite '+str(p+3)+'–'+str(p+5)+'.',M+15,736,U-30,G,11.3,white,1.3,limit=784)
    b.internal(p+3,M,704,U,82)
   else:
    b.line(M,737,W-M,737,line)
    b.text('Nutze ein eigenes Blatt für längere Antworten und Rechnungen.' if j==0 else 'Geschafft sind sieben Aufgaben. Plane für den Schluss eine kurze Kontrolle ein.',M,752,G,10.2,muted,mw=U-68)
    b.text('Weiter  →',W-M,752,B,10.5,teal,'r')
    b.internal(p+j+1,W-M-62,747,65,21)
  for j,ids in enumerate(sets):
   b.start('Lösungen '+str(ids[0]+1)+' bis '+str(ids[-1]+1),1,tag=title+'    /    Lösungsschlüssel',name='Vorschlag für die Selbstbewertung',accent=teal,section='Selbstkontrolle '+('A' if e==0 else 'B'),page=p+3+j)
   b.sign('Lösungen '+str(ids[0]+1)+' bis '+str(ids[-1]+1),M,62,teal,11.3)
   b.text('Punkte für den Lösungsweg' if j==0 else 'Vergleichen und nachrechnen' if j==1 else 'Deine Bilanz',M,82,F,23.5,ink,mw=U)
   if j==0:
    b.para('Jede Zahl links bezeichnet die möglichen Teilpunkte. Gib dir anteilige Punkte für richtige Zwischenschritte. Sinngleiche Begründungen zählen ebenfalls. Das ist ein Übungsschlüssel.',M,124,U,G,10.8,muted,1.32)
   y=181 if j==0 else 131
   end=688 if j==2 else 724
   def total(sz):return sum(arow(b,exam['items'][i],i,0,0,U,sz,ac)+12 for i in ids)
   size=best(10.95,9.3,total,end-y)
   extra=(end-y-total(size))/len(ids)
   for i in ids:
    it=exam['items'][i]
    b.line(M,y-7,W-M,y-7,line,.72)
    y=arow(b,it,i,M,y+extra*.25,U,size,ac,True)+12+extra*.75
   if j==2:
    b.rect(M,700,U,86,mint,7)
    b.text('Insgesamt',M+14,713,S,15.2,ink)
    b.field('Gesamt_'+str(e),'Meine Punktzahl',W-M-177,709,55,20,2,12,mint)
    b.text('/  70 Punkte',W-M-14,711,B,14,teal,'r')
    b.para('Markiere die zwei größten Punktverluste. War der Begriff, die Bezugsgröße oder der Rechenweg unklar? Lies die Stelle nach und löse die Aufgabe erneut ohne Vorlage.',M+14,740,U-28,G,10.65,ink,1.31,limit=781)
   else:
    b.line(M,740,W-M,740,line)
    b.text('Zum Aufgabenblatt  →',M,756,B,10.35,teal)
    b.internal(p+j,M,746,135,28)
    b.text('Auf dieser Seite',W-M-118,755,B,11,ink,'r')
    b.field('Zwischenstand_'+str(e)+'_'+str(j),'Meine Punkte auf dieser Seite',W-M-108,751,34,18,2,11)
    b.text('/  '+str(sum(maxp(exam['items'][i])for i in ids))+' Punkte',W-M,755,B,11,ink,'r')
