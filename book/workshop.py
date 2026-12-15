from core import *
chapters_lab=[3,4,5,6,7,13,15,16]
models=[
 ('Takt & Engpass','Ein schnellerer Ofen?','Drei Stationen bilden eine bereits laufende Linie. Sechs produktive Stunden sind verfügbar. Im Mittel bestehen 95 % die Qualitätsprüfung am Ende. Der Auftrag lautet auf 720 gute Kipferl.',[
 ('Versuch 1 · Nur den Ofen beschleunigen','Von 150 auf 200 Stück pro Stunde bringt bei 100 Stück am Packtisch keine zusätzliche Lieferung. Die Linie schafft weiterhin 600 Stück vor der Prüfung und rechnerisch 570 verkäufliche Stück.'),
 ('Versuch 2 · Die Verpackung auf 140 bringen','Jetzt begrenzt das Formen mit 120 Stück pro Stunde. In sechs Stunden sind es 720 Stück vor der Prüfung. Die Zusage erfordert gute Ware, deshalb fehlen im Mittel 720 − 684 = 36 Stück.'),
 ('Versuch 3 · Die verbleibende Zeit schätzen','36 ÷ 0,95 ≈ 37,90 zusätzliche Stück. Ganze Kipferl ergeben aufgerundet 38. Bei 120 Stück pro Stunde dauern sie 19 Minuten. Der Gutanteil ist ein Mittelwert und garantiert keine exakt 36 guten Stück.')],
 'Was ändert sich bei 90 % Gutanteil nach Versuch 2?', 'Es bleiben 648 gute Stück. Weitere 80 Stück vor der Kontrolle liefern im Mittel die fehlenden 72. Bei zwei Stück pro Minute sind das 40 Minuten.'),
 ('Frachtführer','Der teure leere Kilometer','Ein Lkw fährt 4.410 km, davon 570 km leer. Auf Lastfahrten trägt er durchschnittlich 5,5 von 10 t. Der Tarif beträgt 2,05 € pro Lastkilometer. Der Dieselverbrauch ist konstant. Die Grafik trennt Mengen von Geld.',[
 ('Verkehrsleistung und Auslastung','5,5 t × 3.840 km = 21.120 tkm. Die Auslastung auf den Lastfahrten liegt bei 5,5 ÷ 10 = 55 %. Der Marktleistungsanteil ist dagegen 3.840 ÷ 4.410 ≈ 87,07 %.'),
 ('Produktivität und Monatskosten','Mit 20,5 l/100 km ergeben sich 904,05 l und 4,88 km/l. Bei 1,60 €/l kostet Diesel 1.446,48 €. Dazu kommen 165 h × 25 €/h = 4.125 € und 1.400 € fürs Fahrzeug. Die Summe ist 6.971,48 €.'),
 ('Bewertete Leistung und Ergebnis','7.872 € ÷ 6.971,48 € ≈ 1,129. Die Wirtschaftlichkeit liegt über eins. Die Differenz von 900,52 € ist der Gewinn. Bezogen auf den Umsatz ergibt das 11,44 % Rendite.')],
 'Welcher Tarif je Lastkilometer deckt die Kosten?', '6.971,48 € ÷ 3.840 km ≈ 1,8155 €/km. Wird in ganzen Cent angeboten, sind mindestens 1,82 €/km nötig.'),
 ('DuPont-ROI','Ein Baum mit zwei Rechenwegen','Der Übungsfall rechnet in Tsd. €. Von 1.200 Umsatz gehen 500 für verkaufte Produkte, 350 weitere variable Kosten, 250 Fixkosten und 15 Steuern ab. Im Umlaufvermögen stecken 20 Bestand und 10 Forderungen.',[
 ('Oben den Jahresüberschuss bilden','Die Bruttomarge beträgt 1.200 − 500 = 700. Ziehe 350 + 250 + 15 ab. Für die Marge nach Steuern bleiben 85. In Prozent vom Umsatz sind das 85 ÷ 1.200 × 100 ≈ 7,0833 %.'),
 ('Unten das Kapital bestimmen','150 Anlagevermögen und 20 + 10 Umlaufvermögen ergeben 180 Gesamtkapital. Es wird im Jahr 1.200 ÷ 180 ≈ 6,6667 Mal umgeschlagen. Die Forderungen gehören zur Vermögensseite.'),
 ('Erst am Ende runden','Die Multiplikation der ungerundeten Marge mit dem Umschlag ergibt 47,22 %. Zur Kontrolle direkt teilen. 85 ÷ 180 × 100 ≈ 47,22 %. Die gerundeten Astwerte dienen nur zur Anzeige.')],
 'Welche Rendite haben Handel, Frachtführer und Spedition?', 'Gewinn und Vermögen in derselben Einheit ergeben für den Handel 15/180 = 8,33 %, für den Frachtführer 20/105 = 19,05 % und für die Spedition 40/100 = 40 %.'),
 ('Prozesszeit','Die unbezahlte Warteschlange','Ein Korb braucht 6 Minuten für die Bearbeitung, 4 für den Weg und 2 für die Kontrolle. Bis die Tür aufgeht, wartet er weitere 42 Minuten. Nur die Bearbeitung gilt hier als wertschöpfend. Pro Stunde gehen im Mittel 30 Körbe ab.',[
 ('Zeiteinheiten verbinden','In der ersten Schicht dauert ein Durchlauf 54 Minuten, also 0,9 Stunden. Im stabilen Mittel sind 30 Körbe/h × 0,9 h = 27 Körbe im System. Bei 18 Minuten Wartezeit sind es 15.'),
 ('Wertschöpfenden Anteil prüfen','Bei 6 Minuten Bearbeitung sind 6 ÷ 54 = 11,11 % der Zeit wertschöpfend. Nach der Umstellung sind es 6 ÷ 30 = 20 %. Die erforderliche Prüftätigkeit bleibt dabei im Nenner.'),
 ('Die Systemgrenze verteidigen','Wenn die Tür vor dem messbaren Eingang bleibt, wird eine Warteschlange womöglich unsichtbar. Erhebe für beide Schichten denselben Start und dasselbe Ende. Prüfe zusätzlich Fehler und Liefertermine.')],
 'Darf ein Labor mit 8 statt 6 Minuten Bearbeitung dieselbe Bestandszahl zeigen?', 'Ja. Im Online-Modell ergeben 8 Minuten Bearbeitung und 4 Transport zusammen wieder 12. Der mittlere Bestand bleibt bei gleicher Wartezeit gleich. Die Prozesseffizienz ändert sich.'),
 ('Bullwhip','Woher kommt die große Welle?','Das Kaffeehaus verkauft über vier Wochen 400 Kisten. Handel und Mühle verplanen jeweils die gleiche Summe. Die Bestellungen der einzelnen Wochen schwanken unterschiedlich stark. Ist die Schwankung dreimal oder neunmal so groß?',[
 ('Zuerst die Spannweite','Der Absatz reicht von 90 bis 110, die Handelsbestellung von 70 bis 130. Die Spannweiten sind 20 und 60 Kisten. Der Faktor beträgt drei. Beim Vorlieferanten ist er sechs.'),
 ('Dann die Varianz','Der Mittelwert ist jeweils 100. Beim Absatz ergibt sich (0² + 10² + 10² + 0²) ÷ 4 = 50 Kisten². Die Handelsreihe erreicht 450 Kisten². Die Varianz ist neunmal so hoch. Beim Vorlieferanten beträgt die Quote 1.800 ÷ 50 = 36.'),
 ('Eine Gegenmaßnahme testen','Wenn die Mühle die Kassendaten sieht und nur noch den direkten Absatzimpuls verdoppelt, bestellt sie 100, 120, 80 und 100. Ihre Varianz sinkt auf 200 Kisten². Das ist immer noch der vierfache Absatzwert.')],
 'Was ergibt die Quote bei konstantem Endabsatz?', 'Die Absatzvarianz ist null. Eine Division durch null ist undefiniert. Berichte die Varianzen getrennt und prüfe, ob die Stufen künstlich schwankende Bestellungen erzeugen.'),
 ('Standortnetz','Drei Angebote, dieselben Kunden','Bei gleicher Nachfrage und gleichem Service decken alle Angebote 400 km² ab. Für ein Depot werden 100 Kisten Sicherheitsbestand gebraucht. Jede Reservekiste kostet 1 € pro Monat. Der Geometriefaktor k beträgt 0,5.',[
 ('Entfernungen und Gesamtreserve','D = 0,5 × √(400 ÷ n) führt bei einem, vier und neun Depots zu 10, 5 und rund 3,33 km. Die Reserve 100 × √n steigt zugleich auf 100, 200 und 300 Kisten. Das ist jeweils die Summe über alle Depots.'),
 ('Zusammenrechnen','Die drei Bausteine sind Transport, Lagerhaus und Reserve. Beim Einzeldepot ergibt sich 2.400 + 400 + 100 = 2.900 €. Bei vier Depots sind es 1.500 + 880 + 200 = 2.580 €. Bei neun sind es 2.000 + 1.300 + 300 = 3.600 €.'),
 ('Die Annahme prüfen','Kürzere Wege zum Endkunden und teurere Hauptläufe können zusammen auftreten. Vergleiche deshalb die angebotenen Transportkosten. Allein eine Entfernung in Kilometern ist noch kein Preis.')],
 'Kann eine IT-Lizenz das Ergebnis umkehren?', 'Wenn nur das Vierernetz betroffen ist, liegt die Schwelle bei 320 € im Monat. Bei 350 € Zusatzkosten wird es um 30 € teurer als das einzelne Depot.'),
 ('Make or Buy','Mohnstrudel schlägt Maschine','Eigenfertigung kostet 4.200 € fix pro Jahr und 0,60 € pro Stück. Der Lieferant verlangt 600 € im Jahr und 1 € je Stück inklusive Fracht. Die Maschine kann 12.500 Schachteln liefern. Genau so groß ist der Jahresbedarf.',[
 ('Kosten vergleichen','Die Differenz der Fixkosten beträgt 3.600 €. Make spart je Stück 0,40 €. Der Kostengleichstand liegt bei 3.600 ÷ 0,40 = 9.000 Stück. Bei höherer Menge ist Make in diesem Modell günstiger.'),
 ('Planmenge einsetzen','Bei 12.500 Stück ergeben sich für Make 4.200 € + 7.500 € = 11.700 €. Buy kostet 600 € + 12.500 € = 13.100 €. Die Differenz von 1.400 € ist die maximal tragbare zusätzliche Belastung für Make.'),
 ('Den entgangenen Ertrag einrechnen','Eine gesicherte alternative Nutzung mit 1.600 € Deckungsbeitrag hebt die wirtschaftlichen Kosten von Make auf 13.300 €. Buy spart 200 €. Die neue Schwelle liegt bei 5.200 ÷ 0,40 = 13.000 Stück und damit über der genannten Kapazität.')],
 'Was gilt bei identischen Stücksätzen?', 'Dann haben die Kostenlinien dieselbe Steigung. Bei ungleichen Fixkosten gewinnt die günstigere Linie für jede zulässige Menge. Bei gleichen Fixkosten herrscht überall Gleichstand.'),
 ('Zinseszins','Ein Euro wird geduldig','Ein Euro Startkapital trägt 150 Jahre lang jährlich 2 % Zinsen. Im ersten Fall sammelst du die Zinsen getrennt. Im zweiten legst du sie jedes Jahr wieder an. Die Grafik zeigt beide Gesamtbeträge einschließlich des Startkapitals.',[
 ('Einfach verzinst','Jedes Jahr kommen 0,02 € dazu. Nach 150 Jahren sind das 3 € Zinsertrag. Zusammen mit dem Anfangseuro liegen 4 € vor. Es wird kein Zins auf bereits entnommene Zinsen berechnet.'),
 ('Wiederangelegt','Der Gesamtbetrag beträgt 1 € × 1,02¹⁵⁰ ≈ 19,4996 €. Der reine Zinsertrag beträgt rund 18,4996 €. Der Unterschied zur einfachen Verzinsung beläuft sich auf rund 15,4996 €.'),
 ('Die Aussage eingrenzen','Das ist eine nominale Modellrechnung mit konstantem Satz. Kaufkraft, Steuern, reale Produktion und Energieverbrauch werden durch diese mathematische Folge allein nicht bestimmt. Für die ökologische Wirkung brauchst du ein Mengenmodell.')],
 'Was passiert bei 3 % mehr Menge und 2 % weniger Energie je Stück?', '1,03 × 0,98 = 1,0094. Der gesamte Energieverbrauch steigt um 0,94 %. Für eine absolute Senkung muss der Verbrauch je Stück um mehr als 1 − 1/1,03 ≈ 2,91 % fallen.')
]
def frame(b,title):
 b.rect(M,211,U,215,pale,9)
 b.text(title,M+16,225,S,14.2,ink,mw=U-32)
def graph(b,lines,xt,yt,xmax,ymax,xlabel,ylabel,notes=None):
 x=M+67;y=261;w=U-95;h=117
 def xp(t):return x+w*t/xmax
 def yp(t):return y+h-h*t/ymax
 for t,s in yt:
  b.line(x,yp(t),x+w,yp(t),line,.7)
  b.text(s,x-9,yp(t)-4.5,G,9.1,muted,'r')
 for t,s in xt:b.text(s,xp(t),y+h+8,G,9.2,muted,'c')
 b.line(x,y,x,y+h,muted);b.line(x,y+h,x+w,y+h,muted)
 for c,pts in lines:
  p=[(xp(t),yp(u))for t,u in pts];b.path(p,None,c,2,False)
  for tx,ty in p if len(pts)<10 else [p[-1]]:b.dot(tx,ty,3.3,white,c,1.8)
 for q,r,s,c in notes or []:b.text(s,xp(q),yp(r)-4,B,9.4,c)
 b.text(ylabel,M+16,405,B,9.6,muted)
 b.text(xlabel,W-M-17,405,B,9.6,muted,'r')
def draw(b,j):
 if j==0:
  frame(b,'Vom Teig zum guten Stück · Kapazität je Stunde')
  for i,t in enumerate(['Formen','Ofen','Verpacken','Gute Stück']):
   x=M+14+i*123
   b.text(t,x+54,260,B,10.6,muted,'c')
   for k,num in enumerate([[120,150,100,95],[120,150,140,114]]):
    c=red if i==[2,0][k] else ink if i==3 else teal
    b.label(str(num[i]),x,285+k*44,106,32,c,white,16,D,5)
    if i<3:b.arrow(x+107,301+k*44,x+121,301+k*44,muted,1.2,5)
  b.text('Oben vor dem Ausbau, unten mit schnellerer Verpackung. Rot markiert den Engpass.',M+15,391,G,10.2,ink,mw=U-30)
 elif j==1:
  frame(b,'Was abgerechnet wird und was Kosten verursacht')
  x=M+17;w=U-34
  b.rect(x,268,w,32,red,4)
  b.rect(x,268,w*3840/4410,32,teal,4)
  b.text('3.840 km mit Ladung',x+11,278,B,11,white)
  b.text('570 leer',x+w-8,279,B,9.9,white,'r')
  b.line(x,312,x+w,312,ink,.9)
  for xx in [x,x+w]:b.line(xx,308,xx,316,ink,1)
  b.text('4.410 km Betriebsleistung',W/2,320,B,10.5,ink,'c')
  for i,(tag,value) in enumerate([('ERLÖS','7.872,00 €'),('KOSTEN','6.971,48 €'),('GEWINN','900,52 €')]):
   xx=x+164*i;b.sign(tag,xx,354,muted,10.3)
   b.text(value,xx,375,F,18,teal if i==2 else ink)
   if i!=2:b.text('−' if i==0 else '=',xx+135,374,B,18,red)
 elif j==2:
  frame(b,'Der Umsatz steht auf beiden Ästen')
  x=M+15;y=266
  for i,(tag,val) in enumerate([('Marge','85 ÷ 1.200'),('Umschlag','1.200 ÷ 180')]):
   yy=y+77*i
   b.rect(x,yy,147,56,white,6)
   b.sign(tag,x+12,yy+9,muted,10.3)
   b.text(val,x+12,yy+28,B,13)
   b.arrow(x+151,yy+28,x+176,yy+28,ink,1.2)
   b.label(['7,0833 %','6,6667'][i],x+180,yy+7,107,42,[red,teal][i],white,14,B)
   b.line(x+287,yy+28,x+316,yy+28,ink,1.45)
   b.line(x+316,yy+28,x+316,y+66.5,ink,1.45)
  b.num('×',x+316,y+66.5,12,ink,white,16)
  b.arrow(x+329,y+66.5,x+355,y+66.5,ink,1.5)
  b.rect(x+359,y+34,117,65,ink,6)
  b.sign('ROI',x+417,y+45,gold,11.3,80,'c')
  b.text('47,22 %',x+417,y+65,S,18,white,'c')
 elif j==3:
  frame(b,'Dieselbe Arbeit, weniger Zeit vor der Tür')
  for i,v in enumerate([42,18]):
   x=M+78;y=269+i*50;w=(U-112)/54
   b.text(['Bisher','Pilot'][i],M+16,y+11,B,10.8,ink)
   for j,n in enumerate([6,4,2,v]):
    b.rect(x,y,w*n,31,[teal,blue,gold,red][j])
    b.text(n,x+w*n/2,y+10,B,10.5,ink if j==2 else white,'c')
    x+=w*n
   b.text(v+12,x+6,y+9,D,13,ink)
  for i,t in enumerate(['Bearbeiten','Weg','Kontrollieren','Warten']):
   x=M+17+103*i;b.rect(x,374,10,10,[teal,blue,gold,red][i],2)
   b.text(t,x+15,373,B,9.3)
  b.text('Alle Zeiten in Minuten. Die Balken beginnen beim Eintritt in denselben Prozess.',M+17,398,G,9.7,muted)
 elif j==4:
  frame(b,'Schwankungen bei gleichem Mittelwert')
  for i,(t,c) in enumerate([('Absatz',teal),('Handel',blue),('Mühle',red)]):
   b.text(t,W-M-159+i*51,227,B,9.3,c)
  graph(b,[(c,list(enumerate(seq)))for c,seq in [(red,[100,160,40,100]),(blue,[100,130,70,100]),(teal,[100,110,90,100])]],[(t,str(t+1)) for t in range(4)],[(t,str(t)) for t in [40,70,100,130,160]],3,170,'Woche','Kisten')
 elif j==5:
  frame(b,'Kleinere Zustellgebiete, mehr Reserve im Gesamtnetz')
  for i,(n,r,cost)in enumerate([(1,100,'2.900 €'),(2,200,'2.580 €'),(3,300,'3.600 €')]):
   x=M+87+166*i
   b.text(str(n*n)+(' Depot' if n==1 else ' Depots'),x,252,B,10.6,ink,'c')
   for a in range(n):
    for d in range(n):
     w=73/n;xx=x-36.5+a*w;yy=272+d*w
     b.rect(xx,yy,w,w,mint if i==1 else white,0,'#83a39c',.7)
     b.dot(xx+w/2,yy+w/2,4,teal)
   b.text(str(r)+' Kisten',x,356,B,10.3,muted,'c')
   b.text(cost,x,377,F,16,teal if i==1 else ink,'c')
 elif j==6:
  frame(b,'Der Schnittpunkt ohne zusätzliche Flächennutzung')
  graph(b,[(teal,[(0,4200),(16000,13800)]),(red,[(0,600),(16000,16600)])],[(0,'0'),(5000,'5.000'),(9000,'9.000'),(12500,'12.500'),(16000,'16.000')],[(0,'0'),(5000,'5.000'),(10000,'10.000'),(15000,'15.000')],16000,17500,'Schachteln pro Jahr','Euro pro Jahr',[(1200,6800,'Make',teal),(12600,15150,'Buy',red)])
  x=M+67+(U-95)*9000/16000;y=378-117*9600/17500
  b.line(x,y,x,378,ink,1,[3,2]);b.dot(x,y,4.7,gold,ink,1)
 elif j==7:
  frame(b,'Gesamtbetrag mit und ohne Wiederanlage')
  graph(b,[(teal,[(t,1+.02*t)for t in range(151)]),(red,[(t,1.02**t)for t in range(151)])],[(t,str(t))for t in range(0,151,30)],[(t,str(t))for t in range(0,21,5)],150,20,'Jahre','Euro',[(78,12.5,'Wiederanlage',red),(101,1.42,'Einfache Verzinsung',teal)])
def labpages(b):
 for i,(label,title,lead,steps,question,answer) in enumerate(models):
  ch=chapters_lab[i];ac=teal if i%2==0 else red
  b.start('Rechenwerkstatt' if i==0 else label,0 if i==0 else 1,tag='Rechenwerkstatt    /    '+label,name='Zum Kapitel '+str(ch).zfill(2)+'    ·    S. '+str(chapterpage(ch)),section='Modell '+str(i+1)+' von 8',accent=ac,page=133+i)
  b.internal(chapterpage(ch),W-231,18,190,20)
  b.sign('Modell '+str(i+1).zfill(2),M,64,ac,11.8)
  b.text(title,M,84,F,25,ink,mw=U-78)
  b.qr('/lernen#labor/'+str(ch),W-M-65,56,65)
  b.text('Im Labor',W-M-32,123,B,9,teal,'c')
  b.url(base+'/lernen#labor/'+str(ch),W-M-65,121,65,16)
  b.boxtext(lead,M,132,U,65,G,11.5,ink,1.37,'l','c')
  draw(b,i)
  y=448
  def h(sz):return sum(th(t,U-35,G,sz,1.33)+23 for a,t in steps)
  size=best(11.25,9.8,h,238)
  for k,(heading,text) in enumerate(steps):
   b.num(k+1,M+10,y+7,9.5,ac,white,11.4)
   b.text(heading,M+31,y,B,12.4,ink)
   y=b.para(text,M+31,y+18,U-35,G,size,ink,1.33,limit=687)+5+(238-h(size))/3
  b.rect(M,695,U,91,mint,7)
  b.boxtext(question,M+15,702,U-30,29,B,11.3,teal,1.22)
  b.boxtext(answer,M+15,736,U-30,44,G,10.5,ink,1.29,'l','t',9.4)
