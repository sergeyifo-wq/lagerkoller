from core import *
from personality import coverart
def cover(b):coverart(b,'book')
def intro(b):
 b.start('So arbeitest du mit dem Buch',tag='Los geht’s',name='Eine Frühschicht in Wien',section='Wegweiser',accent=red,page=2)
 y=b.cap('Dein erster Dienst','Die Kipferl müssen um acht da sein.')
 t='Um sechs läutet bei Anna das Telefon. Ein Hotel hat doppelt so viele Gäste wie erwartet. „Dann backen wir halt mehr“, ruft jemand. Anna schaut auf das volle Packband. Hier beginnt Logistikmanagement.'
 y=b.para(t,M,y+15,U,G,13,ink,1.44)
 y+=15
 b.rect(M,y,U,119,ink,10)
 b.sign('Die Leitfrage',M+18,y+15,gold,11.4)
 b.para('Wie bekommt der Gast sein Frühstück, ohne dass anderswo die Kosten, Bestände oder Wartezeiten aus dem Ruder laufen?',M+18,y+39,U-36,S,18.3,white,1.21,limit=y+117)
 y+=142
 b.text('Pro Kapitel ein Durchgang',M,y,S,21)
 y+=37
 for i,(tag,body) in enumerate([
 ('Vermute zuerst.','Tippe auf das Meme am Kapitelanfang. Löse die Bildfrage, bevor du den Fall liest. Was war dein erster Gedanke?'),
 ('Erkläre die vier Bausteine.','Teste oben die verlinkte Meme-Frage. Lies den Abschnitt. Decke die Antwort unten ab und gib sie laut in eigenen Worten.'),
 ('Rechne selbst.','Stoppe vor dem ersten Lösungsschritt im Fallbeispiel. Notiere Größen, Einheiten und Formel. Begründe das Ergebnis in einem Satz.'),
 ('Prüfe ohne Vorlage.','Löse die sieben Aufgaben. Vergleiche erst danach mit den Antworten auf der nächsten Seite. Auf der Website findest du jede Aufgabe über ihre Nummer.')]):
  b.num(i+1,M+13,y+13,12,teal if i%2==0 else red)
  b.text(tag,M+40,y,B,12.4)
  y=b.para(body,M+40,y+19,U-40,G,10.9,muted,1.37,limit=657)+13
 y=max(y+6,650)
 b.rect(M,y,U,786-y,mint,10)
 b.qr('/lernen',M+12,y+(786-y-83)/2,83)
 b.sign('Buch und Browser',M+111,y+17,teal,11.5)
 b.para('„Online“ in der Fußzeile öffnet die passende Stelle auf der Website. Auch die QR-Codes sind anklickbar. Sichere deine PDF-Antworten in einer eigenen Kopie.' if web_mode else 'Die QR-Codes öffnen Übungen oder Modelle. Am Bildschirm kannst du sie anklicken. Die Wörter in der Fußzeile führen zu Inhalt, Express und Glossar.',M+111,y+38,U-128,G,10.6,ink,1.33,limit=759)
 b.text(base.removeprefix('https://')+'/',M+111,760,B,11,teal)
 b.url(base+'/lernen',M+108,755,250,24)
def contents(b):
 b.start('Inhalt · 16 Kapitel und Lernhilfen',tag='Wegweiser',name='Alle Seitenzahlen und Kapitel sind anklickbar',accent=teal,section='Inhalt',page=3)
 b.cap('Von der Backstube bis zum Liefernetz','Deine Lernstrecke')
 y=137
 for k in range(4):
  ac=palette[k]
  b.sign(groups[k],M+31,y,ac,11.8)
  b.line(M+11,y+7,M+11,y+109,ac,2.1)
  b.dot(M+11,y+7,4.7,ac)
  y+=20
  for i,l in enumerate(ls[k*4:4+k*4]):
   n=l['id']
   b.dot(M+11,y+8.8,9.4,paper,ac,1.3)
   b.text(f'{n:02}',M+11,y+3,D,11,ac,'c')
   b.text(l['short'],M+31,y+1,B,11.6,ink,mw=203)
   b.text(chapters[n-1],M+277,y+2,G,10.5,muted,mw=116)
   b.line(M+388,y+9,W-M-35,y+9,line,.6,[1,2])
   b.text(f'{chapterpage(n):03}',W-M,y,D,13.2,ac,'r')
   b.internal(chapterpage(n),M,y-3,U,22.7)
   y+=24.6
  y+=9
 b.rect(M,648,U,138,ink,10)
 b.sign('Werkzeuge für die Klausur',M+16,663,gold,11.3)
 for i,(s,pg) in enumerate([('Prüfungsrahmen',4),('Rechenwerkstatt',133),('Cram-Modus',141),('Formeln & Checklisten',142),('Probeklausur A',145),('Probeklausur B',151),('Begriffe von A bis Z',157),('Quellen & Lernplan',165)]):
  x=M+16+(i//4)*247;y=686+i%4*22.2
  b.text(s,x,y,B,10.8,white,mw=185)
  b.text(f'{pg:03}',x+226,y-1,D,12.6,gold,'r')
  b.internal(pg,x,y-3,229,20)
def scope(b):
 b.start('Prüfungsrahmen und Stoffgrenzen',tag='Orientierung',name='Grundlagen des Logistikmanagements',section='Prüfungsrahmen',accent=red,page=4)
 b.cap('Die schriftliche Abschlussklausur','Worauf du dich vorbereitest')
 y=139
 for j,(q,u,l) in enumerate([('90','Minuten','schriftliche Klausur'),('70','Punkte','für die Abschlussprüfung'),('2','Aufgabenarten','offene Fragen und Rechnen')]):
  x=M+j*173
  b.rect(x,y,163,91,[ink,teal,red][j],9)
  b.text(q,x+12,y+9,F,29,white)
  b.text(u,x+13,y+45,B,12,white)
  b.text(l,x+13,y+66,G,9.5,white,mw=140)
 y=249
 y=b.para('Der Kurs trennt die schriftliche Klausur von Mitarbeit und Wissenschecks mit je 15 weiteren Punkten. Dieses Buch bereitet dich auf die 70 Klausurpunkte vor. Die Probeklausuren und ihre Punkteverteilung sind eigene Übungsvorschläge.',M,y,U,G,11.6,ink,1.4)
 y+=16
 b.text('Ein sinnvoller Zeitplan',M,y,S,19)
 y+=35
 for a,c,w,t in [(0,red,82,'5 min'),(82,ink,U-169,'75 min für die Aufgaben'),(U-87,teal,87,'10 min')]:
  b.rect(M+a,y,w,26,c)
  b.text(t,M+a+w/2,y+7,B,10.7,white,'c')
 y=b.para('Zuerst überfliegen und leichte Punkte finden. In der Arbeitsphase bleibt gut eine Minute je Punkt. Am Schluss prüfst du Einheiten, Ergebnisstufe und die letzte Teilfrage.',M,y+36,U,G,10.9,muted,1.36)+19
 b.text('Drei Hinweise zum Stoff',M,y,S,19)
 y+=35
 for n,(title,txt) in enumerate([
 ('Markierte Kapitel','Die Inhaltsübersicht zu Beschaffung, Produktion und Logistik markiert 1.1–1.7, 2.1–2.4, 3.1–3.6, 4.1–4.7 und 5.1–5.3. Beide Fälle in 6.1 und 6.2 sind gesondert hervorgehoben. Im Buch findest du sie in Kapitel 8.'),
 ('Beschaffung mit zwei Lesehinweisen','Die Einführung nennt die Kapitel 7 und 8 des Lehrbuchs. Die Terminliste für BB nennt 7 und 10. Darum behandelt Kapitel 15 Beschaffung und Make or Buy als Kern und Bedarfsermittlung als Ergänzung.'),
 ('Logistikmanagement und Exkurs','Für Strategie, Service und Netze zählen die Themen bei Pfohl, Schulte und in den Foliensätzen. Zins und ökologische Grenzen stehen als Exkurs in Kapitel 16. Die Fundstellen beginnen auf Seite 165.')]):
  b.sign(str(n+1).zfill(2),M,y,teal,14)
  if web_mode:txt=txt.replace('Terminliste für BB','Terminliste')
  b.text(title,M+27,y,B,11.8,ink)
  y=b.para(txt,M+27,y+18,U-27,G,10.6,ink,1.34,limit=716)+14
 b.line(M,671,W-M,671,line)
 b.para('Antwortmuster für offene Fragen · Definiere den Begriff, erkläre den Zusammenhang und zeige die Wirkung an einer konkreten Entscheidung. Nenne dazu eine überprüfbare Kennzahl.',M,682,U,B,10.5,ink,1.32,limit=719)
 b.rect(M,724,U,62,cream,8)
 b.sign('Wenn du morgen schreibst',M+14,734,red,10.5)
 b.para('Starte mit dem Express ab S. 141. Löse dann einen 70-Punkte-Bogen unter Zeitdruck. Lies gezielt die Kapitel nach, in denen dir die Begründung oder der Rechenweg fehlt.',M+14,751,U-28,G,10.1,ink,1.3,limit=785)
 b.internal(141,M,724,U,62)
def front(b):
 cover(b);intro(b);contents(b);scope(b)
