# PhysikApps · Rundgang

Live: <https://www.alexander-ferling.de/physikapps-rundgang/>

Ein begehbares 3D-Modell der Physikräume A313 bis A316 mit Flur und
Treppenhaus. Es läuft im Browser, auf Rechner, Tablet und Handy. Türen und alle
44 Schränke lassen sich öffnen; darin liegt das fotografierte Inventar. Rund
990 Lehrmittel kann man einzeln herausnehmen, ansehen und auf Tische stellen.
Rund 150 davon sind als richtige 3D-Modelle nachgebaut, einige lassen sich
umbauen, und zu vielen gibt es die Geräteunterlagen. Tische, Stühle und Rolltische
lassen sich verschieben, die Stühle auch hochstellen. Die Pulte in A314 und A316
sind höhenverstellbar, auf den Doppeltafeln kann man mit Kreide schreiben.
Licht, Lamellen und Rollos werden an den Schaltern neben den Türen bedient, die
Deckenterminals am Bedienfeld neben dem Waschbecken. Auf der Rollenfahrbahn kann
man einen Versuch zur beschleunigten Bewegung aufbauen, messen und auswerten, im
Wasserwellenkanal die Geschwindigkeit von Wellen bestimmen, und von der Drehscheibe
fliegen bei steigender Drehzahl nacheinander die Stopfen. Dazu gibt es eine
geführte Tour durch alle Räume und in A314 und A316 je einen Escape-Room.

## Starten

    python3 -m http.server 8317

Dann <http://localhost:8317> öffnen. Ein Doppelklick auf `index.html` genügt
nicht, weil Browser Module nur über http laden.

## Bedienung

| | Rechner | Handy, Tablet |
|---|---|---|
| gehen | W A S D, mit Umschalt schneller | links Finger auflegen und schieben |
| umsehen | Maus oder Pfeiltasten | rechts wischen |
| öffnen, schließen | E oder Klick | antippen |
| Lehrmittel nehmen, abstellen | E oder Klick | antippen, dann Tisch oder Boden antippen |
| Lehrmittel ansehen | F, dann Maus und Mausrad | Knopf „Ansehen“, dann wischen |
| Lehrmittel drehen, zurücklegen | R oder Mausrad, Q | Knöpfe „Drehen“, „Zurücklegen“ |
| alles zurücklegen, Möbel ordnen | Knopf „Aufräumen“ oder „Möbel ordnen“ | Knopf mit dem Haus |
| Gerät umbauen (z. B. Fahrbahn schräg stellen) | T | Knopf mit der nächsten Stufe |
| Geräteunterlagen lesen | U, blättern mit Pfeiltasten | Knopf „Unterlagen“ |
| Licht, Lamellen, Rollo, Terminals, Notaus | E oder Klick auf den Schalter | antippen |
| Fahrbahnversuch aufbauen, Versuchsplatz öffnen | V | Knopf „Versuch aufbauen“ |
| Wellenkanal herunterholen, Versuchsplatz öffnen | V | Knopf „Aufbauen“ |
| Drehscheibe in A315: Versuchsplatz öffnen, Frequenz einstellen | V oder E auf die Scheibe | antippen |
| Beamer ein, aus | E auf die Fernbedienung am Pult | antippen |
| Escape-Room starten | Knopf oben, Startseite oder Notaus | Knopf mit dem Schloss |
| im Escape-Room: Tipp, Notausgang | I, N | Knöpfe |
| Geführte Tour | Startseite oder Knopf „Tour“; Leertaste hält an, Esc oder W A S D übernimmt | Startseite oder Knopf oben; ins Bild tippen übernimmt |
| Tisch, Stuhl, Rolltisch schieben | E oder Klick, dann gehen; noch einmal E zum Loslassen | antippen, schieben, antippen |
| Stuhl hochstellen, herunterstellen | T; herunter mit E | Knopf „Hochstellen“, dann antippen |
| alle Stühle des Saals hoch oder herunter | G | Knopf mit dem Stuhl |
| Pult höher oder tiefer | E auf Handschalter, Tischkante oder Tischbein | antippen |
| Tafel verschieben | E auf die Tafel, dann nach oben oder unten sehen | an der Tafel: Werkzeug „Schieben“ |
| An die Tafel schreiben | V, dann mit der Maus; 1–5 Kreide, 6 Schwamm, 0 Schieben | Knopf „An die Tafel schreiben“ |
| Fotos des offenen Schranks | F | Knopf „Fotos ansehen“ |
| Steckbriefe am geschlossenen Schrank | F | Knopf „Steckbriefe lesen“ |
| Karte | M | Knopf oben rechts |

Direktlinks: `…/#/a314` führt in den Raum, `…/#/a314/4` vor den geöffneten
Schrank 4, `…/#/a315/o2` vor den Oberschrank 2. `…/#/tour` startet sofort die
geführte Tour. Sie wiederholt sich, bis jemand übernimmt, und eignet sich so für
einen Bildschirm am Tag der offenen Tür.

## Fahrbahnversuch

1. Die Rollenfahrbahn aus A313 (Schrank ganz links) auf einen Tisch stellen. Sie
   richtet sich an der Tischkante aus, damit das Gewicht frei hängen kann.
2. V drücken: Das Zubehör wird geholt und angebaut, der Versuchsplatz öffnet
   sich. Man kann die Teile auch einzeln aus A314, Schrank 4, holen und an der
   Bahn anbringen.
3. Einstellen: Masse am Faden, Zusatzmasse, Neigung, Stellschraube, Startstoß und
   die beiden Lichtschranken. Das geht an der Tafel oder direkt an den Geräten.
4. Leertaste: Wagen starten und zurückholen. R setzt den Timer zurück, V oder Esc
   verlässt den Versuchsplatz.

Jede Fahrt kommt in die Messreihe zu ihrer Einstellung. Dazu gibt es Diagramme
(s-t, s-t², v-t, v²-s, a-F) mit Ausgleichskurve; „Kopieren“ legt die Werte als
Tabelle in die Zwischenablage. Die Messwerte streuen ein wenig, wie im Unterricht.

## Wellenkanal

Der Wasserwellenkanal liegt auf dem Hängeschrank in A315. „Aufbauen“ schraubt ihn
auf seine beiden Füße und stellt ihn in den Raum; danach lässt er sich wie ein
Tisch verschieben, auch in andere Räume. Am Versuchsplatz füllt man Wasser ein,
färbt es neongelb und schaltet den Motor an. Es gibt Zeitlupe, Standbild,
Stoppuhr und zwei verschiebbare Marken. Damit bestimmt man die
Wellengeschwindigkeit aus c = s/t oder c = λ·f.

## Drehscheibe

Auf einem Rolltisch in A315 steht eine Drehscheibe mit Stellmotor. V öffnet den
Versuchsplatz: Ein Regler stellt die Frequenz stufenlos von 0 bis 2,5 Hz ein, auch bei
laufendem Motor; die Pfeiltasten ändern sie um 0,01 Hz, die Leertaste schaltet den
Motor. Drei rote Stopfen stehen verschieden weit außen: Der äußere fliegt zuerst, bei
höheren Frequenzen folgen der mittlere und der innere. Eine Tabelle hält fest, bei
welcher Frequenz jeder abgeflogen ist. R setzt die Stopfen wieder auf. In gröberen
Stufen lässt sich die Frequenz auch direkt am Netzgerät ändern.

## Escape-Room

Türen zu, Licht aus, Rollos herunter: Zwei Laborleuchten zeigen auf einen Versuch.
In A314 ist die Beschleunigung auf der schiefen Ebene gesucht, in A316 die
Wellengeschwindigkeit. Der Wert (zwei Nachkommastellen, a auf 5 %, c auf 8 %
genau) öffnet eine kleine Truhe, die jedes Mal an einer anderen Stelle stehen
kann. Darin liegt der Schlüssel für die Türen. Auch ein Notaus löst das Spiel aus.
Aufhören kann man jederzeit durch den Notausgang; nach fünf Minuten ohne Eingabe
öffnet er sich von selbst. Der Raum sieht danach aus wie vorher.

## Tafeln

In A314 und A316 hängen Doppeltafeln: eine vordere und eine hintere Fläche, jede
für sich nach oben und unten verschiebbar. V öffnet den Platz an der Tafel mit
Kreide in Weiß, Rot, Blau, Gelb und Grün und einem Schwamm. Mausrad oder zwei
Finger holen die Tafel näher heran. Die Tafel in A313 ist einfach und fest. Alles
Geschriebene bleibt, bis die Seite neu geladen wird. Am Anfang stehen in A314 die
Newtonschen Axiome, in A316 die Schrödingergleichung; im Escape-Room die passenden
Hinweise. Der Beamer wirft sein Bild über die Tafeln: Sie müssen ganz unten sein.

## Aufbau

Reines HTML, CSS und JavaScript ohne Build-Schritt; GitHub Pages kann den
Ordner unverändert ausliefern: Was auf `main` liegt, ist nach ein bis zwei
Minuten online. Wie Modell, Licht und Schrankinhalte entstehen,
steht in [01_Doku/aufbau.txt](01_Doku/aufbau.txt).

Die Geräteunterlagen (Ordner `unterlagen/`) sind Anleitungen der Hersteller und
gehören nicht zum Projekt: Sie werden auf dem eigenen Rechner erzeugt und stehen
in `.gitignore`. Ohne diesen Ordner fehlt nur der Knopf „Unterlagen“.

## Lizenz

Copyright (C) 2026 devlxf

GNU General Public License, Version 3, siehe [LICENSE](LICENSE). Das gilt für das
Programm. Fotos, Plakate, Aushänge und Logos (Ordner `assets/`) sind davon
ausgenommen und dürfen nicht ohne Erlaubnis weiterverwendet werden.
Die 3D-Bibliothek [three.js](https://threejs.org) (Ordner `vendor/`) steht unter
der MIT-Lizenz, siehe [vendor/LICENSE-three.txt](vendor/LICENSE-three.txt).
