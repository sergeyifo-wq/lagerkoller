from core import *
from figures import diagram
from personality import memos,memeart,heroes
tips=read('antworten.json')
def opening(b,l):
 n=l['id'];g=sec(n);ac=palette[g]
 b.start(f'{n:02} · '+l['short'],tag='Station '+str(n).zfill(2)+'    /    '+chapters[n-1],name=groups[g],section='Kapitel '+str(n).zfill(2),accent=ac,page=chapterpage(n))
 m=memos[heroes[n-1]-1]
 memeart(b,m,M,61,305,210)
 x=M+320;w=U-320
 b.rect(x,61,w,210,ink,8)
 b.sign('Kapitel',x+16,77,gold,12)
 b.text(f'{n:02}',x+14,97,A,62,paper)
 b.line(x+16,166,x+w-16,166,muted,1)
 b.sign('Meme spielen  →',x+16,181,gold,11.3,w-32)
 b.boxtext(l['short'],x+16,201,w-32,53,S,17.4,white,1.15,'l','c',13)
 b.url(base+'/lernen#feed/'+str(m['id']),x,61,w,210)
 y=291
 ts=fit(l['title'],U,64,F,30,1.07,24)
 y=b.para(l['title'],M,y,U,F,ts,ink,1.07)+13
 y=b.para(l['intro'],M,y,U,G,11.95,ink,1.43)+12
 ph=th(l['problem'],U-33,S,14.4,1.25)+20
 b.rect(M,y,U,ph,tints[g],6)
 b.rect(M,y,4.5,ph,ac,2)
 b.para(l['problem'],M+17,y+10,U-33,S,14.4,ink,1.25)
 y+=ph+18
 b.sign('Das lernst du',M,y,ac,11.6)
 y+=23
 def total(sz):return sum(max(18,th(t,U-33,G,sz,1.25))+5 for t in l['goals'])
 sz=best(11.45,9.3,total,676-y)
 for i,t in enumerate(l['goals']):
  b.num(i+1,M+10,y+6,8.5,ac,white,10.5)
  z=b.para(t,M+28,y,U-33,G,sz,ink,1.25)
  y=max(z,y+18)+5
 b.layout.append((b.n,'goals',int(y),sz))
 # One teaching prompt and one QR for the corresponding lesson
 b.sign('So punktest du',M,y+9,ac,10.3,96)
 b.boxtext(tips[n-1],M+100,y+8,U-101,32,B,10.3,ink,1.28,'l','t',9.55)
 y0=min(692,max(y+57,665))
 h=786-y0
 b.line(M,y0-7,W-M,y0-7,line)
 b.sign('Erklär’s dem Lehrling',M,y0+9,teal,11.4,U-109)
 b.boxtext(l['teach'],M,y0+31,U-114,h-34,G,11.35,ink,1.37,'l','t',9.4)
 b.qr('/lernen#kapitel/'+str(n),W-M-82,y0+1,80)
 b.text('Online lesen',W-M-42,y0+82,B,9.3,teal,'c')
 b.url(base+'/lernen#kapitel/'+str(n),W-M-86,y0+81,88,13)
def lessonpage(b,l,j,item):
 n=l['id'];g=sec(n);ac=palette[g];key=(n,j)
 b.start(item['head'],1,tag=f'{n:02}   /   '+l['short'],name=chapters[n-1]+'    ·    '+groups[g],accent=ac,section=f'Baustein {j} von 4',page=chapterpage(n)+j)
 for i in range(4):
  b.rect(M+i*23,62,18,4,ac if i<j else line,2)
 m=memos[(n-1)*4+j-1]
 b.sign('Meme '+wrapnum(m['id'])+'  →',M+101,59,ac,10.6,61)
 b.boxtext(m['joke'],M+170,50,U-170,28,B,9.6,muted,1.2,'l','c',8.2)
 b.url(base+'/lernen#feed/'+str(m['id']),M+96,48,U-96,30)
 y=82
 t=item['head']
 ts=fit(t,U,56,F,26.8,1.06,22.4)
 y=b.para(t,M,y,U,F,ts,ink,1.06)+13
 v=item['visual'];note=th(v['note'],U-28,G,10,1.28)
 # adapt the geometric minimum of the diagram to the density of its captions
 minviz={'grid':148,'compare':139,'bars':126,'flow':145,'table':138,'math':134}[v['type']]
 if key in [(11,2),(11,3),(12,3),(14,2),(15,3)]:minviz=173
 if key==(6,2):minviz=155
 if key==(14,3):minviz=174
 minviz+=58+note
 maxviz=minviz+28
 q,a=item['recall']
 qh=th(q,U-32,B,11.4,1.22)
 ah=th(a,U-32,G,10.7,1.31)
 rh=qh+ah+48
 def textheight(sz):return sum(th(t,U,G,sz,1.405)for t in item['body'])
 budget=786-y
 total=lambda size:textheight(size)+minviz+rh+45
 size=best(11.8,9.3,total,budget)
 left=budget-total(size)
 vh=min(maxviz,minviz+left*.58)
 left-=vh-minviz
 gap=left/4
 y=b.para(item['body'][0],M,y,U,G,size,ink,1.405)+8+gap
 y=b.para(item['body'][1],M,y,U,G,size,ink,1.405)+12+gap
 diagram(b,key,v,M,y,U,vh,ac)
 y+=vh+12+gap
 y=b.para(item['body'][2],M,y,U,G,size,ink,1.405,limit=786-rh-5)+13+gap
 b.layout.append((b.n,'body',round(y+rh,1),size))
 b.rect(M,y,U,rh,mint,7)
 b.sign('Kurz aus dem Kopf',M+16,y+10,teal,10.5)
 b.text('Antwort abdecken',W-M-16,y+11,G,8.8,muted,'r')
 z=b.para(q,M+16,y+27,U-32,B,11.4,ink,1.22)
 b.line(M+16,z+4,W-M-16,z+4,'#a9c5b9',.7,[2,2])
 b.para(a,M+16,z+11,U-32,G,10.7,ink,1.31,limit=y+rh-9)
def worked(b,l):
 n=l['id'];g=sec(n);ac=palette[g];a=l['study']
 b.start('Praxisfall · '+a['title'],1,tag=f'{n:02}   /   '+l['short'],name='Mit Anna in der Disposition',accent=ac,section='Praxisfall',page=chapterpage(n)+5)
 y=b.cap('Schritt für Schritt',a['title'],accent=ac,maxsize=27.8,available=59)+13
 lead=a['lead']
 b.rect(M,y,U,th(lead,U-30,G,11.25,1.37)+22,tints[g],7)
 y=b.para(lead,M+15,y+11,U-30,G,11.25,ink,1.37)+24
 steps=a['steps']
 def tail(sz):
  return th(a['result'],U-32,B,sz,1.33)+th(a['transfer'],U-32,G,sz-.15,1.32)+70
 def total(sz):
  return sum(th(t,U-52,G,sz,1.36)+26 for h,t in steps)+tail(sz)+24
 size=best(11.55,9.4,total,786-y)
 extra=(786-y-total(size))/6
 y+=extra
 ty=y
 for i,(h,t) in enumerate(steps):
  if i:b.line(M+15,ty+28,M+15,y-4,line,1.5)
  ty=y
  b.num(i+1,M+15,y+10,13,ac if i!=3 else ink,white,15)
  b.text(h,M+42,y+1,S,14.3,ink,mw=U-54)
  y=b.para(t,M+42,y+22,U-52,G,size,ink,1.36)+4+extra+5
 y=786-tail(size)
 b.rect(M,y,U,tail(size),ink,8)
 b.sign('Das Ergebnis',M+16,y+13,gold,11)
 yy=b.para(a['result'],M+16,y+31,U-32,B,size,white,1.33)
 b.line(M+16,yy+6,W-M-16,yy+6,'#426272',.75)
 b.para(a['transfer'],M+16,yy+19,U-32,G,size-.15,cream,1.32,limit=775)
 b.layout.append((b.n,'worked',round(y,1),size))
def problems(b,l,solutions=False):
 n=l['id'];g=sec(n);ac=palette[g]
 label='Lösungen' if solutions else 'Übungsaufgaben'
 target=chapterpage(n)+(6 if solutions else 7)
 b.start(label+' · '+l['short'],1,tag=f'{n:02}   /   '+l['short'],name='Selbstkontrolle' if solutions else 'Ohne Hilfestellung',accent=ac,section=label,page=chapterpage(n)+(7 if solutions else 6))
 title='So kannst du antworten' if solutions else 'Jetzt bist du dran.'
 y=b.cap('Selbstkontrolle' if solutions else 'Sieben Aufgaben',title,accent=ac,maxsize=27)+8
 if not solutions:
  b.qr('/lernen#training/'+str(n),W-M-70,50 if night_mode else 55,70)
  b.text('Online üben',W-M-35,123,B,9.4,teal,'c')
  b.url(base+'/lernen#training/'+str(n),W-M-71,122,72,16)
  b.para('Notiere Stichwörter oder Ergebnisse in den Feldern. Nutze für Rechenwege und längere Begründungen ein eigenes Blatt.',M,y,U-95,G,10.45,muted,1.33)
  y+=43
 else:
  b.text('Vergleiche Argument, Bezugsgröße und Begründung. Andere Formulierungen sind möglich.',M,y,G,10.45,muted,mw=U)
  y+=24
 items=[q for q in qs if q['ch']==n][:7]
 vals=[q['a' if solutions else 'q'] for q in items]
 assert not any(q['kind']=='mc' for q in items)
 xt=M+59;w=U-59
 if solutions:
  end=669
  def tail(sz):return sum(th(s,U-49,G,sz,1.25)+4 for s in l['summary'])+37
  tailSz=best(10.3,9.3,tail,129)
  end=786-tail(tailSz)-12
 else:end=673
 avail=end-y
 total=lambda sz:sum(max(22,th(s,w,G if solutions else B,sz,1.33 if solutions else 1.36))for s in vals)+7*(9 if solutions else 16)
 sz=best(11.3 if solutions else 11.55,9.15,total,avail)
 gap=(avail-total(sz))/7+(9 if solutions else 16)
 for i,q in enumerate(items):
  t=vals[i]
  ht=max(22,th(t,w,G if solutions else B,sz,1.33 if solutions else 1.36))
  if (solutions and i) or (not solutions and not i):b.line(M,y,W-M,y,line,.6)
  top=y+gap*.45
  b.label(q['id'],M,top,46,19,ink if solutions else ac,white,10.3,D,4)
  b.para(t,xt,top+1,w,G if solutions else B,sz,ink,1.33 if solutions else 1.36,limit=y+ht+gap)
  if not solutions:
   assert gap>=27
   b.field('Aufgabe_'+q['id'],'Kurzantwort '+q['id'],xt,y+ht+gap-16.5,w,13.7,80,9.3)
  b.internal(target,M,top,46,19)
  y+=gap+ht
 if solutions:
  y=end+12
  b.rect(M,y,U,786-y,mint,8)
  b.sign('Drei Sätze für die Heimfahrt',M+14,y+10,teal,10.8)
  ty=y+29
  for s in l['summary']:
   b.dot(M+19,ty+6,3,teal)
   ty=b.para(s,M+32,ty,U-49,G,tailSz,ink,1.25,limit=784)+4
 else:
  b.rect(M,689,U,97,rose,8)
  b.sign('Prüfungsfalle',M+15,702,red,11.4)
  b.boxtext(l['pit'],M+15,723,U-30,50,G,11.15,ink,1.35,'l','t',9.65)
  b.text('Zu den Lösungen  →',W-M-16,702,B,10.5,teal,'r')
  b.internal(target,W-M-150,697,139,22)
 b.layout.append((b.n,'a' if solutions else 'q',round(gap,2),sz))
def contents(b,l):
 opening(b,l)
 for j,item in enumerate(l['sections'],1):lessonpage(b,l,j,item)
 worked(b,l)
 problems(b,l);problems(b,l,True)
