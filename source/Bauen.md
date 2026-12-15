# Bücher, Bilder und Lerninhalte

Die vier fertigen PDFs werden zusammen mit der Website ausgeliefert. Für Änderungen an den Buchseiten nutze den folgenden Ablauf. Ausgeführt wird er im Hauptordner auf Windows mit Python 3.14 und Node.js 24.

- Die 16 Kapitel, 288 Übungsaufgaben und zwei Probeklausuren liegen in `app/src/content`. Mit der Web-App und dem Buch greifen mehrere Ausgaben auf diese Daten zu.
- Die vier Dateien `source/memes01.txt` bis `memes04.txt` liefern die 64 Bildfragen. Der Stern markiert die richtige Antwort. Das Skript `content.py` prüft die Kapitelzuordnung und erzeugt `memes.json`.
- Die optimierten Bilder in `app/public/bild` erscheinen auf der Website. Die Druckfassungen stehen unter `check/webbilder`. Die Schriften für die PDF-Erstellung liegen unter `art`. Segoe UI und Segoe UI Symbol werden aus dem Windows-Schriftenordner geladen.
- Die mit KI-Unterstützung erstellten Motive, das Fallunternehmen und die Modellzahlen dienen dem Lernen. Kursfolien und Lehrbücher sind separat erhältlich. Die Zuordnung der Inhalte findest du auf den Seiten 165 und 166.

## PDF-Ausgaben aktualisieren

Die folgenden Schritte schreiben die vier Ausgaben in `app/public/buch` sowie den Suchindex und die Verweise auf Lernseiten neu. Die Änderungen lassen sich vor der Veröffentlichung mit Git prüfen.

```powershell
npm.cmd --prefix app ci
python -m pip install reportlab==5.0.1 pymupdf==1.28.2 fonttools==4.65.0 pillow==12.3.0
python -X utf8 source/content.py
python -X utf8 book/make.py 168 final web
python -X utf8 book/make.py 168 final nacht web
python -X utf8 book/webindex.py web
python -X utf8 book/karten.py web
python -X utf8 book/memes.py web
node app/webbook.mjs
npm.cmd --prefix app test
```

## Seiten und QR-Codes prüfen

```powershell
python -m pip install numpy opencv-python
python -X utf8 check/webqa.py
python -X utf8 check/webqa.py nacht
python -X utf8 check/webqa.py memes
python -X utf8 check/webqa.py cards
```

Unter `check/web-*` liegen die Prüfberichte, gerenderten Seiten und Übersichtsbilder. Prüfe bei Änderungen besonders lange Absätze, den Kontrast und die Lesbarkeit der QR-Codes. Baue anschließend Website und Offline-Paket nach der [Anleitung auf der Startseite](../README.md).

Für andere Domains oder Projektnamen passe die Basisadresse in `book/core.py`, den Projektpfad in `app/vite.config.js`, die Prüfungen in `app/pages.mjs` und die Texte mit direkten Adressen an. Anschließend die Bücher einschließlich Suchindex neu erzeugen, damit Links und QR-Codes zum neuen Ziel führen.
