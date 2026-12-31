"""Hinterlegt die PDF-Anleitungen der Hersteller auf diesem Rechner und ordnet sie den Geräteblättern zu.

  python3 werkzeuge/anleitungen.py

Kopiert nach unterlagen/pdf/ und schreibt unterlagen/pdf.json (Kürzel des Geräteblatts -> [Titel, Datei]) und
unterlagen/anleitungen.html (Gesamtliste). Der ganze Ordner unterlagen/ steht in .gitignore: Die Anleitungen sind
urheberrechtlich geschützt und dürfen nie mit hochgeladen werden. Das Programm fragt nur auf dem eigenen Rechner danach.
Neue PDFs: Ordner in QUELLEN ergänzen, eine Zeile in REGELN schreiben, Skript noch einmal laufen lassen.
"""
import hashlib, html, json, os, re, shutil
HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H = os.path.expanduser('~/'); Z = H + 'Zip/'
QUELLEN = [Z + 'Fotos-Physik/Geräte', Z + 'Fotos-Physik/Dateien'] + [Z + n for n in '001 002 003 004 005 006 007 012 013 014 015 016 017 018 019 020 021 022 023 024 025 026 027 028 029 030 031 032 033 034 eee Geräte-X'.split()] + [
    H + 'Archiv/00_Unterricht-Physik/30_Literatur/Phywe_Versuchsanleitungen', Z + '2026-12-17_PhysikApps-Experimente/01_Versuche', Z + '1024236_DE.pdf']
WEG = r'Rechnung|grundriss|^\d\d_[a-z_]+\.pdf$'  # Rechnungen, Raumplan und Steckbriefe sind keine Anleitungen
REGELN = [  # Dateiname (Suchmuster) -> Geräteblätter (daten/blaetter.json)
    ('^5244(36|38)d', 'mobilcassy cassysensor'), ('^524080d', 'cassysensor efeld2 plattenabstand'), *[(f'^{nr}d', k + ' cassysensor') for nr, k in (('524031', 'csstrom'), ('524034', 'cstimerbox'), ('5240401', 'csmikro'), ('5240421', 'cskraftplatte'), ('524042', 'cskraft50'), ('524060', 'cskraft1'), ('5240621', 'csuip'), ('524074', 'cstimer'), ('524082', 'csdreh'))], (r'^524(033|0383|0402|0403|0701)d', 'cassysensor'), ('^123110', 'voltcraft7202'), ('te-22', 'honor'),
    ('Rauchkammer', 'rauchkammer'), ('Nebelkammer', 'nebelspur nebelkammer'), ('Ablenkkammer', 'ablenkkammer ablenkfilter'),
    ('Helmholtz-Spulenpaar-555', 'helmholtzpaar erdfeldkompass'), ('Magnetmodell-560', 'magnetmodell'), ('Glühdrahtröhre', 'gluehdrahtroehre'), ('Rotierendes-Pendel-rotierendes', 'rotpendel kuevette'),
    ('Aequipotenzial', 'aequipotential'), ('Torsions-Drehwaage-516', 'torsionswaage'), ('Leybold-1-Hall|Leybold-2-n-Ge|Phywe-2-Halleffekt|586850d', 'hallgermanium'), ('P3421_d', 'flaecheninduktion'),
    ('Kondensatorversuche-5900', 'nevastrom nevakapazitaet nevaplatten synchronmotor'), ('Seignettesal', 'piezo influenz'), ('Ultraviolett-Leuchtschirm', 'uvschirm'), ('Zinksulfidschirm', 'zinksulfid'),
    ('Strahlungswürfel-Rührer', 'strahlungswuerfel'), ('Zwischenstück-554', 'zwischenstueck gasdruck entladung'),
    ('V03_Messung|V04_Messung', 'epsilonnull kondensatorgesetz epsilonr efeld2'), ('V05_Messung', 'halbkugeln efeld2'), ('Kugel auf isolierendem', 'halbkugeln isolator'), ('53200de', 'messrot epsilonnull'), ('Magnet-Box|Magnetkoffer Magnet', 'magnetkoffer eisenspaene magnetnadel'), ('Kubisches-Magnetmodell', 'magnetkoffer'), ('Dia-und-Paramag', 'polschuhe magnetkoffer'),
    ('Elektrische-Sicherheit', 'sicherheit sicherschuhe sicherschutzleiter sicherfi'), ('Polschuhe', 'polschuhe waltenhofen scheibenbremse stromwaagealt'), ('Vielfachinst', 'vielfach demomultimeter'),
    ('Hochspannungsnetzgerät-25', 'hv25 ballpaar ballpendel halbkugeln efeldlinien'), ('Spule-mit-250|Kleinspannungsspule|Spule-mit-5-', 'spule250 spulentrafo fernleitung'), ('Netzspule', 'netzspule spulentrafo ringversuch'), ('Influenzmaschine', 'influenz glockenspiel'),
    ('Schul-und-Laborwaage', 'laborwaage'), ('Fadenstrahlrohr', 'fadenstrahl'), ('Helmholtz-Spulenpaar', 'helmholtz fadenstrahl'), ('Millikan', 'millikan'), ('Kugelschwebe', 'halbring'), ('Maxwellsches-Rad', 'fallrad'), ('Prandtl', 'prandtl'),
    ('Gebläse', 'geblaese'), ('Zentralkraft', 'zentralkraft'), ('Prof-Maey', 'maey'), ('Wurfgerät-146000', 'bolzenwurf wurfgeraet'), ('Kontaktplatte', 'kontaktplatte'), ('Großes-Wurfgerät', 'wurfgeraet kugelwurf'), ('Gabellichtschranke-11207.01', 'gabellicht'),
    ('Gabellichtschranke-mit-Zähler', 'gabelzaehler gabellicht'), ('Zentrifugalküvette', 'kuevette'), ('Dewargefäß', 'dewar elektrowaerme dewarisolierung'), ('Bewegungs-?[Mm]e(ß|ss)wandler', 'bmw'), ('kinetischen-Gastheorie', 'gasmodell376'), ('trivac', 'trivac'),
    ('Drehschieber-Vakuumpumpe', 'vakuum'), ('Tastotherm', 'tastotherm'), ('Pohlsches-Rad', 'pohl'), ('Wellenmaschine-401 11|Wellenmaschine-nach-Weller|Wellenmaschine-3B', 'weller'), ('Akustische-Schwingungen-DH534', 'stimmgabeln'), ('Magnetrollengerät', 'magnetrollen'),
    ('Stimmgabel-1700', 'gabel1700'), ('Wilberforce', 'wilberforce'), ('Doppelpendel', 'doppelpendel'), ('Chaos-Pendel', 'chaospendel'), ('Hall-Effekt-58681|58681de', 'hallsilber'), ('Hall-Effekt-06415|p2530300', 'hallwismut'), ('Hall-Effekt \\(Grund', 'hallsilber hallwismut'),
    ('Magnetfeldmeßgerät-7310', 'magnetfeld'), ('Zylinderspulen', 'feldspulen windungsdichte'), ('Eisenloser-Spule', 'eisenlos'), ('hoher-Induktivität', 'c40'), ('Torsions-Drehwaage|Coulombsche-Gesetz', 'efeld1'), ('Hochfrequenzgenerator', 'hfgenerator'),
    ('Dipolsender', 'dipol'), ('Flache-Glasschale|Kunstharzplatten', 'kunstharz'), ('Kondensatorversuche', 'kondensator'), ('Kondensator-40F', 'c40'), ('Gleichrichterelemente|Serienschalter|Doppelschalter', 'elektronik'),
    ('Elektrolysezelle|Ionenwanderung', 'zelle55214'), ('Flammsonde', 'flammsonde'), ('HeNe', 'laser'), ('Geradsicht', 'geradsicht4'), ('Interferometer', 'interferometer'), ('Goniometer-467', 'goniometer'), ('Demonstrations-Diode', 'diode555'), ('Demonstrations-Triode', 'triode555'),
    ('Entladungsröhre|^Hochspannung\\.pdf', 'gasdruck entladung'), ('Vakuskop', 'vakuskop'), ('Schmales-Prisma', 'schmal4'), ('Hohlprisma', 'hohl4'), ('Umkehrprisma', 'umkehr4'), ('Experimentierleuchte-08143', 'phywe08143 abbildung'), ('Experimentierleuchte-2', 'halogen abbildung'),
    ('Optische-Bank', 'optischebank'), ('Movistrob', 'movistrob'), ('Luftkissenbahn', 'luftkissen'), ('Stroboskop-triggerbar', 'blitz4'), ('Schwingungen-534.26|Schwingungen-534 26|Wellenerreger|Wellenwanne', 'wellenwanne'), ('Schwingungen-534.512', 'monochord schall1'),
    ('Drehspiegel-zur|Drehspiegel_476|P5\\.6\\.1\\.2|PhySX', 'drehspiegel drehspiegellinks'), ('P5\\.6\\.3\\.1|Phasenverschiebung', 'phasenlicht'), ('Galton', 'lippenpfeife'), ('Glühdraht', 'kundt'), ('Spiegelanalysator', 'analysator4'), ('Glimmerscheibe', 'glimmerlicht'),
    ('Taschenspektroskop', 'taschenlicht'), ('Konvex-Konkav', 'woelbspiegel'), ('Messmikrofon', 'messmikrofon'), ('Quincke', 'quincke'), ('Kundtsches', 'kundt'), ('[Ee]lektronenbeugungsr', 'beugung'), ('Planckschen-Konstante|Fotozellenstrom|Photozelle', 'kaliumh'),
    ('Kompaktanordnung', 'hanlage'), ('Kernstrahlungsmess', 'kernstrahlung kernrate'), ('Nebelkammer', 'nebelspur nebelkammer'), ('Ablenkkammer', 'ablenkkammer'), ('Fensterzählrohr', 'fensterrohr'), ('Ionisationskammer|Radioaktivität|Thoriumsalz|Strahlerstift', 'radioaktiv'),
    ('Americium', 'americium'), ('Franck-Hertz-Versuch', 'franckhertz'), ('p6243', 'franckhertz fhneon'), ('Röntgen', 'roentgen muellerroehre'), ('Mikrowellen-Netz', 'mikrowelle'), ('Messwiderst|Schiebewid', 'schiebe'), ('Schülerübungs-Transf', 'uebungstrafo'), ('Netzspule', 'netzspule spulentrafo'),
    ('Polschuhe', 'polschuhe'), ('23000', 'spule23000'), ('Spule-mit-250|Kleinspannungsspule|Spule-mit-5-', 'spule250 spulentrafo'), ('U-Kern|Transformator-6V|Hysteresis', 'ukern spulentrafo'), ('Neva-Experimentier-Motor|Experimentiermotor\\.', 'motor'), ('Motor-mit-Getriebe|motor-mit-Getriebe', 'getriebemotor'),
    ('Oszilloskop-HM205', 'hm205'), ('Oszillograf|PM9326', 'hm205'), ('Laborboy', 'laborboy'), ('Netzanschluß', 'netzanschluss'), ('Hochspannungsnetzgerät-52237', 'hv52237'), ('Hochspannungsnetzgerät-25', 'hv25'), ('Digitalzähler', 'digitalzaehler'), ('Kurzzeitmesser', 'kurzzeit'),
    ('Leistungsmesser', 'leistungsmesser'), ('Meßverstärker-7212|Differenzierver|532031', 'imess'), ('NF-Mess', 'nfverstaerker'), ('elektrische-Stoppuhr', 'tastotherm'), ('Stabilisiertes-Netz', 'netzneva'), ('Nr671', 'netz671'), ('MX727', 'vc150'), ('MA-4S', 'ma4s'),
    ('Voltmeter', 'voltmeter'), ('Vielfachinst', 'vielfach'), ('Tonfrequenz', 'tonfrequenz'), ('Paar-Hohlspiegel', 'hohlspiegel'), ('[Gg]alvanometer|Empfindlichkeitsregler', 'galvanometer'), ('Gravitations', 'drehwaage'), ('LEDs|Leuchtdioden', 'ledh'), ('Wasserwellenkanal', 'wellenkanal'),
    ('[Ss]eilwellen', 'seilwellen'), ('406\\.HSP', 'handspektrum'), ('Digitalspektro', 'digitallicht'), ('VC-272', 'vc272'), ('Elektronikkoffer', 'koffer'), ('Synchronmotor', 'synchronmotor'), ('Elektroskop', 'elektroskop kolbelektroskop'), ('1000902|Lehreroszilloskop', 'lehroszi'), ('Diptron', 'diptron'),
    ('Dampfdruck', 'dampfdruck'), ('Isolator|isolierendem Stativ', 'isolator'), ('Fallröhre', 'fallroehren'), ('Glasrohr-mit-Pfanne|Seignette', 'influenz'), ('Pendelaufhängung', 'riesenpendel'), ('Resonanzstimmgabeln', 'stimmgabeln'), ('1024236|Magnetfeldsensor', 'magnetfeld feldspulen'),
    ('Höhenmaßstab', 'tastotherm'), ('sphärische', 'fehler4'), ('Pyknometer', 'pyknometer'), ('Quecksilbersammler|Torricelli', 'hgsammler'), ('Rotierendes-Pendel', 'rotpendel'), ('4-Pendeln', 'pendelstange'), ('Stahlkugeln', 'springkugel'), ('Siedekolben', 'siedekolben'),
    ('Spannungsprüfer', 'netzanschluss'), ('Teilvergütete', 'interferometer'), ('Thermometer', 'thermometer'), ('Umdrehungsz', 'motor'), ('Volum-Dil', 'dilatometer dilato'), ('MEKRUPHY-Wellen', 'we'), ('Influenzmaschine', 'influenz'), ('Kalorimeter-04401', 'kalorimeterphywe'),
    ('Luftgewicht', 'luftgewicht'), ('Messwagen-mit', 'messwagen'), ('Nutrolle', 'nutrolle'), ('Bausteinsystem', 'elektronik'), ('Mechanik_Teil', 'mechanik'), ('Optik_Teil1', 'optik1'), ('Optik_Teil2', 'optik2'), ('Rollerfahrbahn|Registriergerät|Fahrbahn', 'fahrbahn'), ('Phywe-Luftkissentisch', 'luftkissentisch'),
    ('elektrische Feld 1', 'efeld1'), ('elektrische Feld 2', 'efeld2'), ('magnetische Feld 2', 'bfeld2'), ('Energie und Impuls', 'luftkissen'), ('Lichtwellen', 'licht2'), ('Schallwellen [123]', 'schall1'), ('Schallwellen 4', 'schall4'), ('Transversalwellen', 'transversal'),
    ('1390000d|1390399d|LEP1516|ultraschall|Reflektorspiegel', 'schall4'), ('524080|Potentials|Feldstärke', 'efeld2 plattenabstand kondensator'), ('^03_Messung|^Versuchsanleitung', 'efeld1'), ('Ladungsmessung', 'imess'), ('p2510700', 'rydberg'), ('Haltemagnet', 'kontaktplatte'),
]
BESSER = {'123110.pdf': 'Dagatronics · Service Manual Funktionsgenerator 7202 (englisch, baugleich VOLTCRAFT 7202)', 'tech_te-22_audio-generator.pdf': 'Bedienungsanleitung Tongenerator TE-22 (englisch)', '524031d.pdf': 'Leybold · Stromquellen-Box 524 031', '524033d.pdf': 'Leybold · GM-Box 524 033', '524034d.pdf': 'Leybold · Timer-Box 524 034',
    '5240383d.pdf': 'Leybold · Axiale B-Sonde S ±0,3 mT 524 0383', '5240383d (1).pdf': 'Leybold · Axiale B-Sonde S ±0,3 mT 524 0383', '5240401d.pdf': 'Leybold · µV-Sensor S 524 0401', '5240402d.pdf': 'Leybold · pA-Sensor S 524 0402', '5240403d.pdf': 'Leybold · nC-Sensor S 524 0403', '5240421d.pdf': 'Leybold · Kraftplatte S 524 0421',
    '524042d.pdf': 'Leybold · Kraftsensor S ±50 N 524 042', '524060d.pdf': 'Leybold · Kraftsensor S ±1 N 524 060', '5240621d.pdf': 'Leybold · UIP-Sensor S 524 0621', '5240701d.pdf': 'Leybold · Ultraschall-Sensor S 524 0701', '524074d.pdf': 'Leybold · Timer S 524 074', '524082d.pdf': 'Leybold · Drehbewegungssensor S 524 082', '524436d.pdf': 'Leybold · Magnetfeldsensor M ±100 mT 524 436', '524438d.pdf': 'Leybold · Spannungssensor M ±30 V 524 438',
    '72-J-05_Leybold-Seignettesalt.Kristall-in-Kapsel-587 25.pdf': 'Leybold · Seignettesalz-Kristall in Kapsel 587 25', '72-N-8_Strahlungswürfel-Rührer.pdf': 'Strahlungswürfel nach Rührer', '72-P-25_MA-4S-Bedienungsanleitung-Multimeter.pdf': 'BBC Goerz Metrawatt · Vielfachmessgerät MA 4S', '03_Messung.pdf': 'Coulomb-Kraft mit CASSY · Messung', 'Versuchsanleitung.pdf': 'Coulomb-Kraft mit CASSY · Versuchsanleitung', 'Hochspannung.pdf': 'Spektralröhren an Hochspannung', 'Röntgengerät.pdf': 'Röntgengerät · Unterlagen', '406.HSP-D.pdf': 'Handspektroskop 406.HSP', '1390000d.pdf': 'Phywe · Ultraschall-Betriebsgerät 13900', '1390399d.pdf': 'Phywe · Goniometer mit Reflektorspiegel 13903', 'LEP1516_15.pdf': 'Phywe · Ultraschall am Mehrfachspalt (englisch)', 'de_phy_ultraschall.pdf': 'Phywe · Wellen mit Ultraschall',
    '524080d.pdf': 'Leybold · Elektrofeldmeter S 524 080', '1024236_DE.pdf': '3B · Teslameter 1024236', '58681de.pdf': 'Leybold · Hall-Effekt an Silber 586 81 (neu)', 'p2530300_en.pdf': 'Phywe · Hall-Effekt in Metallen (englisch)', 'p2510700d.pdf': 'Phywe · Balmer-Serie und Rydberg-Konstante',
    'p6243_d.pdf': 'Phywe · Franck-Hertz-Versuch P6243', 'Gebrauchsanleitung-1000902.pdf': '3B · Lehroszilloskop 1000902', 'Millikan-Leybold.pdf': 'Leybold · Millikan-Versuch P6.1.2.3'}
def titel(f):
    if f in BESSER: return BESSER[f]
    t = re.sub(r'\.pdf$', '', f); t = re.sub(r'^x?_?(72|73)-?([A-Z]-?)?\d*_', '', t); t = re.sub(r'^\[Phywe\] ', 'Phywe-', t); t = re.sub(r'^(\d\d|V\d\d)_', '', t).replace('_', ' ')
    m = re.match(r'(3B-Scientific(?:-Physics)?|Leybold-Heraeus|Leybold|LD|Phywe|Neva|Conatex|Philips|MEKRUPHY|Spindler-Hoyer|Spindler|Gulton|Weidner|Wallace-Tiernan|GA)[- ]+(.+)', t); wer, rest = m.groups() if m else ('', t)
    rest = re.sub(r'(?<=[A-Za-zäöüß])-(?=(für|mit|zur|zum|und|nach|von|der|des|im|in|an|aus|ohne|einer|geladenen)\b)|(?<=\b(für|mit|zur|zum|der|des|von|und|nach|aus)) ?-(?=\w)', ' ', re.sub(r'(?<=[a-zäöüß])-(?=\d)', ' ', rest)) if False else re.sub(r'-(?=\d{3})', ' ', rest)
    rest = re.sub(r'-(für|mit|zur|zum|und|nach|von|der|des|dem|im|in|an|aus|ohne|einer|eine|einem|einen|geladenen|das|die)(?=-)', lambda m: ' ' + m[1], rest); rest = re.sub(r'(?<= )(für|mit|zur|zum|und|nach|von|der|des|dem|im|in|an|aus|ohne|einer|eine|einem|einen|geladenen|das|die)-', r'\1 ', rest)
    return ((wer + ' · ') if wer else '') + rest.strip()
def laeufe():
    for q in QUELLEN:
        if q.endswith('.pdf'): yield q
        else:
            for d, _, F in os.walk(q): yield from (os.path.join(d, f) for f in sorted(F) if f.lower().endswith('.pdf'))
if __name__ == '__main__':
    blaetter = json.load(open(HIER + '/daten/blaetter.json')); ziel = HIER + '/unterlagen/pdf'; os.makedirs(ziel, exist_ok=True); schon, namen, zu, alle, frei = {}, {}, {}, [], []
    fehlt = sorted({k for _, l in REGELN for k in l.split() if k not in blaetter})
    if fehlt: print('Unbekannte Kürzel:', *fehlt)
    for p in laeufe():
        f = os.path.basename(p)
        if re.search(WEG, f): continue
        s = hashlib.sha1(open(p, 'rb').read()).hexdigest()
        if s in schon: continue
        n = re.sub(r'[^\w.+-]+', '-', f); i = 2
        while n in namen: n = re.sub(r'(\(\d+\))?\.pdf$', f'({i}).pdf', n); i += 1
        schon[s] = namen[n] = p
        if not os.path.exists(f'{ziel}/{n}') or os.path.getsize(f'{ziel}/{n}') != os.path.getsize(p): shutil.copyfile(p, f'{ziel}/{n}')
        k = next((l.split() for m, l in REGELN if re.search(m, f)), []); t = titel(f); alle.append([t, n, k])
        for q in k: zu.setdefault(q, []).append([t, n])
        if not k: frei.append(f)
    for q, l in zu.items(): # gleiche Titel durchzählen
        l.sort(key=lambda e: e[0].lower())
    json.dump(zu, open(HIER + '/unterlagen/pdf.json', 'w'), ensure_ascii=False, indent=1)
    zeilen = ''.join(f'<li><a href="pdf/{html.escape(n)}" target="_blank">{html.escape(t)}</a> <small>{html.escape(", ".join(blaetter[q][0] for q in k if q in blaetter) or "ohne Geräteblatt")}</small></li>' for t, n, k in sorted(alle, key=lambda e: e[0].lower()))
    open(HIER + '/unterlagen/anleitungen.html', 'w').write(f'<!doctype html><html lang="de"><meta charset="utf-8"><title>Anleitungen (nur auf diesem Rechner)</title><style>body{{font:16px/1.5 Arial,Helvetica,sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem;color:#17203a}}input{{font:inherit;width:100%;padding:.5rem;box-sizing:border-box}}li{{margin:.25rem 0}}a{{color:#3E57A3}}small{{color:#666;margin-left:.4rem}}</style><h1>Anleitungen der Hersteller</h1><p>{len(alle)} PDFs. Sie liegen nur auf diesem Rechner und werden nicht hochgeladen.</p><input placeholder="Suchen" oninput="for(const l of document.querySelectorAll(\'li\'))l.hidden=!l.textContent.toLowerCase().includes(this.value.toLowerCase())"><ul>{zeilen}</ul></html>')
    print(len(alle), 'PDFs,', round(sum(os.path.getsize(f'{ziel}/{n}') for _, n, _ in alle) / 1e6), 'MB,', len(zu), 'Geräteblätter mit Anleitung'); print('Ohne Geräteblatt:', *frei, sep='\n  ')
