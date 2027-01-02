# HEID TECH Rundgang

Live: <https://www.alexander-ferling.de/physikapps-rundgang/>

Ein begehbares 3D-Modell der Physikräume A313 bis A316 mit Flur und
Treppenhaus. Es läuft im Browser, auf Rechner, Tablet und Handy. Türen und alle
44 Schränke lassen sich öffnen. Aus den Schränken, Kisten und Wandhalterungen
kann man über 1.100 Lehrmittel einzeln nehmen, ansehen und abstellen.
Über 300 davon sind als 3D-Modelle nachgebaut. Einige lassen sich
umbauen, und zu vielen gibt es ein kurzes Geräteblatt. Tische, Stühle und Rolltische
lassen sich verschieben, die Stühle auch hochstellen, vorn stapeln und wegtragen. Stühle mit Rollen kann man anschubsen.
Vor einem offenen Schrank kann man sich bücken und in die unteren Fächer sehen. Die Pulte in A314 und A316
sind höhenverstellbar, auf den Tafeln kann man mit Kreide schreiben, auf den kleinen Whiteboards
mit Stiften. Zu jedem Versuch erscheint im selben Raum das passende Tafelbild.
Licht, Lamellen und Rollos werden an den Schaltern neben den Türen bedient.
In A314 und A316 bewegt der Pfeil in der Mitte eines Deckenterminals nur dieses
Terminal. Ein zweiter Druck stoppt es, der nächste kehrt die Richtung um.
Das Bedienfeld neben dem Waschbecken steuert weiterhin die ganze Reihe oder alle
Schülerterminals. Am Pult bleibt das Terminal fest.
Bei jedem Start folgt **Automatisch · Heidenheim** dem Sonnenstand am Schulort.
Das funktioniert auch offline. Unter **Hilfe → Tageszeit** kannst du bis zum
nächsten Start auf **Tag** oder **Nacht** umschalten. Auf der Rollenfahrbahn kann
man einen Versuch zur beschleunigten Bewegung aufbauen, messen und auswerten, im
Wasserwellenkanal die Geschwindigkeit von Wellen bestimmen, und von der Drehscheibe
fliegen nacheinander die Stopfen, wenn man die Spannung erhöht. Vakuumpumpe,
Elektronenstrahlröhre und ein Motor mit Handkurbel laufen ebenfalls. Eine Liste mit über 500
Versuchen, darunter viele Schülerversuche zu Mechanik, Elektronik und Optik, baut jeden davon mit einem Klick auf. Dazu gibt es eine
geführte Tour mit Sprecher durch alle Räume und in vier Räumen je einen Escape-Room mit drei Leveln.

## Starten

    python3 -m http.server 8317

Dann <http://localhost:8317> öffnen. Ein Doppelklick auf `index.html` genügt
nicht, weil Browser Module nur über http laden.

Mit „Geführte Tour“ oder „Freier Rundgang“ begrüßt dich der Lehrer im Flur.
Du kannst sofort losgehen. Bei „Schau dich ruhig um“ öffnen sich die Türen zu den vier Räumen. Die Begrüßung hat Untertitel und lässt sich wie die
Geräusche in der Hilfe stummschalten, während der Tour auch am Tonregler oben. Beim Direktstart über `#/tour` kann der
Browser die Begrüßung nur mit Untertiteln abspielen, falls er den Ton blockiert.

## Mit der VR-Brille

Erprobt ist die VR-Ansicht auf der Meta Quest 3S, im eingebauten Browser der Brille. Eine App aus dem
Store ist nicht nötig. Hat der Browser eine Brille gefunden, steht auf der Startseite der gelbe Knopf
**In VR ansehen**. Ohne Brille bleibt er unsichtbar, und die VR-Dateien werden gar nicht geladen.
WebXR verlangt https, über die Adresse im Hausnetz ohne Zertifikat geht es also nicht.
Auf einer Brille ohne PC läuft der Rundgang sparsam: Schränke füllen sich erst, wenn du den Raum betrittst
oder sie öffnest, und Bilder sind etwas kleiner. Am Aussehen ändert das fast nichts.

| | Controller | Bloße Hände |
|---|---|---|
| benutzen, öffnen, nehmen | zeigen, Auslöser | zeigen, Daumen und Zeigefinger zusammen |
| Gerät greifen und tragen | Greiftaste halten, loslassen stellt ab | Finger am Gerät zusammen lassen |
| Tische, Stühle, Tafeln schieben | Greiftaste halten | |
| gehen | Stick nach vorn, zielen, loslassen | auf den Boden zeigen, Finger zusammen |
| drehen | Stick zur Seite | linke Hand heben, Pfeile auf der Armleiste |
| Versuch bedienen | auf die schwebende Tafel zeigen, Auslöser, Regler ziehen | Tafel antippen |
| Menü | A, B, X oder Y | linke Hand heben, Knopf in der Mitte |

Im Menü gibt es Tour, Escape-Room, Versuche, Karte, „Im Sitzen“ und „VR beenden“.

Beim **Tauchgang im Physiksaal** schwimmst du selbst durch den Raum: mit dem linken Stick in Blickrichtung, mit dem
rechten hinauf und hinab. Mit bloßen Händen geht es über die Knüppel auf der schwebenden Tafel.

### Das eigene Zimmer einblenden

Zeigt die Brille auch das eigene Zimmer, steht im Menü der Schieber **Wände und Decke durchsichtig**. Am Anfang steht er
auf 0 %, der Rundgang füllt dann alles aus. Schiebst du ihn höher, werden Wände, Decke, Fenster und die Aussicht
durchsichtig, bei 100 % sind sie weg. Möbel, Schränke und Versuche bleiben deckend. Mit **Boden auch** siehst du zusätzlich
deinen echten Fußboden. Beim nächsten Start beginnt der Schieber wieder bei 0 %. Beim Springen siehst du für einen Moment
nur dein Zimmer, statt dass es dunkel wird. Ist der Physiksaal verdunkelt, wird auch dein Zimmer etwas gedämpft, damit man
das Licht der Versuche erkennt. In der Lichtstadt wird der Himmel durchsichtig.

## Bedienung

| | Rechner | Handy, Tablet |
|---|---|---|
| gehen | W A S D, mit Umschalt schneller | links auf dem Steuerkreuz eine Richtung halten |
| umsehen | Maus oder Pfeiltasten | gleichzeitig im Bild wischen |
| öffnen, schließen | E oder Klick | antippen |
| etwas weiter weg benutzen | hingehen | antippen: Du gehst von selbst hin und benutzt es. Gedrückt halten wählt nur aus |
| Lehrmittel nehmen, abstellen | E oder Klick | antippen, dann Tisch oder Boden antippen |
| Lehrmittel ansehen | F, dann Maus und Mausrad | Knopf „Ansehen“, dann wischen |
| Lehrmittel drehen, zurücklegen | R oder Mausrad, Q | Knöpfe „Drehen“, „Zurücklegen“ |
| alles in die Schränke, Tische in Reihen, danach „Versuche bereitstellen“ | Knopf „Aufräumen“ oder „Möbel ordnen“ | Knopf mit dem Haus |
| Teile eines Versuchs ziehen (Kugel, Gewicht, Kraftmesser, Zeiger) | Maustaste gedrückt halten, die Hand zeigt, was sich greifen lässt | mit dem Finger ziehen |
| Gerät umbauen (z. B. Fahrbahn schräg stellen) | T | Knopf mit der nächsten Stufe |
| Geräteblatt lesen, von dort den Versuch aufbauen | U | Knopf „Geräteblatt“ |
| Liste aller Versuche | L | Knopf „Versuche“ |
| Schülerversuche aus einem Schrank (A314, Schrank 1 und 4) | V am Schrank | Knopf „Schülerversuche“ |
| Kletterseil, Seilrollen oder Wasserwurf-Leiste (Schrank 1 in A314) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Riesenpendel (Sichtkasten mit Kugeln in Schrank 4), Wurfgerät, Hubschrauber, Maxwellsches Rad, Wasserrad, Wasserrakete (Schrank 1 in A314) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Dampfmaschine, Glasplatte (Springkugel), Kopfhörer oder rotes Kabel (Bandschleifer), schiefe Ebene, Holzbretter, Handyhalterungen (Schrank 3 in A314) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Startrampe, Wasserwanne und Balkenwaage auf den Schränken in A314 | V oder E auf das Gerät | antippen |
| Gewichte aus dem Glasschrank 3 in A315 nehmen, auf eine Waagschale stellen | E | antippen |
| Verbandkasten in A315, Augenduschen in A314 und A316 | V oder E auf das Gerät | antippen |
| Schwarzer Kasten auf dem Schrank in A313, Gärballon daneben | V oder E auf das Gerät | antippen |
| Abschusswagen, Gartenbahn, Riesenrad, Darda-Bahn, Fahrradreifen, weiße Fahrbahn, Newtonsche Wiege, Vektormodell (Schrank 2 in A314) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Wurfgerät LEYBOLD 336 55, älteres Wurfgerät mit Bolzen und Ring, Bälle, Holzkiste mit Spielzeugpistole und Springfröschen (Schrank 1 in A314) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Fallröhren an der Tür von Schrank 2 in A314 (kommen an die Vakuumpumpe in A313) | E oder Klick auf die Röhren | antippen |
| Schleifdraht-Messbrücke auf den Schränken in A313 | V oder E auf das Gerät | antippen |
| Kiste „Ölfleck-Versuch“, U-Rohr und Wasserschale (Schrank 7 in A314), Bohrmaschine und Klemmblock (Schrank 3), Sperrholzplatte auf den Schränken | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Magnetrollen, Kundtsches Rohr, Wellenmaschine, lange Feder, Wellenkette, Kasten mit zwei Drahtwellen, Quincke-Rohr, Lautsprecherbrett, Zahnradsirene, Wellenwanne (Schrank 3 in A316), Monochord (oberstes Fach), Drehpendel nach Pohl, Standzylinder, Stimmgabeln, Seilwellengenerator, Resonanzmodell, Schwingungserreger, vier Pendel und Messmikrofon (Schrank 2 in A316), Loopingbahnen (auf den Schränken in A316) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Winkelschleifer im Karton (Schrank 1 in A316) | V, auch mit dem Karton in der Hand | Knopf „Versuch aufbauen“ |
| Elektronikkoffer, Optikkästen und Setzkästen in A314: Versuch aussuchen | E oder Klick auf den Kasten | antippen |
| Drehwaage nach Cavendish (Schrank 4 in A314) | V oder E auf das Gerät | antippen |
| Schulgong ein- und ausschalten, Stundenzeiten | H, „Schulgong und Stundenzeiten“ | Knopf „Hilfe“ |
| Tageslicht automatisch, Tag oder Nacht | H, „Tageszeit“ | „Hilfe“ → „Tageszeit“ |
| Holzkoffer mit dem Statikbaukasten (Schrank 5 in A314), Dynamometer auf dem Schrank in A313 | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Großversuche vorn am Pult in A314: Schnur mit Kräfteparallelogramm, Flaschenzug, Wasserrakete | L, Gruppe „Großversuche vorn am Pult“ | Knopf „Versuche“ |
| Laborwagen im Mittelgang von A314: fahren, Messwert nehmen | V am Wagen aus Schrank 4, M für einen Messwert | Knopf „Versuche“ |
| Virtuelle Experimente: Getriebe, Standsicherheit, Fahrrad | L, „Virtuelle Experimente“ | Knopf „Versuche“ |
| Große 3D-Projektionen in A314: Weltraum, Motoren, Kraftwerke, Gewitter, Raketen | L, „3D-Projektion“ | Knopf „Versuche“ |
| Gleise der Gartenbahn frei verlegen, auch durch die Türen in andere Räume | L, „Gartenbahn zum freien Aufbauen“, oder bei der Gartenbahn „Gleise frei verlegen“ | Knopf „Versuche“ |
| Vier große Versuche mit Stühlen, Seilen und Messwagen im Flur und in A314 | L | Knopf „Versuche“ |
| Korbwurf und Streichholzrakete in A314, Sehtest mit Strichtafel in A316 | L | Knopf „Versuche“ |
| Feldspulen und Spulen mit Schlitz (Schrank 4 in A313) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Taschenrechner TI-30X Plus (Hängeschrank 2 in A315, einzeln im Stapel und in zwei Kartons) | V, auch mit dem Rechner in der Hand; danach Tastatur oder Maus | Knopf „Rechnen“ |
| Strahlenschutzschrank in A315 aufschließen | E: Zahlenschloss, vier Ziffern eingeben. Den Code kennt die Lehrkraft | antippen |
| Americium-Präparat im Schraubglas (Strahlenschutzschrank in A315) | V: Funkenzähler in A313; T öffnet das Glas | Knopf „Versuch aufbauen“ |
| Luftkissentisch auf dem Hängeschrank in A315 (Versuch steht in A316) | L, „Ein Gas zum Zuschauen“ | Knopf „Versuche“ |
| Wasserhähne in allen vier Räumen auf- und zudrehen | E auf den Griff | antippen |
| Schmale Fenster: oben kippen, unten ganz öffnen | E auf den Flügel | antippen |
| Oberschrank in A313 und A315 öffnen | E: Die Leiter stellt sich davor und du steigst hinauf. Ein weiterer Druck auf E schließt ihn erst, wenn die Türen ganz offen sind. Gehst du weg, schließt er sich | antippen |
| Karte für den Feueralarm an den Spülen in A314 und A316 | E: nehmen und umdrehen | antippen |
| Licht, Lamellen, Rollo, Terminals, Notaus | E oder Klick auf den Schalter | antippen |
| Fahrbahnversuch aufbauen, Versuchsplatz öffnen | V | Knopf „Versuch aufbauen“ |
| Wellenkanal herunterholen, Versuchsplatz öffnen | V | Knopf „Aufbauen“ |
| Drehscheibe in A315: Versuchsplatz öffnen, Spannung einstellen | V oder E auf die Scheibe | antippen |
| Vakuumpumpe, Elektronenstrahlröhre in A313: experimentieren | V oder E auf das Gerät | antippen |
| Motor auf dem Schrank in A314: herunterholen und kurbeln | V; mit E in die Hand nehmen | Knopf „Herunterholen und aufbauen“ |
| Hallwachs-Versuch aufbauen (Tisch neben dem Drehteller in A315 oder eines der Teile) | V | Knopf „Hallwachs-Versuch aufbauen“ |
| Fadenstrahlrohr aufbauen (Tisch hinten neben der Tür in A316 oder Gerät in A313) | V | Knopf „e/m-Versuch aufbauen“ |
| Elektro-Bausatzmotor aufbauen (Schrank in A314) | V | Knopf „Bausatzmotor aufbauen“ |
| Fahrradkreisel oder Schemel auf der Schrankreihe in A313 | V | „Prandtl-Versuch aufbauen“ |
| Millikan-Versuch aufbauen (Fenstertisch oder Schrank in A313) | V | Knopf „Millikan-Versuch aufbauen“ |
| Luftkissenbahn hinten links in A314 | V | „Experimentieren“ |
| Kräfte und Hebel (Tisch in A314 oder Teile aus Schrank 4) | V | „Kräfteversuch aufbauen“ |
| Brachistochrone hinter der hinteren Tür in A313 | V oder E | antippen |
| Kasten im Schrank: Inhalt ansehen, Teil oder ganzen Kasten nehmen | E auf den Kasten | antippen |
| Elektronikkoffer oder Optikkasten in A314 | V | „Elektronikversuch aufbauen“, „Optikversuch aufbauen“ |
| Coulomb-Versuch aufbauen (Rolltisch oder Kiste in A313, Sensor-CASSY 2 in A315) | V | Knopf „Coulomb-Versuch aufbauen“ |
| Wimshurst-Maschine im offenen Schrank A313-3 | V | Knopf „Wimshurst-Versuch aufbauen“ |
| Faradaybecher oder Bandgenerator in A313 | V | „Ladungsversuch aufbauen“ oder „Bandgenerator aufbauen“ |
| Aufgebauter LED-Versuch in A316 (über die Versuchsliste) | V | „Experimentieren“ |
| Franck-Hertz-Röhre oder Betriebsgerät in A316-7 | V | „Franck-Hertz-Versuch aufbauen“ |
| Teslaspule, Neonröhre oder Funkenstrecke in A313-5 | V | „Tesla-Versuch aufbauen“ |
| Spule (630 H) oder Kondensator (40 µF) in A313-5 | V | „LC-Versuch aufbauen“ |
| Alukiste aus A315-O4 öffnen und schließen | T | „Öffnen“ oder „Schließen“ |
| Handy in A314 und A316 ablegen oder mitnehmen | E am Fach | Fach antippen |
| Beamer ein, aus | E auf die Fernbedienung am Pult | antippen |
| Escape-Room starten | Knopf oben, Startseite oder Notaus | Knopf mit dem Schloss |
| im Escape-Room: Tipp, Notausgang | I, N | Knöpfe |
| Geführte Tour | Startseite oder Knopf „Tour“; Leertaste hält an, Esc oder W A S D übernimmt | Startseite oder Knopf oben; ins Bild tippen übernimmt |
| Tisch, Stuhl, Rolltisch schieben | E oder Klick, dann gehen; noch einmal E zum Loslassen | antippen, schieben, antippen |
| bücken und aufstehen, zum Beispiel vor einem offenen Schrank | C | Knopf „Bücken“ |
| Stuhl aufheben und wegtragen, auch auf einen Tisch | X; R dreht, E stellt ab | Knopf „Aufheben“, „Drehen“, „Abstellen“ |
| Stuhl mit Rollen anschubsen | T | Knopf „Anschubsen“ |
| Stuhl hochstellen, herunterstellen | T; herunter mit E | Knopf „Hochstellen“, dann antippen |
| alle Stühle des Saals hoch oder herunter, an Versuchstischen bleiben sie unten | G | Knopf mit dem Stuhl |
| alle Stühle vorn neben der Tafel stapeln, Sitz auf Sitz, und wieder verteilen | Umschalt + G | Knopf mit dem Stapel |
| Jacke an die fahrbare Garderobe in A314 und A316 hängen oder abnehmen, Garderobe rollen | E auf den Holm, E unten auf das Gestell | antippen |
| Rollcontainer in A315: Schubladen öffnen, Dinge nehmen; iPads auf dem Rolltisch daneben | E | antippen |
| Pult höher oder tiefer | E auf Handschalter, Tischkante oder Tischbein | antippen |
| Tafel verschieben | E auf die Tafel, dann nach oben oder unten sehen | an der Tafel: Werkzeug „Schieben“ |
| An die Tafel schreiben | V, dann mit der Maus; 1–5 Kreide, 6 Schwamm, 0 Schieben | Knopf „An die Tafel schreiben“ |
| Auf ein kleines Whiteboard schreiben (A313, A314, A316) | E oder V, dann mit der Maus; Stifte und Schwamm liegen auf der Ablage | antippen |
| Tafelbild zum Versuch ansehen | Knopf „Tafelbild“ oben im Bedienfeld | ebenso |
| Fotos des offenen Schranks | F | Knopf „Fotos ansehen“ |
| Steckbriefe am geschlossenen Schrank | F | Knopf „Steckbriefe lesen“ |
| Karte | M | Knopf oben rechts |

Direktlinks: `…/#/a314` führt in den Raum, `…/#/a314/4` vor den geöffneten
Schrank 4, `…/#/a315/o2` vor den Oberschrank 2. `…/#/tour` startet sofort die
geführte Tour. Am Ende kannst du mit „Noch einmal“ neu starten, dich selbst umsehen
oder einen Escape-Room öffnen.

Ein Sprecher begleitet die Tour, gut drei Minuten lang. Der Text steht dabei im Bild,
und es geht erst weiter, wenn der Satz zu Ende ist. Der Regler oben stellt die Lautstärke
bis auf null. Alle 19 Stationen verwenden die persönlich eingesprochenen Originalaufnahmen. Fehlt zu einem Text die
Aufnahme, spricht die beste deutsche Stimme des Browsers (`daten/tour.json`, Vorlage in `01_Doku/sprechertext.txt`).
Vor jeder Tour kommt alles in den Ausgangszustand: Aufbauten, Schränke, Fenster, Licht.
Beim freien Begehen steht am Fenstertisch in A313 der Leiterrahmen bereit, bei der Tour ist
der Tisch leer. In A314 warten dann das Prisma und die Rollenfahrbahn, und der Elektronikkoffer fliegt aus
seinem Schrank auf den Tisch.

Wer an einem Tisch einen neuen Versuch aufbaut, räumt damit den alten an dieser Stelle ab.
Versuche auf anderen Tischen bleiben stehen.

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

## Impulserhaltung auf der Luftkissenbahn

Die [Luftkissenbahn](./#/impuls) liegt hinten links in A314 über zwei Tischen, und die beiden
Schlitten gleiten beim Rundgang ohne Pause hin und her. V öffnet den Versuch: kräftefreie
Bewegung, elastischer Stoß, unelastischer Stoß, Explosion. Einstellen lassen sich Massen,
Anstoß, Gebläse und ob es kleine Verluste gibt. Schlitten und Lichtschranken kann man mit der
Maus oder dem Finger verschieben. Angezeigt werden nur die Dunkelzeiten Δt der 10 cm langen
Blende; Geschwindigkeit und Impuls rechnet man selbst aus. Bei zu schwachem Gebläse liegen
die Schlitten auf und bleiben stehen.

In A315 lehnt die Bahn hochkant neben dem Hängeschrank. Darin stehen links Gebläse, Schlauch und
der Kasten mit Schlitten, Blenden, Steckern und Gewichten, rechts Bechergläser, Kolben und Messzylinder.

## Kräfte und Hebel

V an einem Teil aus Schrank 4 in A314 baut den [Versuchsplatz](./#/kraefte) auf: zweiseitiger
und einseitiger Hebel, feste und lose Rolle, Flaschenzug, Schraubenfeder, geneigte Ebene und
Reibung. Kräfte liest man am Kraftmesser ab, Längen am Maßstab. „Messwert eintragen“ füllt
die Tabelle.

Die Kästen im Schrank lassen sich öffnen. Jedes Teil darin kann man einzeln nehmen, ansehen,
abstellen und, wenn es passt, an die Rollenfahrbahn anbauen.

## Brachistochrone in A313

Zwei Kugeln starten gleichzeitig, eine auf der geraden, eine auf der gebogenen
[Bahn](./#/brachistochrone). Zeitlupe, Stroboskop und der Durchhang der Bahn sind einstellbar.

## Wellenkanal

Der Wasserwellenkanal liegt auf dem Hängeschrank in A315. „Aufbauen“ schraubt ihn
auf seine beiden Füße und stellt ihn in den Raum; danach lässt er sich wie ein
Tisch verschieben, auch in andere Räume. Am Versuchsplatz füllt man Wasser ein,
färbt es neongelb und schaltet den Motor an. Es gibt Zeitlupe, Standbild,
Stoppuhr und zwei verschiebbare Marken. Damit bestimmt man die
Wellengeschwindigkeit aus c = s/t oder c = λ·f.

## Drehscheibe

Wähle die [Drehscheibe](./#/versuch/drehscheibe) unter **Versuche**.
Sie ersetzt den Franck-Hertz-Aufbau auf dem Rolltisch in A315. V öffnet den
Versuchsplatz: Ein Regler stellt die Spannung am Netzgerät von 0 bis 12 V ein, auch bei
laufendem Motor; die Pfeiltasten ändern sie um 0,1 V, M schaltet den Motor. Wie
schnell sich die Scheibe dreht, zeigt kein Gerät an: Man zählt am blauen Punkt die
Umläufe mit und stoppt die Zeit (Leertaste: Stoppuhr), f = n/t. Drei rote Stopfen
stehen verschieden weit außen: Der äußere fliegt zuerst, bei höherer Spannung folgen
der mittlere und der innere. Eine Tabelle hält die Spannung fest, bei der jeder
abgeflogen ist. R setzt die Stopfen wieder auf. In gröberen Stufen lässt sich die
Spannung auch direkt am Netzgerät ändern.

## Vakuumpumpe, Elektronenstrahlröhre, Kondensator, Motor

- Die [Vakuumpumpe](./#/vakuum) auf dem Rolltisch am Eingang von A313 ist über
  den roten Schlauch mit der Glocke verbunden. Wähle Auftriebswaage, Klingel oder
  Schaumkuss. P schaltet die Pumpe ein und aus, H öffnet und schließt den Hahn.
  Für die digitale Anzeige verbinde die Messleitung mit der Pumpe und schalte
  den Diptron 3 ein. UNIT wechselt die Einheit, RANGE den Druckaufnehmer.
  Die beiden Magdeburger Halbkugeln liegen in [Schrank N2](./#/a313/n2). Mit V, eine
  Hälfte in der Hand, oder „Halbkugeln“ im Bedienfeld wird der Schlauch umgesteckt.
  Pumpe ab, schalte aus und probiere verschiedene Zugkräfte. Belüfte vor dem
  Wechsel zurück zur Glocke. Mit „Aufräumen“ kommen beide Teile zurück in den Schrank.
- **Elektronenstrahlröhre** (A313, Rolltisch hinten): Netzgeräte einschalten (P) und
  warten, bis die Kathode heiß ist, den Raum abdunkeln (L), dann den Strahl mit Platten
  oder Spule ablenken. Mit Sägezahn und Wechselspannung wird daraus ein Oszilloskop.
- [Laden eines Kondensators](./#/versuch/kondensator) (A314): baut den Versuch neben dem
  geöffneten Elektronikkoffer auf, mit einem Labornetzgerät PS-2403D aus dem Schrank. Umschalter für Laden und Entladen, Messung von Spannung oder Stromstärke,
  Stoppuhr und Diagramm der selbst notierten Werte. Zurück im Koffer, verschwindet er.
- **Motor mit Handkurbel** (A314, auf dem Schrank): Der Motor kommt auf einen freien
  Tisch. Die Kurbel mit der Maus oder dem Finger im Kreis ziehen, K drücken oder die
  Leertaste halten: Die Lampe leuchtet, und an der Kurbel wird es schwerer. Der Abgriff
  lässt sich zwischen Kommutator und Schleifringen umstellen. Q oder „Zurückstellen“
  bringt ihn wieder auf den Schrank.

## Fadenstrahlrohr (e/m)

V am Fadenstrahlrohr oder an den Helmholtzspulen (A313) oder am hintersten Tisch neben
der Tür in A316 baut den Versuch auf. In A316 klappt das nächste Deckenterminal herunter
und liefert den Strom. Netzgeräte einschalten (P), Raum abdunkeln (L), dann Spannung und
Spulenstrom so einstellen, dass der Strahl eine der Leitersprossen trifft. Dort leuchtet
er auf, und M notiert das Wertepaar; das Diagramm trägt U über I² auf. Die Röhre lässt
sich drehen (Schraubenbahn), die Spulen lassen sich umpolen.

## Funkenzähler für Alpha-Teilchen

Das Americium-Präparat hängt in A313 über einem dünnen Draht, der dicht über einer Metallscheibe
gespannt ist. Bei etwa 7 kV löst jedes Alpha-Teilchen, das den Draht erreicht, einen Funken aus.
Du hebst und senkst das Präparat, zählst je 10 Sekunden lang und findest die Reichweite in Luft.
Im zweiten Versuch hältst du Papier, Alufolie oder Frischhaltefolie dazwischen. Der Aufbau steht auf dem
Experimentiertisch am Fenster. Das Präparat liegt in A315 hinter einem Zahlenschloss.

## Taschenrechner

Der TI-30X Plus aus Hängeschrank 2 rechnet mit Brüchen, Wurzeln und π genau, kennt Winkel in DEG,
RAD und GRAD, Speicher, Verlauf und 20 Naturkonstanten. Statistik, Wertetabellen, komplexe Zahlen
und Zahlensysteme kann nur die vollständige App, auf die das Fenster verweist.

## Elektronenbeugung an Graphit

Röhre, Halter und Netzgeräte liegen in den Schränken 2 und 5 in A313. Der Versuch steht auf dem
Rolltisch der Elektronenstrahlröhre, sie kommt so lange in den Schrank.

1. Heizung einschalten und warten, dann den Raum abdunkeln.
2. Die Hochspannung langsam bis 5 kV hochdrehen: Zwei Ringe werden kleiner und heller.
3. Den Messschieber an den Schirm halten, mit der Maus auf den Ringdurchmesser ziehen und
   beide Ringe eintragen.
4. Mit 13,5 cm Abstand zum Schirm und den Netzebenen 213 pm und 123 pm folgt die Wellenlänge.
   Sie stimmt auf wenige Prozent mit der aus der Spannung überein.

## Hallwachs-Versuch

V am Tisch neben dem Drehteller in A315 oder an einem der Teile (Quecksilberdampflampe,
Spannungsquelle, Zinkplatte in A316, Isolatoren und Plexiglasscheiben in A313)
baut den Versuch auf. Platte schmirgeln (R), aufladen (Leertaste), Lampe einschalten (L), Plexiglas einsetzen oder wegnehmen (P), Ausschlag des Elektroskops
notieren (M). Vorzeichen und Hochspannung sind wählbar, das Diagramm unterscheidet die
Bedingungen nach Farben.

## Elektro-Bausatzmotor (Leopold Eschke)

V am Motor (A314, oben rechts im Schrank bei den Netzgeräten) stellt ihn mit einem
PS-2403D und einer Flachbatterie auf einen Tisch. Die Leertaste schaltet den Strom, A und
D stoßen den Motor an der gelben Riemenscheibe an, Q polt die Quelle um, F nur die
Feldspule. Der Motor hat keinen Dauermagneten: Das Umpolen der Quelle ändert die
Drehrichtung nicht. Zeitlupe und Schnittbild zeigen, wann der Anker seine Pole tauscht.

## Elektrostatik in A313

Die [direkte Vorschau](./#/wimshurst) öffnet den laufenden Versuch. In der freien
Begehung kannst du auch [vor Schrank 3](./#/a313/3) starten. Ziele auf die
Wimshurst-Maschine und drücke V. Das geht auch am Plattenkondensator im vierten
Fach rechts, an der Glimmlampenkiste und am Hochspannungsvoltmeter im Schrank links
daneben. Die Tour holt den Aufbau auf den linken Rolltisch. Mit „Selbst weitergehen“
und V am Aufbau kannst du übernehmen.

- Vergleiche bei verschiedenen Kugelabständen den höchsten Zeigerausschlag.
- Verändere den Plattenabstand oder öffne den Schalter. Wie lange dauert es jetzt
  bis zum nächsten Funken?
- Schalte die Zeitlupe ein. Die Lupe zeigt, auf welcher Seite jeder Glimmlampe die
  negative Elektrode liegt. Die Pfeile zeigen die technische Stromrichtung im
  Lampenzweig. Beobachte den Wechsel beim Entladen und probiere die andere Polung.
- Die Simulation vereinfacht die Entladung. Der Abstand der Kugeln ist in der
  Ansicht vergrößert, das Glimmen und der Funke bleiben länger sichtbar.

E nimmt einzelne Geräte oder öffnet die Auswahl für die blauen Kisten und den
Drahtkorb. U zeigt die Geräteblätter der Sammlung.
T spreizt das Papierbüschel oder entlädt es wieder. Beim einzelnen Plattenkondensator
verstellt T die Platten, bei der einzelnen Wimshurst-Maschine bewegt T die Kurbel.
Wenn du einen der sechs blauen Kästen als Ganzes herausnimmst, kannst du ihn
abstellen und Teile einzeln entnehmen. Q legt ein Teil zurück in seinen Kasten.

### Ladungsmessung und Bandgenerator

- [Ladungsmessung](./#/ladung) – Drücke V am Faradaybecher. Über ein Koaxialkabel
  gelangt das Signal zum Messverstärker. Lade die Schaufel und tauche sie ein.
  Vergleiche den Zeiger beim Herausziehen mit und ohne Berührung der Innenwand.
  Wähle einen passenden Messbereich in nC pro Volt und pole bei Bedarf das
  Voltmeter um. Die Nulltaste entlädt den Becher.
- [Bandgenerator](./#/bandgenerator) – Mit V am Generator oder an der Entladekugel
  baust du beide zusammen auf. Verändere Bandgeschwindigkeit und Kugelabstand.
  Vergleiche die Zeit zwischen zwei Überschlägen.

Beim Direktstart kann der Browser den Ton bis zum ersten Klick sperren. Der
Funkenknall ist bei beiden Hochspannungsgeneratoren über die Hilfe abschaltbar.

## Quantenphysik in A316

Bei der freien Begehung in A316 zeigt der Beamer die Induktionsmessung am
Lehrerplatz. In A314 und A316 fährt die Tafel für eine Projektion nach unten.
Bei Versuchen mit zwei Tafelblättern schaltet sich der Beamer aus. Du kannst
ihn danach weiter mit der Fernbedienung steuern. Die Stühle sind vorne gestapelt. Links folgen vom Pult aus
Selbstbauspektroskop, Laserbeugung, Wellenwanne mit Betriebsgerät und Kugelwippe.
Rechts steht das Wellengerät nach Weller. Auf dem Tisch daneben lädt ein Zettel
zum Experimentieren ein. Der Seilwellengenerator steht dahinter rechts.
Ein weiterer Tisch bleibt vor dem Wellenkoffer frei.

In A315 stehen sich zwei Rolltische gegenüber. Auf einem steht das Messmikrofon mit
Schallkopf und Oszilloskop, auf dem anderen der Franck-Hertz-Versuch. Das
Schulröntgengerät bezieht Strom aus der Steckdosenleiste unter den Hängeschränken.
Rollst du den Tisch zu weit weg, löst sich der Stecker und die Messfahrt stoppt.
Zurück am Platz kannst du die Messfahrt mit den bisherigen Messpunkten fortsetzen.

An den Garderoben in A314 und A316 kannst du auf beiden Seiten je vier
Steppjacken aufhängen. Klicke auf eine Jacke, um sie wieder abzunehmen.
Den Holzhandfeger und die grüne
Kehrschaufel neben der Tür nimmst du gemeinsam mit **E** auf. Klicke in A314 und A316
auf das zerknüllte Papier am Boden. Es landet im Eimer neben der Gangtür.
Den [Feuerlöscher](./#/versuch/feuerloescher) kannst du in allen drei Räumen hochnehmen.
Am Schnittbild erkundest du die Wirkung des Schaums. Der Löscher bleibt gesichert.

In A315 findest du im [ersten Schrank](./#/a315/1) die Hochspannungsvoltmeter,
den Bewegungsmesswandler, Lautsprecher, Netzgeräte und Werkzeug. Im
[zweiten Schrank](./#/a315/2) stehen die Generatoren, CASSY-Geräte, Sensoren,
Oszilloskope und Motoren. Mit **E** nimmst du ein Gerät oder eine Schale heraus.
**Aufräumen** holt auch die Geräte zurück, die gerade in Versuchen stehen.

Klicke in A314 an der Ostwand auf die **Karlsruher Nuklidkarte**. Mit dem Mausrad
oder den Tasten **+** und **−** änderst du die Vergrößerung. Ziehe die Karte zum
Verschieben. Wähle **Kohlenstoff-14** und dann **β⁻-Zerfall**. Wie ändern sich
Protonen- und Neutronenzahl beim Übergang zu Stickstoff-14?
Online ist die Karte aus Urheberrechtsgründen nur grob aufgelöst. Der scharfe Scan liegt
lokal in `unterlagen/nuklidkarte.avif`.

In A314 stehen der Bandschleifer, der Impulsversuch,
der [Statikversuch](./#/versuch/statik) und der [Kurbelmotor](./#/versuch/motor) bereit. **Aufräumen** bringt die Geräte in ihre Schränke zurück.
**Versuche bereitstellen** richtet die Räume wieder her.

Der [LED-Versuch](./#/led) steht hinten links am Fenster. Das Voltcraft-Netzgerät stammt aus A314. Die übrigen sieben Schülergeräte bleiben
im Karton in [Schrank 7](./#/a316/7). Mit V am Aufbau öffnest du die Bedienung.
Wähle die Wellenlänge und erhöhe die Spannung langsam, bis die LED zu leuchten
beginnt. Für 950 nm gibt es eine IR-Kamera. „Messwert merken“ übernimmt die
Diodenspannung ins Protokoll. Ermittle h aus der Steigung im Energie-Frequenz-Diagramm.

Für den [Franck-Hertz-Versuch](./#/franck-hertz) wähle im oberen Fach die
Neonröhre oder links daneben das Betriebsgerät. E nimmt das einzelne Gerät.
V baut den Versuch am Nachbartisch auf. Stelle die Beschleunigungsspannung
von Hand ein oder starte eine Rampe. Beobachte die Leuchtschichten mit
„Röhre vergrößern“ und vergleiche die Kurven bei verschiedenen Saug- und
Gegenspannungen. U am Schrank zeigt die Geräteblätter.

### Versuche aus Schrank 7

- [Fotoeffekt](./#/versuch/kaliumh) – Wähle eine Hg-Linie mit einem Interferenzfilter.
  Suche das Stromminimum mit der Gegenspannung und markiere es. Vergleiche
  mehrere Farben und bestimme h aus der Steigung. Im Modell entspricht die
  Anzeige von 1 mV am Messverstärker einem Fotostrom von 1 pA.
- [Paul-Falle](./#/versuch/paulfalle) – Untersuche die Bahn eines Ions in
  Zeitlupe. Vergleiche bei a = 0 die Wechselfeldstärken q = 0, 0,48 und 1,15.
  Die dimensionslosen Parameter gehören zum idealisierten Quadrupolfeld.
- [Kristallanalyse](./#/versuch/kristallanalyse) – Starte die virtuelle
  CASSY-Messfahrt mit LiF. Der Laptop erfasst die Messwerte über ein
  Sensor-CASSY aus A315. Tippe auf die Spitzen und vergleiche die Winkel
  mit denen für NaCl. Bei eingeschaltetem Gerät startet nach dem Kristallwechsel
  eine neue Messfahrt. Auf dem Laptop und im Diagramm erscheint das Spektrum
  während der Bewegung. Du kannst die Fahrt anhalten, den Winkel von Hand
  verstellen und die erfassten Zählraten als CSV speichern.
- [Balmer-Serie](./#/versuch/rydberg) – Kalibriere das Gitter an der grünen
  Hg-Linie und wechsle dann zu Wasserstoff. Miss den Abstand der beiden Bilder
  erster Ordnung. Die Röhren liegen im fünften Fach. Das Netzgerät kommt aus
  A313, das Gitter aus Schrank 5 in A316. Dort liegen oben drei optische Bänke
  und beim Diaprojektor steht der orange Diakasten.
- [Goniometer](./#/versuch/goniometer) – Vergleiche die Linien von Helium und
  Natrium. Untersuche das Leuchten bei verschiedenen Drücken an der
  [Vakuumskala nach Cross](./#/versuch/crossskala): vom schlängelnden Faden über Säule und
  Schichten bis zum grünen Leuchten der Glaswand. Bei der
  [Entladungsröhre](./#/versuch/gasdruck) verändert die Pumpe den Gasdruck. Im verdunkelten
  Raum ist beides am schönsten.
  Die [Müller-Röntgenröhre](./#/versuch/muellerroehre) lässt sich im Schnitt betrachten.
- [Malteserkreuz](./#/versuch/malteserkreuz) – Klappe das Kreuz in den
  Elektronenstrahl und betrachte den Leuchtschirm. Untersuche, wie sich
  [Vorspannung](./#/versuch/kreuzladung) und [axiales Magnetfeld](./#/versuch/kreuzdrehung)
  auf den Schatten auswirken. Nutze das Feld dann als
  [Elektronenlinse](./#/versuch/elektronenlinse). Das Schirmbild ist ein
  qualitatives Modell. Das PHYWE-Netzgerät stammt bei allen vier Versuchen
  sowie bei Cross und der Entladungsröhre aus A313.
- [Kernstrahlung](./#/versuch/kernrate) – Bestimme mit dem Halbleiterdetektor des NEVA 7140
  die Reichweite von Alpha-Teilchen und trenne ihre Energien mit der Schwelle. Mit dem
  [Fensterzählrohr](./#/versuch/fensterrohr) vergleichst du α und β, dazu kommt die
  [Absorption in Blei](./#/versuch/bleischutz).
- [Nebelkammer](./#/versuch/nebelspur) – Nebelflüssigkeit einfüllen, Deckel reiben,
  Gummiball drücken und loslassen. Im Bild liegen zwei Reichweiten, Papier hält alles auf.
- [Ablenkkammer](./#/versuch/ablenkkammer) – Kammer leer pumpen und α- und β-Teilchen mit
  Hochspannung oder Magnetfeld ablenken. Mit gekreuzten Feldern und versetzten Spalten folgen
  [Geschwindigkeit und spezifische Ladung](./#/versuch/ablenkfilter).
- [Rauchkammer](./#/versuch/rauchkammer) – Brownsche Bewegung unter dem Mikroskop. Verfolge
  ein Teilchen und werte die mittlere quadratische Verschiebung aus.

## Magnetfeld und Induktion

- [Induktion durch Magnetfeldänderung](./#/versuch/induktion) in A314: Die Feldspule steht
  auf dem Rolltisch, CASSY gibt Sinus, Dreieck, Rechteck oder Sägezahn auf die Spule. Drei
  Induktionsspulen mit 100, 200 und 300 Windungen und drei Flächen. Die Messkurven
  erscheinen oben im Beamerbild und am Monitor, auf Wunsch auch auf einem Laptop neben
  der Spule.
- [Magnetfeld einer langen Spule](./#/versuch/zylinderspulen) in A313: halbe oder volle
  Windungszahl, Länge und zwei Durchmesser, gemessen mit dem Teslameter.
- [Dieselben Windungen, mehr Länge](./#/versuch/windungsdichte): Die Spule lässt sich von
  12 cm auf 43 cm auseinanderziehen, am Regler oder direkt an den Windungen.
- [Leiterrahmen im Magnetfeld](./#/versuch/stromwaage) in A313: Im Schlitz zwischen zwei
  langen Feldspulen hängt ein Rahmen mit 50 oder 100 Windungen am Kraftsensor.

## Wärmelehre in A313

Wähle **Versuche → Wärmelehre** oder drücke **V** am Gerät. Die Kurve entsteht
während des Versuchs. Mit **Pause** und dem Zeitregler erreichst du einzelne
Messpunkte. **Messwert eintragen** hält die letzten acht Messungen fest.

- In Schrank 3 hinten steht die [Heizplatte](./#/versuch/gasdehnung). Beobachte,
  wie sich die Luft im Wasserbad bei konstantem Druck ausdehnt. Dahinter steht der
  [Wasserkocher](./#/versuch/wasserkocher). Wie beeinflusst die Füllmenge den Wirkungsgrad?
- In Schrank 4 hinten kannst du im [Mischkalorimeter](./#/versuch/mischkalorimeter)
  Kupfer, Glas und Aluminium vergleichen. Bestimme das
  [elektrische Wärmeäquivalent](./#/versuch/elektrowaerme) mit den Heizwendeln oder
  vergleiche die [Abkühlung im Becher und im Dewar](./#/versuch/dewarisolierung).
- Wähle für die [Verdampfungswärme von Stickstoff](./#/versuch/stickstoffwaerme)
  einen der beiden Behälter aus Schrank 7 in A314. Vergleiche bei verschiedenen
  Wärmeströmen die aufgenommene Energie pro Gramm verdampftem Stickstoff.
- [Boyle-Mariotte im Wasserbecken](./#/versuch/boyle): Ein Kolbenprober steht im Glasbecken. Schiebe den Kolben von Hand
  hinein oder lege Gewichtsstücke auf und lies Volumen und Druck ab. Lass das Wasser ab und vergleiche.
- Oben rechts in Schrank 4 steht das [Pyknometer](./#/versuch/pyknometer).
  Betätige **Wägen** für die leere Flasche, die Wasserfüllung und die Probe.
  Das [Dilatometer](./#/versuch/dilatometer) daneben zeigt den Pegel in der
  Kapillare. Vergleiche in der Detailansicht die Skala mit den beiden Kurven
  im Bereich **0 – 8 °C**. Welches Minimum liegt bei knapp 4 °C?

## Laborwagen im Mittelgang von A314

Der blaue Messwagen mit Antrieb aus Schrank 4 fährt von allein und immer gleich schnell. Auf dem Boden im Mittelgang
liegt ein Maßband von 6 m. An der hinteren Tafel entstehen dabei die Messwerttabelle und das t-s-Diagramm.

Mit **Ort** zieht der Versuch in den **Flur vor A314** um. Dort schreibt die Tafel in A314 weiter mit.

- [Ein Wagen](./#/versuch/laborwagen): Geschwindigkeit einstellen, losfahren, Zeit und Ort messen. Die Messwerte nimmst du
  selbst auf, im Takt der Uhr oder an jedem vollen Meter.
- [Anderer Start](./#/versuch/wagenstart): Startort, Startzeit und Rückwärtsfahrt mit negativer Geschwindigkeit
- [Treffpunkt](./#/versuch/wagentreff) und [Einholen](./#/versuch/wageneinholen): Zwei Wagen mit eigenen Werten. Rechne aus,
  wo sie sich treffen, lege dort die Markierung hin und lass sie erst dann fahren. Am Treffpunkt erscheint
  eine rote Karte, die Wagen fahren weiter. Auf Wunsch steht die Rechnung mit deinen Werten an der vorderen Tafel.

## Virtuelle Experimente

Diese Versuche zeigen Dinge, die es in der Sammlung nicht gibt. Sie stehen in der Versuchsliste (**L**) unter **Virtuelle
Experimente** und erscheinen vorn in A314 auf einer dunklen Platte mit leuchtendem Rand, solange sie gewählt sind.

- **Getriebe**: [Umdrehungen zählen](./#/versuch/zahnraddreh), [Drehmomente vergleichen](./#/versuch/zahnradmoment),
  [Riementrieb](./#/versuch/riementrieb), [zwei Stufen](./#/versuch/getriebestufen), [Getriebearten](./#/versuch/getriebearten)
  mit Kegelrädern, Schnecke, Zahnstange, Innenverzahnung und Planetengetriebe
- **Standsicherheit**: [Klotz](./#/versuch/kippklotz), [Lkw am Hang](./#/versuch/lkwhang), [Baukran](./#/versuch/baukran). Fass alles
  selbst an: Zieh die Bühne am gelben Bügel schräg, den Klotz am Kraftmesser, beim Kran die Last und den Ballast.
- **Fahrrad auf der Rolle**: [Hebelgesetz an der Kurbel](./#/versuch/kurbelhebel), [Drehmoment bis zum
  Reifen](./#/versuch/radmoment), [Übersetzung](./#/versuch/radgang), [Anfahren](./#/versuch/radanfahren) mit v-t-Diagramm an
  der Tafel, [Reibung und Bremsweg](./#/versuch/radbremsen), [Lichtanlage](./#/versuch/radlicht) mit Fehlersuche,
  [Dynamo als Generator](./#/versuch/raddynamo), dazu schwebt er groß und aufgeschnitten neben dem Rad: Magnet, Spule,
  Elektronen und Oszilloskop bewegen sich im selben Takt. Die Lehrkraft sitzt auf dem Rad und tritt. Mit **Auf dem Rad: ohne**
  siehst du Kurbel und Kette frei.

## Große 3D-Projektionen

Ein Projektor am Boden des Mittelgangs von A314 wirft ein Bild mitten in den Saal, um das du herumgehen kannst. Meistens wird
der Raum dafür dunkel, mit **Raum erhellen** machst du Licht. Schaust du zur Tafel, geht es von allein an. Die Projektionen stehen
in der Versuchsliste (**L**) unter **3D-Projektion**, nach Themen geordnet. Was du sehen willst, wählst du bei **Blick**.

Einige Projektionen füllen den ganzen Saal. Dann sinken Tische, Stühle und alles Aufgebaute in den Boden, und der Raum
schimmert geheimnisvoll. Nach dem Versuch kommt alles genau so wieder herauf. Kinderschaukel, Hemmungspendel,
Strand, Magnetron, Wassermodell, Meißner-Schaltung, Hertz und die Katze findest du in A316.

- **Weltraum und Gravitation**: [Wie groß ist die Erde?](./#/versuch/erdumfang), [Die
  Kepler-Gesetze](./#/versuch/kepler), [Unser Sonnensystem](./#/versuch/sonnensystem), [Warum gibt es Sommer und
  Winter?](./#/versuch/sommerwinter) mit Einstrahlwinkel, Tageslänge und Abstand zur Sonne, [Newtons
  Kanone](./#/versuch/newtonkanone), [Kraftfeld und Potenzial der Erde](./#/versuch/erdfeld), [Feldlinien im
  Physiksaal](./#/versuch/saalfeld)
- **Licht**: [Michelson und Morley suchen den Äther](./#/versuch/michelsonmorley),
  [Holographie](./#/versuch/holographie), [Das Auge von innen](./#/versuch/augegross), [Das
  Teleskop](./#/versuch/teleskopgross)
- **Motoren und Kreisprozesse**: [Der Viertaktmotor](./#/versuch/ottomotor), [Der
  Stirlingmotor](./#/versuch/stirlingmotor), [Der Carnot-Prozess](./#/versuch/carnotprozess)
- **Kraftwerke**: [Das Kohlekraftwerk](./#/versuch/kohlekraftwerk), [Das Gaskraftwerk](./#/versuch/gaskraftwerk), [Das
  Kernkraftwerk](./#/versuch/kernkraftwerk)
- **Strom und Spannung**: [Die Leuchtstoffröhre zündet](./#/versuch/leuchtstoffroehre), [Die Zündanlage im
  Auto](./#/versuch/zuendanlage), [Wie ein Gewitter entsteht](./#/versuch/gewitterwolke), [Sicher im
  Faradaykäfig](./#/versuch/faradaykaefig)
- **Energie aus Sonne, Wind und Chemie**: [Die Solarzelle von innen](./#/versuch/solarzelle), [Windrad mit
  Generator](./#/versuch/windradgenerator), [Die Brennstoffzelle](./#/versuch/brennstoffzelle), [Die
  Zink-Braunstein-Zelle](./#/versuch/braunsteinzelle)
- **Resonanz an Bauwerken**: [Das Pendel im Taipei 101](./#/versuch/taipei101), [Die
  Tacoma-Brücke](./#/versuch/tacomabruecke)
- **Raketen**: [Ein Raketenmotor am Fahrradrad](./#/versuch/raketenrad), [Die Wasserrakete im
  Park](./#/versuch/wasserraketepark), [Die Silvesterrakete](./#/versuch/silvesterrakete)
- **Riesige Pendel**: [Das Foucaultsche Pendel](./#/versuch/foucault), [Auf der
  Kinderschaukel](./#/versuch/kinderschaukel), [Hemmungspendel](./#/versuch/hemmungspendel), [Newtonsche
  Wiege](./#/versuch/newtonriesig)
- **Impuls und Stoß**: [Shufflepuck](./#/versuch/shufflepuck) auf dem Luftkissentisch, zum Spielen und zum Messen, und
  [Billard](./#/versuch/billard)
- **Dampfmaschine**: [aufgeschnitten mit Kessel, Schieber und Fliehkraftregler](./#/versuch/dampfmaschinegross)
- **Wasser**: [Tauchgang im gefluteten Saal](./#/versuch/tauchen) mit Kolbenprober in der Hand, [U-Boot mit
  Echolot](./#/versuch/uboot), [Wellen brechen am Strand](./#/versuch/strand), [Fluss mit Ruderer, Angler und
  Schiff](./#/versuch/flussfahrt)
- **Erde**: [Gezeiten](./#/versuch/gezeiten), [Der Geoid](./#/versuch/geoid), [Fall durch den
  Planeten](./#/versuch/planetenfall)
- **Elektrizität**: [Potenzialsandkasten](./#/versuch/sandkasten) zum Häufen und Graben,
  [Generator](./#/versuch/generatorgross) und [Amperemeter](./#/versuch/amperemetergross) zum Hineinsehen
- **Schall und Teilchen**: [Die Fledermaus hört ihre Beute](./#/versuch/fledermaus),
  [Linearbeschleuniger](./#/versuch/linac) quer durch den Saal, [Magnetron](./#/versuch/magnetron) im Mikrowellenherd
- **Das Ohr von innen**: [Vom Trommelfell bis zum Nerv](./#/versuch/ohrgross). Bewege den Hammer, suche den Ort eines Tons in
  der Schnecke und biege die Härchen einer Haarzelle.
- **Kräfte und Reibung**: [Zwei Schlepper im Hamburger Hafen](./#/versuch/hafenschlepper) bringen ein Containerschiff an den
  Liegeplatz, [Schlitten ziehen](./#/versuch/schlitten) auf Eis, Schnee, Gras und Asphalt, [Abstoßen auf
  Schlittschuhen](./#/versuch/eisstoss)
- **Energie und Bewegung**: [Bogenschießen](./#/versuch/bogenschiessen) mit zwei Bögen, Kraft-Weg-Diagramm und schiefem Wurf,
  [Wie schnell ist eine Gewehrkugel?](./#/versuch/papierscheiben) mit zwei drehenden Papierscheiben
- **Teilchen beschleunigen und sortieren**: [Zyklotron](./#/versuch/zyklotron), [Synchrotron](./#/versuch/synchrotron) mit
  Elektronen, Protonen und Blei-Ionen, [Wienfilter](./#/versuch/wienfilter),
  [Massenspektrometer](./#/versuch/massenspektrometer) mit einer unbekannten Probe
- **Geladene Teilchen ablenken**: [Elektronenstrahl-Ablenkröhre](./#/versuch/ablenkroehre), [Oszilloskop von
  innen](./#/versuch/oszilloskopgross) mit Zeitbasis, Trigger und x-y-Betrieb, [Tintenstrahldrucker](./#/versuch/tintenstrahl),
  der ganze Wörter auf einen Karton schreibt
- **Stromkreis und Funk**: [Wassermodell des Stromkreises](./#/versuch/wassermodell) zum Selberbauen mit bis zu drei Stufen
  und drei Zweigen je Stufe, [Meißner-Schaltung](./#/versuch/meissner) mit Röhre, [Versuch von Heinrich
  Hertz](./#/versuch/hertzversuch) mit Hohlspiegel, Metallwand und Drahtgitter
- **Elektrische Sicherheit**: [Auf der Leiter an der kaputten Lampe](./#/versuch/leiterstrom) zeigt Stromwege, Nässe und den
  FI-Schutzschalter. Nur als Simulation, niemals nachmachen!
- **Moderne Physik**: [Mit dem Rad fast so schnell wie das Licht](./#/versuch/relativitaet), [Schrödingers
  Katze](./#/versuch/katze)

In den Großversuchen greifst du vieles direkt mit Maus oder Finger: Kugeln, Schaukel, Schläger, Sand, Kurbel. U-Boot,
Fledermaus, Taucher und Fahrrad lenkst du mit W A S D oder mit den Knöpfen im Bedienfeld.

Vieles ist gerafft, vergrößert oder verkleinert. Der Maßstab steht jeweils dabei. Die Zahlen sind typische Richtwerte.

## Gartenbahn zum freien Aufbauen

[Mit der Gartenbahn durch die ganze Physik](./#/versuch/bahnfrei): Am Ende des Gleises schweben drei Pfeile und ein Kreuz. Sie
legen eine Kurve nach links, eine Gerade oder eine Kurve nach rechts an oder nehmen das letzte Stück weg. Mit Türen, Möbeln und
Wänden prüft der Rundgang selbst, ob der Zug vorbeikommt. Türen, durch die Gleise führen, bleiben offen. Passt das Ende
ungefähr an den Anfang, schließt ein Passgleis die Runde. Es gibt drei fertige Strecken, und **Letzte Strecke** holt
deine letzte eigene zurück, solange die Seite offen ist. Du kannst von oben zusehen, neben der Lok herlaufen oder mitfahren.

## Große Versuche mit Stühlen, Seilen und Messwagen

- [Zwei Seile, eine Richtung](./#/versuch/kraefteaddition) (Flur vor A314): Du sitzt auf einem rollenden Stuhl, zwei Helfer
  ziehen. Füße hoch, und der Stuhl rollt.
- [Abstoßen auf zwei Stühlen](./#/versuch/rollstuhlstoss) (Flur vor A314): zwei Massen, zwei Geschwindigkeiten. Ein
  Knopf führt zur Variante auf der [Eisfläche mit Schlittschuhen](./#/versuch/eisstoss).
- [Quer über den fahrenden Tisch](./#/versuch/querwagen) (Mittelgang von A314): Der Messwagen fährt quer, der Tisch längs. Die
  Lehrkraft schiebt den Tisch.
- [Welche Kraft wirkt im Seil?](./#/versuch/zugseil) (Flur vor A314): 1 kg an jedem Ende, der Kraftmesser in der Mitte

Im Flur hängt keine Tafel. Das Tafelbild zu diesen Versuchen gibt es dort als Folie für den Overheadprojektor.

## Sehtest, Korbwurf, Streichholzrakete und Strom im Wasser

- [Sehtest mit Strichtafel](./#/versuch/sehtest) (A316): Vorn hängt ein Blatt mit vier Strichfeldern. Geh rückwärts, bis ein Feld
  grau wird, und lies den Abstand am Maßband ab. Mit einer Lochblende vor dem Auge geschieht das viel früher.
- [Korbwurf](./#/versuch/korbwurf) (A314): Hinten hängt ein Basketballkorb auf 2,30 m. Die Lehrkraft wirft, du bestimmst Winkel,
  Geschwindigkeit und Abstand. Die Decke ist nur 3,20 m hoch.
- [Streichholzrakete](./#/versuch/streichholzrakete) (A314): Streichholz, Alufolie, Stecknadel und Büroklammer. Aus der
  gemessenen Weite folgen Startgeschwindigkeit, Impuls und Höhe.
- [Boot ohne Schraube](./#/versuch/mhdboot) (A314): Strom im Salzwasser und ein Magnet treiben das Boot an. Die Wanne kommt vom Schrank.
- [Elektrolyse](./#/versuch/elektrolyse) (A313): Gasmengen vergleichen, dann Knallgasprobe und Glimmspanprobe

## Elektrostatik, Magnetfelder und Sicherheit aus den Schränken 2 bis 5 in A313

Multimeter, Hochspannungsquellen, Messverstärker und alle Exponate stehen als einzelne 3D-Modelle in den
Glasschränken. **E** nimmt ein Gerät heraus, **V** zeigt die passenden Versuche.

- **Ladungen und Felder**: [zwei Tischtennisbälle](./#/versuch/ballpaar), [Ball als Pendel im Kondensator](./#/versuch/ballpendel),
  [zwei Bälle mit dem Hochspannungskabel](./#/versuch/ballkabel), [zwei Luftballons](./#/versuch/luftballons),
  [geriebene Stäbe am Elektroskop](./#/versuch/reibstaebe), [Influenz](./#/versuch/influenz), [Feldlinienbilder](./#/versuch/efeldlinien)
- **Zubehör der Wimshurst-Maschine**: [Papierbüschel](./#/versuch/wimpapier), [Glimmlampe am Pol](./#/versuch/wimglimm),
  [Glockenspiel](./#/versuch/glockenspiel), [Kästchen mit Styroporkügelchen](./#/versuch/wimkugeln), [Metallteller mit Kugel](./#/versuch/wimteller)
- **Kondensator**: [ε₀ bestimmen](./#/versuch/epsilonnull), [Fläche und Abstand](./#/versuch/kondensatorgesetz),
  [Isolierstoffe](./#/versuch/epsilonr), [Schnellentladung](./#/versuch/schnellentladung) mit Knall und grellem Lichtblitz.
  Erlaubt sind 3000 V. Wer ihn überladen will, wird gewarnt, und wer es trotzdem tut, sieht ihn platzen
- **Induktion**: [Ringversuch](./#/versuch/ringversuch), [Lenzsche Regel](./#/versuch/lenz), [bewegter Leiter](./#/versuch/leiterinduktion),
  [Waltenhofen-Pendel](./#/versuch/waltenhofen), [Wirbelstrombremse](./#/versuch/scheibenbremse), [Kupferrohr](./#/versuch/wirbelrohr),
  [Fernleitung](./#/versuch/fernleitung), [Ringentladung](./#/versuch/ringentladung),
  [Schleife im Magnetfeld](./#/versuch/flaecheninduktion) mit Motorantrieb, [Schmelzrinne](./#/versuch/schmelzrinne),
  [Transformator selbst gewickelt](./#/versuch/trafowickeln), [Käfigläufer](./#/versuch/kaefiglaeufer) im Drehfeld
- **Magnetfelder sehen und spüren**: [Magnete zum Spielen](./#/versuch/magnetspiel), [Zylinder mit Eisenspänen](./#/versuch/feldzylinder),
  [Inklination des Erdmagnetfelds](./#/versuch/inklination), [Weißsche Bezirke im Magnetmodell](./#/versuch/magnetmodell),
  [schwebendes Graphitplättchen](./#/versuch/graphitschwebe) (Diamagnetismus)
- **Feld einer Spule**: [Erdmagnetfeld mit Kompass und Spule messen](./#/versuch/erdfeldkompass), [Feld zwischen zwei
  Helmholtz-Spulen](./#/versuch/helmholtzpaar) mit dem kleinen Spulenpaar aus Oberschrank 4
- **Kondensatoren mit den alten NEVA-Geräten**: [gleichmäßig steigende Spannung](./#/versuch/nevastrom),
  [Kapazität mit der Stoppuhr](./#/versuch/nevakapazitaet), [Plattenkondensator](./#/versuch/nevaplatten)
- **Halleffekt und Piezoeffekt**: [Germanium](./#/versuch/hallgermanium), [Seignettesalz](./#/versuch/piezo)
- **Kräfte im Magnetfeld**: [Leiterschaukel](./#/versuch/leiterschaukel), [Oersted](./#/versuch/oersted), Stromwaage mit der
  [Balkenwaage](./#/versuch/stromwaagealt) und mit dem [Kraftsensor](./#/versuch/stromwaageneu), [Stromzange](./#/versuch/stromzange),
  [Leiter in der Torsionsdrehwaage](./#/versuch/torsionswaage)
- **Geräte**: Alle Versuche laufen mit Netz- und Messgeräten aus den eigenen Schränken, zum Beispiel dem weißen VOLTCRAFT
  aus A315, dem Multimeter VC272, dem Mobile-CASSY oder der Gabellichtschranke mit Zähler
- **Elektrische Sicherheit** mit der gelben Schale: [Berührung einer Leitung](./#/versuch/sicherschuhe),
  [Schutzleiter und Sicherung](./#/versuch/sicherschutzleiter), [FI-Schutzschalter](./#/versuch/sicherfi)

## Neu in A314 und A316

- **A314, Schrank 5**: Der Setzkasten enthält Metallstreifen, Blechschere, Millimeterpapier und Papiertücher für den
  Schülerversuch [Äquipotenziallinien](./#/versuch/aequipotential). Auf dem Tisch daneben steht der Elektronikkoffer zum
  [freien Experimentieren](./#/versuch/ebfrei).
- **A316, Schrank 3**: Die [Glühdrahtröhre](./#/versuch/gluehdrahtroehre) macht den Ton einer Galton-Pfeife sichtbar, den
  viele nicht mehr hören. Der Raum lässt sich dafür verdunkeln.
- **A316, Schrank 4**: [UV-Leuchtschirm](./#/versuch/uvschirm), [Zinksulfidschirm](./#/versuch/zinksulfid) und
  [Strahlungswürfel](./#/versuch/strahlungswuerfel) mit Thermosäule
- **A316, Schrank 7**: Das Zwischenstück mit zwei Hähnen verbindet die [Entladungsröhre](./#/versuch/gasdruck) mit der Vakuumpumpe.
  Aus demselben Schrank kommt die Natriumlampe für den [Schatten einer Flamme](./#/versuch/salzflamme): Kochsalz in der
  Brennerflamme schwächt das Natriumlicht, das Licht von Helium- und Halogenlampe dagegen nicht.

## Projektionen in A316

Der Aufbau steht hinten im Saal, das Bild erscheint vorn an der Wand. Die Tafeln fahren dafür herunter, das Licht geht aus.

- [Lissajous-Figuren](./#/versuch/lissajous): zwei Laser, zwei Lautsprecher mit Spiegeln, zwei Sinusgeneratoren. Mit der
  Rot-Grün-Brille wird das Bild räumlich.
- [Diaprojektor](./#/versuch/diaschau) mit zehn gezeichneten Dias aus der Physik
- [Raumbild mit zwei Projektoren](./#/versuch/raumbild): Rot-Grün-Filter oder Polfilter. Polfilter brauchen eine metallisch
  beschichtete Leinwand, denn eine weiße Wand hebt die Polarisation auf.
- [Geladener Ball im Gitterkondensator](./#/versuch/ballgitter): Die Lampe steht hinten im Saal, der
  Ball hängt nahe an der Wand. So bleibt der Schatten scharf, und seine Verschiebung lässt sich in Millimetern ablesen.

## Schrank 2 und die Oberschränke

Alles, was in Schrank 2 von A313 und in den Oberschränken von A313 und A315 liegt, steht als
3D-Modell im Fach. **E** nimmt ein Teil heraus, **V** baut den passenden Versuch auf.

- **A313, Schrank 2** (Luftdruck, Dampf, Quecksilber): [Luftgewichtsmesser](./#/versuch/luftgewicht)
  mit der Vakuumpumpe, [drei Thermometer](./#/versuch/thermovergleich),
  [Siedekolben mit Steigrohr](./#/versuch/siedekolben), [Dampfdruckapparate](./#/versuch/dampfdruck),
  [Vakuskop](./#/versuch/vakuskop) an Pumpe und Entladungsrohr und [Quecksilbersammler](./#/versuch/hgsammler).
- **A313, Oberschrank 3** (Felder): [Eisenspäne in Öl](./#/versuch/feldspaene) als Schülerversuch,
  [Flammsonde mit eigener Kartusche](./#/versuch/flammsonde) zwischen zwei Netzplatten,
  [Elektroskop nach Kolb](./#/versuch/kolbelektroskop) mit Föhn und der silberne
  [Plattenkondensator](./#/versuch/plattenabstand).
- **A313, Oberschränke 4 und 5**: Halleffekt in [Silber](./#/versuch/hallsilber) und
  [Wismut](./#/versuch/hallwismut), [Magnetfeldmessgerät](./#/versuch/magnetfeld7310),
  [Diode](./#/versuch/diode555), [Triode](./#/versuch/triode555),
  [Lehreroszilloskop](./#/versuch/lehroszi), [Solarpanel](./#/versuch/solarpanel) und zwei
  Transformatoren ([Einzelspulen](./#/versuch/spulentrafo), [Übungstransformator](./#/versuch/uebungstrafo)).
  Den Koffer in Oberschrank 5 öffnet **E**, in der Hand **T**. Er ist leer.
- **A315, Oberschrank 2**: [Franck-Hertz-Versuch mit Quecksilber](./#/versuch/franckhertzhg),
  [Spiegelgalvanometer](./#/versuch/spiegelgalvanometer) und [Digitalzähler](./#/versuch/kurzzeitmesser).

Die Gasanschlüsse in A313 sind nicht in Betrieb. Ein Klick darauf sagt das.

## Anmoderation und Ton

Öffnest du einen Versuch, sagt der Sprecher in ein bis drei Sätzen, worum es geht. Oben links
schalten zwei Knöpfe getrennt stumm: der sprechende Kopf den Sprecher, der Lautsprecher alle
Geräusche (Versuche, Türen, Schulgong). Beide Schalter stehen auch in der Hilfe und bleiben beim
nächsten Besuch, wie du sie gelassen hast. Im Escape-Room
führt er dich in jedes Rätsel ein, ohne die Lösung zu verraten.
Die Aufnahmen zu den Versuchen sind künstlich erzeugt, nach Klang und Tonfall der Lehrkraft. Sie sind
so laut wie die Führung, die mit persönlich eingesprochenen Originalaufnahmen läuft.

## Strom für die Versuche

In A314 und A316 klappt zum Aufbau das nächste Deckenterminal herunter. In A313 und A315 führt das
Kabel zur nächsten passenden Wandsteckdose, wenn nötig als Verlängerung über den Boden. Mehrere Geräte
hängen an einer Steckdosenleiste. Steht ein Versuch auf dem Fußboden, läuft das Kabel über den Boden zum
Terminal. Schaltest du die Steckdosen am Bedienfeld aus, gehen die angeschlossenen Geräte aus.
Versuche mit Batterien, Akku oder Handkurbel stehen ohne Kabel da.

## Kinetische Gastheorie in A313

In der freien Begehung steht das Glasrohr auf dem hinteren Labortisch in A313 bereit.
Der Lautsprecher ist montiert. Schalte den Generator am Versuch ein.

Wähle [Kinetische Gastheorie im Glasrohr](./#/versuch/gasmodell376) oder
drücke **V** am Glasrohr im niedrigen Schrank links. Der Modellversuch nach
Leybold 376 01 enthält 100 kleine, acht gelbe und vier größere blaue Kugeln.
Im 40 cm hohen Rohr treibt ein Elektromagnet oder ein Lautsprecher den Boden an.

Schalte den Generator ein. Vergleiche bei 50 Hz die Höhenverteilung bei 30 %
und 80 % Anregung. Im Blick **Glasrohr** kannst du die Stöße in Zeitlupe verfolgen.
Schalte den Antrieb aus und beobachte die mittlere Höhe und Bewegungsenergie.
Die Kugelradien, Stoßverluste und die Antwort der Antriebe sind Modellannahmen.
Die Energie pro Kugel veranschaulicht den Zusammenhang mit der Temperatur.

## Stecksystem in A313 und Auflichtfluoreszenz in A316

Hinten im ersten Schrank von A313 stehen die Rasterplatten und die Einschübe mit den
Steckbausteinen. Wähle die DIN-A3-Platte für das [freie Experimentieren](./#/versuch/stefrei).
Du kannst direkt auf der 3D-Platte oder im kleinen Steckplan arbeiten.

1. Wähle **Lampe** und klicke auf zwei benachbarte Buchsenkreuze. Die fünf Buchsen
   eines Kreuzes sind verbunden. Mit **Rot** und **Blau** verbindest du auch weiter
   entfernte Kreuze.
2. Wähle **Q +** und klicke nacheinander auf die beiden Enden der Lampe. Nach dem
   ersten Klick ist **Q −** schon ausgewählt. Wiederhole das mit **V +** und **V −**.
3. Klicke auf **Einschalten**. Bei 6 V fließen im Modell 60 mA durch die Lampe.
   **Entfernen** löst das zuletzt gesteckte Teil am angeklickten Kreuz.

Die beiden Multimeter VC272 und die Gleichspannungsquelle PS-2403D stammen aus
A314. Links liest du den gesamten Strom ab, rechts die Spannung zwischen V+ und V−.
Mit **Schalten** öffnest und schließt du den Schalter im Lampenbeispiel.
Beim RC-Beispiel zeigt das Voltmeter, wie sich der Kondensator auflädt.

Wähle **Wechselspannung** für den Funktionsgenerator und das HAMEG aus A315.
Die gesteckten Teile bleiben erhalten. Stelle unter dem Steckplan 1 bis 6 V
Effektivspannung und 1 bis 1000 Hz ein. Vergleiche Sinus, Dreieck und Rechteck.
Über **Blick → Oszilloskop** siehst du die Spannung zwischen V+ und V−.
Lade **Beispiel RL-Tiefpass** und vergleiche bei 50 und 500 Hz die Spannung am
100-Ω-Widerstand. Für die vorbereiteten Wechselspannungsversuche stammen
Generator und gegebenenfalls Oszilloskop aus dem zweiten Hochschrank in A313.

Die Glimmlampe im zweiten Fach öffnet den Versuch [Energie im Magnetfeld](./#/versuch/magnetenergie).
Verbinde die Spule mit der Quelle, schalte bei 30 mA auf die Lampe um und
wiederhole die Messung bei 60 mA. In der Zeitlupe dauert das Aufleuchten auf
dem Bildschirm fünfmal so lang. Die Tabelle zeigt die tatsächliche Modelldauer.

Vier weitere Versuche haben vorbereitete Schaltungen.
Beim [Spannungsteiler](./#/versuch/steteiler) kannst du die Widerstände
durch Anklicken wechseln und eine Last zuschalten. Gleiche die [Wheatstone-Brücke](./#/versuch/stebruecke)
ab oder vergleiche bei der [Gleichrichtung](./#/versuch/stediode) Einweg und Brücke
mit und ohne Glättung. Auf der großen Tafel kannst du die [Resonanzfrequenz](./#/versuch/steresonanz)
eines Reihenschwingkreises messen.

Im untersten Fach von Schrank 7 in A316 liegt der [Leitz Ploemopak](./#/versuch/ploemopak).
Schalte die Lampe ein und drehe den Revolver direkt am Mikroskop. Die Filter A, I 2/3 und
N 2 sowie die drei Modellproben sind Beispiele. Das Diagramm zeigt, welches Anregungsband
zur Absorption der jeweiligen Probe passt.

Der Statikbaukasten wird mit Schraubzwingen an der Tischkante befestigt.
Wenn du die Tafel verwenden möchtest, wähle das Tafelgerät oben auf dem Schrank in A313 direkt aus.

## Luftkissentisch in A316

Der [Luftkissentisch](./#/versuch/luftkissentisch) liegt auf dem Overheadprojektor von 3M, das
Gebläse steht daneben. Vom Saal aus gesehen steht der Wagen rechts von der Tafel und projiziert auf die freie Wand daneben.
Projiziere die Scheiben als Modellgas oder beim [Stoß zweier Scheiben](./#/versuch/pukstoss).
Mit [Tafelbild auf Folie](./#/versuch/ohpfolie) wählst du einen Versuch und wechselst zwischen Skizze und
Messprotokoll. Wähle den Standort oder die Seitenwand und verschiebe den Wagen um
bis zu 18 cm in beide Richtungen. **Wandbild** zeigt die Projektion aus der Nähe.

## Speichenrad in A314

Beim [Speichenrad im Stroboskop](./#/versuch/speichenblitz) aus Schrank 2
passieren bei einer Umdrehung pro Sekunde 32 Speichen den gleichen Punkt.
Vergleiche 30, 32 und 34 Hz. Die Ansicht zeigt die scheinbare Bewegung
ohne flackerndes Licht.

## Schwingungen in A313

Im [Schrank 5](./#/a313/5) nimmt E die Teile einzeln heraus. V baut am
jeweiligen Teil den ganzen Versuch auf einem Tisch auf.

- Bei der [Teslaspule](./#/tesla) kannst du den Abstand der Neonröhre ändern.
  Vergleiche die Helligkeit bei verschiedenen Einstellungen der Funkenstrecke.
  „Funkenstrecke ansehen“ zeigt die Elektroden vergrößert.
- Im [Schwingkreis](./#/schwingkreis) lädt das Netzgerät den Kondensator.
  Wähle „Schwingen“ und klicke zwei gleichgerichtete Maxima im Diagramm an.
  Δt zeigt die Zeit zwischen deinen Marken. Mit „Laden“ beginnt ein neuer
  Durchgang. Variiere Kapazität, Induktivität und Verluste zum Vergleich.

## Elektronikkoffer in A314

V am Koffer oder der Reiter „Elektronikkoffer“ in der Liste: 69 Versuche vom
[einfachen Stromkreis](./#/versuch/eb1-1) bis zur Transistorschaltung, zum Beispiel
[Strom und Spannung an der Glühlampe](./#/versuch/birne). Der offene Koffer steht links,
rechts davon stecken die Bausteine. Gleichspannung liefert das Labornetzgerät PS-2403D,
Wechselspannung das Netzgerät Nr. 671, den Strom dafür das heruntergeklappte Terminal.
Gemessen wird mit dem Multimeter VC272. Alle Schaltungen werden wirklich durchgerechnet:
Was man umsteckt oder verstellt, zeigen Lampen, Motoren und Messgeräte sofort. Messwerte
trägt man selbst ein und bekommt Tabelle und Diagramm.

### Freies Bauen

[Elektronikkoffer · Freies Bauen](./#/versuch/ebfrei) gibt dir das leere Raster: Ziehe einen Baustein mit Maus oder
Finger aus der Liste oder aus dem Koffer auf ein Feld, im Plan rechts oder direkt auf der Steckplatte. Drehe ihn und verbinde die
Punkte mit Kabeln. Ein Klick auf ein leeres Feld setzt nichts. Glühlampen, Widerstände, Schalter, Dioden und
weitere Bausteine lassen sich beliebig kombinieren. Das Multimeter misst Spannung, Strom und Widerstand. Wer es als Amperemeter
parallel zur Quelle anschließt, brennt die Sicherung durch: Ein Schild am Gerät zeigt den Fehler, ein Klick tauscht sie.

## Optikkästen in A314

V an einem Optikkasten oder der Reiter „Optikkasten“ in der Liste: 43 Versuche mit den Kästen
OE1 und OE2, darunter [Brechung am Prisma](./#/versuch/oe3-8), Totalreflexion,
[Mondphasen](./#/versuch/oe1-7) und Finsternisse, Spiegel, Linsen, Farben, Auge, Mikroskop,
Fernrohr, Beugung und Polarisation. Das Licht wird Strahl für Strahl gerechnet, auch die
Farben. Mit L wird der Raum dunkel. Winkel und Abstände misst man selbst mit einer Marke,
trägt sie ein und sieht sie als Diagramm oder Tabelle.

## Drehstuhl nach Prandtl in A313

Auf der Schrankreihe an der Stirnwand steht der Fahrradkreisel links und
der Schemel rechts. Mit E nimmst du einen der beiden Gegenstände herunter.
V startet den [Prandtl-Versuch](./#/prandtl) direkt am Schrank, in der Hand
oder am abgestellten Gerät. „Abbauen“ stellt beide Teile zurück.

### Fahrradkreisel

1. Drehe das Rad bei waagrechter Achse an. Kippe die Achse nach beiden
   Seiten. Der orange Griff zeigt an, welche Seite der Achse du anhebst.
2. Stelle die Achse auf +90° und wähle „Neu andrehen“. Ein Helfer hält
   den Schemel beim Andrehen fest. Wende dann das Rad um 180°.
3. Vergleiche die Drehzahlen des Schemels und wiederhole den Versuch mit
   umgekehrtem Drehsinn. Die Simulation verwendet geschätzte Trägheitsmomente
   und ein reibungsfreies Lager.

### Hanteln

1. Wähle „Hanteln“ und stelle die Masse pro Hand und die Startdrehzahl ein.
2. Klicke auf „Schemel andrehen“ und dann auf „Arme anziehen“. Mit dem
   Regler „Armstreckung“ kannst du auch Zwischenstellungen ausprobieren.
3. Vergleiche die Drehzahl mit der bei ausgestreckten Armen. Der Drehimpuls
   bleibt gleich. Je näher die Hanteln der Achse kommen, desto kleiner wird
   das Trägheitsmoment und desto schneller dreht sich der Schemel.
4. Mit „Zurücksetzen“ kannst du eine andere Masse wählen. Wiederhole die
   Messung bei gleicher Startdrehzahl.

Für das Trägheitsmoment verwendet die Simulation die Gelenkpositionen der
sitzenden Figur. Die Massen und Körpermaße sind Modellwerte. Die Textur
der Figur ist im Projekt enthalten. Zum Spielen sind keine Fotos erforderlich.

## Versuche auswählen

Mit L oder dem Knopf „Versuche“ öffnet sich die [Liste](./#/versuche). Ein Klick genügt: Du
kommst in den richtigen Raum, der Versuch steht fertig aufgebaut da, und oben im
Bedienfeld steht ein Auftrag in zwei oder drei Schritten. Der erste Reiter zeigt nur die Versuche
des Raums, in dem du gerade stehst. Vor einem Schrank zeigt V die Versuche, die mit seinem Inhalt gehen.
Wenn du dort einen Tischversuch aufbaust, kommst du zum nächstgelegenen freien Tisch im Raum.
Steht der Aufbau dort schon, kommst du wieder zu ihm. Große Anlagen wie die Drehspiegelstrecke
brauchen ihren festen Platz.

Ein Klick auf einen Optikkasten oder den Elektronikkoffer öffnet gleich die passende Auswahl. An Schrank 4 in A314 zeigt V die
Schülerversuche zur Mechanik, zum Beispiel:

- [Geschwindigkeit aus der Dunkelzeit](./#/versuch/dunkelzeit) und
  [Beschleunigung auf der schrägen Fahrbahn](./#/versuch/schiefebahn)
- Beschleunigung mit wechselnder [Kraft](./#/versuch/kraftbeschleunigung) und
  wechselnder [Masse](./#/versuch/massebeschleunigung)
- [Hebel](./#/versuch/hebel), [Flaschenzug](./#/versuch/flaschenzug),
  [Reibung](./#/versuch/reibung), [Kräfteparallelogramm](./#/versuch/kraefteparallelogramm)
- [Fadenpendel](./#/versuch/fadenpendel), [Federpendel](./#/versuch/federpendel),
  [Auftrieb](./#/versuch/auftrieb)

Jede Adresse lässt sich einzeln weitergeben, etwa als QR-Code auf einem Arbeitsblatt.

### Sich selbst an die Decke ziehen

Im Schrank 1 in A314 liegen das grüne Kletterseil und drei rote Seilrollen. V hängt sie an
den [Haken unter der Decke](./#/versuch/kletterseil), und du sitzt auf dem roten Teller.
Halte „Ziehen“ oder die Leertaste gedrückt. Vergleiche die Kraft mit einer, zwei und drei
Rollen, und danach mit der Winde am Boden. Auf Wunsch schaust du mit den eigenen Augen.
In echt nur mit Matte, geprüftem Haken und einer Lehrkraft, die sichert.

### Wurfparabel aus Wasser

Die [Holzleiste mit den vier Stäben](./#/versuch/wasserwurf) steht dann auf einem
Rolltisch vorn am Waschbecken, die Plastikwanne vom Schrank fängt das Wasser auf. Drehe
den Hahn auf, bis der Strahl alle vier Spitzen trifft, und stelle die Leiste schräg.
Ein Raster mit 5-cm-Kästchen und ein Maßstab an den Stäben helfen beim Messen.

### Riesenpendel

[Eine Kugel am langen Faden](./#/versuch/riesenpendel) schwingt durch den Mittelgang von A314. Wechsle
zwischen Tischtennisball, Holz- und Stahlkugeln und den beiden großen Kugeln aus dem Glasschrank 3 in A315 (V an der Kugel), ändere die Länge und stoppe die Zeit. Für Mutige:
Blick „vor deiner Nase“, loslassen und stehen bleiben.

### Wurfgerät: Triffst du die Höhe?

[Schieße waagerecht](./#/versuch/wurf), miss Abschusshöhe und Schussweite auf dem Kohlepapier und berechne
die Geschwindigkeit. Stelle dann das Rohr senkrecht und den Höhenschieber oder die Platte am Stativ auf
die berechnete Höhe. Stimmt alles, bleibt die Kugel kurz unter der Platte stehen.

### Gleichzeitig unten? Zwei Wurfgeräte aus Schrank 1

Das [Wurfgerät LEYBOLD 336 55](./#/versuch/kugelwurf) wirft eine Kugel waagerecht und lässt die andere im selben
Moment fallen. Du hörst nur einen Schlag. Das ältere Gerät schießt eine Kugel vom Bolzen: Einmal zeichnest du auf
dem Zielbrett die [Wurfparabel](./#/versuch/wurfparabel), einmal fällt [ein Ring zugleich mit der Kugel](./#/versuch/ringfall).

### Hubschrauber, Maxwellsches Rad, Wasserrad

Der [Hubschrauber](./#/versuch/hubschrauber) fliegt mit W A S D und den Pfeiltasten oder mit zwei Knüppeln
auf dem Bildschirm. Das [Maxwellsche Rad](./#/versuch/fallrad) hängt über einer Waage: Was zeigt sie, wenn
das Rad sinkt, umkehrt und steigt? Beim [Segnerschen Wasserrad](./#/versuch/segnerrad) füllst du den
Zylinder und öffnest die Düsen.

### Wasserrakete am Faden

[Wasser einfüllen, aufpumpen, auslösen](./#/versuch/wasserrakete): Die Rakete fliegt am gespannten Faden von
der Tafel bis vor die hinteren Schränke. Finde die Füllung für den schnellsten Flug.

### Dampfmaschine, Springkugel, Bandschleifer

Die [Dampfmaschine](./#/versuch/dampfmaschine) steht unten im dritten Schrank von A314. Fülle den Kessel, heize
an und hebe mit dem Schwungrad eine Last: Wie viel Leistung hat die Maschine? Bei der [Springkugel](./#/versuch/springkugel) hörst du nur
Klicks, und aus ihren Abständen folgt der Ortsfaktor. Der [Bandschleifer](./#/versuch/bandschleifer) liegt
verkehrt herum auf dem Tisch: Ändert sich die Reibungskraft, wenn das Band schneller läuft?

### Atwoodsche Fallmaschine und Energie-Pendel

An der Fallmaschine in A314 ziehst du die Gewichte mit der Maus hoch oder hältst eine Seite fest.
Im ersten Teil liest du den Weg am Meterstab ab und stoppst die Zeit mit der Handstoppuhr, im
zweiten hängt die Rolle am Kraftmesser. Das Energie-Pendel steht auf dem Rolltisch vorn in A314: Kugel zur Seite ziehen und
loslassen, die Lichtschranke misst im tiefsten Punkt, wie lange die Kugel den Strahl verdunkelt.
Mit der Rasierklinge wird daraus ein waagerechter Wurf vom Tisch. Schiebe den Zeiger am Maßband auf den
Abdruck und lies die Wurfweite ab.

### Schiefe Ebene und Reibung

[Kräfteparallelogramm](./#/versuch/kraefteebene), [Haftreibungszahl aus dem Winkel](./#/versuch/haftwinkel) und
[Haft- und Gleitreibung am Kraftmesser](./#/versuch/zugkraft).

### Messen mit dem Handy

Mit den Handyhalterungen aus Schrank 3 wird das Handy zum Messgerät: auf der [schiefen Ebene](./#/versuch/handyebene),
beim [Stoß](./#/versuch/handystoss), zwischen [Federn](./#/versuch/handyfeder), über einer
[Reihe von Magneten](./#/versuch/handymagnet), als [Pendel](./#/versuch/handypendel) und auf dem
[Drehteller](./#/versuch/handyteller). Der Experimentiermotor beschleunigt die Holzplatte.
Mit **Blick → Handy** kannst du von oben verfolgen, wie die Messkurve beim Auslaufen entsteht.

### Affenschuss, Bohrmaschine, U-Rohr und Ölfleck

Beim [Affenschuss](./#/versuch/affenschuss) fällt der Affe in dem Moment, in dem der Pfeil losfliegt. Die Bremse an der
[Bohrmaschine](./#/versuch/wirkungsgrad) zeigt im Kleinen, wie ein Leistungsprüfstand für Autos arbeitet. Im
[U-Rohr](./#/versuch/urohr) schwingt eine Wassersäule. Beim [Ölfleckversuch](./#/versuch/oelfleck) verrät ein Tropfen
verdünnter Ölsäure, wie groß ein Molekül ist. Dieselbe Rechnung geht dort auch mit Erbsen, Nudeln und Gummibärchen.

### Kreisbewegung, Erde und Himmel aus Schrank 1 in A316

Beim [Wassereimer](./#/versuch/wassereimer) misst man den Radius von der Schulter bis zum Wasser und rechnet mit
F_Z = F_G: erst v = √(r · g), dann f = v / (2π · r). Der Lehrer schleudert den Eimer genau gleichförmig mit dieser
Frequenz. Stimmt die Rechnung nicht, wird er nass. Alle anderen Drehversuche treibt der Experimentiermotor mit Getriebe am
regelbaren Netzgerät an: Mit der Spannung steigt die Drehfrequenz langsam, gezählt wird mit einer Gabellichtschranke. Im
[Rotor](./#/versuch/rotor) hält die Reibung ein Radiergummi an der Wand; die Drehfrequenz misst das Stroboskop
MOVISTROB MS 600. Vorher erscheint eine Warnung vor Lichtblitzen. Die Lampe blitzt sichtbar, der übrige Raum wird dabei nur wenig heller;
wer es ruhig braucht, wählt „ruhiges Bild“. Bei der [Kugelschwebe](./#/versuch/kugelschwebe)
kannst du das **Kräfteparallelogramm** an der weißen Kugel einschalten. Die Kamera
dreht sich mit und zeigt Gewichtskraft, Fliehkraft und ihre Summe.
Weitere Versuche sind
[Zentralkraftgerät](./#/versuch/zentralkraft), [Kerzen auf dem Drehteller](./#/versuch/kerzen),
[Zentrifugalküvette](./#/versuch/kuevette), [Fliehkraftregler](./#/versuch/fliehkraftregler),
[zwei Kugeln auf einer Stange](./#/versuch/kugelpaar), die [Abplattung der Erde](./#/versuch/abplattung), das
[Pendel nach Foucault](./#/versuch/rotpendel) und das [Trägheitsmoment](./#/versuch/traegheitsstab). Die
[Nutrolle](./#/versuch/nutrolle) erzeugt stehende und polarisierte Seilwellen, ein Paar
[Hohlspiegel](./#/versuch/hohlspiegelwaerme) entzündet ein Streichholz aus mehr als anderthalb Metern; Lötkolben, heißes Wasser und Eis lassen sich vergleichen. Der Globus im Licht einer
Experimentierleuchte zeigt, wie die [Jahreszeiten](./#/versuch/jahreszeiten) entstehen. Im
[Modellplanetarium](./#/versuch/planetenlauf) kreisen die Planeten um die Sonne, und der
[Himmelsglobus](./#/versuch/sternhimmel) zeigt den Sternhimmel über jedem Ort der Erde. Aus Schrank 3 kommt das [Pendel nach Wilberforce](./#/versuch/wilberforce) hinzu.

### Schränke 3 und 5 bis 7 in A314

Alles darin steht als Körper im Fach. Jedes Multimeter und jedes Mobile-CASSY lässt sich einzeln herausnehmen, der
Stapel rutscht nach. Die [Kohlebogenlampe](./#/versuch/kohlebogen) lässt sich zünden, ihr [Licht](./#/versuch/kohlespektrum)
in Farben zerlegen. Die Kästen „PHYCON Starter Kit“ und „MEC 2“ und die Ölfleck-Kiste zeigen beim Anklicken ihren Inhalt.

### Wellen und Töne aus den Schränken 2 und 3 in A316

Mit [Magnetrollen](./#/versuch/magnetwelle) und der [Wellenmaschine](./#/versuch/wellenlauf) läuft eine Welle so langsam,
dass man ihr zusehen kann. Auf der [langen Feder](./#/versuch/federpuls) läuft ein
einzelner Berg hin und her, an der [Wellenkette](./#/versuch/wellenkette) zählt man die Kugeln einer Wellenlänge, und der
[Kasten mit zwei Drahtwellen](./#/versuch/drahtwellen) ist ein Modell der elektromagnetischen Welle. Der
[Seilwellengenerator](./#/versuch/seilwellen) aus Schrank 2 lässt eine Schnur schwingen: Ein Gleichstrommotor wippt am
Funktionsgenerator S 12, ein Kraftmesser [spannt die Schnur](./#/versuch/seilkraft). In der
[Wellenwanne](./#/versuch/wannewelle) wird das Wasser wirklich gerechnet: Beugung, Interferenz und Brechung stellen sich
von selbst ein. Das [Kundtsche Rohr](./#/versuch/kundt) und das [Quincke-Rohr](./#/versuch/quincke) liefern die
Schallgeschwindigkeit, [Monochord](./#/versuch/monochord) und [Zahnradsirene](./#/versuch/zahnradsirene) zeigen, woher
Tonhöhe und Dreiklang kommen. Die Töne sind zu hören.

Bei der [Schallinterferenz beim Vorbeigehen](./#/versuch/hoerweg) versorgt der Leybold S 12 zwei
Lautsprecher auf einem Brett. Wähle **Hörgang starten**. Gehe mit A und D oder mit dem Steuerkreuz
seitwärts und achte auf den Ton. Die Anzeige zeigt den Gangunterschied Δs. Mit V oder **Zum Generator**
kannst du die Frequenz ändern oder einen Lautsprecher umpolen. Im Hörgang schaltest du mit
**1** die blauen Wellenfronten in Zeitlupe, mit **2** die grünen Maxima und mit **3** die roten
Minima einzeln ein und aus. Auf dem Handy tippst du auf die gleichnamigen Schalter. Probiere
aus, wie Maxima und Minima beim Umpolen die Plätze tauschen. Das Modell lässt Wandreflexionen weg.

### Drehpendel, Luftsäule und Stimmgabeln (Schrank 2 in A316)

Beim [Drehpendel nach Pohl](./#/versuch/pohlresonanz) stellst du die Drehzahl des Motors ein und suchst die
Resonanz. Die [Wirbelstrombremse](./#/versuch/wirbelbremse) dämpft das Rad bis zum Kriechfall. Im
[Standzylinder](./#/versuch/luftsaeule) sinkt das Wasser, bis der Ton aus dem Lautsprecher laut wird. Aus zwei
solchen Stellen folgt die Schallgeschwindigkeit. Mit den Stimmgabeln hörst du [Resonanz](./#/versuch/gabelresonanz),
[Schwebung](./#/versuch/schwebung) und den [Dopplereffekt](./#/versuch/gabeldoppler).

### Resonanzmodell, Schwingungserreger, Pendel und Messmikrofon (Schrank 2 in A316)

Beim [Resonanzmodell](./#/versuch/resonanzmodell) drehst du die Spannung am Motor hoch, und nacheinander geraten
Fahrgestell, Kotflügel und Antenne ins Schwingen. Im [Licht des Stroboskops](./#/versuch/resonanzstrobo) läuft die
Bewegung wie in Zeitlupe, und die Bleche lassen sich nach ihrer Beanspruchung einfärben. Der
[Schwingungserreger](./#/versuch/federresonanz) bewegt eine Feder mit Gewicht nur um wenige Millimeter; du nimmst die
Resonanzkurve auf und treibst es bis zur [Resonanzkatastrophe](./#/versuch/resonanzkatastrophe). An der Leiste mit
vier Pendeln vergleichst du [Längen](./#/versuch/pendellaenge) und [Holz mit Stahl](./#/versuch/pendelmasse). Das
[Messmikrofon](./#/versuch/mikrofonton) zeigt Töne auf dem Oszilloskop aus A315. Mit ihm bestimmst du auch
[Wellenlänge und Schallgeschwindigkeit](./#/versuch/mikrofonwelle) und den [Schalldruck im Abstand](./#/versuch/mikrofonabstand).

Beim [Doppelpendel](./#/versuch/doppelpendel) des Typs 346 45 sind zwei Stabpendel
durch einen belasteten Faden verbunden. Ziehe die linke Masse zur Seite und lass sie los.
Im Diagramm siehst du, wie die Energie zum zweiten Pendel wandert. Mit der rechten Masse
kannst du die beiden Schwingungsdauern aufeinander abstimmen.

### Strahlenoptik und Stroboskop in A316

Oben in [Schrank 4](./#/a316/4) steht ein weiterer **OE1** mit denselben Teilen wie in A314.
Mit **V** am Kasten öffnest du die Strahlenoptik. Dort kannst du unter 27 Tischversuchen wechseln.
Die beiden Räume haben getrennte Kästen. **L** öffnet die Versuchsliste.
Oben in der Liste lässt sich nach Raum und Thema filtern, auch wenn sie über **V** an einem Schrank geöffnet wurde.
„Alle Räume“ zeigt sämtliche Versuche.

- Untersuche an der [Wasserwanne](./#/versuch/strahlenwanne) neun Strahlen gleichzeitig.
  Schalte auf einen Strahl um und bestimme den [Grenzwinkel](./#/versuch/grenzwinkel).
- Drehe den [Planspiegel](./#/versuch/planspiegel4), zähle die Bilder im
  [Winkelspiegel](./#/versuch/winkelbilder) oder verschiebe das F am [Hohlspiegel](./#/versuch/schminkspiegel).
- Stelle das [leuchtende F](./#/versuch/leuchtbild) scharf und vergleiche mit dem
  [Blendenpaar](./#/versuch/kugelabweichung) die Brennpunkte für Mitte und Rand der Linse.
- Vergleiche [Geradsichtprisma](./#/versuch/geradsicht), [Hohlprisma](./#/versuch/hohldispersion),
  [schmales Prisma](./#/versuch/prismenfarben) und [Umkehrprisma](./#/versuch/prismenumkehr).
  Weitere Versuche zeigen die Wirkung von [Farbfiltern](./#/versuch/farbfolgen) und
  [Polarisation](./#/versuch/spiegelanalyse).
- Das [große Glasprisma](./#/versuch/grossprisma) steht im vierten Fach rechts vom leuchtenden F.
  Drehe es mit der Maus und beobachte unter **Von oben**, wie sich Weißlicht in seine Farben aufteilt.
  **Blick → Winkel** zeigt beim Drehen die Einfallswinkel α und Brechungswinkel β zum jeweiligen Lot.
  Bei Weißlicht beziehen sich die Winkel auf 589 nm. Bei Totalreflexion siehst du den Austritt an der dritten Fläche.
  Bestimme die [kleinste Ablenkung](./#/versuch/minimalablenkung) im Diagramm.
  Stelle bei der [Totalreflexion](./#/versuch/prismagrenze) den Einfallswinkel auf 30° und
  wechsle zwischen 405 und 650 nm. Welcher Schirm wird jeweils getroffen?
- Stimme das [PHYWE-Stroboskop](./#/versuch/blitzfolge) auf die Farbscheibe ab. Das Modell
  zeigt die Bewegung zwischen den Aufnahmen ohne flackernde Bildschirmbeleuchtung.
  Das MOVISTROB bleibt für Rotor und Resonanzmodell verfügbar.

### Ultraschall und Licht in A316

In [Schrank 5](./#/a316/5) stehen fünf gleich bestückte MEKRUPHY-Wellenkoffer.
**E** öffnet die Teileliste des gewählten Koffers und die Auswahl der 13 Wellenversuche.
Nimm den ganzen Koffer heraus, sieh ihn mit **F** an und hebe mit **T** den Einsatz an.
Mit **V** am Gerät geht es zum Versuch, mit **U** zum Geräteblatt. Die Suche unter **L**
findet die Reihe auch über „MEKRUPHY“.

- [WE 1](./#/versuch/we1) bis [WE 13](./#/versuch/we13) behandeln Richtwirkung, Bündelung,
  Reflexion, Absorption, Brechung, Interferenz, Beugung und stehende Wellen. Lies das VC150 ab
  und übertrage die Messpunkte in Tabelle und Diagramm. Die Nummer des Koffers ist unabhängig von der Aufgabe.
- Bei [Doppelspalt](./#/versuch/laserdoppelspalt), [Gitter](./#/versuch/lasergitter) und
  [Einzelspalt](./#/versuch/lasereinzelspalt) kannst du Rot und Grün vergleichen.
  Der Messschirm und das Bedienfeld zeigen denselben vergrößerten Ausschnitt mit 8, 16 oder 40 mm Breite.
  Mit **Strahlengang einblenden** siehst du den Lichtfächer von der Blende bis zum Schirm.
  Unter **Blick → Von oben** erkennst du besonders gut, wie sich die Maxima verschieben.
  Der Fächer ist quer genauso vergrößert wie das Schirmbild. Nutze für Winkelmessungen die Skala und L.
  Unter **Blick → Schirm** ziehst du die Messmarken direkt auf dem Schirm. Ein Klick ins Bild im Bedienfeld verschiebt
  die nähere Messmarke. Die Entfernung L änderst du direkt am Schirm oder über den Regler.
- Die PHYWE-Experimentierleuchte III steht mit ihrem Vorschaltgerät links neben den Wellenkoffern.
  Nimm sie mit **E** heraus, betrachte sie mit **F** und klappe mit **T** die Seitenwand des Modells auf.
- Das [3B-Spektrometer](./#/versuch/digitalspektrum) zeigt die simulierte Messung auf dem PC
  und über den Beamer am Lehrerplatz. Vergleiche die Hg-Linien mit der Halogenlampe, der LED
  und einem optischen Aufheller. Halte die Aufnahme an und setze die Messmarke in die Kurve.
- Nimm einen der 20 Bausätze aus dem Karton. Baue das [Handspektroskop](./#/versuch/handspektroskop)
  in zehn Schritten zusammen. Beim Abbau kommt der Bogen in den Karton zurück.
  Beim [Taschenspektroskop](./#/versuch/taschenspektroskop) stellst du den Tubus und die Spaltbreite ein.
  Wähle eine Lampe, schraube sie ins Stativ und wähle **Aufnehmen und durchschauen**.
  Beim AstroMedia-Bausatz geht das ab Schritt 8. Ziehe im Okular, um die Lampe anzupeilen.
  Mit dem Mausrad oder zwei Fingern vergrößerst du das Bild bis auf das Fünffache.
  Jetzt verschiebt Ziehen den Ausschnitt. Ein Klick ins Gesichtsfeld setzt das Gerät ab. Schraube die Lampe heraus,
  um eine andere einzusetzen. Zur Wahl stehen Quecksilber, Halogen, Natrium, Wasserstoff und Helium.
- Bei den [Newtonschen Ringen](./#/versuch/newtonringe) kannst du unter der Messlupe
  den Radius eines dunklen Rings ablesen und seinen quadratischen Wert in die Tabelle übernehmen.
- Weitere Aufgaben gibt es zur [Glimmerscheibe nach Pohl](./#/versuch/pohllicht),
  zur [Abbildung auf der optischen Bank](./#/versuch/linsenbank) und zum
  [Grünkaleidoskop](./#/versuch/gruenkaleidoskop). Die Quecksilberdampflampe lässt sich
  weiterhin für [Hallwachs](./#/versuch/hallwachs) verwenden.

### Schall, elektromagnetische Wellen und Lichtmessung in A316

[Schrank 6](./#/a316/6) enthält fünf Fächer. **V** am Gerät startet den zugehörigen
Versuch. Die Auswahl im Bedienfeld wechselt zwischen den Messreihen.

1. Untersuche Ultraschall am [Doppelspalt](./#/versuch/ultradoppel) und am
   [Einzelspalt](./#/versuch/ultraeinzel). Ziehe den Empfänger am Arm oder starte die Messfahrt.
   Das Goniometer schwenkt von −60° bis +60°. Auf dem Monitor am Lehrerplatz
   und am Beamer zeichnet die Simulation von CASSY Lab alle 0,25° einen Messwert auf.
2. Drehe den [Empfangsdipol](./#/versuch/dipolpolarisation) oder ändere den Abstand.
   Bei [Wellenlänge im Medium](./#/versuch/mediumwelle) kannst du zwischen der Simulation mit
   fünf Flüssigkeiten und dem Leybold-Wassertank mit festen Dipolen wechseln.
   Die Längsseite des Tanks liegt parallel zum Sendedipol.
   Miss Knotenabstände auf der [Lecherleitung](./#/versuch/lecherleitung) und beobachte den
   [Hochfrequenzgenerator](./#/versuch/hfkopplung) am Oszilloskop.
3. Die [Mikrowellen](./#/versuch/mwabstand) bieten Messreihen zu Empfindlichkeit, Richtwirkung,
   Dämpfung, Reflexion, stehenden Wellen, Polarisation, Beugung, Brechung und Doppelspalt.
   Die interne Modulation lässt sich zwischen Dreieck, Sinus und Aus umschalten.
   Den Ton am Empfangslautsprecher kannst du stummschalten. Für die
   [Amplitudenmodulation](./#/versuch/mwam) stellst du am Leybold S 12 Frequenz und
   Scheitelspannung ein. Bei der [Sprachübertragung](./#/versuch/mwsprache) liefert
   das PHYWE 03543-00 die eingesprochene Durchsage aus `saal2.mp3`. Vergleiche die Sprache mit
   dem demodulierten Signal und erhöhe die Verstärkung. Der Browser benötigt keinen
   Mikrofonzugriff und gibt Ton nach der ersten Bedienung frei.
4. Beim [Drehspiegel](./#/versuch/drehspiegel) wechselst du über den Raumplan zwischen
   Motor, Linse und Laser mit Schirm. Die Sammellinse steht 5,0 m vom Drehspiegel entfernt.
   Ein zusätzlicher Planspiegel lenkt den Strahl um 90° um, damit die weiteren 7,1 m bis zum
   Endspiegel in A316 Platz finden. Hin- und Rückweg ergeben 24,2 m. Markiere zuerst die
   Ruhelage und miss dann bei 440 Hz die Verschiebung des Lichtflecks.
   Der [direkte Aufbau hinten links](./#/versuch/drehspiegellinks) kommt ohne
   Umlenkspiegel aus. Für die 6,76 m lange Strecke im Raummodell hat die
   Sammellinse eine Brennweite von 2,80 m.
   Bei der [Phasenverschiebung](./#/versuch/lichtphase) siehst du beide Signale in der
   Ansicht **HM 205**. Hier ist der Lichtweg auf dem Tisch verkürzt dargestellt.
   Für die Rechnung gelten die Werte im Bedienfeld. Am
   [Konvex-Konkav-Spiegel](./#/versuch/woelbspiegel) untersuchst du reelle und virtuelle Bilder.
5. Der rote Diodenlaser aus Schrank 5 erhält Strom vom Deckenterminal. Richte das
   [Michelson-Interferometer](./#/versuch/michelson) auf ein gemeinsames Bild aus
   und beobachte den Wechsel am Fadenkreuz. Beim [Mikroskop](./#/versuch/mikroskop) vergleichst
   du das Objektmikrometer mit sechs modellierten Präparaten. Untersuche Zwiebelhaut,
   Schmetterlingsflügel, Farbdruck, Baumwollgewebe, Kochsalzkristalle und Blütenpollen.
   Stelle nach jedem Objektivwechsel scharf. Der Maßstab passt sich der Vergrößerung an.

Der separate Versuch [Interferenz zweier Lautsprecher](./#/versuch/schallpaar)
verwendet das Lautsprecherpaar auf Stielen und den Frequenzgenerator aus A315,
Schränke 1 und 2. Verschiebe das Mikrofon oder kehre die Phase eines Lautsprechers um.
Beim ersten Messweg siehst du die Spannung des Messmikrofons aus A316, Schrank 2,
am HM 205 aus A315. Beim zweiten liest du am Demonstrationsvoltmeter den Effektivwert
des verstärkten Mikrofons aus A316, Schrank 6, ab. 4 V Spitze–Spitze entsprechen
bei einem Sinus rund 1,41 V effektiv.

### Kugel im Looping (A316)

Auf den Schränken stehen zwei Loopingbahnen. Auf der [dunklen Bahn](./#/versuch/loopingkugel) suchst du die kleinste
Starthöhe, bei der die Kugel oben nicht abhebt. Auf der [steilen Bahn](./#/versuch/loopingsteil) rutscht sie zuerst,
statt zu rollen, und braucht deshalb viel mehr Höhe als berechnet.

### Balkenwaage und Gewichte

Die [Balkenwaage](./#/versuch/balkenwaage) kommt mit einem Klick vom Schrank in A314. Stelle sie auf null, wiege
einen Körper aus und bestimme aus der Dichte sein Material. Was tut man, wenn die [Arme verschieden lang
sind](./#/versuch/doppelwaegung)? Im Glasschrank 3 von A315 stehen Hakengewichte und Wägesätze. Du kannst sie
einzeln herausnehmen und auf eine Waagschale stellen.

### Schränke 3 und 4 in A315

Auch hier steht der Inhalt als Körper im Fach: Waagen für Schülerversuche, Gabellichtschranken mit Zähler, Zollstöcke
und Pendelkugeln in Schrank 3, Laborboys, Rollen für den Flaschenzug, Holzklötze, Muffen, Stativfüße und
Federkraftmesser in Schrank 4. V an einem Teil baut den passenden Versuch auf, wenn es einen gibt.

### Photoeffekt im schwarzen Kasten

Der [Kasten vom Schrank in A313](./#/versuch/hanlage) zerlegt das Licht einer Quecksilberlampe. Stelle die
Fotozelle auf eine Linie, schließe das Fenster und erhöhe die Gegenspannung, bis kein Strom mehr
fließt. Aus fünf Farben folgt die Planck-Konstante.

## Erste Hilfe

Der Verbandkasten hängt in A315 an der Wand. Nimm ihn ab, öffne ihn und klicke auf ein Teil, um zu lesen, wofür
es da ist. „Fälle üben“ fragt, was man zuerst nimmt. An den Spülen in A314 und A316 steht je eine Augendusche:
herausnehmen, Hebel drücken, mindestens zehn Minuten spülen. Das ersetzt keinen Erste-Hilfe-Kurs.

## Glasgeräte und Alukiste in A315

Im [Schrank O4](./#/a315/o4) kannst du die Alukiste mit E nehmen, mit F
betrachten und mit T öffnen. Darunter stehen Bechergläser, Erlenmeyerkolben,
Glastrichter und zwei Volum-Dilatometer. Mit Q stellst du sie zurück.

## Millikan-Versuch

V am Rolltisch vor dem Fenster in A313 oder an den Millikan-Geräten im Schrank. Öl
einsprühen (O), Spannung einstellen, ein Tröpfchen im Okular anklicken. Leertaste schaltet
U, T startet und stoppt die Zeit: Bei ausgeschalteter Spannung läuft Uhr 1 (sinken), bei
eingeschalteter Uhr 2 (steigen). Im Okular steht das Bild auf dem Kopf. M übernimmt den
Messwert; Tabelle und Häufigkeitsdiagramm wachsen mit. Auf Wunsch kommen 60 simulierte
Werte als graue Balken dazu.

## Coulombsches Gesetz mit dem Sensor-CASSY 2

V am linken Rolltisch in A313, an der Kiste mit den Kugeln oder an einem CASSY in A315.
Wagen wegfahren, Kraft auf null setzen (K), Hochspannung einstellen, Kugel 1 und 2 laden
(Tasten 1 und 2), Messung starten (Leertaste) und den Wagen mit Regler oder Maus an die
zweite Kugel heranfahren. Das Diagramm zeigt F über s oder über 1/r²; den kleinsten
Abstand der Kugelmittelpunkte (5 cm) muss man dort selbst addieren.

Alle diese Versuche lassen sich auch in anderen Räumen aufbauen, sofern dort ein Tisch frei
ist. „Abbauen“ räumt alles zurück in die Schränke.

## Tafelbilder

Wer in A313, A314 oder A316 einen Versuch aufbaut, findet an der Tafel dieses Raums das Tafelbild dazu:
Skizze oder Schaltplan, Formeln mit Legende und einen Merksatz. Auf dem zweiten Blatt in A314 und A316
stehen die Frage, eine leere Messtabelle und ein leeres Diagramm zum Ausfüllen mit Kreide. Messwerte
verrät die Tafel nicht. Es bleibt das Bild des zuletzt aufgebauten Versuchs stehen. In A315 gibt es
keine Tafel. „Tafelbild“ im Bedienfeld führt nach vorn, „Fertig“ zurück zum Versuch.

## Escape-Room

Türen zu, Licht aus, Rollos herunter: Zwei Laborleuchten zeigen auf einen Versuch.
Miss den gesuchten Wert. Er öffnet das Zahlenschloss einer kleinen Truhe, die jedes Mal
an einer anderen Stelle stehen kann. Darin liegt der Schlüssel für die Türen.

Jeder Raum hat ein Thema und drei Level. Hast du ein Level gelöst, wartet im selben Raum
das nächste. Dein Stand bleibt auf diesem Gerät gespeichert.

| Raum | Thema | Level 1 | Level 2 | Level 3 |
|---|---|---|---|---|
| A314 | Kinematik | schiefe Ebene: a | waagerechter Wurf: v₀ | Wasserstrahl aus einer schrägen Düse: v₀ |
| A313 | Kräfte | Feder und Gewichte: F | zwei schräge Seile: F | Leiterrahmen im Magnetfeld: B |
| A315 | Elektrotechnik | unbeschrifteter Widerstand: R | Innenwiderstand der Batterie: Rᵢ | Entladung eines Kondensators: C |
| A316 | Schwingungen und Wellen | Wellenkanal: c | Luftsäule über Wasser: f | Beugung am Gitter: g |

Die Werte wechseln bei jedem Spiel. Vier Tipps helfen weiter, und das Schloss erkennt
typische Rechenfehler. Auch ein Notaus löst das Spiel aus, in A313 der gelbe Kasten links neben der Tafel.
Ein Sprecher stellt jedes Rätsel vor und meldet sich an der Truhe und an der Tür. Oben links kannst du ihn
stumm schalten. Aufhören kannst du jederzeit durch den Notausgang. Nach fünf Minuten ohne Eingabe öffnet er sich von selbst. Der Raum sieht
danach aus wie vorher. Im Unterricht führt die Adresse direkt zu einem Level, zum Beispiel
[A313, Level 2](./#/escape/A313/2), auch wenn die Level davor noch nicht gelöst sind.

## Wandhalterungen und Tafeln

In A313 hängen Messleitungen und schwarze Hochspannungskabel unter der Tafel.
In A315 hängen Kabel an der Ost- und Südwand. Die Stativstangen stehen im Holzgestell
an der Ostwand. Nimm sie mit E, stelle sie wie andere Geräte ab oder lege sie mit Q
zurück. Die Leitungen lassen sich als Gegenstände ablegen. Die Verkabelung des
Wimshurst-Versuchs entsteht beim Aufbau automatisch.

Die Wandkabel und Zeichenwerkzeuge sind im Foto einzeln anwählbar. Beim
Abnehmen werden sie zu 3D-Objekten. Lineal, Geodreieck und Zirkel hängen auf
einem weißen Board. In A313 liegt es frei unter der Tafel. In A314 und A316
schiebe zuerst beide Tafeln hoch. Nimm ein Werkzeug mit E und drücke an der Tafel V.
Ziehe mit der Maus
oder dem Finger eine Strecke, einen Winkel ab der Waagerechten oder einen Kreis
vom Mittelpunkt aus. Beim Geodreieck rastet der Winkel mit Umschalt in Schritten
von 15° ein. Ein Klick auf den Werkzeugnamen wechselt zur Freihandzeichnung und
zurück. Die Vorschau zeigt das Maß, beim Loslassen bleibt die Kreidespur.

Die blaue Handygarage in A314 und A316 hat 30 nummerierte Fächer. Wähle mit E
ein Fach für dein Handy. Mit E am selben Fach nimmst du es wieder mit, mit E an
einem anderen Fach steckst du es um.

Die Pultmonitore in A314 und A316, die linken Monitore in A315 und die Beamer
zeigen eine lokal gezeichnete Startansicht von [HEID TECH](https://heid-tech.de/).
Die Pultmonitore reagieren auf den eigenen Schalter und die Stromversorgung.

In A314 und A316 hängen Doppeltafeln: eine vordere und eine hintere Fläche, jede
für sich nach oben und unten verschiebbar. V öffnet den Platz an der Tafel mit
Kreide in Weiß, Rot, Blau, Gelb und Grün und einem Schwamm. Mausrad oder zwei
Finger holen die Tafel näher heran. Die Tafel in A313 ist einfach und fest. Alles
Geschriebene bleibt, bis jemand einen anderen Versuch aufbaut. Am Anfang stehen in A314
U = R · I und die Kennlinien, in A316 die Schrödingergleichung; im Escape-Room die passenden
Hinweise, während der geführten Tour in A316 ein Bild zu Wellen. Der Beamer wirft sein Bild über die Tafeln: Sie müssen ganz unten sein.

## Aufbau

Reines HTML, CSS und JavaScript ohne Build-Schritt; GitHub Pages kann den
Ordner unverändert ausliefern: Was auf `main` liegt, ist nach ein bis zwei
Minuten online. Wie Modell, Licht und Schrankinhalte entstehen,
steht in [01_Doku/aufbau.txt](01_Doku/aufbau.txt).

Die Geräteblätter (`daten/blaetter.json`) sind selbst geschrieben. Anleitungen der
Hersteller gehören nicht zum Projekt.

## Lizenz

Copyright (C) 2026 devlxf

GNU General Public License, Version 3, siehe [LICENSE](LICENSE). Das gilt für das
Programm. Fotos, Video mit Originalton, Plakate, Aushänge und Logos (Ordner `assets/`) sind davon
ausgenommen und dürfen nicht ohne Erlaubnis weiterverwendet werden.
Die Weltkarte der Erde (`assets/bilder/erde.webp`) stammt aus „Blue Marble: Next Generation“ (Reto Stöckli, NASA Earth
Observatory), die Mondkarte (`assets/bilder/mond.webp`) aus dem „CGI Moon Kit“ der NASA (Kamera des Lunar Reconnaissance Orbiter). Beide sind
gemeinfrei und hier verkleinert.
Die 3D-Bibliothek [three.js](https://threejs.org) (Ordner `vendor/`) steht unter
der MIT-Lizenz, siehe [vendor/LICENSE-three.txt](vendor/LICENSE-three.txt).
