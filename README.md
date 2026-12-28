# HEID TECH Rundgang

Live: <https://www.alexander-ferling.de/physikapps-rundgang/>

Ein begehbares 3D-Modell der Physikräume A313 bis A316 mit Flur und
Treppenhaus. Es läuft im Browser, auf Rechner, Tablet und Handy. Türen und alle
44 Schränke lassen sich öffnen. Aus den Schränken, Kisten und Wandhalterungen
kann man über 1.100 Lehrmittel einzeln nehmen, ansehen und abstellen.
Über 300 davon sind als 3D-Modelle nachgebaut. Einige lassen sich
umbauen, und zu vielen gibt es ein kurzes Geräteblatt. Tische, Stühle und Rolltische
lassen sich verschieben, die Stühle auch hochstellen und vorn stapeln. Die Pulte in A314 und A316
sind höhenverstellbar, auf den Tafeln kann man mit Kreide schreiben, auf den kleinen Whiteboards
mit Stiften. Zu jedem Versuch erscheint im selben Raum das passende Tafelbild.
Licht, Lamellen und Rollos werden an den Schaltern neben den Türen bedient, die
Deckenterminals am Bedienfeld neben dem Waschbecken. Auf der Rollenfahrbahn kann
man einen Versuch zur beschleunigten Bewegung aufbauen, messen und auswerten, im
Wasserwellenkanal die Geschwindigkeit von Wellen bestimmen, und von der Drehscheibe
fliegen nacheinander die Stopfen, wenn man die Spannung erhöht. Vakuumpumpe,
Elektronenstrahlröhre und ein Motor mit Handkurbel laufen ebenfalls. Eine Liste mit 286
Versuchen, darunter viele Schülerversuche zu Mechanik, Elektronik und Optik, baut jeden davon mit einem Klick auf. Dazu gibt es eine
geführte Tour mit Sprecher durch alle Räume und in A314 und A316 je einen Escape-Room.

## Starten

    python3 -m http.server 8317

Dann <http://localhost:8317> öffnen. Ein Doppelklick auf `index.html` genügt
nicht, weil Browser Module nur über http laden.

Mit „Rundgang beginnen“ oder „Geführte Tour“ begrüßt dich der Lehrer im Flur.
Du kannst sofort losgehen. Bei „Schau dich ruhig um“ öffnen sich die Türen zu den vier Räumen. Die Begrüßung hat Untertitel und lässt sich wie die
Geräusche in der Hilfe stummschalten, während der Tour auch am Tonregler oben. Beim Direktstart über `#/tour` kann der
Browser die Begrüßung nur mit Untertiteln abspielen, falls er den Ton blockiert.

## Bedienung

| | Rechner | Handy, Tablet |
|---|---|---|
| gehen | W A S D, mit Umschalt schneller | links Finger auflegen und schieben |
| umsehen | Maus oder Pfeiltasten | rechts wischen |
| öffnen, schließen | E oder Klick | antippen |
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
| Magnetrollen, Kundtsches Rohr, Wellenmaschine, lange Feder, Wellenkette, Kasten mit zwei Drahtwellen, Quincke-Rohr, Zahnradsirene, Wellenwanne (Schrank 3 in A316), Monochord (oberstes Fach), Drehpendel nach Pohl, Standzylinder, Stimmgabeln, Seilwellengenerator, Resonanzmodell, Schwingungserreger, vier Pendel und Messmikrofon (Schrank 2 in A316), Loopingbahnen (auf den Schränken in A316) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Winkelschleifer im Karton (Schrank 1 in A316) | V, auch mit dem Karton in der Hand | Knopf „Versuch aufbauen“ |
| Elektronikkoffer, Optikkästen und Setzkästen in A314: Versuch aussuchen | E oder Klick auf den Kasten | antippen |
| Drehwaage nach Cavendish (Schrank 4 in A314) | V oder E auf das Gerät | antippen |
| Schulgong ein- und ausschalten, Stundenzeiten | H, „Schulgong und Stundenzeiten“ | Knopf „Hilfe“ |
| Holzkoffer mit dem Statikbaukasten (Schrank 5 in A314), Dynamometer auf dem Schrank in A313 | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Großversuche vorn am Pult in A314: Schnur mit Kräfteparallelogramm, Flaschenzug, Wasserrakete | L, Gruppe „Großversuche vorn am Pult“ | Knopf „Versuche“ |
| Feldspulen und Spulen mit Schlitz (Schrank 4 in A313) | V, auch mit dem Teil in der Hand | Knopf „Versuch aufbauen“ |
| Taschenrechner TI-30X Plus (Hängeschrank 2 in A315, einzeln im Stapel und in zwei Kartons) | V, auch mit dem Rechner in der Hand; danach Tastatur oder Maus | Knopf „Rechnen“ |
| Strahlenschutzschrank in A315 aufschließen | E: Zahlenschloss, vier Ziffern eingeben. Den Code kennt die Lehrkraft | antippen |
| Americium-Präparat im Schraubglas (Strahlenschutzschrank in A315) | V: Funkenzähler in A313; T öffnet das Glas | Knopf „Versuch aufbauen“ |
| Luftkissentisch auf dem Hängeschrank in A315 (Versuch steht in A316) | L, „Ein Gas zum Zuschauen“ | Knopf „Versuche“ |
| Wasserhähne in allen vier Räumen auf- und zudrehen | E auf den Griff | antippen |
| Schmale Fenster: oben kippen, unten ganz öffnen | E auf den Flügel | antippen |
| Oberschrank in A313 und A315 öffnen | E: Die Leiter stellt sich davor und du steigst hinauf. Gehst du weg, schließt er sich | antippen |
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
| Stuhl hochstellen, herunterstellen | T; herunter mit E | Knopf „Hochstellen“, dann antippen |
| alle Stühle des Saals hoch oder herunter | G | Knopf mit dem Stuhl |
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
geführte Tour. Sie wiederholt sich, bis jemand übernimmt, und eignet sich so für
einen Bildschirm am Tag der offenen Tür.

Ein Sprecher begleitet die Tour, gut drei Minuten lang. Der Text steht dabei im Bild,
und es geht erst weiter, wenn der Satz zu Ende ist. Der Regler oben stellt die Lautstärke
bis auf null. Die Aufnahmen stammen von einer nachgebildeten Stimme. Fehlt zu einem Text die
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

Auf einem Rolltisch in A315 steht eine Drehscheibe mit Stellmotor. V öffnet den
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

Der [LED-Versuch](./#/led) wird am Fenstertisch hinten rechts aufgebaut. Das Voltcraft-Netzgerät stammt aus A314. Die übrigen sieben Schülergeräte bleiben
im Karton in [Schrank 7](./#/a316/7). Mit V am Aufbau öffnest du die Bedienung.
Wähle die Wellenlänge und erhöhe die Spannung langsam, bis die LED zu leuchten
beginnt. Für 950 nm gibt es eine IR-Kamera. „Messwert merken“ übernimmt die
Diodenspannung ins Protokoll. Ermittle h aus der Steigung im Energie-Frequenz-Diagramm.

Für den [Franck-Hertz-Versuch](./#/franck-hertz) wähle hinter dem Karton die
Neonröhre oder links daneben das Betriebsgerät. E nimmt das einzelne Gerät.
V baut den Versuch am Nachbartisch auf. Stelle die Beschleunigungsspannung
von Hand ein oder starte eine Rampe. Beobachte die Leuchtschichten mit
„Röhre vergrößern“ und vergleiche die Kurven bei verschiedenen Saug- und
Gegenspannungen. U am Schrank zeigt die Geräteblätter.

Beide Aufbauten nutzen je eine Steckdose desselben Deckenterminals. Der
Schalter für die Stromversorgung des Saals wirkt auf beide Versuche.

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

## Luftkissentisch in A316

Der [Luftkissentisch](./#/versuch/luftkissentisch) liegt auf dem Overheadprojektor von 3M, das
Gebläse steht daneben. Die Magnetscheiben erscheinen groß an der Wand neben der Tür: als
Modellgas, das von selbst nicht zur Ruhe kommt, oder beim [Stoß zweier Scheiben](./#/versuch/pukstoss).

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
[Drehteller](./#/versuch/handyteller).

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
wer es ruhig braucht, wählt „ruhiges Bild“. Dazu kommen [Kugelschwebe](./#/versuch/kugelschwebe),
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
In A314 ist die Beschleunigung auf der schiefen Ebene gesucht, in A316 die
Wellengeschwindigkeit. Der Wert (zwei Nachkommastellen, a auf 5 %, c auf 8 %
genau) öffnet eine kleine Truhe, die jedes Mal an einer anderen Stelle stehen
kann. Darin liegt der Schlüssel für die Türen. Auch ein Notaus löst das Spiel aus.
Aufhören kann man jederzeit durch den Notausgang; nach fünf Minuten ohne Eingabe
öffnet er sich von selbst. Der Raum sieht danach aus wie vorher.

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
Die 3D-Bibliothek [three.js](https://threejs.org) (Ordner `vendor/`) steht unter
der MIT-Lizenz, siehe [vendor/LICENSE-three.txt](vendor/LICENSE-three.txt).
