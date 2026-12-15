from core import *
kern=[
 ('Was teilst du bei Wirtschaftlichkeit und Umsatzrendite?','Wirtschaftlichkeit = Leistung ÷ Kosten. Umsatzrendite = Gewinn ÷ Umsatz. Bei 600 € Umsatz als einziger Leistung und 500 € Kosten ergibt das 600 ÷ 500 = 1,20 und 100 ÷ 600 = 16,67 %.',4),
 ('Wann bringt ein zweiter Ofen mehr Gebäck ins Regal?','Wenn der Ofen den Durchsatz begrenzt und die nächsten Stationen Reserven haben. Schafft der Ofen 150 Stück je Stunde, der Packtisch aber nur 100, hilft ein zweiter Ofen allein nicht.',3),
 ('Kann wenig Marge einen hohen ROI ergeben?','Ja. 4 % Umsatzrentabilität bei zehn Kapitalumschlägen ergeben 40 % ROI. Ist der Umsatz auf beiden Rechenästen gleich, kannst du mit Gewinn ÷ Gesamtvermögen gegenprüfen.',5),
 ('30 Körbe je Stunde, 30 Minuten Durchlaufzeit. Bestand?','Nach Little gilt im stabilen Betrieb für die Mittelwerte Bestand = Durchsatz × Durchlaufzeit. Wandle zuerst 30 Minuten in 0,5 Stunden um. Dann sind 30 Körbe/h × 0,5 h = 15 Körbe im System.',6),
 ('Wie entsteht der Bullwhip-Effekt und was hilft?','Deutet jede Stufe die Sicherheitszuschläge ihrer Kunden als echte Nachfrage, schwanken die Bestellungen zur Quelle hin stärker. Gemeinsame Kassendaten zeigen den tatsächlichen Absatz.',7)]
forms1=[
 ('Produktivität','Ausbringungsmenge ÷ Faktormenge','Personenstunden sind Personen × Stunden je Person. Jede Teilproduktivität hat ihre eigene Einheit.',4),
 ('Engpass und Gutmenge','kleinste Stationsrate × Laufzeit × Gutanteil','Serielle Linie im eingeschwungenen Zustand, gemeinsame Einheit, Ausschuss am Ende. Bei fixem Rezept reichen die verfügbaren Mengen für das Minimum der einzelnen Stückzahlen.',3),
 ('Wirtschaftlichkeit','bewertete Leistung ÷ Kosten','Bei der Erfolgsrechnung ggf. Ertrag ÷ Aufwand. Über eins liegt der Zähler über dem Nenner. Nutze dieselbe Periode und dieselbe Abgrenzung.',4),
 ('Last- und Verkehrsleistung','Last-km = Gesamt-km − Leer-km','tkm = Σ (Last-km × Tonnen je Abschnitt). Diesel in Litern = Gesamt-km × Verbrauch je 100 km ÷ 100. Treibstoffproduktivität = Gesamt-km ÷ Liter.',4),
 ('Gewinn und Umsatzrendite','Gewinn ÷ Umsatz × 100 = Umsatzrendite in %','Ertrag minus Aufwand ergibt den Erfolg der gewählten Stufe. Die betriebliche Rechnung und der Jahresüberschuss nach Zinsen und Steuern können verschiedene Zähler liefern.',5),
 ('Kapitalumschlag und ROI','ROI in % = Umsatzrendite in % × Umsatz ÷ Kapital','Kapital hier gleich Gesamtvermögen. Kontrolle mit Gewinn ÷ Kapital × 100. Sinkt die Kapitalbindung bei positivem, gleichem Gewinn, steigt der ROI.',5),
 ('Änderungsrate','(neuer Wert − alter Wert) ÷ alter Wert × 100','Bei ausdrücklich anderer Basis den genannten Nenner wählen. 12 % auf 15 % sind +3 Prozentpunkte oder +25 % relativ. Bei Startwert null ist die relative Änderung undefiniert.',4)]
forms2=[
 ('Zeit und Bestand','mittlerer Bestand = Durchsatz × mittlere Durchlaufzeit','Gleiche Prozessgrenze, gleiche Zeiteinheit und stabiler Zustand. Anteil wertschöpfender Zeit = wertschöpfende Zeit ÷ gesamte Durchlaufzeit.',6),
 ('Kapazität und Leistung','Nutzungsgrad der Zeit = genutzte ÷ verfügbare Zeit','Leistungsgrad = Istmenge ÷ Sollmenge bei gleicher Nutzungsdauer. Erst beide Faktoren zusammen erklären die Menge pro verfügbarer Stunde.',10),
 ('Service und Streuung','gemeinsame Quote = vollständig erfüllte Fälle ÷ alle Fälle','Vollständig bedeutet hier, dass alle vereinbarten Kriterien zugleich erfüllt sind. Für den Bullwhip vergleichst du Bestellvarianz und Absatzvarianz bei Absatzvarianz größer null.',12),
 ('Netz mit n Lagern','S(n) = S(1) × √n     ·     D(n) = k × √(F ÷ n)','S bezeichnet die Gesamtreserve, D die mittlere Entfernung, F die Marktfläche. Für m Quellen und n Ziele entstehen bei direkt vollständiger Verbindung m × n Relationen, über eine Nabe m + n.',13),
 ('Beschaffung','Netto = max(0, Brutto − frei verfügbar − sichere Zugänge)','Reservierte oder als Sicherheit gesperrte Mengen fehlen im frei verfügbaren Bestand. Ziehe jede Position nur einmal ab. Der Zugang muss rechtzeitig eintreffen.',15),
 ('Make or Buy','x* = (Fix Make − Fix Buy) ÷ (variabel Buy − variabel Make)','Bei unterschiedlicher Steigung. Rechne entgangene Beiträge zur belasteten Alternative. Setze die tatsächliche Planmenge in beide Kostenfunktionen ein und prüfe Kapazität und Qualität.',15),
 ('Zinseszins','Endkapital = Startkapital × (1 + i)ⁿ','i als Dezimalzahl je Periode, n als Zahl der Perioden. Zinsertrag bei Wiederanlage = Endkapital − Startkapital. Einfache Zinsen = Startkapital × i × n.',16)]
spoken=[
 ('Begründen','Ist eine pünktliche Sonderfahrt effizient?','Die Fahrt erfüllt das Terminziel. Ihre Effizienz hängt davon ab, ob dasselbe Ziel mit weniger Aufwand erreichbar war. Vergleiche mit der regulären Tour bei gleicher Lieferqualität.',4),
 ('Abgrenzen','Strategisch, taktisch oder operativ?','Ein Depotstandort prägt das Netz über Jahre. Eine Saisonflotte stellt Kapazität bereit. Die heutige Tour nutzt sie. Nenne neben dem Zeithorizont die Reichweite der Entscheidung.',2),
 ('Gegenüberstellen','Wie unterscheiden sich Bäckerei und Druckerlogistik?','Beim Gebäck verdirbt die zeitliche Verkaufschance rasch. Ein standardisiertes Grundgerät kann bis zur Länderzuordnung mehreren Märkten dienen. Die späte Festlegung spart Variantenbestand, braucht aber Zeit für die Anpassung.',8),
 ('Einordnen','Neue Stadt, gleiches Kipferl. Welches Feld bei Ansoff?','Markterschließung. Ein bestehendes Produkt erreicht einen neuen Markt. Prüfe, ob das zugesagte Zeitfenster vom alten Depot aus erfüllt werden kann. Eine zusätzliche Tour ist eine mögliche Folge.',11),
 ('Anwenden','Wo liegt der CODP einer beschrifteten Torte?','Standardböden warten auf den Auftrag. Ab der verbindlichen Namensmeldung startet die auftragsbezogene Fertigstellung. Die Grenze trennt den prognosegetriebenen Vorlauf vom kundenbezogenen Teil.',14),
 ('Bewerten','Wann lohnt sich ein zweiter Lieferant?','Dual Sourcing kann Ausfälle abfedern, erfordert aber Abstimmung und kann Mengenrabatte schmälern. Prüfe, ob die zweite Quelle unabhängig ist und kurzfristig liefern kann.',15)]
def fastpages(b):
 b.start('Cram-Modus · 5, 15 und 30 Minuten',tag='Cram-Modus',name='Kurz vor der Prüfung',accent=red,section='Fünf Minuten',page=141)
 b.cap('Fünf Fragen in fünf Minuten','Noch eine Bim bis zur Klausur?',maxwidth=U-80,maxsize=25.3)
 b.qr('/lernen#express',W-M-65,52,65)
 b.text('Express starten',W-M-32,119,B,9,teal,'c',79)
 b.url(base+'/lernen#express',W-M-73,115,82,16)
 b.boxtext('Decke die Antworten ab und gib dir je eine Minute. Brauchst du einen zweiten Versuch, führt die Kapitelnummer zur passenden Erklärung. Online passt sich die Runde deinen Fehlern an.',M,136,U,51,G,11.1,ink,1.37)
 y=205
 for i,(q,a,ch) in enumerate(kern):
  b.line(M,y,W-M,y,line)
  b.num(i+1,M+14,y+23,12.5,red if i%2==0 else teal,white,13.3)
  b.text(q,M+39,y+14,S,14.3,ink,mw=U-99)
  b.label('Kap. '+wrapnum(ch),W-M-50,y+11,50,21,ink,white,9.3,B,4)
  b.internal(chapterpage(ch),W-M-53,y+8,55,26)
  b.boxtext(a,M+39,y+38,U-43,53,G,10.75,ink,1.33,'l','t',10)
  y+=93
 for i,(n,title,t,pg) in enumerate([('15','Minuten','Fünf Fragen, danach die Formeln auf S. 142 und 143. Erfinde zu zwei Formeln eigene Zahlen.',142),('30','Minuten','Zusätzlich die sechs mündlichen Fälle auf S. 144. Übe danach deine größte Lücke im Labor.',144)]):
  x=M+i*(U/2+6);w=U/2-6
  b.rect(x,683,w,103,ink if i==0 else teal,8)
  b.text(n,x+13,695,F,20,white)
  b.sign(title,x+51,702,gold,11.7)
  b.para(t,x+13,728,w-26,G,10.25,white,1.31,limit=784)
  b.internal(pg,x,683,w,103)
 for idx,(title,rows) in enumerate([('Mengen, Kosten und Rendite',forms1),('Prozesse, Netze und Entscheidungen',forms2)]):
  b.start('Formeln · '+title,1,tag='Cram-Modus    /    Formeln',name='Lies zuerst nur die linke Seite und nenne die Formel.',accent=teal,section='Formeln '+str(idx+1)+' von 2',page=142+idx)
  b.sign('Nachschlagen und abfragen',M,63,teal,11.5)
  b.text(title,M,84,F,25,ink,mw=U)
  for i,(k,e,d,ch) in enumerate(rows):
   y=134+i*92.5
   b.line(M,y,W-M,y,line)
   b.boxtext(k,M,y+12,116,43,S,min(12.4,115/width(k,S,1)) if ' ' not in k else 12.4,ink,1.14,'l','t')
   b.sign('Kap. '+wrapnum(ch),M,y+64,teal,10.2)
   b.internal(chapterpage(ch),M,y+7,117,77)
   b.rect(M+129,y+12,U-129,22,tints[(idx+i)%4],4)
   b.text(e,M+139,y+17.5,B,10.7,ink,mw=U-147)
   b.boxtext(d,M+130,y+40,U-131,49,G,10.05,ink,1.23,'l','t',9.4)
 b.start('Sechs offene Fragen zum Abfragen',1,tag='Cram-Modus    /    Freie Antworten',name='Erkläre die Fachbegriffe am Fall.',accent=red,section='Mündlich üben',page=144)
 b.cap('Je zwei Minuten, dann drei Minuten Fehleranalyse','Erklär’s ohne Spickzettel',maxsize=27)
 for i,(t,q,a,ch) in enumerate(spoken):
  y=135+i*106.9
  b.line(M,y,W-M,y,line)
  b.sign(t,M,y+11,red,10.6)
  b.text('Kapitel '+wrapnum(ch)+'  →',W-M,y+11,B,9.4,teal,'r')
  b.internal(chapterpage(ch),W-M-82,y+6,82,22)
  b.text(q,M,y+31,S,14,ink,mw=U)
  b.boxtext(a,M,y+55,U-3,47,G,10.85,ink,1.34,'l','t',10)
