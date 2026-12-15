from core import *
axes={
 (11,2):(['Absatzmarkt heute','Neuer Absatzmarkt'],['Produkt heute','Neues Produkt']),
 (11,3):(['Anteil hoch','Anteil niedrig'],['Wachstum hoch','Wachstum gering']),
 (12,3):(['Ohne Anbieterbesonderheit','Mit Anbieterbesonderheit'],['Standardbedarf','Eigene Vorgabe']),
 (14,2):(['Verteilung vorab','Verteilung später'],['Variante vorab','Variante später']),
 (15,3):(['Eigene Stärke','Eigene Schwäche'],['Sehr wichtig','Weniger wichtig'])
}
# Origin is the top left of each drawing box
def grid(b,key,rows,x,y,w,h,ac):
 gap=5
 a=axes.get(key)
 if a:
  left=76
  cw=(w-left-gap)/2;rh=(h-20-gap)/2
  for i,s in enumerate(a[0]):b.text(s,x+left+cw/2+i*(cw+gap),y+1,B,9.7,muted,'c',cw-6)
  for i,s in enumerate(a[1]):b.boxtext(s,x+1,y+20+i*(rh+gap),left-10,rh,B,9.7,muted,1.21,'l')
  x+=left;y+=20
 else:cw=(w-gap)/2;rh=(h-gap)/2
 for j,(t,d) in enumerate(rows):
  tx=x+j%2*(cw+gap);ty=y+j//2*(rh+gap)
  fill=[white,'#fef4d9','#e1eee6',white][j]
  b.rect(tx,ty,cw,rh,fill,5,stroke='#d9d4c6',sw=.45)
  b.rect(tx+7,ty+9,3,rh-18,ac if j in [0,3] else teal if ac!=teal else red,1.4)
  fontsz=best(10.3,8.35,lambda sz:th(d,cw-27,G,sz,1.22)+17,rh-10)
  cy=ty+(rh-(17+th(d,cw-27,G,fontsz,1.22)))/2
  b.text(t,tx+18,cy,B,10.8,ac,mw=cw-27)
  b.para(d,tx+18,cy+17,cw-27,G,fontsz,ink,1.22,limit=ty+rh)
def flow(b,key,rows,x,y,w,h,ac):
 num=len(rows);gap=9;cw=(w-(num-1)*gap)/num
 if key==(6,4):
  return ladder(b,rows,x,y,w,h,ac)
 k=key in [(2,2),(7,1),(8,2),(8,3),(16,1),(16,2)]
 baseline=y+18
 for j,(t,d) in enumerate(rows):
  xpos=x+(cw+gap)*j
  c=xpos+cw/2
  col=ac if j%2==0 else (teal if ac!=teal else red)
  if j<num-1:
   if key!=(10,1):b.arrow(c+16,baseline,c+cw+gap-16,baseline,ink,1.35,6.6)
   else:b.text('+',xpos+cw+gap/2,baseline-10,B,19,ink,'c')
  b.num(j+1,c,baseline,13,col,white,14.4)
  ty=y+41
  b.rect(xpos,ty,cw,h-41,white,6)
  sh=th(t,cw-12,B,10.3,1.17)
  def tot(sz):return th(t,cw-12,B,sz+.45,1.15)+5+th(d,cw-16,G,sz,1.22)
  sz=best(10.2,8.4,tot,h-51)
  r=ty+(h-41-tot(sz))/2
  r=b.para(t,xpos+6,r,cw-12,B,sz+.45,col,1.15,'c')
  b.para(d,xpos+8,r+5,cw-16,G,sz,ink,1.22,'c',y+h)
def ladder(b,rows,x,y,w,h,ac):
 rh=h/len(rows)
 for j,(t,d) in enumerate(rows):
  yy=y+rh*j;tx=x+j*8
  b.rect(tx,yy,w-j*8,rh-4,white,4)
  b.rect(tx,yy,136,rh-4,ac if j%2==0 else ink,4)
  b.text(t,tx+68,yy+(rh-14)/2,B,10.4,white,'c',125)
  b.boxtext(d,tx+146,yy+1,w-j*8-155,rh-6,G,10.45)
def bars(b,key,rows,x,y,w,h,ac):
 rh=h/len(rows);maxv=max([float(t.replace(',','.')) for a,t in rows])
 for j,(label,s) in enumerate(rows):
  v=float(s.replace(',','.'));yy=y+rh*j
  b.text(label,x,yy+rh/2-6,B,11.1,ink,mw=99)
  b.rect(x+103,yy+rh/2-10,w-159,20,'#e1ddce',2)
  bar=teal if v==maxv else ac if ac!=teal else blue
  b.rect(x+103,yy+rh/2-10,(w-159)*v/maxv,20,foreground.get(bar,bar),2)
  b.text(s.replace('.',',')+(' %' if key==(5,4) else ''),x+w,yy+rh/2-6,B,11.7,ink,'r',52)
def table(b,key,rows,x,y,w,h,ac,formula=False):
 left=min(171,max(102,max(width(key,B,10.6) for key,d in rows)+22))
 rh=h/len(rows)
 for j,(t,d) in enumerate(rows):
  yy=y+j*rh
  b.rect(x,yy,w,rh-3,white if j%2==0 else '#e7e5d9',3)
  if formula:
   b.rect(x,yy,left,rh-3,ink if j%2==0 else ac,3)
   b.boxtext(t,x+9,yy+2,left-18,rh-7,B,10.6,white,1.16)
   b.boxtext(d,x+left+11,yy+2,w-left-20,rh-7,B,10.7,ink,1.21)
  else:
   b.boxtext(t,x+10,yy+1,left-18,rh-5,B,10.7,ac,1.2)
   b.line(x+left,yy+6,x+left,yy+rh-9,'#c7c5b8')
   b.boxtext(d,x+left+10,yy+1,w-left-20,rh-5,G,10.6,ink,1.23)
def branch(b,rows,x,y,w,h,ac):
 gap=28;cw=(w-gap)/2;rh=(h-35)/2
 for j,(t,s) in enumerate(rows):
  tx=x+j%2*(cw+gap);ty=y+(rh+35)*(j//2)
  c=teal if j==0 else red if j==1 else ink
  b.rect(tx,ty,cw,rh,c if j==2 else white,5)
  b.text(t,tx+cw/2,ty+rh/2-15,B,11,gold if j==2 else c,'c',cw-18)
  b.text(s,tx+cw/2,ty+rh/2+3,B,11.2,white if j==2 else ink,'c',cw-16)
 b.line(x+cw/2,y+rh,x+cw/2,y+rh+15,ink,1.3)
 b.line(x+cw/2,y+rh+15,x+w-cw/2,y+rh+15,ink,1.3)
 b.line(x+w-cw/2,y+rh,x+w-cw/2,y+rh+15,ink,1.3)
 b.arrow(x+cw/2,y+rh+15,x+cw/2,y+rh+33,ink,1.3,6)
 b.num('×',x+w/2,y+rh+15,10,ink,white,16)
 b.arrow(x+cw+4,y+h-rh/2,x+cw+24,y+h-rh/2,ac,1.4,6)
def net1(b,x,y,w,h,n=3,m=4,hub=False):
 left=[(x+10,y+h*(i+.5)/n)for i in range(n)]
 right=[(x+w-10,y+h*(i+.5)/m)for i in range(m)]
 if hub:
  for a in left+right:b.line(*a,x+w/2,y+h/2,teal,1.6)
  b.rect(x+w/2-10,y+h/2-10,20,20,gold,3,ink,1)
  b.text('H',x+w/2,y+h/2-6,B,12,ink,'c')
 else:
  for a in left:
   for c in right:b.line(*a,*c,blue,.83)
 for t in left:b.dot(*t,6.5,teal,ink,.5)
 for t in right:b.rect(t[0]-5.5,t[1]-5.5,11,11,red,1.6,ink,.4)
def hubs(b,rows,x,y,w,h):
 for j in range(2):
  cw=w/2-6;tx=x+j*(cw+12)
  b.rect(tx,y,cw,h-33,white,5)
  b.text(rows[j][0],tx+cw/2,y+7,B,10,teal,'c')
  net1(b,tx+34,y+19,cw-68,h-94,hub=j==1)
  b.boxtext(rows[j][1],tx+9,y+h-73,cw-18,36,B,10.1,ink,1.2,'c')
 b.boxtext(rows[2][1],x,y+h-30,w,28,G,10,ink,1.22,'c')
def diagram(b,k,v,x,y,w,h,ac):
 b.rect(x,y,w,h,pale,8)
 b.text(v['title'],x+14,y+12,S,14.5,ink,mw=w-27)
 note=v['note']
 nh=th(note,w-28,G,10,1.28)
 b.para(note,x+14,y+h-nh-10,w-28,G,10,muted,1.28,limit=y+h-7)
 g=(x+14,y+38,w-28,h-58-nh)
 rows=v['rows'];tp=v['type']
 if k==(5,3):branch(b,rows,*g,ac)
 elif k==(14,3):hubs(b,rows,*g)
 elif k==(11,1):ladder(b,rows,*g,ac)
 elif k==(6,2):
  X,Y,u,vh=g;offset=0
  for n,c in [(6,teal),(4,blue),(2,gold),(42,red)]:
   b.rect(X+offset,Y,u*n/54,16,c,0)
   b.text(n,X+offset+u*n/108,Y+3.1,D,11,ink if c==gold else white,'c')
   offset+=u*n/54
  table(b,k,rows,X,Y+23,u,vh-23,ac,False)
 elif tp in ('grid','compare'):grid(b,k,rows,*g,ac)
 elif tp=='flow':flow(b,k,rows,*g,ac)
 elif tp=='bars':bars(b,k,rows,*g,ac)
 else:table(b,k,rows,*g,ac,tp=='math')
