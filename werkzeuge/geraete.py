"""Was die Lehrmittel sind: erkannte Namen, Schranktitel und zugehörige Unterlagen.
Schreibt daten/geraete.json (Grundlage: lehrmittel_liste.py und daten/lehrmittel.json).

Die Liste in lehrmittel_liste.py beschreibt, was man auf dem Foto sieht; daraus
ergibt sich die Körperform. Hier steht, worum es sich handelt – abgelesen von den
Etiketten und verglichen mit den Geräteunterlagen.

  python3 geraete.py                    Namen, Titel und Zuordnung
  python3 unterlagen.py <Fotoordner>    Seiten der Unterlagen (siehe dort)
"""
import json, os
from collections import Counter
from lehrmittel_liste import L
HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..')

TITEL = {
 'A314-1': 'Mechanik-Spielzeug', 'A314-2': 'Mechanik-Spielzeug, Bahnen und Fahrzeuge', 'A314-3': 'Energie und Leistung', 'A314-4': 'Schülerversuche Mechanik (PHYWE)', 'A314-5': 'Multimeter, Mobile-CASSY, Elektronikkoffer', 'A314-6': 'Netzgeräte und Optikkoffer OE 2', 'A314-7': 'Optikkoffer OE 1 und Gläser',
 'A316-1': 'Drehbewegung und Himmelskunde', 'A316-2': 'Schwingungen', 'A316-3': 'Wellen und Akustik', 'A316-4': 'Optik: Linsen, Spiegel, Schirme', 'A316-5': 'Laser, Lampen, optische Bank', 'A316-6': 'Ultraschall, Mikrowellen, Interferometer', 'A316-7': 'Atom- und Kernphysik',
 'A315-1': 'Netzgeräte, Lautsprecher, Werkzeug', 'A315-2': 'CASSY-Messwerterfassung und Generatoren', 'A315-3': 'Wägen und Längen messen', 'A315-4': 'Stativmaterial und Kraftmesser', 'A315-O1': 'Koffer, Fernrohr, Stoffe', 'A315-O2': 'Zähler und Stoppuhren', 'A315-O3': 'Bastelmaterial', 'A315-O4': 'Glasgeräte', 'A315-H1': 'Luftkissenbahn und Glasgeräte', 'A315-H2': 'Fachbücher', 'A315-R': 'Ordner und Unterrichtsmaterial', 'A315-S': 'Strahlenschutzschrank',
 'A313-1': 'Fahrbahnen', 'A313-2': 'Netz- und Hochspannungsgeräte', 'A313-3': 'Elektrostatik', 'A313-4': 'Spulen und Magnetismus', 'A313-5': 'Fadenstrahlrohr, Millikan, Röhren', 'A313-O1': 'Bücher und RAAbits', 'A313-O2': 'Oszilloskop und Demo-Skalen', 'A313-O3': 'Stapelkästen und Drehteller', 'A313-O4': 'Braunsche Röhre, Spulen, Magnetfeldmessung', 'A313-O5': 'Messgeräte und Schaltungen', 'A313-N1': 'Widerstände und Elektronik', 'A313-N2': 'Wärmelehre, Gase und Vakuum', 'A313-N3': 'Brenner, Stative, Schläuche', 'A313-N4': 'Kalorimeter, Gläser, Druck',
}

# Foto -> Zeilen „Nummern | Name | Unterlagen | Modell“; Nummer = Zeile in lehrmittel_liste.py ab 0,
# Name leer = bleibt, Unterlagen = Kürzel aus unterlagen.py, Modell = Name in js/modelle.js
G = {}
# ------------------------------------------------------------ A314
G['121608'] = """
2 | Chaospendel | chaospendel
3 | Chaospendel, groß | chaospendel
6 | Holzkiste mit Bällen
9 | Seilrollen, rot
10 | Großes Wurfgerät LEYBOLD 336 56 | wurfgeraet kontaktplatte
11 | Modellhubschrauber mit Fernsteuerung
14 | Graue Kiste mit Schnüren und Kabeln
"""
G['121642'] = """
0 | Rennbahnteile
12 | Karton fischertechnik
13 | fischertechnik-Modell
17 | „Die Wahrscheinlichkeits-Box“, mehrere
20 | Riesenrad aus Metallbaukasten
"""
G['121703'] = """
21 | Rote Schale mit Keilen
24 | Altes Messgerät in grauer Wanne
"""
G['121730'] = """
0,1,2,10,11,12 | Stoppuhr „Timer 2-1“ PHYWE | mechanik gabellicht2
3 | Schale mit Halbkugeln aus Blei
4 | Gravitations-Drehwaage LEYBOLD 332 10, älteres Modell | drehwaage
5 | Gravitations-Drehwaage nach Cavendish LEYBOLD | drehwaage | drehwaage
9 | Steckbrief Henry Cavendish
13 | Startvorrichtungen PHYWE (Fach 5) | mechanik fahrbahn
14 | Drahtauslöser (Fach 6) | mechanik
15 | Gabellichtschranken PHYWE (Fach 7) | gabellicht gabellicht2 mechanik
16 | Halter und Umlenkrollen (Fach 8) | mechanik
17 | Endhalter, Gabeln, Gummibänder (Fach 9) | mechanik fahrbahn
18 | Nadeln, Platten, Haftmagnete (Fach 10) | mechanik fahrbahn
19 | Schlitzgewichte, klein, und Gewichte 400 g (Fach 11) | mechanik
20 | Schlitzgewichte und Gewichtsteller (Fach 12) | mechanik
21 | Messwagen PHYWE 11306.00 (Fach 13) | fahrbahn mechanik
22 | Messwagen mit Antrieb PHYWE 11061.00 (Fach 14) | messwagen mechanik
23 | Explosionsvorrichtungen und Halter (Fach 15) | mechanik fahrbahn
24 | Tonnenfüße (Fach 16) | mechanik
25 | Klemmen und Reiter (Fach 17) | mechanik
26 | Kraftmesser (Fach 18) | mechanik
27 | Kraftmesser 2 N (Fach 19) | mechanik
28 | Kraftmesser 5 N (Fach 20) | mechanik
29 | Kraftmesser 10 N (Fach 21) | mechanik
30 | Kraftmesser 20 N (Fach 22) | mechanik
31 | Kraftmesser 100 N (Fach 23) | mechanik
32 | Sichtkasten mit Kleinteilen
33 | Sichtkasten mit Klemmen und Haken
"""
G['121734'] = """
14 | Netzgeräte 5 V für Timer 2-1 (Fach 3)
15 | Netzkabel (Fach 4)
0-13,16-18 | | mechanik
"""
G['121801'] = """
0-3 | Holzkoffer LEYBOLD
4-11 | PHYCON Starter-Kit PHYWE
12 | Mobile-CASSY 2 im Karton LEYBOLD
17-20 | Mobile-CASSY 2 LEYBOLD
24,25 | Digitalmultimeter VOLTCRAFT VC272, gestapelt | vc272 vc272daten
26 | Flachbatterien VARTA 4,5 V
27 | Lämpchen
32 | Bedienungsanleitung VOLTCRAFT VC272 | vc272 vc272daten
33,34 | Batterien
41-44 | Elektronikkoffer PHYWE „Elektrik-Elektronik“ | koffer elektronik | koffer
"""
G['121817'] = """
0-7 | Schülerkasten LEYBOLD
9 | Solarmodelle und kleine Aufbauten
10,11,14-19 | Labornetzgerät VOLTCRAFT, zweifach
13 | Lautsprecher, beige
20-24 | Optikkoffer PHYWE OE 2 | optik1 optik2
"""
G['121836'] = """
5 | Helium-Neon-Laser auf Holzblock | laser laser2
6 | Kohlebogenlampe
7 | Vorschaltwiderstand zur Kohlebogenlampe
11 | Schachtel PHYWE
"""
G['121845'] = """
7-14 | Optikkoffer PHYWE OE 1 | optik1 optik2
"""
# ------------------------------------------------------------ A316
G['120138'] = """
0 | Globus
1 | Gelber Ball
2 | Globus, klein
3 | Himmelskuppel
4 | Himmelsglobus aus Glas
5 | Stab mit Klemme
6 | Drehstab mit verschiebbaren Massen (Trägheitsmoment)
7 | Rotierendes Pendel LEYBOLD 347 51 | rotpendel
8,13 | Zentralkraftgerät PHYWE 11008.00 | zentralkraft
9 | Metallreifen (Abplattung der Erde)
10 | Modell unter Plexiglas
11 | Holzscheiben
12 | Zentrifugalküvette PHYWE 02536.01 | kuevette
14 | Kraftmesser mit Drehlager
15 | Drehscheiben | prandtl
17 | Halbring mit Kugeln (Fliehkraft)
18 | Fliehkraftrahmen mit zwei Kugeln
19 | Koffer, rot-beige
20 | Drehstab auf Achse
21 | Paar Hohlspiegel LEYBOLD 389 24 | hohlspiegel
22 | Eimer, rot
"""
G['120208'] = """
0 | Drehpendel nach Pohl | pohl
1 | Messbecher
2 | Stimmgabeln auf Resonanzkästen
3 | Paar Resonanzstimmgabeln 440 Hz LEYBOLD 414 72 | stimmgabeln
4 | Farbkreisel und Sanduhr
5 | Schachtel mit Zeichengerät
6 | Gerät mit Schwungscheibe, rot
7 | Gerät mit Schwungscheibe, grau
8 | Schwarze Tafel
9 | Kleines Zeigerinstrument
12 | Kleiner Motor
14 | Mikrofon-Etui SENNHEISER
15 | Motor mit Riemenscheibe
21 | Nebelmaschine Martin
22 | Kanister mit Nebelfluid
"""
G['120245'] = """
0 | Magnetrollen PHYWE 11065.00 | magnetrollen
1 | Messstab
2 | Kundtsches Rohr PHYWE 03475.88 | kundt schall1
3 | Glasflasche mit Korkmehl
4 | Dose PHYWE
6 | Wellenmaschine nach Weller PHYWE 02865.00 | weller transversal
7 | Drahtgestell
8 | Geigenbögen
9 | Heulschlauch
10 | Lippenpfeife | schall4
11 | Schalltrichter aus Metall
12 | Kleiner Lautsprecher | schall1
13 | Hui-Maschine (Propellerstab)
14 | Metallzylinder
15 | Lochsirene
17 | Lange Feder
18 | Schraubenfedern
19 | Perlenkette
21 | Betriebsgerät zur Wellenwanne LEYBOLD | wellenwanne wellenerreger
22 | Spritzflasche
23 | Graues Gerät
24 | Wellenwanne LEYBOLD 408 02 | wellenwanne wellenerreger
"""
G['120321'] = """
0 | Holzblöcke
1 | Weißer Karton
2 | Holzkasten
3 | Schirm mit Farbscheibe und Motor
4 | Kosmetikspiegel (Hohlspiegel)
5 | Kleiner Spiegel
9 | Drehscheiben
10-15 | Linse oder Blende im Holzblock | optischebank
17 | Reihe mit Glühlämpchen
20 | Winkelspiegel
21 | Schirm mit Blende
24 | Schülerkasten Optik MEKRUPHY OP 5
25 | Haftoptik PHYWE
27 | Kasten mit Farbscheiben und Blenden
30 | Hochleistungs-Stroboskop MOVISTROB MS 600 | movistrob
"""
G['120353'] = """
0 | Sonnenbrillen und Waschmittel (Fluoreszenz)
1-7 | Reiter der optischen Bank | optischebank
10 | Zubehör zum Laser | laser
16 | Experimentierleuchte III PHYWE 08143.00 (Hg-Lampe) | hglampe licht2
17 | Vorschaltgerät zur Experimentierleuchte III | hglampe
19 | Schülerkasten MEKRUPHY WE 5
20 | Schülerkasten MEKRUPHY WE 3
21 | Schülerkasten MEKRUPHY WE 2
22 | Schülerkasten MEKRUPHY WE 1
23 | Schülerkasten MEKRUPHY WE 4
24 | Diaprojektor
25 | Lampengehäuse, schwarz | halogen
31 | Prospekt „Voith-Schneider-Propeller“
34 | Glasprisma
36 | Schale mit Magneten
38 | Kupferspulen
40 | Spannungsquelle zur Quecksilberdampflampe (Hallwachs-Versuch) | | quecksilbernetz
42 | Quecksilberdampflampe (Hallwachs-Versuch) |  | quecksilberlampe
"""
G['120414'] = """
0 | Ultraschall-Betriebsgerät PHYWE | schall4
1 | Drehteller mit Schienen für Ultraschall | schall4
2 | Doppelspalt für Ultraschall | schall4
3 | Dipol-Empfänger LEYBOLD | dipol
4 | Dezimeterwellen-Sender LEYBOLD | dipol
5 | Netzgerät LEYBOLD (Hochfrequenz) | dipol
6 | Hochfrequenzgenerator LEYBOLD 587 40 | hfgenerator
7 | Blauer Kasten mit Linealen und Lecherleitung | dipol
8 | Mikrowellen-Netzgerät PHYWE | mikrowelle
9 | Messverstärker PHYWE mit Mikrowellensender und -empfänger | mikrowelle nfverstaerker
12 | Polarisationsgitter für Mikrowellen | mikrowelle
13 | Kabel und Linse
14 | Lichtgeschwindigkeits-Messgerät LEYBOLD
15 | Drehspiegel zur Bestimmung der Lichtgeschwindigkeit LEYBOLD | drehspiegel
16 | Holzblock mit Linse
17 | Interferometer nach Michelson LEYBOLD 471 85 | interferometer
18 | Netzgerät
19 | Leitz-Kasten
20 | Mikroskop
"""
G['120439'] = """
0 | Betriebsgerät zum Franck-Hertz-Versuch LEYBOLD | franckhertz
1 | Franck-Hertz-Röhre LEYBOLD | franckhertz
4 | Röhrenfassung mit Kabeln
5 | Zinkplatte im Karton (Hallwachs-Versuch)
7 | Große Elektronenröhre auf Holzsockel
8 | Alufolie
10 | Gasentladungsröhre im Halter | entladung
11 | Kernstrahlungsmessgerät NEVA 7140 mit Detektor | kernstrahlung radioaktiv
13 | Schüler-Röntgengerät LEYBOLD „Tel-X-Ometer“ 554 611 | roentgen
16,17 | Nebelkammer NEVA 7121 | nebelkammer radioaktiv
18 | Hufeisenmagnete
19 | Entladungsröhre aus Glas | entladung
22 | Zubehör zur Radioaktivität NEVA 7180 | radioaktiv
23 | Vakuumskala nach Cross PHYWE
24 | Spektralröhren
26 | Drossel für Spektrallampen NEVA
30 | Ablenkkammer für Nuklearstrahlen LEYBOLD 559 22 | ablenkkammer ablenkkammer2
"""
# ------------------------------------------------------------ A315
G['120616'] = """
0,1 | Vielfachmessgerät mit Zeiger | ma4s
2 | Messgerät, schwarz
3 | Bewegungs-Messwandler LEYBOLD 337 63 | bmw bmwbuch
4-6 | Lautsprecher oder Mikrofon auf Stiel
7,8 | Netzteil
9-11 | Scheinwerfer
13 | Netzwerkkabel
15-19 | Labornetzgerät VOLTCRAFT
20 | Energiemesser
21 | Joule- und Wattmeter LEYBOLD | leistungsmesser
24 | Transformator
25,26 | Netzgerät Nr. 671 | netz671
35 | Werkzeugkasten
37,38 | Lautsprecherbox
"""
G['120638'] = """
0,1 | Funktionsgenerator
2 | Verteiler
3 | Tongenerator HONOR
4 | Tonfrequenzgenerator PHYWE | tonfrequenz schall1
5 | CASSY-Netzteile und Kabel
6 | CASSY-Sensoren
7 | Sensorkarten
8 | Sensor am Stativ
10 | Universal-Messgerät LEYBOLD
11 | Mobile-CASSY 2
12 | Ordner LD Didactic
13 | Power-CASSY
14-17 | Sensorbox CASSY
19 | Karton PicoScope
20 | Oszilloskop HAMEG HM205-3 | hm205
23,24 | Stabmagnet und Stahlstab mit rotem Griff
28 | Kiste mit Experimentiermotoren | motor motorneva
"""
G['120703'] = """
10 | Waagbügel
33 | Laser-Entfernungsmesser PeakTech
35 | Hängewaage KERN
38,39 | Digitalwaage
40 | Digitalwaage KERN
41 | Zeigerwaage
44,45 | Laborboy LEYBOLD 300 75 | laborboy
"""
G['120720'] = """
0,1 | Laborboy LEYBOLD 300 75 | laborboy
5 | Kiste mit Holzklötzen (Hallwachs-Versuch)
10 | Kasten mit Stativstäben
18 | Muffen
19 | Drehmuffen
26 | Holzkasten mit Kraftmessern nach Prof. Maey | maey
27 | Holzkasten mit Schraubenfedern
"""
G['121130'] = """
1 | Fernrohr
7 | Kiste „Phywe-Prospekte“
"""
G['121203'] = """
2 | Elektronischer Digitalzähler PHYWE | digitalzaehler
3 | Stoppuhr JUNGHANS, groß
4,5 | Zähler und Kurzzeitmesser NEVA 7272 | kurzzeit
6 | Franck-Hertz-Röhre (Quecksilber) im Gehäuse PHYWE | franckhertz
7 | Schul-Spiegelgalvanometer LEYBOLD 532 10 | galvanometer galvanometer2
"""
G['120736'] = """
1 | Kasten „Luftkissenbahn“ | luftkissen luftkissen2
8 | Luftschlauch zur Luftkissenbahn | luftkissen
9 | Gebläse, stellbar, PHYWE 11206.93 | geblaese luftkissen
"""
# ------------------------------------------------------------ A313
G['122047'] = """
0-7 | Rollenfahrbahn PHYWE 11305.00 (1,5 m) | fahrbahn mechanik messwagen | fahrbahn
"""
G['122057'] = """
0,3 | Demonstrations-Messgerät PHYWE | vielfach
1,2 | Demonstrations-Vielfachinstrument PHYWE | vielfach
4 | Messverstärker LEYBOLD | imess
5 | Röhren-Netzgerät LEYBOLD
6 | Hochspannungsnetzgerät LEYBOLD, digital | hv25
7 | Hochspannungsgerät 25 kV PHYWE
8 | Stelltrafo mit Gleichrichter PHYWE
9 | Hochspannungsnetzgerät LEYBOLD 522 37 | hv52237
10 | Netzanschlussgerät PHYWE | netzanschluss
11 | Hochspannungsgerät 5 kV~ PHYWE
12 | Hochspannungsnetzgerät 25 kV LEYBOLD | hv25
13 | Hochspannungsnetzgerät 0…25 kV PHYWE
"""
G['122101'] = """
0 | Stabilisiertes Netzgerät NEVA 5224 | netzneva
1 | Netzgerät Kröncke 0–24 V
2 | Messverstärker LEYBOLD | imess
3 | DC-Constanter 0…30 V / 20 A PHYWE
4 | Netzgerät EA-4036 0–30 V
5 | Netzgerät mit zwei Anzeigen
"""
G['122113'] = """
1 | Bandgenerator | efeld1
2 | Elektroskop mit Kugel | elektroskop efeld1
3 | Kugel zum Bandgenerator | efeld1
4,6 | Halbkugel (Influenz) | efeld1
5 | Influenzmaschine PHYWE 07616.00 | influenz efeld1
7 | Faradaybecher auf Isolator | efeld1
8 | Leidener Flasche | efeld2
9 | Faradaykäfig | efeld1
11 | Plattenkondensator | efeld2 kondensator
13 | Isolatoren im Holzblock LEYBOLD 512 85 (Hallwachs-Versuch) | isolator
14 | Kiste mit Reibstäben | efeld1
18 | Kasten „Reibzeug“ | efeld1
21 | Kunstharzplatten mit Stromleitern LEYBOLD 442 64 | kunstharz
22 | Drehgerät mit Scheibe
27 | Plexiglasscheiben (Hallwachs-Versuch) |  | plexiglas
"""
G['122134'] = """
0 | Helmholtz-Spulenpaar PHYWE 06960.00 | fadenstrahl fadenstrahl2 bfeld2 | helmholtz
2 | Spule auf Acrylständer
3 | Spulenrohr im Holzhalter
4,5 | Spulenrohre | bfeld2
6 | Spule im Acrylhalter
7-9 | Zylinderspule NEVA 6533/6534 | eisenlos
10 | Spulen LEYBOLD | spule250 klein
11 | U-Kern mit Joch und Spannvorrichtung | ukern polschuhe
12 | Netzspule 500 Windungen LEYBOLD | netzspule
13 | Spulen PHYWE, 300 und 600 Windungen
16 | Platte mit Drehmodellen
17 | Magnetfeldzylinder aus Plexiglas
23 | Magnetstäbe
24 | Kiste mit Magneten
25 | Roter Koffer
"""
G['122137'] = """
5 | Schüttellampe (Induktion)
12-14 | Kondensatorplatte mit Stiel | kondensator
"""
G['122152'] = """
1 | Millikan-Gerät PHYWE 09071.00 | millikan millikan2 efeld2 | millikan
2 | Rotes Betriebsgerät LEYBOLD
3 | Röhre mit Kupferring (Ringentladung)
4 | Fadenstrahlrohr PHYWE 06959.00 | fadenstrahl fadenstrahl2 bfeld2 | fadenstrahl
5 | Anleitung 3B Scientific
"""
G['122154'] = """
0 | Kleine Vorrichtung mit Spule
1 | Fadenstrahlrohr in Styropor | fadenstrahl fadenstrahl2 bfeld2
2 | Röhrenhalter, blau
7 | Tesla-Transformator
8 | Vorrichtung mit kleiner Röhre
"""
G['122256'] = """
0 | Oszilloskop HAMEG HM205-3 | hm205
"""
G['122252'] = """
0,1 | Demonstrations-Messgerät | vielfach
4 | Drehspulmodell (1 A)
5 | Hochspannungs-Voltmeter LEYBOLD | voltmeter
6 | Drehkondensator auf Platte
"""
G['122347'] = """
0 | Mikroskop unter Schutzhülle
6 | Schwungrad auf Fuß
"""
G['122407'] = """
1 | Elektronenröhre in Glaskugel | beugung
2 | Lehroszilloskop NEVA 6720 mit Braunscher Röhre | lehroszi
4 | Magnetfeldmessgerät NEVA 7310 | magnetfeld
8 | Schaltgerät mit Motor
11 | Relais unter Glas
"""
G['122405'] = """
0 | Helmholtz-Spulen mit Röhre auf Halter | helmholtz
6 | Transformator mit Spule 23 000 Windungen LEYBOLD | spule23000 ukern
7 | Transformator mit zwei Spulen, blauer Kern | ukern netzspule
"""
G['122433'] = """
2 | Tischmultimeter KEITHLEY 199
3 | Schülerübungs-Transformator LEYBOLD 562 80 | uebungstrafo
7 | Schaltung auf Plexiglas NEVA
"""
G['122525'] = """
0,2-7 | Schiebewiderstand | schiebe
1 | Schiebewiderstand 30 Ohm | schiebe
9 | Lampenleiste mit Glühlampen
10 | Schiebewiderstand und Holzleisten
11 | Rasterplatte zum Stecksystem PHYWE | elektronik
12 | Steckbausteine PHYWE | elektronik
13 | Kasten mit Demonstrations-Bausteinen
15 | Sichtkasten mit Klemmen
16,17 | Demonstrations-Bausteine Elektronik PHYWE | elektronik
18 | Sichtkasten mit Lampenfassungen
23 | Sichtkasten mit Klemmen und Trichtern
27 | Kasten „Magnetische Induktion“ | bfeld2
32 | Sichtkasten mit Saugnäpfen
"""
G['122542'] = """
9 | Kiste mit Thermometern | thermometer
11 | Kiste mit Glasspritzen und Schläuchen
12 | Sichtkasten mit Glasspritzen
13 | Kiste mit Gasschlauch
14 | Kiste mit Kolben und Gummibällen
16 | Sichtkasten mit Glashähnen
"""
G['122547'] = """
0 | Sichtkasten mit Trichtern und Rohr
2 | Metallflaschen
3 | Kanister, dunkel
5 | Styroporkasten mit Chemikalien
6,7 | Magdeburger Halbkugel
8 | Glasflasche mit Metallrohr
9 | Barometer
10 | Winkelmesser am Stativ
12 | Drehschieber-Vakuumpumpe, älter | trivac trivac2
13 | Membranpumpe PHYWE
"""
G['122606'] = """
0 | Gasschlauch
1-4,6 | Dreifuß mit Brenner
5 | Kartuschenbrenner
12 | Tauchsieder
23-25 | Schülerkasten: Schläuche
14 | Sichtkasten mit Muffen
"""
G['122626'] = """
0-3 | Dewargefäß LEYBOLD 386 48 | dewar kalorimeter
4 | Schachtel mit Glasthermometern | thermometer
5 | Kalorimeter PHYWE 04401.00 | kalorimeterphywe
6 | Schachtel „Dry Gas“
"""
G['122630'] = """
0 | Manometer, groß (0–2 bar)
1 | Metallfahne auf Klemme
2 | Glasrohre mit Skala auf Schiene
3 | Auftriebswaage mit Glaskugel | luftgewicht
4 | Manometer aus Messing
5 | Zylinder mit Steigrohr
8 | Schnittmodell einer Dampfmaschine
9,10 | Tischklemme
11 | Tischklemme mit Kurbel
"""

def nummern(t):
    for x in t.split(','):
        a, _, b = x.strip().partition('-'); yield from range(int(a), int(b or a) + 1)

# Als eigenes 3D-Modell nachgebaut (js/nachbau.js), weil der Ausschnitt aus dem Foto schlecht war: Name -> Modell
NACHBAU = {
 'Chaospendel': 'chaospendel', 'Chaospendel, groß': 'chaospendelGross', 'Großes Wurfgerät LEYBOLD 336 56': 'wurfgeraet', 'Rohrstück mit Abzweig': 'abzweig', 'Roter Ring': 'roterRing', 'Looping, grün-rot': 'loopingRot', 'Looping, grün-blau': 'loopingBlau',
 'Winkelscheibe': 'winkelscheibe', 'Schiefe Ebene mit Winkelmesser': 'schiefeEbene', 'Winkelskala auf Platte': 'winkelplatte', 'Halbkreis-Winkelmesser': 'halbkreis', 'Lampe mit Stativfuß': 'lampe',
 'Himmelsglobus aus Glas': 'himmelsglobus', 'Himmelskuppel': 'himmelskuppel', 'Drehstab mit verschiebbaren Massen (Trägheitsmoment)': 'drehstab', 'Rotierendes Pendel LEYBOLD 347 51': 'rotpendel', 'Zentralkraftgerät PHYWE 11008.00': 'zentralkraft', 'Halbring mit Kugeln (Fliehkraft)': 'halbring', 'Fliehkraftrahmen mit zwei Kugeln': 'fliehkraftrahmen', 'Drehstab auf Achse': 'drehachse', 'Paar Hohlspiegel LEYBOLD 389 24': 'hohlspiegel',
 'Drehpendel nach Pohl': 'pohl', 'Stimmgabeln auf Resonanzkästen': 'stimmgabelnHell', 'Paar Resonanzstimmgabeln 440 Hz LEYBOLD 414 72': 'stimmgabeln', 'Stativstangen': 'stangen', 'Kundtsches Rohr PHYWE 03475.88': 'kundt', 'Wellenmaschine nach Weller PHYWE 02865.00': 'weller', 'Heulschlauch': 'heulschlauch', 'Lippenpfeife': 'lippenpfeife', 'Hui-Maschine (Propellerstab)': 'huimaschine', 'Lange Feder': 'langeFeder', 'Schraubenfedern': 'federn',
 'Kleiner Spiegel': 'spiegelstand', 'Reihe mit Glühlämpchen': 'laempchen', 'Winkelspiegel': 'winkelspiegel', 'Blende auf Holzblock': 'blende', 'Glasplatten und Schirme': 'schirme', 'Glasprisma': 'prisma', 'Mikroskop': 'mikroskop',
 'Drehteller mit Schienen für Ultraschall': 'ultraschalldrehteller', 'Dezimeterwellen-Sender LEYBOLD': 'dipolsender', 'Dipol-Empfänger LEYBOLD': 'dipolempfaenger', 'Mikrowellen-Netzgerät PHYWE': 'mikrowellennetz',
 'Franck-Hertz-Röhre LEYBOLD': 'franckhertz', 'Gasentladungsröhre im Halter': 'gasentladung', 'Entladungsröhre aus Glas': 'entladungsroehre', 'Große Elektronenröhre auf Holzsockel': 'grosseRoehre', 'Nebelkammer NEVA 7121': 'nebelkammer', 'Hufeisenmagnete': 'magnete',
 'Stimmgabel': 'stimmgabel', 'Stabmagnet und Stahlstab mit rotem Griff': 'stabmagnet', 'Bügelmessschraube': 'messschraube', 'Messschieber': 'messschieber', 'Rollen am Stiel, rot': 'rollenRot', 'Rollen am Stiel, gelb': 'rollenGelb', 'Tischklemmen': 'schraubzwingen', 'Stativfuß': 'stativA', 'Schul-Spiegelgalvanometer LEYBOLD 532 10': 'galvanometer', 'Kolben mit Rohr': 'kolben',
 'Leidener Flasche': 'leidenerFlasche', 'Influenzmaschine PHYWE 07616.00': 'influenz', 'Elektroskop mit Kugel': 'elektroskop', 'Faradaybecher auf Isolator': 'faradaybecher', 'Plattenkondensator': 'plattenkondensator', 'Drehgerät mit Scheibe': 'drehgeraet', 'Stativfüße, dreibeinig': 'dreibein',
 'Spulenrohre': 'spulenrohre', 'Spule auf Acrylständer': 'spuleAcryl', 'Spulenrohr im Holzhalter': 'spulenrohr', 'Röhrenhalter, blau': 'roehrenhalter', 'Tesla-Transformator': 'tesla', 'Röhre mit Kupferring (Ringentladung)': 'ringentladung', 'Drehkondensator auf Platte': 'drehkondensator', 'Schwungrad auf Fuß': 'schwungrad', 'Drehteller, groß': 'drehteller', 'Drehteller, klein': 'drehtellerKlein',
 'Transformator mit zwei Spulen, blauer Kern': 'trafo', 'Transformator mit Spule 23 000 Windungen LEYBOLD': 'trafoHv', 'Transformatorspulen': 'spulenpaar', 'Spule, schwarz': 'spuleSchwarz', 'Helmholtz-Spulen mit Röhre auf Halter': 'helmholtzklein', 'Elektronenröhre in Glaskugel': 'beugungsroehre', 'Lehroszilloskop NEVA 6720 mit Braunscher Röhre': 'lehroszi',
 'Dreifuß mit Brenner': 'dreifuss', 'Auftriebswaage mit Glaskugel': 'auftriebswaage', 'Tischklemme': 'tischklemme', 'Tischklemme mit Kurbel': 'tischklemmeKurbel', 'Standzylinder, groß': 'standzylinder',
 'Kohlebogenlampe': 'bogenlampe', 'Membranpumpe PHYWE': 'membranpumpe', 'Stoppuhr JUNGHANS, groß': 'stoppuhr', 'Bahnhofsuhr, Tischmodell': 'bahnhofsuhr', 'Drehspiegel zur Bestimmung der Lichtgeschwindigkeit LEYBOLD': 'drehspiegel', 'Gravitations-Drehwaage LEYBOLD 332 10, älteres Modell': 'drehwaageAlt', 'Spektralröhren': 'spektralroehren', 'Morsetasten': 'morsetasten', 'Föhn': 'foehn', 'Schnittmodell einer Dampfmaschine': 'dampfmaschine',
 'Gerät mit Schwungscheibe, grau': 'wagenGrau', 'Gerät mit Schwungscheibe, rot': 'wagenRot', 'Stativfüße, klein': 'stativklein', 'Manometer, groß (0–2 bar)': 'manometer', 'Hängewaage KERN': 'haengewaage', 'Magnetrollen PHYWE 11065.00': 'magnetrollen', 'Kleiner Lautsprecher': 'lautsprecher', 'Riesenrad aus Metallbaukasten': 'riesenrad',
}
# Gleicher Name, andere Ausführung: (Foto, Platz auf dem Foto) -> Modell
AUSFUEHRUNG = {('120720', 24): 'stativT', ('120720', 25): 'stativAgross', ('120321', 3): 'metallscheibe', ('120138', 18): 'scheibenstapel', ('120616', 0): 'mikrofonGrau', ('120616', 1): 'mikrofonBeige', ('120616', 2): 'mikrofonAlu'}

def lies():
    """Foto -> {Zeilennummer: [Name oder '', [Unterlagen], Modell oder '']}"""
    aus = {}
    for foto, text in G.items():
        n = len(L[foto].strip().splitlines()); d = aus[foto] = {}
        for z in text.strip().splitlines():
            t = [v.strip() for v in z.split('|')] + ['', '', '']
            for i in nummern(t[0]):
                assert i < n, f'{foto}: Zeile {i} gibt es nicht'; assert i not in d, f'{foto}: Zeile {i} doppelt'; d[i] = [t[1], t[2].split(), t[3]]
    return aus

if __name__ == '__main__':
    from unterlagen import U
    schraenke = json.load(open(os.path.join(ZIEL, 'daten/schraenke.json'))); teile = json.load(open(os.path.join(ZIEL, 'daten/lehrmittel.json'))); erkannt = lies(); raus = {}; benutzt = set(); zahl = mit = 0; gebaut = Counter()
    assert set(TITEL) <= set(schraenke), set(TITEL) - set(schraenke)
    for id_, je in teile.items():
        for nr, b in je.items():
            foto = schraenke[id_]['fotos'][int(nr)]['bild']; zeilen = [z.split(None, 5) for z in L[foto].strip().splitlines()]; frei = set(range(len(zeilen))); namen = raus[foto] = []
            for t in b['teile']: # Zeile zum Teil: gleicher Name, nächstgelegene Mitte
                x, y = (t['r'][0] + t['r'][2] / 2) * 100, (t['r'][1] + t['r'][3] / 2) * 100
                i = min((i for i in frei if zeilen[i][5] == t['n']), key=lambda i: abs(float(zeilen[i][0]) + float(zeilen[i][2]) - 2*x) + abs(float(zeilen[i][1]) + float(zeilen[i][3]) - 2*y)); frei.discard(i)
                name, u, modell = erkannt.get(foto, {}).get(i, ['', [], '']); platz = len(namen); modell = modell or (t['f'] == 'f' and (AUSFUEHRUNG.get((foto, platz)) or NACHBAU.get(name or t['n']))) or ''; gebaut.update([modell]); fehlt = [k for k in u if k not in U]; assert not fehlt, f'{foto} {i}: {fehlt}'
                benutzt |= set(u); zahl += 1; mit += bool(u); namen.append([name if name != t['n'] else '', u, modell][:3 if modell else 2] if name or u or modell else 0)
    json.dump(dict(titel=TITEL, teile=raus), open(os.path.join(ZIEL, 'daten/geraete.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(zahl, 'Teile,', mit, 'mit Unterlagen,', len(benutzt), 'Unterlagen; ohne Gerät:', ' '.join(sorted(set(U) - benutzt)) or '–')
    print(sum(gebaut.values()) - gebaut[''], 'Teile als 3D-Modell,', len(gebaut) - 1, 'Modelle; nicht zugeordnet:', ' '.join(sorted((set(NACHBAU.values()) | set(AUSFUEHRUNG.values())) - set(gebaut))) or '–')
