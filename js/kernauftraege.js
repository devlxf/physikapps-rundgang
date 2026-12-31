// Aufgaben zu den Kernphysikgeräten aus Schrank 7 und zur Rauchkammer in A316. Nur Text, die Rechnung steht in kernphysik.js.
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank: [].concat(schrank) });

export const ZAEHLKERN = [
  auf('kernrate', 'Reichweite von Alpha-Strahlen · NEVA 7140', 'Wie weit fliegen Alpha-Teilchen in Luft?',
    ['Schalte das Betriebsgerät ein und stelle den linken Schalter auf α. Decke den Detektor mit der schwarzen Haube ab, denn er reagiert auch auf Licht.',
      'Starte den Zähler bei 2 cm Abstand. Vergrößere den Abstand in Schritten von 0,5 cm und trage jede Zählrate ein.',
      'Je größer der Abstand, desto weniger Teilchen treffen die kleine Fläche. Multipliziere deshalb jede Rate mit r². Bei welchem Abstand kommt nichts mehr an?',
      'Stelle 2 cm ein und drehe am roten Knopf die Schwelle höher. Schwache Impulse zählen dann nicht mehr. Wie viele Stufen findest du?'],
    ['n ∼ 1 / r²', 'Impulshöhe ∼ E'], 'Der Halbleiterdetektor zählt Alpha- und Beta-Teilchen. Die Höhe jedes Impulses zeigt die Energie des Teilchens.', ['r in cm', 'Schwelle', 'n in 1/s', 'n · r²'], ['aqNEVA', 'aqSet', 'ofNevazaehler'], ['A316-7', 'A315-O2']),
  auf('bleischutz', 'Absorption in Blei', 'Bei welcher Dicke halbiert sich die Zählrate?',
    ['Miss zuerst die Nullrate ohne Präparat. Setze dann das Gamma-Präparat ein.', 'Miss ohne Blei und füge nacheinander Platten hinzu.', 'Ziehe die Nullrate ab und vergleiche die Raten mit einer Exponentialfunktion.'],
    ['R − R0 = A · 2^(−x/D)'], 'Jede weitere Halbwertsdicke D halbiert die verbleibende Intensität.', ['x in mm', 'N', 'R in 1/s', 'R − R0'], ['aqFenster', 'aqBlei7', 'aqSet', 'ofNevazaehler'], ['A316-7', 'A315-O2']),
  auf('fensterrohr', 'Fensterzählrohr für α und β', 'Wie unterscheiden sich die Reichweiten?',
    ['Bestimme zuerst die Nullrate ohne Präparat.', 'Vergleiche Alpha und Beta bei 1 cm Abstand.', 'Vergrößere den Abstand bei fester Messzeit. Welche Strahlung verschwindet plötzlich, welche nimmt nur langsam ab?'],
    ['R = N / t'], 'Das dünne Eintrittsfenster lässt auch Alpha-Teilchen zum Zählgas gelangen.', ['Art', 'd in cm', 'N', 'R in 1/s'], ['aqFenster', 'aqSet', 'ofNevazaehler'], ['A316-7', 'A315-O2'])
];
export const NEBELKERN = [
  auf('nebelspur', 'Nebelkammer NEVA 7121', 'Wie weit fliegen Alpha-Teilchen, und was hält sie auf?',
    ['Verdunkle den Raum und schalte die Punktlichtlampe ein. Gib 15 Tropfen Nebelflüssigkeit in die Kammer und drehe den Strahlerstift zur Mitte.',
      'Reibe den Plexiglasdeckel mit dem Wolltuch. Drücke den Gummiball kräftig zusammen, warte kurz und lass ihn los.',
      'Halte das Bild an und lege den gelben Kreisbogen an die Enden der Spuren. Findest du zwei verschiedene Reichweiten?',
      'Stelle zuerst Papier und dann die dünne Folie in den Strahl. Was kommt jeweils noch durch?'],
    ['Expansion → T sinkt', 'Ionen → Tröpfchen'], 'Beim Loslassen kühlt sich die feuchte Luft schlagartig ab. An den Ionen längs der Bahn bilden sich Nebeltröpfchen.', ['im Weg', 'r in cm', 'Spuren', 'länger als r'], ['aqNebel', 'aqNebelmittel'], 'A316-7')
];
export const ABLENKKERN = [
  auf('ablenkkammer', 'Ablenkkammer · Alpha- und Beta-Strahlen im Feld', 'Welche Strahlung lässt sich leichter ablenken?',
    ['Pumpe die Kammer leer. Erst unter 0,04 mbar darfst du die Hochspannung einschalten.',
      'Miss die Zählrate der Alpha-Teilchen ohne Feld. Erhöhe dann die Spannung an den Platten in Schritten von 500 V bis 3 kV.',
      'Stelle die Spannung auf null und erhöhe den Spulenstrom. Trage jeweils die Rate geteilt durch die Rate ohne Feld ein.',
      'Wechsle zum Beta-Präparat und wiederhole beide Reihen. Hier reichen winzige Ströme am Feinregler.'],
    ['F = Q · E', 'E = U / d', 'F = Q · v · B'], 'Die beiden Platten wirken wie ein enger Kanal. Je stärker die Bahn gekrümmt ist, desto weniger Teilchen kommen hindurch.', ['Art', 'U in V', 'B in mT', 'N / N0'], ['aqKammer', 'aqFenster', 'drehschieber', 'vsHv3kV', 'vsStelltrafo', 'volt7', 'ofNevazaehler'], 'A316-7'),
  auf('ablenkfilter', 'Ablenkkammer · Geschwindigkeit und spezifische Ladung', 'Wie schnell sind Alpha-Teilchen?',
    ['Pumpe die Kammer leer, lege 3 kV an und stelle die Zählrate fest. Erhöhe nun den Spulenstrom, bis die Rate am größten ist.',
      'Jetzt heben sich elektrische und magnetische Kraft auf. Berechne v aus E und B.',
      'Setze die Kammer mit den versetzten Spalten ein. Ohne Feld kommt kein Teilchen hindurch. Suche den Strom mit der größten Rate.',
      'Die Teilchen fliegen nun auf einem Kreisbogen mit r = 1,05 m. Berechne Q/m und vergleiche mit dem Wert für einen Heliumkern.'],
    ['v = E / B', 'Q / m = v / (B r)'], 'Im Geschwindigkeitsfilter fliegen nur Teilchen geradeaus, bei denen Q · E = Q · v · B gilt. Das hängt nicht von ihrer Masse ab.', ['Kammer', 'U in V', 'B in mT', 'N in 100 s'], ['aqKammer', 'aqFenster', 'drehschieber', 'vsHv3kV', 'vsStelltrafo', 'volt7', 'ofNevazaehler'], 'A316-7')
];
export const RAUCHKERN = [
  auf('rauchkammer', 'Rauchkammer · Brownsche Bewegung', 'Warum kommen Rauchteilchen nie zur Ruhe?',
    ['Schalte die Lampe ein und bilde ihre Wendel mit der Linse in der Kammer ab.', 'Blase etwas Rauch in die Kammer und schließe die Schläuche. Stelle das Mikroskop scharf und warte, bis sich die Luft beruhigt hat.',
      'Verfolge ein helles Teilchen. Schalte die Spur ein, die alle zwei Sekunden einen Punkt setzt. Sieh dir die Form der Bahn an.', 'Lies nach verschiedenen Zeiten t die mittlere quadratische Verschiebung ab. Vergleiche große und kleine Teilchen.'],
    ['⟨s²⟩ = 4 D t', 'D = k T / (6 π η a)'], 'Luftmoleküle stoßen von allen Seiten gegen das Rauchteilchen, aber nie ganz gleichmäßig. Deshalb zittert es ständig hin und her.', ['Halbmesser', 't in s', '⟨s²⟩ in µm²', 'D in µm²/s'], ['rauchkammer'], 'A316-6')
];
