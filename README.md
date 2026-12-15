# Lagerkoller

**Ein Kipferl mehr. Was soll schon schiefgehen?** Im Café steigt die Nachfrage ein bisschen. Drei Bestellungen später braucht die Mühle eine zweite Halle. Kannst du den Bullwhip-Effekt erklären?

[**Meme-Feed starten**](https://sergeyifo-wq.github.io/lagerkoller/) · [Fünf Minuten bis zur Prüfung](https://sergeyifo-wq.github.io/lagerkoller/lernen/#express) · [Offline-Paket laden](https://sergeyifo-wq.github.io/lagerkoller/Lagerkoller-Offline.zip)

<a href="https://sergeyifo-wq.github.io/lagerkoller/lernen/#feed/28"><img src="app/public/bild/m28.webp" alt="Eine Katze auf einem Stapler flüchtet vor einer Kipferllawine." width="480"></a>

## Eine Runde lernen

| Wenn du … | Fang hier an |
| --- | --- |
| dir den Stoff einprägen willst | [64 Memes](https://sergeyifo-wq.github.io/lagerkoller/lernen/#feed) mit Bildfragen, offenen Antworten und eigener Meme-Werkstatt |
| gründlich lernen willst | [16 Kapitel](https://sergeyifo-wq.github.io/lagerkoller/lernen/#plan) mit Erklärungen, Grafiken, Beispielen und Fallstudien |
| ein paar Minuten hast | [Cram-Modus](https://sergeyifo-wq.github.io/lagerkoller/lernen/#express) mit 5, 15 oder 30 Minuten und einer Blitzrunde über alle Kapitel |
| spielen willst | [Fakt oder Cap?](https://sergeyifo-wq.github.io/lagerkoller/lernen/#arcade) mit 128 Aussagen oder [Kipferl & Co.](https://sergeyifo-wq.github.io/lagerkoller/spiel/) mit acht Missionen und freiem Spiel |
| rechnen willst | [Rechenwerkstatt](https://sergeyifo-wq.github.io/lagerkoller/lernen/#labor) mit acht interaktiven Modellen |
| wissen willst, was sitzt | [288 Übungen](https://sergeyifo-wq.github.io/lagerkoller/lernen/#training) und [zwei Probeklausuren](https://sergeyifo-wq.github.io/lagerkoller/lernen/#pruefung) mit je 90 Minuten und 70 Punkten |

## Bücher und Offline-Ausgabe

Im [Buchregal](https://sergeyifo-wq.github.io/lagerkoller/lernen/#buch) kannst du direkt im Buch arbeiten. Die [helle Ausgabe](https://sergeyifo-wq.github.io/lagerkoller/buch/logistikmanagement.pdf) und die [Nachtfassung](https://sergeyifo-wq.github.io/lagerkoller/buch/logistikmanagement-nacht.pdf) haben dieselben 168 Seiten. Dazu kommen ein [Meme-Deck](https://sergeyifo-wq.github.io/lagerkoller/buch/memes.pdf) und [96 Faltkarten](https://sergeyifo-wq.github.io/lagerkoller/buch/lernkarten.pdf). Seiten 165 und 166 ordnen die Themen der Literatur zu. Die Aufgaben sind eigene Übungsbeispiele. Zur Vorbereitung gelten die aktuellen Kursangaben.

Entpacke das [Offline-Paket](https://sergeyifo-wq.github.io/lagerkoller/Lagerkoller-Offline.zip) und öffne `Lagerkoller-offline.html` im Browser. Die Einzeldatei enthält auch Bilder, Schriften und den Buchleser. Im ZIP liegen zusätzlich die vier PDF-Vorlagen und drei TSV-Dateien zum Kartenimport.

Deine Eingaben bleiben im Browser. Zum Wechsel zwischen Geräten, Websites und Offline-Datei unter [Mein Lernstand](https://sergeyifo-wq.github.io/lagerkoller/lernen/#stand) eine Datei sichern und am Ziel laden. Der Import ersetzt nach Bestätigung den dortigen Stand. Behalte die Datei privat.

## Lokal entwickeln

Für die Webanwendung werden Node.js 24 und npm verwendet. Im Ordner `app` installieren und testen.

```sh
npm ci
npm test
npm run dev
```

Der Quellcode liegt auf `main`. Für GitHub Pages im Hauptordner diese Befehle ausführen. Die Dokumente und Bilder liegen fertig unter `app/public`. Das Offline-Archiv benötigt zusätzlich Python 3.

```sh
npm --prefix app run pages
npm --prefix app run offline
python source/offline.py
npm --prefix app run pages:preview
```

Die Vorschau verwendet den Projektpfad `/lagerkoller/`. Der Branch `gh-pages` enthält den Inhalt von `app/dist` einschließlich der Einstiege `lernen/` und `spiel/`. Bei Änderungen beide Ausgaben neu bauen, testen und den Inhalt von `app/dist` auf diesem Branch veröffentlichen. Für einen Webserver ohne Projektpfad erzeugt `npm --prefix app run build` die Variante für das Stammverzeichnis.

[Hinweise zum Neubau der Bücher](source/Bauen.md) · [Schriften und Bibliotheken](app/public/lizenzen.txt) · [Quellen und Lernumfang](https://sergeyifo-wq.github.io/lagerkoller/lernen/#hinweise)
