from core import *
def glossary(b):
 def norm(s):return s.lower().replace('ä','a').replace('ö','o').replace('ü','u').replace('ß','ss')
 terms=sorted([(a,d,l['id']) for l in ls for a,d in l['terms']],key=lambda t:norm(t[0]))
 assert len({a for a,d,ch in terms})==96
 for i in range(8):
  rows=terms[12*i:12*(i+1)]
  index=rows[0][0][0]+' – '+rows[-1][0][0]
  b.start('Glossar · 96 Begriffe' if not i else 'Glossar · '+index,0 if i==0 else 1,tag='Glossar    /    '+str(i+1)+' von 8',name='Die Kapitelnummer führt direkt zum Thema.',section='Begriffe '+index,accent=teal,page=157+i)
  b.text(index,M,65,F,28,ink)
  b.text('Online abfragen  →',W-M,79,B,10.5,teal,'r')
  b.url(base+'/lernen#karten',W-M-126,69,126,27)
  for j,(term,definition,c) in enumerate(rows):
   y=110+j*56.1
   b.line(M,y,W-M,y,line)
   if term=='Kundenauftragsentkopplungspunkt':term='Kundenauftrags-\nentkopplungspunkt'
   b.boxtext(term,M,y+5,141,46,B,11.45,ink,1.22,'l','c',9.5)
   b.boxtext(definition,M+150,y+4,U-191,48,G,10.55,muted,1.28,'l','c',9.15)
   b.num(wrapnum(c),W-M-13,y+27,11,palette[sec(c)],white,10.6)
   b.internal(chapterpage(c),M,y+2,U,51)
def sources(b):
 b.start('Quellen und Stoffabgleich',tag='Quellen    /    1 von 2',name='Zum Nachschlagen in den Kursunterlagen',section='Fundstellen',accent=blue,page=165)
 b.cap('Lehrveranstaltung und Basisliteratur','Woher kommt der Stoff?',maxsize=28,accent=blue)
 b.para('Diese Zuordnung verwendet die gedruckten Seitenzahlen der Bücher. Bei Kursfolien ist jeweils angegeben, ob sich die Zahl auf die PDF-Seite oder die Folie bezieht. Das Lernbuch und die Aufgaben sind eigenständig verfasst.',M,132,U,G,11.3,ink,1.36)
 y=203
 for h,t in [
 ('Prüfungsrahmen und Lesehinweise','Die Einführung zum Logistikmanagement, die Leseliste und die markierten Abschnitte der BLP-Inhaltsübersicht bilden die Grundlage für die Kapitelwahl. Das Lernbuch ist eine eigenständige Lernhilfe. Eigene Aufgaben und Beispiele dienen dem Transfer.'),
 ('Kummer, Grün und Jammernegg (Hrsg.)','Grundzüge der Beschaffung, Produktion und Logistik, 4. Auflage, Pearson, ISBN 978-3-86894-287-3. Im Folgenden kurz BLP. Der verfügbare Auszug deckt den ersten Teil mit den Fallstudien ab. Die Farbhervorhebungen der Inhaltsübersicht reichen bei Kapitel 5 bis einschließlich 5.3.'),
 ('Kapitel 01 und 02 · Wirtschaften und Ebenen','BLP 1.1–1.7, S. 26–40, und 2.1–2.4, S. 42–50. „BLP Teil 1_1“, insbesondere PDF-S. 12–26. Die Terminliste gewichtet Kapitel 1 ausführlich, Kapitel 2 als Überblick.'),
 ('Kapitel 03 bis 05 · Faktoren, Effizienz und Kapital','BLP 3.1–3.6, S. 52–64. „BLP Teil 1_2“, PDF-S. 11–45, und „Kapital – Betriebsvermögen“, Folien 2–6. Die Tabellen PROD_WIRT und DuPont_ROI liefern Kontrollwerte für Werkstatt und Rechenbeispiele. Das Stuhlbeispiel verwendet einen anderen Änderungsnenner als der Produktionsbetrieb.'),
 ('Kapitel 06 und 07 · Prozesse und Lieferketten','BLP 4.1–4.7, S. 66–79, und 5.1–5.3, S. 82–89. „BLP Teil 1_2“, PDF-S. 47–55. Für 4.1–4.4 ist eine detaillierte Vorbereitung vorgesehen, für 4.5–4.6 ein Überblick. Varianzvergleiche und die konkreten Zeitexperimente vertiefen den Stoff.'),
 ('Kapitel 08 · Zwei Fallstudien','BLP 6.1 „Der Mann, der verwöhnt“, S. 100–114, und 6.2 über Kühne + Nagel und die Druckerlogistik, S. 115–129. Die Übertragung auf Kipferl & Co. und die Rechenaufgaben nutzen eigene Annahmen.')]:
  b.text(h,M,y,S,14.4,ink,mw=U)
  y=b.para(t,M,y+22,U,G,10.55,ink,1.31,limit=763)+17
 b.rect(M,675,U,69,slate,6)
 b.sign('Direkt zum Rechenbeispiel',M+12,684,blue,10.6)
 for i,(t,pg) in enumerate([('Produktivität · S. 31',31),('Fracht · S. 134',134),('ROI · S. 135',135),('Zeit · S. 136',136)]):
  x=M+12+i*124
  b.label(t,x,705,113,24,ink,white,9.3,B,4)
  b.internal(pg,x,705,113,24)
 b.line(M,759,W-M,759,line)
 b.text('Bibliografie der WU  →',M,770,B,9.7,teal)
 b.url('https://research.wu.ac.at/de/publications/grundz%C3%BCge-der-beschaffung-produktion-und-logistik-15/',M,763,146,23)
 b.text('Buch auf der Website  →',W-M,770,B,9.7,teal,'r')
 b.url(base+'/lernen#buch',W-M-180,763,184,23)
 b.start('Strategie, Beschaffung und Exkurs',1,tag='Quellen    /    2 von 2',name='Leseschwerpunkte und ergänzende Modelle',section='Fundstellen',accent=blue,page=166)
 b.text('Strategie, Netze und Beschaffung',M,66,F,25.9,ink,mw=U)
 y=119
 for h,t in [
 ('Die weiteren Bücher','Hans-Christian Pfohl, Logistikmanagement. Konzeption und Funktionen, 3. Auflage, Springer, 2016, DOI 10.1007/978-3-662-48784-6. Christof Schulte, Logistik. Wege zur Optimierung der Supply Chain, 7. Auflage, Vahlen. Für Schulte folgt die Auswahl den Seiten 39–45 der Terminliste. Diese stehen in der vorliegenden Ausgabe in Kapitel 2.'),
 ('Kapitel 09 und 10 · Konzeption und Erfolg','Pfohl S. 1–18, 23–32 und 47–74. Die 4r-Regel folgt der Fassung auf S. 4. Die Trennung von Kapazitätsnutzung und Leistungsgrad folgt S. 53–54. „LOGMGMT Strategie“, Folien 12–13, ergänzt die Einordnung der Wertschöpfung.'),
 ('Kapitel 11 und 12 · Strategie und Dienstleistung','Pfohl S. 79–95 und Schulte S. 39–45. „LOGMGMT Strategie“, PDF-S. 4–11 und 14–24. „LOGMGMT LDL Strategie“, Folien 2–6, 11–17 und 20–21. Die Nachfragekurve auf S. 96–97 bei Pfohl beschreibt eine mögliche Beziehung. Ihre Form ist kein Naturgesetz.'),
 ('Kapitel 13 und 14 · Netz und Varianten','„LOGMGMT Netzwerkstrategien“, Folien 2–31. Die Präsentation ergänzt gegenüber der PDF-Fassung die Folien 8–9 und 25–26. Vertiefung mit Pfohl S. 97–125 und 127–128. Die zwei Wurzelbeziehungen stehen auf S. 107–108.'),
 ('Kapitel 15 · Reichweite des Materials','Der vorliegende BLP-Scan enthält die Gliederung, aber keinen Volltext der Kapitel 7, 8 und 10. Die BB-Liste nennt 7, S. 136–147, und 10, S. 176–186. Die Einführung verweist auf 7 und 8. Für die Erklärungen dienen ergänzend Schulte S. 261–262, 427–475, 510–514 und 620–640 sowie eigene Kostenmodelle. Bedarfsermittlung bleibt ein Zusatz.'),
 ('Kapitel 16 · Exkurs','„OEKO 2026 – Schwierigkeiten etwas zu ändern – Kapitalismus“, Folien 6–8, 11 und 13–22. „Zins_Zinseszins“, Tabelle1, C2–C4, C7 und C9. Die Kontrollrechnung auf S. 140 trennt Endbetrag und Ertrag. Der ökologische Transfer ist eine eigene Modellaufgabe.')]:
  if web_mode:t=t.replace('Die BB-Liste','Die Leseliste')
  b.text(h,M,y,S,14.2,ink,mw=U)
  y=b.para(t,M,y+21,U,G,10.7,ink,1.32,limit=749)+17
 b.rect(M,638,U,96,slate,6)
 b.sign('Quellen und Übungsannahmen trennen',M+14,651,blue,10.6)
 b.para('Die Schauplätze von Kipferl & Co., die Aufgaben und die Spielregeln dienen dem Üben. Die Probeklausuren sind keine Prüfungsprotokolle. In einer echten Klausur gelten die vorgegebenen Annahmen und die aktuellen Hinweise der Lehrveranstaltung. Die Illustrationen wurden für dieses Buch mit KI-Unterstützung gestaltet.',M+14,672,U-28,G,10.45,ink,1.29,limit=731)
 b.line(M,752,W-M,752,line)
 b.text('Pfohl bei Springer  →',M,766,B,10,teal)
 b.url('https://link.springer.com/book/10.1007/978-3-662-48784-6',M,758,131,26)
 b.text('Webausgabe · Die Originalunterlagen sind separat erhältlich.',W-M,766,G,9.4,muted,'r')
game=[
 ('Montagmorgen in Favoriten','Welche Station begrenzt den Durchsatz nach deiner Verstärkung?',3),
 ('Das Mehl-Fiasko','Wann ist ein weiterer Sack billiger als eine zweite Anfahrt?',15),
 ('Die Kipferl-Panik','Wann glättet eine Bestellung das Signal, wann verschiebt sie nur den Engpass?',7),
 ('Ein Lager oder fünf?','Welches Netz erfüllt die Zeitvorgabe mit den geringsten Gesamtkosten?',13),
 ('Der grantige Kaffeehausbesitzer','Welche Reihenfolge rettet die Zusage? Was kostet eine zweite Tour?',12),
 ('Marille oder Nuss?','Ab wann lohnt es sich, die Füllung erst nach dem Auftrag festzulegen?',14),
 ('Die zweite Backstube','Wo schneiden sich die Kostenlinien und ist die Menge machbar?',15),
 ('Mission Gewinnzone','Welcher Ast des DuPont-Baums verändert sich durch deine Entscheidung?',5)]
def back(b):
 b.start('Die acht Spielmissionen',tag='Kipferl & Co.    /    Spielplan',name='Ein Klick auf die Zeile öffnet die Schicht.',accent=red,section='Simulation',page=167)
 b.sign('Jetzt disponierst du',M,64,red,11.3)
 b.text('Deine acht Schichten',M,85,F,29,ink,mw=U-95)
 b.qr('/spiel',W-M-78,54,78)
 b.text('Zum Spiel',W-M-39,135,B,9.2,teal,'c')
 b.url(base+'/spiel',W-M-76,131,76,17)
 b.para('Triff eine Entscheidung und notiere vorher deine Erwartung. Lies nach der Auslieferung die Abrechnung. Ändere beim zweiten Versuch nur einen Hebel. Kannst du den Unterschied erklären?',M,128,U-97,G,11.2,ink,1.4)
 for i,(label,prompt,ch) in enumerate(game):
  y=213+i*59.4
  b.line(M,y,W-M,y,line)
  b.num(wrapnum(i+1),M+13,y+26,12.5,red if not i%2 else teal,white,12.5)
  b.text(label,M+39,y+8.5,S,13.2,ink,mw=U-133)
  b.boxtext(prompt,M+39,y+28,U-112,29,G,10.2,muted,1.25,'l','t')
  b.url(base+'/spiel#mission/'+str(i+1),M,y+1,U-76,57)
  b.label('Kap. '+wrapnum(ch),W-M-55,y+15,55,22,ink,white,9.6,B)
  b.internal(chapterpage(ch),W-M-57,y+10,59,32)
 b.rect(M,694,U,92,ink,9)
 b.sign('Freies Spiel    /    Eine ganze Woche',M+15,707,gold,11.3)
 b.para('Dein heutiger Service beeinflusst die Nachfrage von morgen. Plane sieben Tage und beobachte, welche Folgen sich erst später zeigen. Spiele dieselbe Ausgangslage noch einmal mit einer anderen Strategie.',M+15,731,U-30,G,10.6,white,1.3,limit=779)
 b.url(base+'/spiel#frei',M,694,U,92)
 b.start('Dein persönlicher Lernplan',tag='Lernplan    /    Persönliche Kontrolle',name='Im PDF anklicken oder auf Papier abhaken',accent=teal,section='Lernplan',page=168)
 b.cap('Drei Durchgänge, ein Ziel','Bereit für die letzte Lieferung?',maxsize=26.7,accent=teal)
 b.para('Setz den ersten Haken nach dem Lesen. Den zweiten verdienst du dir mit einer freien Erklärung. Der dritte folgt, wenn du eine Aufgabe am nächsten Tag ohne Hilfe lösen kannst. Speichere das ausgefüllte PDF als eigene Kopie.',M,127,U,G,11.15,ink,1.37)
 b.rect(M,197,U,30,ink,5)
 b.sign('Kapitel',M+12,206,white,10.5)
 for j,t in enumerate(['Gelesen','Erklärt','Gelöst']):b.sign(t,W-M-177+j*70,206,white,10.5,67,'c')
 for i,l in enumerate(ls):
  y=231+i*25.55;ac=palette[i//4]
  if i%2==0:b.rect(M,y,U,25.55,pale,2)
  b.text(wrapnum(i+1),M+12,y+6,D,12.1,ac)
  b.text(l['short'],M+39,y+6,B,10.8,ink,mw=248)
  b.internal(chapterpage(i+1),M,y+1,U-225,23)
  for j,t in enumerate(['Gelesen','Erklaert','Geloest']):
   x=W-M-177+j*70
   b.c.acroForm.checkbox(name=f'Kapitel{i+1}_{t}',tooltip=f'{i+1:02} {t}',x=x-6.1,y=H-y-19.1,buttonStyle='check',borderWidth=.75,borderColor=col(teal),fillColor=area(white),textColor=col(teal),size=12.8,fieldFlags='',forceBorder=True)
 b.rect(M,661,U,125,cream,8)
 b.sign('Noch offen?',M+16,675,red,11.5)
 b.para('Schreib die Nummer der Aufgabe auf, die dich am meisten aufgehalten hat. Starte die nächste Runde genau dort. Im Browser führt dich das Nummernfeld im Übungsraum direkt zur Aufgabe.',M+16,696,U-32,G,10.8,ink,1.3,limit=741)
 b.c.acroForm.textfield(name='Naechster_Versuch',tooltip='Aufgabe und Grund',x=M+16,y=H-775,width=U-32,height=24,fontSize=11,fontName='Helvetica',textColor=col(ink),borderColor=col(teal),fillColor=area(white),borderWidth=.7,fieldFlags='',maxlen=76)
def endpages(b):
 glossary(b);sources(b);back(b)
