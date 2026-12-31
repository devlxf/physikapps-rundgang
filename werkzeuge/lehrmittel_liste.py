"""Lehrmittel auf den Schrankfotos, von Hand abgelesen.
Je Foto eine Zeile pro Gegenstand:  x0 y0 x1 y1 Form Name
x und y in Prozent der Bildbreite und Bildhöhe (umschließendes Rechteck).
Form: k = Kasten, r = rund (Drehkörper), f = flach oder unregelmäßig."""
L = {}
L['121608'] = """
28 23 62.5 27.55 f Rohrstück mit Abzweig
34.5 19.5 49.8 27.7 f Roter Ring
61.5 18.8 74.8 27.3 f Kugelpendel
71.5 2.3 82.2 27.05 f Kugelpendel, groß
23.5 42 39.8 48 k Blauer Sichtkasten
37.3 42.3 48.6 48.7 k Sichtkasten mit Kleinteilen
48.6 39.4 86.5 50 k Holzkiste mit Zubehör
21.5 50.2 39.5 58.9 k Graue Kiste
39 50.5 59 58.9 f Kletterseil
35 55 44.7 59.4 f Umlenkrollen
60.2 51.1 75.3 58.5 f Stativmaterial
28.6 60.3 43 69.3 f Propellermodell
65.3 66.4 71.2 71 k Gelbe Schale
42 73.4 46.6 77.6 r Plastikflasche
50.8 73.7 74.8 79 k Graue Kiste mit Kabeln
29 79.4 52.6 84 k Karton „Rakete“
56.3 80.5 69.2 87 r Blauer Ball
26.7 60.4 73.8 74.2 f Wasserwurf-Leiste mit Schlauch
34 59.8 43.7 65 f Holzpropeller, bunt
40.5 62.6 46.7 69.2 f Fallrad
43.6 60.5 55.2 68.95 f Wasserrad mit Untersetzer
44.3 60 68.9 66 f Gestell, schwarz
"""
L['121642'] = """
0.4 38 50 46.6 k Rennbahnteile in grauer Kiste
16.5 29.7 42.6 42 k Spielkarton „darda-drom“
49 30.8 62.6 42.6 f Looping, grün-rot
59.7 30.6 72.6 42.6 f Looping, grün-blau
56.6 38.4 64.6 44.8 r Plasmakugel
73.6 43 81.1 45.8 k Modellauto
80.6 41.9 83.6 45.1 k Blockbatterie
74 40 100 45.8 k Orange Kiste mit Zubehör
17 48 77 54 f Modellbahnschienen
35.3 50.5 52.6 57 k Steckbrett mit Kabeln
54.2 51.2 82.6 57 k Karton „Space Wheel“
81.4 51.2 90.2 55.3 k Messwagen
11 58.5 23 65.5 k Karton
20.8 59 34.6 64.4 k Roter Bausatz
34.8 58.5 56 67.7 k Karton mit Fahrzeug
61.3 58.6 70 65.4 f Kranwagen (Modellbahn)
68.6 58.7 82 66.9 k Güterwagen (Modellbahn)
22.2 70.2 39.6 80 k Spielkartons
18.7 76.4 38.5 92.2 f Stoffbeutel
36.8 79.9 43 89.1 k Diskettenschachtel
42.4 71.6 68.6 92.8 f Riesenrad (Modell)
"""
L['121703'] = """
15.7 10 24 23.2 f Rote Tasche
20.8 8.2 49.8 23.1 k Karton
61.4 17.2 81 20.9 k Grüner Kasten
79 14.6 100 19.8 k Blauer Kasten
10.4 26.9 64.2 49 f Schiefe Ebene mit Winkelmesser
59.2 40.4 77.5 47.6 f Winkelscheibe
73.4 39.8 94.7 47.6 k Kasten mit Holzklötzen
14.4 50.8 38.6 58.1 k Sortierkasten
36 54.2 37.9 57.8 f Kleine Gabel
49.7 51.6 54.7 57.1 f Blaues Tuch
59 53.2 67.6 57.5 f Halbkreis-Winkelmesser
65.9 52.6 82.2 57.4 f Winkelskala auf Platte
73.4 50.2 99.6 60.6 k Stapel Holzbretter
30.4 61.2 40.4 69.2 f Braune Platte
38.4 60.3 44.8 66.6 r Bunte Vase
58.6 63 62.8 65.6 k Kleines Kästchen
63.8 60.4 85.4 68.9 f Glasplatte
19.3 70.7 33.5 79.8 f Oranger Schlauch
41.4 70.9 51.6 79.1 f Gehörschutz
51.9 73 58.9 79.8 f Stativklemme
66.4 73.4 72.6 78.8 f Holzklemme
59 80.9 81.2 86.3 k Rote Schale mit Teilen
23.4 85.9 34.7 90.3 k Rosa Karton
39 86.4 47.6 93.1 f Kleines Gerät mit Kabel
59 87.4 80.9 94.2 k Messgerät im Koffer
"""
L['120703'] = """
23.4 32.6 26.5 37 r Gewicht mit Haken
28.6 32.4 32.6 39 r Gewicht mit Haken
33.8 32.4 38.6 41 r Gewicht mit Haken
14 35.8 19.4 42.7 r Gewicht mit Haken
17.4 35.6 21.8 42 r Gewicht mit Haken
23 34.5 28.1 42.6 r Gewicht mit Haken
30.5 35.4 34.9 42.6 r Gewicht mit Haken
38.8 38.6 41.1 42.3 r Kleines Gewicht
41.3 38 43.4 41.3 r Kleines Gewicht
45 37 48.6 42.1 r Schwarzes Gewicht
49 33.2 54 41 f Drahtbügel
54.2 36.4 57.6 42.1 r Hakengewicht, weiß
58 36 72.1 42.1 k Metallkörper auf Tablett
66.4 34.7 79 41.3 k Gewichtssatz im Holzkasten
74.7 35.6 92.6 41.3 k Gewichtssatz im Holzkasten, groß
15 47.9 26 56.3 k Blauer Sichtkasten
21.8 47.8 37 56.1 k Sichtkasten mit Hakengewichten
37.2 45.3 41.2 52 f Plexiglasgefäß
43.6 48 48.7 52.3 k Grüner Sichtkasten
54.5 48.8 57.2 51.6 k Kleiner gelber Kasten
51.8 48.9 55.7 53.4 k Oranger Sichtkasten
58.4 47.9 60.4 50.9 r Kleine Dose
61.4 47.2 66.9 50.8 k Gelber Sichtkasten
62.7 50.3 68.7 53.6 k Gelber Sichtkasten
67 47.3 78.2 52 k Roter Sichtkasten
70.9 50 76.6 54.5 k Oranger Sichtkasten
76.4 50.3 82.6 54.3 k Schale mit Kugel
16.5 59.4 29.9 66.6 k Schwarzer Kasten
33.5 61.9 38.1 65.1 k Maßband
38.6 59.1 47.6 63.5 k Rollbandmaß
49.4 59 54.3 65.6 f Messschieber
56.3 58.7 58.9 64.3 f Messschieber
59.9 59.8 62.6 63.4 f Bügelmessschraube
62.7 58.6 72.4 64.2 k Karton „PeakTech“
73.6 58.4 82.6 64.2 k Holzetui
45.4 66.9 56.5 72.6 f Digitale Hängewaage
58.4 66.7 68.2 69.5 k Gelber Kasten
67.9 66.4 81.1 72.9 k Gelber Kasten
22.4 74.6 30.1 80 k Digitalwaage
29.9 74.7 37.2 79.6 k Digitalwaage
36.2 74.2 44.1 78.4 k Digitalwaage
45.1 74 54.8 79.8 k Zeigerwaage
32 81.2 37 88 f Zange
36.6 81.1 44.6 85.7 f Stativfuß
55.6 80.6 64.2 88.7 k Hebebühne
64 80.5 76.1 88.2 k Hebebühne
"""
L['121639'] = """
56 24.8 70.4 36.2 k Schautafel X3
41.2 34.7 53 36 k Grüner Karton
"""
L['121730'] = """
13 37.8 29.4 44.9 k Zeitmessgerät (Timer)
0 46.4 24.2 56.9 k Zeitmessgerät (Timer)
11 44.8 31 53.2 k Zeitmessgeräte (Timer)
28.8 46.8 37.8 51.5 k Schale mit Halbkugeln
34.3 28.3 44.8 49.8 f Gravitationsdrehwaage, älteres Modell
43.6 20.8 57.6 49 f Gravitationsdrehwaage nach Cavendish
54.4 41.2 68.2 53 f Lampe mit Stativfuß
34.4 51.1 38 52.6 f Rotes Band
41.2 50.4 62.4 53.2 f Anleitung zur Drehwaage
59.4 23.6 72.4 38.4 f Aushang Henry Cavendish
71.6 36.4 88.8 43.5 k Zeitmessgerät (Timer)
71 43 85.4 51.7 k Zeitmessgeräte (Timer)
79 44.6 100 55.4 k Zeitmessgerät (Timer)
1.8 59 16.8 67.9 k Fach 5: Startvorrichtung
15.4 59.4 25.9 66.4 k Fach 6: Umlenkrollen
24.9 58.9 45 67.1 k Fach 7: Gabellichtschranken
44.9 59.6 54.4 66 k Fach 8
54.8 59.8 64.6 66 k Fach 9
64.6 59.8 74.8 65.8 k Fach 10
74.2 59.2 85.3 65.6 k Fach 11
84.4 57.6 98.8 65.6 k Fach 12
4.3 69.2 25.2 76.8 k Fach 13: Messwagen
25.1 69.2 42.2 75 k Fach 14: Messwagen mit Antrieb
42 69.9 51.2 76.3 k Fach 15
51.4 69 69.4 75.7 k Fach 16
69.8 68.6 84 75.4 k Fach 17: Blauer Sichtkasten
9 77.9 18.8 83.6 k Kraftmesser
18.8 78 26.4 83.5 k Kraftmesser 2 N
25.4 78.2 35.8 85.1 k Kraftmesser 5 N
35.8 78 43.9 83.2 k Kraftmesser 10 N
43.8 78 52 83.7 k Kraftmesser 20 N
52.2 78 60.4 82.4 k Kraftmesser 100 N
61.2 77.8 73.9 81.9 k Blauer Sichtkasten
74.6 77.6 89.4 83.2 k Blauer Sichtkasten mit Klemmen
"""
L['121734'] = """
2.7 31.6 14 39.3 k Schülerkasten: Stäbe
13.8 31.4 35.9 39.5 k Schülerkasten: Messwagen
37.6 31.8 49.2 39.5 k Schülerkasten: Federn
49.6 31.9 61 39.6 k Schülerkasten: Zubehör
61.9 31 88.4 39.6 k Schülerkasten: Haken
87.2 30.9 100 39.3 k Schülerkasten: Rollen
2.9 45.4 15.8 52.3 k Schülerkasten: Federkraftmesser
15.3 45.6 35.9 52.6 k Schülerkasten: Rollen
35.6 45.9 58.8 53.4 k Schülerkasten: Gewichte
58.2 46 71.4 53.9 k Schülerkasten: Schienen
71.2 45.6 94.6 53.6 k Schülerkasten: Stativstangen
93.3 46 100 53.2 k Blauer Sichtkasten
3.4 54.6 26 65.1 k Schülerkasten: Kabel
25.6 54.4 47 64.6 k Schülerkasten: Verbindungen
45.8 55 67.8 66.2 k Netzgeräte 5 V
67.1 55 90 66 k Netzstecker
85.8 57.6 100 65.3 k Rote Mappe
14.6 66.7 37 74.7 k Ausziehbarer Werkzeugkasten
42 67 100 78 k Langer Schubkasten
"""
L['121801'] = """
13.2 8.8 49.4 15.8 k Holzkoffer
14.4 15 49 19.4 k Holzkoffer
60.5 11 92.6 16.8 k Holzkoffer
60.4 16.4 90.4 19.4 k Holzkoffer
19 26.8 31.4 31.2 k Steckkasten LEYBOLD
31 27.2 42.2 31.1 k Steckkasten LEYBOLD
42 27 52.8 31.2 k Steckkasten LEYBOLD
52.4 27 62.8 31.1 k Steckkasten LEYBOLD
20.4 31 31.3 34.6 k Steckkasten LEYBOLD
31.6 31.2 42 34.6 k Steckkasten LEYBOLD
41.7 31 51.7 34.6 k Steckkasten LEYBOLD
52.2 31 62.4 34.5 k Steckkasten LEYBOLD
67.6 30.6 87.6 34 k Karton LEYBOLD
19.9 35.8 36.2 41 k Schwarzer Kasten
38.4 35.6 53.2 40.6 k Schwarzer Kasten
55.4 35.2 70.3 40.5 k Schwarzer Kasten
70.2 35.2 84 40 k Blauer Sichtkasten mit Kabeln
21.6 45 31 48.8 k Messgerät
30.4 43 36.2 46.8 k Messgeräte
36.4 42.9 41.4 46.8 k Messgeräte
40.8 42.9 45.6 46.8 k Messgeräte
44 42.7 58 49.4 k Schwarzer Kasten mit Karten
55.2 41.5 71 49 k Schwarzer Kasten mit Geräten
70.6 41.9 85 48.4 k Schwarzer Kasten
25 50.9 33.7 57.6 k Vielfachmessgeräte
33.3 50.8 48.9 56.1 k Vielfachmessgeräte, gestapelt
49 51.2 54.1 55.3 k Batterien
53.7 51 57.8 54 k Roter Sichtkasten
58 51.2 64.5 56.4 k Sichtkästen, gelb und orange
63.4 51.8 69.9 54.5 k Karton mit Bauteilen
68 50.4 73.9 53.8 k Grüner Sichtkasten
71.2 52.6 78.2 56.1 k Dose mit Kabeln
22 57.1 30.6 60.7 f Notizheft
33.6 54.8 41.8 59.4 k Batterien
52 55.6 53.7 57.6 r Batterie
60.4 56 69 60 k Dosendeckel
23.6 61.7 36 67 k Blauer Kasten
35.6 61.3 41.6 67.6 k Schwarzer Kasten mit Kabeln
41.5 61.4 47.7 67.4 k Schwarzer Kasten
46.9 60.4 62.8 67.7 k Blauer Kasten mit Brillen
62.4 60 81.6 67 k Blauer Kasten mit Kabeln
25 68.4 51.4 76.3 k Holzkasten PHYWE
52.8 67 78.9 75.2 k Holzkasten PHYWE
27.2 77.2 52.4 87.4 k Holzkasten PHYWE
52.4 75.8 75.4 84.6 k Holzkasten PHYWE
"""
L['121817'] = """
14.8 28.4 25.2 32.8 k Steckkasten
25 28.6 35.4 32.8 k Steckkasten
34.8 25.6 45.4 32.6 k Steckkasten mit Papier
45.6 28.2 56.4 32.5 k Steckkasten
15.2 32.6 25.4 36.6 k Steckkasten
25.4 32.6 35.8 36.6 k Steckkasten
35.6 32.6 45.6 36.6 k Steckkasten
45.8 32.4 55.8 36.5 k Steckkasten
55 31 71.6 36.4 k Schwarze Platte
70.8 34 81.2 36.1 f Kleine Aufbauten
23.6 41.6 41.7 46.9 k Netzgerät
41.3 41.6 59.1 47 k Netzgerät
58.8 40.8 68.4 46.8 k Lautsprecher mit Kabel
67.8 39.8 77 48 k Beiges Gerät mit Kabel
24.6 50.9 43 57.4 k Netzgerät
41.6 50.6 58 57.1 k Netzgerät
57.6 50.6 75.4 57 k Netzgerät
25.4 57 41.8 60.9 k Netzgerät
41.6 56.8 57.6 60.9 k Netzgerät
57.4 56.8 74.4 60.8 k Netzgerät
26.2 65.4 50.3 72.8 k Holzkasten PHYWE
27.4 72.4 50.4 75 k Holzkasten PHYWE
50.2 65.8 75.8 73.4 k Holzkasten PHYWE
50.4 72.8 74.6 75.6 k Holzkasten PHYWE
48 77.6 72.4 86 k Holzkasten PHYWE
"""
L['121845'] = """
14.3 34.4 28 53.4 r Metalltopf
10.4 50.8 31.2 58 k Styroporplatte
29.6 27.2 41.8 56.2 r Drahtkorb mit Isoliergefäß
40.4 43.8 58 60.6 k Kasten „Ölfleck-Versuch“
57.8 31.4 72.4 60 k Kanister
70.8 25.6 82 60.8 r Spritzflasche
80.4 48 83.4 56.2 r Kleine Flasche
7.8 65.4 49.4 75.8 k Holzkasten PHYWE
10.4 74.8 50.6 83.8 k Holzkasten PHYWE
11.4 83 50 91 k Holzkasten PHYWE
16.2 89 52.4 96 k Holzkasten PHYWE
52.2 64.4 88.4 74.3 k Holzkasten PHYWE
52.2 73 87 81.2 k Holzkasten PHYWE
52.4 79.6 86.8 89.4 k Holzkasten PHYWE
52.6 87.6 86 95 k Holzkasten PHYWE
"""
L['121836'] = """
14.2 23.4 57.8 29.4 k Karton mit Glasgeräten
57.6 27.8 100 29.2 k Glasplatte
9 37.2 70 44.3 k Karton mit Thermometern
69.6 39 91 42 k Karton
69.2 41.8 97.6 44.2 k Flacher Karton
9.6 51.8 26.6 65.8 k Laser auf Holzblock
24.2 48.6 35.2 64.8 f Lampe mit Halterung
29.4 52.8 39.2 65.4 k Netzgerät für Laser
38.2 46.1 54.8 67 r Glasflasche mit Stutzen
54.6 46.6 75 63.2 k Glasglocke in Glaswanne
69 47.4 95.8 64.8 k Glaswannen
15 71.6 24.4 80.8 k Schachtel „Hg“
24 67.6 43.8 82 k Glaswannen
43 68 53 81.4 r Kunststoffrohr
54.6 69 59.2 78.8 r Becherglas
56.8 72.2 63.8 83.1 r Becherglas
63.4 70.8 69.8 82.4 r Becherglas
69.4 72 77 83.1 r Becherglas
76.4 72.8 84.4 84.9 r Becherglas
83.8 71.8 93.2 85.9 r Becherglas, groß
"""
L['120138'] = """
22.8 8.6 39.6 23.4 r Globus
19.9 18.3 28.3 23.7 r Gelber Ball
34.7 15.5 42 22 r Kleiner Globus
41 16.2 58.8 23.2 f Himmelskuppel
57.4 5.9 79.2 22.9 f Himmelsglobus aus Glas
18.8 41.4 31.8 43 f Gerät mit Kabel
28 31.2 46 42.9 f Roter Zylinder mit Drehstab
41.2 27 51.4 42.9 f Torsionspendel
37.6 35.8 63.6 41.6 f Fahrbahn mit Reiter
41.4 48.8 55.8 51.3 f Metallreifen
59.3 46 74.8 51.2 k Modell unter Plexiglas
26.6 56.8 35.2 59.4 r Holzscheiben
40.4 56 49.7 60 k Flacher Glaskasten
47.2 54 76.8 59.4 f Fahrbahn mit Messreiter
50.2 57.2 67.4 60 f Stab mit Klemme
22.2 62 38 67.9 f Drehscheiben
41.3 63 45.7 67 k Oranger Becher
47.2 61.6 62.6 67 f Pendelring
62.2 63.4 75.6 67 f Stativschiene mit Klemme
23 69.2 42.2 76.3 k Koffer, rot-beige
41.8 69.3 70.7 74.7 f Stativstange mit Muffe
22.3 79 54.8 92.8 f Metallschüsseln
55.8 78.9 68.6 93.2 r Roter Eimer
"""
L['120208'] = """
26.8 26.7 46.9 36.8 f Drehpendel nach Pohl
47 28.8 56 36.6 r Messbecher
59.8 22.6 71.2 36.4 f Aufbau mit Standzylinder
70.8 27 87.6 36.2 f Holzblöcke mit Haltern
22.2 44.1 29.2 56 f Farbkreisel und Sanduhr
27 52.4 39.6 57.2 k Schachtel mit Zeichengerät
39.4 48.4 46.2 56.7 f Stirlingmotor, rot
46 49.8 54.2 56.6 f Stirlingmotor, grau
43.6 45.9 72.2 53.9 k Schwarze Tafel
55.7 52.6 59.4 56.2 r Rolle
59.2 52.2 64.7 56.4 k Schachtel „Rainbow“
71.2 53.2 74.8 55.9 r Tischtennisball
74.6 53 81.3 56.2 f Kleiner Motor
25.6 60 33.8 63.6 f Kabelbund
38.7 61.1 63.6 64.1 k Schwarzes Etui
23.9 65.6 32.3 70.6 k Lautsprecher im Kasten
32 65.4 52 70.8 f Stativstangen
54.8 65.7 75.6 71.2 k Schwarze Platten
25.2 73 40.3 76.6 f Stäbe
52.5 72.8 57.3 74.8 r Kleine Dose
61 72.8 68.8 77.6 f Drahtbügel
24.6 79.6 42 91.2 k Nebelmaschine
40.8 79.8 53.8 93.4 k Kanister in Wanne
"""
L['120245'] = """
39.6 28.1 55 30 f Bunte Kugeln
56.4 27.2 100 29.7 k Rot-weißer Messstab
20.4 41.3 63.8 44.3 f Glasrohre auf Schiene
72.8 38.7 77.2 44.7 r Glasflasche mit Pulver
80.6 35.8 85.8 44 r Kunststoffdose
87.5 40.8 90.6 44.4 r Kleine Metalldose
35.8 47.4 59 51.9 f Bündel Stäbe
56.2 51.6 74 54 f Drahtgestell
25 53.8 72.4 55.6 f Geigenbögen
24.8 57.9 71 61.6 f Roter Heulschlauch
24.8 59.4 46.2 65.7 f Lippenpfeife aus Holz
44.7 59.6 49.2 62.9 r Metalltrichter
49.8 59.6 56.2 63 f Schwarze Schale
51 61.4 58.2 69.3 f Holzgriff
57.4 61.4 62.8 65.4 r Metallzylinder
63 60.5 75.6 65.8 r Lochscheibe
75.4 58.2 87.4 66 f Metallrohr mit Fassung
25 67.9 55.4 72.8 f Metallschlauch
63.6 68 88.8 75.6 f Schraubenfedern
33.6 74.2 72.2 76.4 f Perlenkette
22.8 79.2 41.8 85.2 k Kiste mit Kleinteilen
23.2 84.8 39.2 90.6 k Steuergerät
39 82.2 47.2 93.2 r Spritzflasche
47.2 79.7 52.9 87 k Graues Gerät
54.4 79.8 84 92.8 k Wellenwanne
"""
L['120321'] = """
12.3 11.7 29.7 18.2 k Holzkasten
29.2 14.9 52 18.1 k Weißer Karton
55 13.2 92 17.9 k Flacher Holzkasten
21.3 22.4 31 37.2 k Schirm mit Halter
33 30.6 41.7 37.2 r Spiegel auf Ständer
43 32.2 51.5 37.2 f Kleiner Spiegel
50.7 32.4 52.8 37.2 r Rote Hülse
53 35.8 71.4 37.1 k Schwarzes Etui
66.4 33.1 83.3 36.8 k Blaue Schale
75 23.3 90.8 36.6 f Drehscheiben
17.2 39.4 28.8 52.5 k Linsen im Holzblock
25.4 40.8 37 52.2 k Linsen im Holzblock
34 40.8 44.8 52.2 k Linsen im Holzblock
44 39.8 66 52.4 k Linsen und Blenden im Holzblock
65.6 40.6 79.6 52.6 k Linsen im Holzblock
75.6 39.4 87 52.2 k Linsen im Holzblock
26 56.2 40 68 f Glasplatte im Halter
31.8 57.4 40 70 f Reiter mit Klemmen
20.5 66.6 26.7 73 r Becherglas mit roter Flüssigkeit
25.2 64.8 30.7 70.6 r Becherglas mit roter Flüssigkeit
40.8 61.2 48.4 71.3 f Winkelspiegel
46.4 53.6 62 69.6 k Schirm mit Blende
61 56.8 72.4 73.6 f Blende auf Holzblock
74.2 53.8 86.4 73.8 f Glasplatten und Schirme
20.8 74.6 49.5 79.6 k Gelber Kasten OP5
50.4 74.3 82 82.3 k Kasten mit Plexiglasdeckel
20.6 81.4 34.4 91.8 k Blauer Kasten mit Holzteilen
32.8 81.4 44 90 k Hellblauer Kasten
43.8 83 56.2 86.2 k Rote Dose
43 86 54.4 91.6 k Blaue Schachtel
59.4 81.6 77.6 90.8 k Netzgerät mit Kabel
"""
L['120353'] = """
0 16.6 9.5 23.9 k Waschmittelpaket
12.3 14.9 19.2 23.8 k Optischer Reiter
36 10.6 42 23.8 k Optischer Reiter
43 13.8 48.8 23.7 k Optischer Reiter
48.6 10 54.4 23.7 k Optischer Reiter
63.6 15.3 69 23.1 k Optischer Reiter
70.2 14.7 76.8 23.2 k Optischer Reiter
81 16.2 88 22.7 k Optischer Reiter
3.2 40.2 17 44 k Gelbe Schale mit Lasern
17.2 36.8 39.4 44.3 k Olivgrüner Kasten
36.8 37.8 48.4 43.6 k Laserzubehör im Holzblock
48.2 38.8 53.3 43.9 k Oranger Kasten
53 39 60.8 43.6 f Zubehör in Folie
57 38 75.8 43.2 f Stativmaterial
68.8 40.8 85 42.6 k Blaue Mappe
84.7 38.8 95.8 42.7 k Karton
17 45.8 29.6 56.2 k Lampengehäuse
28.4 49 40 57.7 k Vorschaltgerät für Lampe
44.4 45.6 50.8 58.6 k Schwarzer Koffer
51 45.4 70.4 50.4 k Kasten WE 5
51 50.1 70 55.2 k Kasten WE 3
52 54.9 70 59.6 k Kasten WE 2
70.3 45.2 90.2 54.8 k Kasten WE 1
69.6 54.3 88.2 59.2 k Kasten WE 4
13.6 64.2 27.6 70 k Diaprojektor
30.8 64.3 40 70 k Lüftergehäuse
42.8 64.6 57.2 69.4 k Karton
57.2 63.7 68.8 70 k Blauer Kasten mit Lampen
69.5 63.4 86.4 69.5 k Blauer Kasten mit Röhren
15 73.4 28 80.6 f Messleitungen
30.8 73.2 36.6 79 f Taschenlampe
36.6 75.4 44.2 81.8 k Buch, blau
43.8 73.2 49 80.6 f Kleiner Motor
53 77.2 60.2 80.2 k Prospekt
56.6 72.8 66 78.2 f Glasprisma
67.4 72.5 83.4 77.9 k Blauer Kasten
16.6 82.3 34.6 87.8 k Schale mit Magneten
35.2 82.2 50.4 87.4 f Riemen und Halter
52 81.8 63.2 88.8 f Kupferspulen
63.5 81.3 79.7 85.2 k Holzkasten
23 88.6 35.6 95 f Kabel mit Stecker
60.8 88 78.8 97.8 f Schwarzer Schlauch
36.2 50.8 44.6 59.7 f Lampe mit Kabel
"""
L['120414'] = """
12.4 22 35 34.2 k Netzgerät mit Netzteil
34.2 26 72 34 f Drehteller mit Schienen
71.4 17 92.2 33 k Ultraschall-Schirm
20 40.4 31 49.4 f Kleines Gerät mit Plexiglas
26.6 39.4 43.4 46.2 f Empfänger auf Stab
57.8 38.4 73.6 45.6 k Netzgerät LEYBOLD
73.4 39.2 86.2 47.8 k Schaltkasten LEYBOLD
28.2 44.8 83.2 50.2 k Blauer Kasten mit Linealen
25.8 51.4 39.6 61.6 f Stabgitter
39.2 51.6 57 63.2 k Mikrowellen-Gerät
19.8 60 25.6 65 k Kleiner Karton
56.6 57.2 84.6 62.2 k Styroporplatten
57.8 52.4 83 57.6 k Rahmen mit Tasche
22.2 66.4 44 77.6 f Kabel mit Messköpfen
43.6 66.6 53.8 74.7 k Betriebsgerät
54.8 69 71.2 77.6 f Lichtsender mit Kabel
70 66.4 80.2 74.7 k Holzblock mit Linse
20.6 78.8 49.4 95.2 k Interferometer nach Michelson
48.2 83.4 63.8 92.6 k Netzgerät mit Kabel
53.6 79.6 66 85 k Karton
66 79.4 79 90.6 f Mikroskop
"""
L['120439'] = """
12.6 14.2 36.4 27.6 k Betriebsgerät für Franck-Hertz-Versuch
36.9 10 53.8 24 f Franck-Hertz-Röhre
35.8 23.6 51.6 26.8 k Holzleiste
51.2 16.6 61 26.2 k Kleiner Karton
60.4 20 69.2 25.8 f Kleiner Motor
69.6 20.8 89.4 25.4 k Flacher Karton
78.4 15 100 24.5 k Schwarzer Kasten
12.4 32 28.4 52.4 f Elektronenröhre auf Holzsockel
6.4 42.8 26 53.4 k Alufolie
23.4 40 37.2 47.6 k Blaue Schachtel
29.6 42.4 43.4 52.4 f Halterung mit Spule
41.4 38.6 53.2 49.6 k Betriebsgerät
53 39.4 71.8 50.3 k Styroporkasten mit Stoff
70.2 33 99.8 50 r Nebelkammer
17.6 58.4 20.1 61.9 r Kleines Glas
19 55.8 22.1 59.8 r Kleine Flasche
24.4 53.8 33.2 61.9 f Rote Glühlampe auf Sockel
32 53.8 40.6 62 f Rote Glühlampe auf Sockel
41.2 58.9 48 62.1 f Hufeisenmagnet, rot-grün
64.2 53.8 78.6 61.2 f Glasröhren
17.5 64.4 27.4 68.8 k Metallklötze
42 64.4 55.4 67 k Altes Heft
59 64.4 95.6 67.7 k Kasten „Zubehör zur Radioaktivität“
28.2 69.6 44 73.3 k Steckleiste
43 69.8 57.8 78 f Zählrohre
56.6 69.9 65.2 73.8 f Metallteil
65.2 69.6 77.2 79.4 k Netzgerät
74.8 69.7 84.4 75.2 k Grüner Sichtkasten
79.6 77 86.6 84.8 f Kleines Mikrofon
26.8 83.7 54.2 89.6 k Holzkasten mit Karten
55.4 84.4 83.8 89.8 k Grauer Gerätekasten
"""
L['120616'] = """
25 27.8 30.8 31.2 k Akku
30.8 27.8 36.4 31.2 k Akku
36 29.6 45.8 31.2 k Schwarzes Gerät
46.6 28.6 56.6 31.2 k Rotes Netzgerät
57.8 27.2 65.4 31 f Fassungen auf Ständer
65.4 23.4 73.6 31.1 f Mikrofone auf Ständer
72.6 22.7 80.2 31 f Lautsprecher und Spulen
16.4 39 25 43.2 f Schwarze Leuchte
24 38 32.4 42.9 f Schwarze Leuchte
32.2 38.8 39 43 r Scheinwerfer
38.8 39.2 45 43 r Scheinwerfer
44.6 39.2 50.2 43 r Scheinwerfer
50.4 38.8 60.4 43 f Kleine Schalter mit Kabel
57 33.8 75.4 43 k Kiste mit Netzkabeln
73.6 36.8 84.4 42.8 f Rote Halterungen
21.3 44.2 33.4 48.4 k Labornetzgerät
33.3 44.2 45.4 48.3 k Labornetzgerät
21.4 48.4 33.4 52.4 k Labornetzgerät
33.3 48.4 44.8 52.4 k Labornetzgerät
44.6 47 56.2 52.6 k Labornetzgerät
59 45.8 64 51.7 k Kleine Uhr auf Schachtel
62.8 44.1 81 51.8 k Energie- und Leistungsmesser
21.4 59.2 33.4 68.6 k Blauer Kasten mit Werkzeug
32.4 58.2 46.7 68 k Blauer Kasten mit Klebeband
46.4 56.2 55.2 63.9 k Transformator mit Kabel
54.8 56.2 68.6 66.9 k Stelltransformator
68 56.2 82.2 66.8 k Stelltransformator
23 69.8 31.4 75.5 k Dosen
33.2 69.6 39.6 75.7 r Spritzflasche
39.5 69.7 47.8 75.4 k Sichtkasten mit Kontakten
47.8 69.8 51.4 74.4 r Lötzinn
51.2 69.9 56.8 76.3 k Roter Sichtkasten
57.2 69.8 66.4 75.5 k Blauer Sichtkasten
66 69.7 77 74.6 k Sortierkasten, türkis
21.4 75.4 29.6 77.2 f Tube
22.4 79.2 35 89.9 k Grüner Kasten
30.8 79.3 47 92.3 k Blaue Kiste mit Werkzeug
50.2 79.4 63.6 89.3 k Lautsprecherbox
62.8 79.4 77.4 90 k Lautsprecherbox
"""
L['120638'] = """
18 31.4 34.4 35.7 k Funktionsgenerator
18.2 35.3 32 39.1 k Funktionsgenerator
29 36 42 39.6 k Verteiler mit Kabeln
42.6 29.2 56.4 39.5 k Tongenerator
56.8 28.7 79.6 39.5 k Generator mit Drehknopf
15.2 47 31 57 k Kasten mit Kabeln
29.8 48 44.4 56.8 k Kasten mit Adaptern
42.6 48.4 49.3 56.7 k Kasten mit Sensoren
48.8 45 56 56 f Sensor am Stativ
55.8 51.4 61.9 57 k Gelber Sichtkasten
60.4 45.2 72.4 52.6 k Digitales Messgerät
62 52 73.8 56.2 k Messwerterfassung
72 42.6 77.2 54.8 k Ordner LD Didactic
20 58.3 32 62.3 k Messwerterfassung
31.6 58.3 37 61 k Sensorbox
36.8 58.3 42.2 61 k Sensorbox
42.2 58.3 47.4 61 k Sensorbox
47.4 58.3 52.6 61 k Sensorbox
22.4 65.8 37 69.4 k Weißes Gerät mit Kabel
49 65.6 58.8 68.8 k Notizbuch
58.6 65.7 74.8 70.6 k Oszilloskop
22.4 72.2 31.4 77 k Blauer Kasten
29.6 72.3 36.4 78.3 k Schwarzer Kasten
36 72.3 39.8 76.4 f Messerschalter, rot
42 72.3 45 78 f Messerschalter, rot
52 72.3 55.6 75.2 f Stimmgabel
32.4 80.3 42.4 86.3 k Schwarzer Kasten
42.8 80.3 51.2 83.5 k Graue Schale
52.2 80.3 65.6 88.6 k Graue Kiste mit Motoren
"""
L['120720'] = """
14.2 30 31.2 39.8 k Hebebühnen, gestapelt
24.8 31.5 41.8 40.6 k Hebebühne mit Stäben
38.8 38.8 45.2 41 f Etiketten
44.8 34.9 56.9 40.9 k Blauer Sichtkasten
56 33.7 72.2 40.5 k Hellblaue Kiste „Fe“
70.4 33.5 90.4 40.5 k Hellblaue Kiste
11.6 43.9 28.4 49 f Rollen am Stiel, gelb
26.8 43.9 43.4 49.8 f Rollen am Stiel, gelb
43.6 43.8 58.6 49.6 f Rollen am Stiel, rot
60.4 43.5 88.8 50.1 k Graue Kiste
13 51.7 47.4 61.4 k Kasten mit Stativstäben
45.8 51.5 54.2 59.4 k Rote Schale mit Stäben
54.8 51.3 61.4 58.9 f Tischklemmen
60.4 51.3 70.6 62.4 f Tischklemmen
70.4 51.4 79.2 61.5 f Stativfüße, klein
24.6 62.4 34.6 70.3 k Blauer Kasten mit Muffen
32.8 62.4 44.9 72 k Blauer Kasten mit Klemmen
44.6 62.5 55 69.4 k Kasten mit Muffen
54.8 62.5 65.6 70 k Kasten mit Muffen
64.8 62.5 76.6 69.8 k Kasten mit Kreuzmuffen
21.4 66 25.4 70.6 r Vorhängeschloss
26.6 73.4 37.4 82.8 f Stativfuß
39.2 73.4 48 81.2 f Stativfuß
47.8 73.4 57 82 f Stativfuß
58.8 73.9 63 80 r Grüne Gewichte
62.2 73.6 70.2 80.4 f Stativfuß
24.8 81.8 46.8 88.8 k Holzkasten mit Kraftmessern
46.4 82 70 90.8 k Holzkasten mit Magneten
"""
L['121130'] = """
0 18.4 40 35.8 f Stoffe, schwarz und rot
8.6 47.4 29.6 62 k Projektor mit Objektiv
5.4 59.4 31.4 73.4 f Taschen, grau und schwarz
28.6 43.5 47.8 54.9 k Flacher Karton
29 53.8 47.4 66.2 k Koffer mit Schnallen
47.6 58 55.6 65.4 k CD-Stapel
47 60 54.4 73.8 f Kleiner Metallhalter
56 56.8 76.2 74.8 k Hellblaue Kiste „Phywe-Prospekte“
66.8 53.8 81.4 74 k Karton
80.8 61.8 90.6 77.6 k Stapel grauer Schalen
"""
L['121203'] = """
43 21.4 67.4 40.4 k Karton
67 31 87.6 41.4 k Schachtel „Schnüre“
16.6 46.8 38.8 66.4 k Demonstrationszähler PHYWE
17.6 48.6 34 70.6 f Stoppuhr, groß
39.4 53.8 48.8 66.6 k Zähler NEVA
48.4 53.8 57.6 67.4 k Zähler NEVA
60 45.6 71.3 64.8 k Triode im Gehäuse
63.4 64.2 84.4 72 f Handsonde
70.8 46.4 86 72 k Blaue Mappe
"""
L['121304'] = """
20.6 40.2 69 47 f Stäbe und Leisten
0 57.8 46.4 77.6 k Kasten „Schere Schnur Kleben“
46.4 55.4 52.4 67.6 r Glas mit Deckel
61.8 51 86 77 k Hellblaue Kiste mit Materialien
"""
L['121343'] = """
51.4 32.4 81.6 48.9 k Alukoffer
43.4 63.2 47.4 72.6 r Rundkolben
45.2 57 48.2 70.6 r Glasflasche
47 56 53 74.8 f Kolben mit Rohr
50.6 62.6 54.8 72.6 r Glaskolben
52.8 66.6 57.4 78.6 r Glastrichter
58.8 70 62.4 76 r Glastrichter
63.6 68.6 68.2 77.4 r Glastrichter
55 58.4 59.4 70 r Becherglas
57.8 64.2 61.4 71.6 r Becherglas
61.2 64.4 64.2 71.6 r Becherglas
64 59.6 68.6 72.2 r Becherglas
67 62.2 71.8 75 r Becherglas
71.4 62.8 77.6 76.4 r Becherglas, groß
77.6 63.8 83.6 75.2 r Becherglas, groß
"""
L['120736'] = """
12.8 43 19 50.2 k Orange Schachtel
18.6 41 48 52 k Kasten „Luftkissenbahn“
49 37.4 55 49.8 r Glasflasche
57 40.4 61.6 49 r Glasgefäß
61.6 39.8 64.2 48.6 r Messzylinder
65.8 42 72 49.2 r Glasgefäß
15 57.8 36 72.6 k Rote Kiste mit Schlauch
24.8 67.8 30.6 73.2 k Gelbe Schale
26 57.6 36.4 72.8 f Luftschlauch
35.2 54.4 48 73 k Gebläse
49 51.2 55.6 78.6 r Flasche mit Granulat
56.4 60.8 65 78.6 r Becherglas 2000 ml
65 72 78.2 79.8 f Glasschalen und Halter
63.2 57 67 73 r Glaskolben
67.2 57.2 72 71.6 r Glaskolben
75.8 65.4 82.4 78.4 r Becherglas
"""
L['120746'] = """
6.4 22 12.2 54.8 k Ordner „TESLA-Projekt“
11.6 25 17.4 54.8 k Projekt Kernenergie
17 28.4 21 54.2 k Hefte
20.4 35.4 25.2 54.2 k Buch „Physik“
24.8 35.6 28.4 54.2 k Buch
27.8 35.4 31.6 54.2 k Die Physik in Versuchen
21.8 29.6 44.2 35.9 k Buch „Erfindungen“
31.2 35.2 36.2 54.2 k Physik in Versuchen: Wärme, Optik
36 35.8 41.6 54.2 k Physik in Versuchen: Mechanik
41.2 35.8 45.8 54.2 k Physik in Versuchen: Elektrizität
45.6 36.6 49.6 54.2 k Bücher
51.2 37.2 60 54.2 k Bücher
59.6 38 63.2 54.2 k Bücher
62.8 37 66.8 54.2 k Bücher Physik
66.2 33 69.8 54.4 k Buch, türkis
69.6 33.2 73.8 54.4 k Hefte
73.4 35.8 77.4 54.4 k Bücher
77 34.2 81.6 54.6 k PSSC Physik
7.2 64.2 34 79.8 k Papierkarton
33.8 64.2 50.6 76.2 k Papierstapel
51.8 56.6 57.2 74.4 k Flaschenkarton
57.4 56.6 64.8 73.6 k Flaschenkarton
64.6 61.4 69.8 71.8 k Kleine Geräte, gestapelt
67.8 64.4 85.8 74.8 k Papierstapel
"""
L['120830'] = """
4.6 22.6 30 37.4 f Folie auf Büchern
34.2 35.4 51.8 38.6 k Papiere
53.8 33.6 76.4 39 k Tastatur mit Kabel
76 31.2 89 39.4 k Router
11 45 32.6 50.8 f Weiße Teller
30.6 43.4 38.8 54.6 f Tasche
5.6 50.4 19 78 k Schachtel
18.2 51 29.8 75 k Schachtel „Defence Mask“
27.2 51.6 36.8 78.4 f Bahnhofsuhr, Tischmodell
34.6 53 52.6 76.6 k Heftstapel
40.2 49.4 52.6 60 k Grafikrechner
54.2 43.6 59.4 74.2 k Ordner, gelb
59.2 43.6 65.8 73.6 k Ordner
64.8 43.6 70.8 73.2 k Ordner
69 44 74.6 72.4 k Ordner, schwarz
74 44 80.2 72.6 k Unterrichts-Konzepte
79.6 44 84.8 72.2 k Unterrichts-Konzepte
84 44 89.4 71.2 k Unterrichts-Konzepte Analysis
"""
L['122047'] = """
30 36.4 35 79.6 k Fahrbahnschiene PHYWE
34.4 36.3 39.2 79.6 k Fahrbahnschiene PHYWE
39 36.1 43.4 79.3 k Fahrbahnschiene PHYWE
42.8 36.1 47.7 79.3 k Fahrbahnschiene PHYWE
47.4 35.9 53.8 79 k Fahrbahnschiene PHYWE
54 35.6 58.8 77.6 k Fahrbahnschiene PHYWE
59.8 35.5 65.8 78.6 k Fahrbahnschiene PHYWE
65 35.3 70.2 78.3 k Fahrbahnschiene PHYWE
"""
L['122057'] = """
10.4 20 31 41.8 k Demonstrations-Messgerät (mA)
32.6 22 54.2 41.5 k Demonstrations-Messgerät (10 A)
54 25.5 63 40.9 k Blaues Zusatzgerät
67.6 18.4 91.4 40.4 k Demonstrations-Messgerät (mV)
21.3 44.6 32.2 52.7 k Rotes Betriebsgerät
31.6 44.4 41.6 52.4 k Rotes Betriebsgerät
41.4 44.2 51.6 52.2 k Rotes Betriebsgerät
53.6 43 65.4 52 k Hochspannungsnetzgerät
67.2 42.6 80.8 51.9 k Netzgerät mit Stufen
23.6 57.2 33.2 66.2 k Netzgerät LEYBOLD
31.8 57 41.8 66.4 k Netzgerät, blau
42.6 57 52.4 66.4 k Hochspannungsgerät 5 kV
53.9 56.6 64 66 k Hochspannungsgerät LEYBOLD
63.6 57 77.6 65.9 k Hochspannungsgerät (kV)
"""
L['122101'] = """
25.8 43.2 44.6 57.4 k Netzgerät NEVA
43.2 43 62.8 54.8 k Netzgerät
62.6 41.2 77.2 52.6 k Verstärker
72 37 100 51.2 k Gleichspannungs-Konstanter
31.2 60 56.6 72.4 k Netzgerät mit zwei Anzeigen
55.8 57.2 84.4 70 k Netzgerät, schwarz
"""
L['122113'] = """
10.4 42.2 20 46.2 f Messleitungen, gelb
15.4 24.2 33 46.2 k Schwarzer Kasten mit Kugelstab
26.4 21.9 40.4 46.2 f Elektroskop mit Kugel
29.8 37.4 40.2 46 r Metallkugel mit Fuß
38 42.7 46.2 46.2 r Halbkugel
39.8 29 55.4 46 f Influenzmaschine
46.4 42.5 54.4 46.1 r Halbkugel
53.8 29 60 46.2 f Metallbecher auf Isolator
57.8 26.8 67.6 45.6 f Leidener Flasche
65.4 26.2 83.6 45.4 r Faradaykäfig
10.5 52.8 26.8 57.9 k Karton
25 50.8 54.4 58.8 f Plattenkondensator
53.8 48.4 75.4 59.2 k Blaue Kiste mit Zubehör
73.6 49.2 83.6 59.8 k Holzblock mit Kondensatoren
16 59.8 32.8 69 k Hellblaue Kiste
32 60 42 67 k Blauer Sichtkasten
41.4 60 54 67 k Blauer Sichtkasten mit Dose
54 60 64 68.3 k Blauer Sichtkasten
63.6 63 70.6 70.4 k Kasten mit Folie
70.8 60.6 82.6 70.7 k Schachtel „Fun Fly Stick“
18 71.6 47.4 81.9 k Kunststoffbox mit Deckel
44.2 72.4 61.2 85.2 k Blaue Kiste mit Glasgeräten
58.6 72.6 68.6 81 f Gerät mit Scheibe
25.8 86.4 32.2 92.4 f Stativfuß
32.8 86.6 42.4 98 f Stativfuß
49 87.6 63.2 98.8 f Stativfüße, dreibeinig
62.8 88.2 71 97.6 f Stativstangen
69 72.9 78.2 87 f Plexiglasscheiben
"""
L['122134'] = """
6.2 25.8 26.6 48 f Helmholtz-Spulen
2.8 45.6 15.4 50.4 f Metallschienen
20 30 33.4 48.6 f Kupferspule auf Acrylständer
32.4 25.9 43.8 48.9 f Rohr im Holzhalter
42 41.6 49.8 48.2 r Spulenrohr
49 40.8 54.6 48.2 f Kleine Spulenrohre
54.2 42.4 63.6 50 k Spule im Acrylhalter
58.6 40.6 76.6 50.2 k Zylinderspule NEVA
75.4 40.6 90.6 50.2 k Zylinderspule NEVA
88 40.4 100 50 k Zylinderspule NEVA
18.8 52.2 32 61 k Spulen
20 58.4 29.4 64.6 k Eisenkerne
29.4 51.8 39.6 60.6 k Spule mit Kabel
37.7 51.8 48.8 63.4 k Spulen, 300 und 600 Windungen
53.8 51.6 60.2 55.8 f Kleinteile
56.4 53 72.4 63.6 f Muffen und Klemmen
66.8 54.4 90.2 62.6 k Platte mit Messern
18 67.4 27.2 74.2 r Trommel aus Plexiglas
30 68 35.6 72.2 k Blaue Schachtel
32.6 70.8 39.2 75.8 k Gelber Sichtkasten
34.6 71.2 44.6 81 k Schwarze Bauteile
23.4 71.6 31 80.2 f Glasstab und Schachtel
43.4 66.2 54.4 77 k Blauer Sichtkasten
53 67.4 59.6 78.4 k Kasten mit Magnetstäben
58.4 65.6 81.8 80 k Blaue Kiste mit Magneten
75.4 65.4 83.4 77.6 k Roter Koffer
"""
L['122137'] = """
15 63.4 30.2 72.3 k Blauer Kasten mit Flaschen
24.4 66.6 35 74.8 f Stäbe mit Klemmen
32.2 63.6 40.2 75.4 f Zwei Metallstäbe
40 63.4 45 72.6 f Holzgriff mit Feder
45.6 67.4 68.6 74.2 f Drahtbügel
52 67 61.8 70 r Glasröhrchen
56 63.7 61.8 67.2 k Kleiner blauer Kasten
61.6 63.6 68 68.2 k Schwarzes Etui
40.2 73.2 74.6 75.8 f Draht
69 69.8 78 76.8 f Metallstab
73.2 64 81.8 71 k Kasten mit Motor
80 72.4 86.6 77.4 k Oranger Becher
19 79 28.6 85.8 r Metallscheibe
27.2 78.9 37.8 84 r Metallscheibe, weiß
35.2 79 43.8 85.4 r Metallscheibe
46 79 53.4 86.6 k Braune Platte
55.2 79.3 71.8 89.4 f Gerät mit Kabel
67.4 79.2 80.8 87.4 k Blauer Kasten
"""
L['122152'] = """
24.8 26 45 29.7 k Blauer Kasten
46.2 7.3 65.8 29.7 f Mikroskop mit Kamera
60 23 81.6 29.7 k Rotes Gerät
25.2 48.9 37 58.6 f Leuchtröhre auf Sockel
34.4 43 66.4 54.3 f Röhre auf Styropor
36.2 52.8 67.2 59.8 f Anleitung
"""
L['122154'] = """
36.7 47 43.5 54.9 f Kondensator auf Sockel
43.4 47.8 56.8 55.4 k Styroporform mit Röhre
56.4 40.8 66 53.9 f Blauer Halter mit Klemme
57.6 52.2 69.6 58.5 f Morsetasten
35.6 59.7 49 62.8 k Blaue Schale
50 59.7 57.6 62.2 f Gelbes Tuch
58 59.7 66.8 63.5 k Gelbe Schale
37.4 66.6 47.4 78.7 f Kupferrohr mit Spule
47 69.8 51 74.9 f Kleine Vorrichtung
54 69.2 62.6 83.4 f Packpapier
37.4 42.8 44 48.6 f Spule hinter Kondensator
"""
L['122525'] = """
12.2 18 22.4 26.9 k Schiebewiderstand
22.4 16.8 33.4 26.5 k Schiebewiderstand 30 Ohm
33.4 16.4 42.4 25.7 k Schiebewiderstand
42.6 15.8 52 25.1 k Schiebewiderstand
53.4 14.6 62 24.5 k Schiebewiderstand
64 13.6 72.8 23.7 k Schiebewiderstand
73.2 12.4 84.4 23 k Schiebewiderstand
84.4 11.6 95.8 22 k Schiebewiderstand
22.4 34.6 40 37.6 f Kleine Lampe auf Brett
39 29 58.2 36.9 k Lampenleiste
26.6 31.6 82.4 36.6 k Lange Holzleisten
28.8 39.6 47 48 k Rasterplatte
22.8 46.6 50.6 52.4 k Steckbausteine im Halter
50.2 43.6 63.6 52.2 k Blauer Kasten mit Bausteinen
62.6 45.3 79.2 52 k Blauer Kasten
75.6 44.7 88.6 52 k Türkiser Kasten
20.6 54.8 52.4 64.8 k Schublade mit Elektronik-Bausteinen
52.2 54.6 88.2 64.8 k Schublade mit Elektronik-Bausteinen
22.2 64.8 34.4 69.2 k Blauer Kasten mit Fassungen
34.2 65 39.8 69.8 k Kleiner blauer Kasten
39 65 50.6 69.4 k Grauer Kasten
50.8 65.2 62.6 68.8 k Blauer Kasten
63.8 65.2 78 69 k Blauer Kasten mit bunten Fächern
33.6 71.2 42.4 77.6 k Blauer Kasten
41.4 71.4 50 78 k Blauer Kasten mit Umschlägen
49.4 71.6 59.6 77.2 k Hellblauer Kasten
59.2 71.8 69.6 77.4 k Hellblauer Kasten
69.4 72 81.2 77.8 k Hellblauer Kasten
25.6 80.8 41.2 90.2 k Blaue Kisten, gestapelt
40.6 81.6 50.6 89 k Graue Kisten, gestapelt
50.2 82 60.6 89 k Blauer Kasten mit Kabel
61 82.4 69.6 88.6 k Blauer Kasten
69.2 82.6 79 90.6 k Blauer Kasten mit Lampen
"""
L['122542'] = """
0.8 23.4 51.8 33.4 k Holzkoffer „Wärmelehre“
54.6 21.8 100 33 k Holzkoffer „Mechanik der flüssigen und luftförmigen Körper“
6.2 44.4 22 50.2 k Olivgrüne Schachtel
19.8 42.4 36 50.2 k Blauer Sichtkasten
34.4 43.4 49.8 50.6 k Blauer Sichtkasten
48.8 43.4 64 50.6 k Blauer Sichtkasten
63.6 43.6 79.8 50.7 k Blauer Sichtkasten
71 43.2 94.8 52 k Schwarzer Kasten
88.4 40.4 100 51.8 k Blauer Karton
2.8 52.4 33.4 66.2 k Blaue Kiste mit Thermometern
27.4 53.2 54.4 67.4 k Blaue Kiste
53.6 53.4 83 68.8 k Blaue Kiste mit Glasgeräten
75.4 54 98.2 66.3 k Blauer Kasten mit Schläuchen
6 66.6 33.2 78.6 k Blaue Kiste mit Schlauch
29 67.4 53.4 80.4 k Blaue Kiste mit Kolben
53 68.8 79.6 82.2 k Blaue Kiste
76 69.6 93.6 79.2 k Blauer Kasten
"""
L['122547'] = """
10.6 40 34.2 60.6 k Blauer Kasten mit Trichtern
29 49.6 48.4 60.4 k Blauer Kasten mit Dosen
36 43.2 41.6 51.6 r Isolierflasche
42.4 45.6 48.2 52 r Kanne
48 44.6 53.2 54.2 r Wasserflasche
47.2 51.8 61 61.2 k Styroporkasten mit Flaschen
59.6 50 71.2 56.4 r Teclubrenner
63 53.4 73.6 61.6 r Teclubrenner
68 42.4 75 54.6 r Glasflasche mit Rohr
82.4 46.4 88.8 51 r Barometer
81.6 44 97.4 60 f Winkelmesser am Stativ
23.4 70.8 29.6 78.6 r Glasbecher
28.4 65 46.8 81.2 k Vakuumpumpe
47 64.6 61 78.8 f Pumpe PHYWE
"""
L['122606'] = """
14 23 24 28.4 f Schlauch
21.8 18.4 32.4 27.6 f Dreifuß
31.4 16.2 42.6 27.2 f Dreifuß
41 11.6 53.6 25.8 f Dreifuß, schwarz
52 15.6 60.4 25.2 f Dreifuß, schwarz
68.4 14.2 75.8 24.4 r Gasbrenner
74.4 14.2 84.8 24 f Dreifuß
17.2 32.8 43 37.7 k Drahtnetze, gestapelt
42 33.8 54 36.2 f Tuch
61 30 92 35 f Glasröhren
27.8 40.6 35.8 47.2 r Metalltopf
37.2 41.2 45.6 47 r Roter Topf
18.4 46 41.6 52 f Tauchsieder mit Kabel
40.4 43.8 51.6 50.2 k Elektrische Heizplatte
50.8 43.6 61.4 49.3 k Blauer Kasten mit Muffen
59 42.4 77.8 49.6 k Schülerkasten: Klemmen
74 39.6 95.6 48.6 k Schülerkasten: Stativmaterial
22 52.2 38 61.7 k Schwarze Kästen
35.8 52.2 43 61 k Schülerkasten: Stifte
42.6 52 49.6 60.8 k Schülerkasten: Kleinteile
49.4 51.6 58.8 59.2 k Blauer Kasten
58.8 51.2 72.8 60 k Brauner Kasten
69.6 50 96 60.9 k Graue Kiste mit Schraubenschlüssel
23.6 63.2 31.4 67.4 k Schülerkasten: Ringe
30.8 62.9 44 67 k Schülerkasten: Ringe
43.9 62.6 57.4 66.8 k Schülerkasten: Ringe
57.6 62 72 66.9 k Kasten mit Korken
71.2 61.7 76 66.3 k Roter Kasten mit Korken
75.4 61.5 84 66.7 k Schülerkasten: Stopfen
83.6 61.3 92 66.5 k Schülerkasten: Stopfen
26 69 34.6 75.7 k Schwarzer Kasten
33.8 69 41.8 75.3 k Schülerkasten
41.6 69 54 75.3 k Schülerkasten
53.6 68.6 72.6 76.9 k Blaue Kiste mit Schläuchen
70.8 68.2 90.4 76 k Graue Kiste mit Schläuchen
27.6 77.4 39.6 80.9 k Schülerkasten
39.2 77.4 51.2 80.9 k Schülerkasten
51 77.3 63.4 81.1 k Schülerkasten: Glasrohre
63.3 77.2 69.6 80.7 k Schülerkasten
69.5 77.2 76 80.7 k Schülerkasten
77.4 77.2 87.4 80.5 k Schülerkasten: Glasröhrchen
30.2 83.4 42 90.5 k Schülerkasten: Drahtbügel
41.4 83.2 47.6 90.7 k Schwarzer Kasten
49.2 83.1 81.8 87.2 k Langer Kasten mit Stäben
"""
L['122234'] = """
6.8 23.6 30 41.8 k Bücherstapel
25.8 24.6 44.6 42.6 k Schachtel „Nautilus“
45 32.8 61.6 41 k Bücher
23.4 45 45 61 f Blauer Beutel mit Büchern
43.6 47 59.4 69 k Bücherstapel
57.8 45 64.4 64.8 k Ordner, rot
62.2 45 72.6 68.4 k Ordner RAAbits
68.2 45.4 86.8 68.6 k Heftstapel
80 45.2 94.8 69.4 k RAAbits-Hefte
"""
L['122256'] = """
9.6 27.2 36 42.4 k Oszilloskop
35 27 49 42.5 k Karton mit Gläsern
48.6 28 61.8 42.6 k Karton mit Gläsern
61.2 15.2 91 42.6 k Karton PHYWE
11.6 51 34.4 61.2 k Holzbock
31.8 52.8 45.8 63.8 k Schachtel „Tutti Frutti Clock“
56.6 54.8 77.8 68 f Lötkolben mit Anleitung
80 52 99 64.6 k Weiße Schachtel
"""
L['122252'] = """
16.6 50.4 32 63.4 k Demonstrations-Messgerät (10 mV)
31.6 51.2 47.6 63.4 k Demonstrations-Messgerät (1 mV)
9.4 62.2 30.4 77.8 k Skala Temperatur
30.2 62.4 47.8 77 k Skala Widerstand
47.6 48 62.4 78.2 k Drehspulmodell (1 A)
61 62 71.6 75.4 k Kilovoltmeter
71 61 92 79.8 f Drehkondensator auf Platte
"""
L['122349'] = """
26 20 43 34 k Blauer Stapelkasten
44.6 21 60 34.6 k Blauer Stapelkasten
61 22.4 77.4 35.4 k Blauer Stapelkasten
76.4 22 94.6 35 k Blauer Stapelkasten
26.4 33 43.6 46.6 k Blauer Stapelkasten
44.4 33.8 60.2 46.8 k Blauer Stapelkasten
60.6 34.6 77.6 47.2 k Blauer Stapelkasten
76.4 34.6 95 47.4 k Blauer Stapelkasten
8.2 56.6 26.4 67.4 f Föhn
26 50 41.6 64 f Aufbau mit Klemme und Schläuchen
32 58.6 68.6 68.8 f Rundes Drahtnetz mit Griff
66.4 57.8 99.6 68.4 f Gasschlauch, orange
"""
L['122347'] = """
15.6 63.6 52.8 86 f Gerät unter Schutzhülle
2 79 22 100 f Drehteller, groß
18 74 30.6 95.4 f Drehteller, klein
20 77 39.8 100 f Drehteller, groß
38.4 76 57.8 98.8 f Drehteller, groß
61.4 67.6 74 93.6 k Blockhalter
65.8 56.6 88.2 89.8 f Schwungrad auf Fuß
"""
L['122407'] = """
6.2 27 30 36.6 k Styroporform
26.4 25 42.4 37.2 f Glaskugel auf Schaumstoff
43 19 59.4 37.8 f Lampe mit Ring und Geräten
64.2 28.4 91.2 38.6 k Tischchen mit Holzrahmen
7.6 40.2 29.6 56.8 k Magnetfeldmessgerät
15.8 51 35.4 57.6 f Kabel
34.4 41.2 46.6 57.2 k Türkiser Kasten mit Kugel
45.8 49 48.2 56.8 r Adapter
48.4 47.2 55.4 57.4 k Kleines Gerät
55.4 47.8 63 56.6 k Spule auf Holzbrett
63 48 73.8 57.6 f Halterung mit Kabel
70.6 45 90 56.8 k Relais unter Glas
"""
L['122405'] = """
2.4 45.8 30.8 84.8 f Helmholtz-Spulen mit Röhre
20.6 70 34.4 82.8 f Transformatorspulen
26.8 69.4 36.4 82.8 f Spule, schwarz
31 62.4 46 74.4 k Kupferspulen
44 59 49.4 68.6 r Kupferdrahtrolle
49.6 65 56 73.2 k Schwarzes Gerät
54.4 56.2 69 75.2 f Spulen mit Joch
66.8 52.8 84 75 f Spulen mit Joch, blau
"""
L['122433'] = """
21.8 26.8 72.6 36.8 k Koffer
25.6 45.4 41.6 51 k Kleines Gerät
17.4 50 45 59.7 k Digitalmultimeter (Tischgerät)
26.6 65.4 39.4 73.8 k Schaltgerät
40 66 52.2 71.4 f Kleine Röhre
21.4 72.8 35.4 81 k Blaues Gestell
52.6 70 62 80.4 f Kabel, gelb
58.8 71 76.8 82.6 f Schaltung auf Plexiglas
65.8 81.8 78.2 87.6 f Kleine Platine
"""
L['122622'] = """
0 35 14 53.4 k Schülerkasten: Bechergläser
10.4 34.8 24.6 54 k Schülerkasten: Reagenzgläser
19.8 35.4 33.8 54.6 k Schülerkasten: Glasrohre
29.4 36 43 55 k Schülerkasten: Stäbe
40.8 34.4 48.2 57 r Glasflasche mit Korken
47.4 17 60 52.4 r Große Glasflasche
48 35.8 56.6 55 r Glaskolben mit Korken
66.4 13.6 72 40 r Standzylinder
70.6 12 82 55.4 r Messzylinder
77 12.6 99.6 58.6 f Standzylinder, groß
9.8 58.2 30.4 76 k Kasten mit Erlenmeyerkolben
25.6 58.4 35.2 76 k Kasten mit Kolben
33.6 58.6 48.6 76.2 k Kasten mit Bechergläsern
48 59 62.6 76.6 k Kasten mit Bechergläsern
60.4 59.8 79.8 77.2 k Kasten mit Reagenzgläsern
"""
L['122626'] = """
23.8 56.4 30 66 r Kocher
26.4 53.4 32 62 r Kocher
31.2 53.6 36 62 r Kocher
34 50.8 38.2 57 r Kocher
34.6 55 43.4 66 k Schachtel mit Thermometern
39.2 50 45 58.4 r Kartuschenbrenner
42 57.2 46 66 k Schachtel „Dry Gas“
50 45.6 61.6 65.8 k Kasten mit Messzylindern
57.8 50.4 66.6 65.6 k Kasten mit Trichtern
61.8 50.4 72 65.6 k Kasten mit Kleinteilen
66 47.6 78.2 65.4 k Kasten mit Messbechern
"""
L['122630'] = """
23.8 11.6 36.2 29 f Druckmesser
22.8 25 34.2 37 f Metallzeiger auf Klemme
34 27.4 54.6 37.4 k Modellrinne mit Skala
46.6 14.8 56.2 38.6 f Gasauftriebswaage
55.2 31.6 60.8 37.4 r Barometer aus Messing
66.8 11.4 74 40 r Weißer Zylinder mit Glasrohr
70.8 27 98.2 41 k Blauer Kasten mit Glasteilen
93.4 34.4 100 41.2 k Rote Schachtel
25.2 48.4 36.2 65.4 f Modell-Dampfmaschine
33.6 47 42.4 64 f Tischklemmen, blau
40.6 47.2 47.6 65.4 f Tischklemmen, grau
45.6 47.2 53.6 65.8 f Tischklemme mit Kurbel
53.2 44.6 76.6 72.8 k Blaue Kiste mit Glaskolben
65.8 44 100 74.4 k Graue Kisten, gestapelt
"""
# Fest eingebaut oder bewusst nicht entnehmbar: Spülenschrank (121538),
# Verteilerkasten (121511), Strahlenschutzschrank (121008)

# Von Hand nachgezeichnete Umrisse, wo dünne Stäbe und Schläuche über anderen Teilen liegen:
# U[Foto][Name] = (x, y, Formen); x|y ist die Ecke des Ausschnitts im Originalfoto. Eine Form ist
# ein Vieleck [(x, y), …] oder ein Strich (Breite, [(x, y), …]), Maße in Punkten des Originals.
# DAVOR: Diese Teile liegen über den anderen. Was sie verdecken, wird ergänzt.
U = {'121608': {
 'Wasserwurf-Leiste mit Schlauch': (820, 2430, [
  (23, [(0, 458), (60, 445), (150, 412), (250, 380), (350, 350), (430, 327), (520, 300), (600, 280), (700, 252), (800, 222), (900, 193), (1000, 163), (1100, 133), (1200, 105)]), (30, [(1200, 103), (1250, 91), (1330, 75), (1400, 63), (1440, 54)]),
  (15, [(0, 458), (100, 464), (300, 482), (500, 500), (670, 515)]), (17, [(670, 515), (900, 528), (1080, 541), (1255, 553)]), (17, [(500, 305), (545, 320), (640, 357), (705, 383), (810, 430)]), (17, [(810, 430), (950, 490), (1080, 545), (1210, 601)]),
  (18, [(605, 292), (640, 320), (668, 345), (720, 390), (800, 457), (850, 502)]), (18, [(908, 183), (905, 205), (893, 258)]), (10, [(500, 296), (499, 312), (512, 322), (538, 320)]), (10, [(612, 262), (608, 285), (600, 300)]), (10, [(895, 178), (910, 190), (908, 206)]),
  (17, [(1250, 83), (1200, 82), (1150, 87), (1120, 97), (1109, 113), (1118, 135), (1135, 165), (1150, 200), (1165, 240), (1174, 280), (1177, 310), (1173, 340), (1160, 372), (1140, 400), (1110, 422), (1080, 432), (1050, 428), (1020, 414), (985, 390), (950, 357), (920, 312), (898, 268), (886, 230), (880, 195)]),
  (19, [(738, 168), (715, 178), (690, 200), (662, 232), (640, 265), (630, 300), (627, 340), (633, 375), (650, 410), (675, 440), (705, 458), (740, 462), (775, 457), (805, 442), (835, 415), (857, 385), (870, 345), (875, 300), (873, 260), (872, 215), (870, 195)]),
  (20, [(905, 180), (850, 179), (800, 194), (760, 222), (735, 255), (715, 300), (709, 345), (712, 380), (722, 420), (745, 460), (775, 487), (810, 503), (850, 512), (890, 513), (930, 503), (965, 480), (995, 450), (1020, 410), (1040, 370), (1060, 310), (1085, 260), (1100, 230), (1107, 205), (1103, 180), (1088, 160), (1065, 145), (1030, 137), (985, 133), (950, 140), (920, 150)]),
  (25, [(735, 167), (780, 160), (840, 156), (900, 155), (940, 163), (975, 180), (1010, 205), (1045, 240)]), (18, [(900, 195), (960, 215), (1000, 230), (1050, 255), (1075, 262), (1080, 250), (1050, 215), (1010, 200), (960, 190), (910, 185)]),
  [(815, 138), (850, 136), (890, 140), (960, 138), (965, 185), (905, 225), (880, 205), (815, 175)], [(0, 436), (30, 438), (45, 452), (40, 474), (0, 476)]]),
 'Propellermodell': (820, 2430, [
  [(68, 302), (90, 287), (117, 268), (97, 240), (104, 233), (125, 245), (145, 247), (175, 233), (197, 220), (232, 213), (262, 225), (300, 215), (325, 235), (328, 300), (310, 318), (295, 332), (240, 378), (190, 412), (160, 410), (140, 405), (90, 370), (72, 345)],
  (7, [(265, 165), (240, 180), (235, 190), (217, 218)]), (6, [(240, 178), (220, 185), (216, 200)]), (9, [(203, 117), (230, 102), (256, 90)]), (12, [(232, 105), (235, 125), (248, 130)]), [(248, 124), (330, 122), (346, 124), (351, 138), (340, 152), (305, 158), (290, 151), (262, 146), (243, 144)],
  [(240, 145), (290, 150), (295, 175), (286, 198), (270, 165), (243, 162)], [(338, 150), (343, 170), (339, 197), (235, 306), (222, 298), (300, 200), (325, 162)], [(413, 89), (433, 95), (386, 172), (343, 179), (354, 160)], (6, [(393, 47), (340, 130), (305, 165)]),
  [(333, 200), (354, 205), (361, 320), (340, 334), (319, 240)], [(345, 178), (376, 180), (386, 205), (401, 230), (416, 262), (437, 312), (430, 324), (410, 326), (385, 312), (355, 290), (348, 200)]]),
 'Holzpropeller, bunt': (820, 2430, [
  [(235, 20), (460, 28), (474, 80), (474, 115), (460, 155), (432, 200), (402, 232), (368, 195), (400, 150), (425, 100), (410, 90), (385, 110), (350, 84), (300, 79), (277, 47), (262, 55), (250, 79), (236, 70), (231, 50)], (54, [(262, 198), (263, 198)]), [(478, 29), (517, 30), (514, 98), (486, 104)]]),
 'Fallrad': (820, 2430, [
  [(555, 137), (572, 150), (578, 165), (569, 195), (550, 230), (525, 265), (500, 291), (470, 306), (445, 306), (431, 285), (434, 255), (455, 215), (480, 180), (515, 150), (540, 137)], (11, [(433, 163), (480, 200)]), (10, [(530, 246), (568, 276)]), (24, [(452, 322), (530, 346), (602, 371)]), (13, [(485, 368), (497, 347), (507, 335)])]),
 'Wasserrad mit Untersetzer': (820, 2430, [
  [(640, 117), (690, 108), (780, 108), (822, 128), (864, 170), (867, 200), (864, 250), (852, 300), (822, 342), (772, 372), (702, 389), (650, 387), (600, 372), (558, 337), (528, 300), (540, 250), (570, 190), (577, 158), (560, 150), (600, 130)], [(588, 46), (650, 47), (702, 69), (762, 150), (782, 175), (784, 195), (765, 217), (728, 234), (712, 217), (680, 165), (638, 115), (603, 70)], (12, [(693, 60), (692, 240)])]),
 'Gestell, schwarz': (820, 2430, [
  [(545, 32), (700, 37), (900, 47), (1000, 60), (1100, 72), (1176, 80), (1176, 112), (1060, 104), (900, 83), (750, 61), (640, 51), (545, 43)], [(640, 50), (700, 70), (760, 92), (812, 105), (820, 93), (860, 96), (895, 108), (1000, 112), (1060, 103), (1110, 110), (1060, 123), (980, 133), (900, 135), (840, 126), (780, 116), (720, 97)],
  [(1174, 80), (1178, 60), (1190, 54), (1255, 62), (1262, 48), (1291, 49), (1289, 75), (1286, 130), (1289, 262), (1277, 273), (1264, 267), (1254, 151), (1190, 141), (1174, 131)]]),
 'Stativmaterial': (1800, 2030, [
  [(133, 68), (148, 67), (215, 106), (232, 103), (300, 111), (395, 108), (410, 122), (470, 147), (478, 140), (494, 143), (497, 160), (511, 173), (501, 180), (500, 209), (470, 236), (455, 238), (370, 257), (352, 250), (342, 246), (330, 258), (300, 262), (290, 283), (275, 279), (250, 286), (230, 298), (226, 319), (207, 319), (205, 302), (180, 311), (160, 318), (152, 330), (176, 340), (170, 348), (140, 356), (130, 363), (118, 358), (108, 346), (108, 330), (113, 320), (100, 312), (80, 322), (71, 316), (56, 333), (51, 328), (70, 310), (75, 302), (102, 298), (105, 280), (115, 270), (130, 266), (150, 270), (158, 258), (120, 264), (114, 256), (185, 231), (190, 215), (205, 200), (210, 189), (230, 189), (252, 194), (240, 185), (215, 170), (203, 155), (205, 150), (165, 126), (124, 103)]]),
}}
DAVOR = {'Wasserwurf-Leiste mit Schlauch'}
