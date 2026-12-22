"""Macht aus den Geräteunterlagen (PDF) Seitenbilder, die man im Rundgang blättern kann.
  unterlagen/<kürzel>/<seite>.webp   Seiten, 1000 Bildpunkte breit
  unterlagen/index.json              {kürzel: [Titel, Seitenzahl]}
Die Anleitungen sind urheberrechtlich geschützt: Der Ordner unterlagen/ bleibt auf
dem eigenen Rechner (.gitignore). Fehlt er, zeigt der Rundgang keine Unterlagen an.

Aufruf:  python3 unterlagen.py <Fotoordner mit Geräte/ und Dateien/> [Kürzel …]
"""
import json, os, re, subprocess, sys, tempfile
from multiprocessing import Pool
HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..', 'unterlagen')
O, A, V = 'Geräte/Ohne-Inventarnummer/', 'Geräte/Alte-Geräte/', 'Dateien/Phywe Versuchsanleitungen/'; VP = V + '[Phywe] Versuchseinheiten Physik - '
# Kürzel: (Titel, Datei, letzte Seite oder None)
U = {
 'fadenstrahl': ('Fadenstrahlrohr PHYWE', 'Geräte/72-E-1_Phywe-Fadenstrahlrohr-0690.00-2.pdf', None),
 'fadenstrahl2': ('Fadenstrahlrohr und Helmholtz-Spulen PHYWE', 'Geräte/72-E-1_Phywe-Fadenstrahlrohr-0690.00-3.pdf', None),
 'millikan': ('Millikan-Gerät PHYWE 09071.00', 'Geräte/72-E-2_Millikan-Gerät-09071.00.pdf', None),
 'millikan2': ('Millikan-Gerät PHYWE, Bedienungsanleitung', 'Geräte/72-E-2_Millikan-Gerät-09071.00-2.pdf', None),
 'prandtl': ('Drehscheibe nach Prandtl LEYBOLD 331 66', 'Geräte/72-F-12_Drehscheibe-nach-Prandtl-331 66.pdf', None),
 'geblaese': ('Gebläse, stellbar, PHYWE 11206.93', 'Geräte/72-F-3_Phywe-Gebläse-Stellbbar-11206.93.pdf', None),
 'zentralkraft': ('Zentralkraftgerät PHYWE 11008.00', 'Geräte/72-F-3_Zentralkraftgerät-11008.00.pdf', None),
 'maey': ('Kraftmesser nach Prof. Maey', 'Geräte/72-F-4_Kraftmesser-nach-Prof-Maey.pdf', None),
 'kontaktplatte': ('Kontaktplatte LEYBOLD 336 23', 'Geräte/72-F-7_Leybold-Großes-Kontaktplatte-336 23.pdf', None),
 'wurfgeraet': ('Großes Wurfgerät LEYBOLD 336 56', 'Geräte/72-F-7_Leybold-Großes-Wurfgerät-336 56.pdf', None),
 'gabellicht': ('Gabellichtschranke PHYWE 11207.01', 'Geräte/72-F-8_Phywe-Gabellichtschranke-11207.01.pdf', None),
 'gabellicht2': ('Gabellichtschranke mit Zähler PHYWE 11207.08', 'Geräte/72-F-8_Phywe-Gabellichtschranke-mit-Zähler-11207.08.pdf', None),
 'kuevette': ('Zentrifugalküvette PHYWE 02536.01', 'Geräte/72-F-9_Phywe-Zentrifugalküvette-02536.01.pdf', None),
 'dewar': ('Dewargefäß LEYBOLD 386 48', 'Geräte/72-G-10_Leybold-Dewargefäß-Kalorimeter-384 20-2.pdf', None),
 'kalorimeter': ('Dewargefäß-Kalorimeter LEYBOLD 384 16', 'Geräte/72-G-10_Leybold-Dewargefäß-Kalorimeter-384 16.pdf', None),
 'bmw': ('Bewegungs-Messwandler LEYBOLD 337 63', 'Geräte/72-G-13_Phywe-Bewegungs-Meßwandler-337 63.pdf', None),
 'bmwbuch': ('Versuche mit dem Bewegungsmesswandler', A + 'x_Bewegungsmeßwandler.pdf', None),
 'trivac': ('Vakuumpumpen „trivac“ LEYBOLD (ähnliches Modell)', 'Geräte/72-G-4_Leybold-trivac-Pumpen-GA123.pdf', None),
 'trivac2': ('„trivac“-Pumpen, Ersatzteilliste', 'Geräte/72-G-4_Leybold-trivac-Pumpen-GA123-1.pdf', None),
 'pohl': ('Drehpendel nach Pohl: erzwungene Schwingungen', 'Geräte/72-H-03_Vorführgerät-für-erzwungene-Schwingungen-Pohlsches-Rad.pdf', None),
 'weller': ('Wellenmaschine nach Weller PHYWE 02865.00', 'Geräte/72-H-04_Phywe-Wellenmaschine-nach-Weller-02865.00.pdf', None),
 'magnetrollen': ('Magnetrollengerät PHYWE 11065.00', 'Geräte/72-H-09_Phywe-Magnetrollengerät-11065.00.pdf', None),
 'chaospendel': ('Chaospendel PHYWE 02813.00', 'Geräte/72-H-18_Phywe-Chaos-Pendel-02813.00.pdf', None),
 'magnetfeld': ('Magnetfeldmessgerät NEVA 7310', 'Geräte/72-I-02_Neva-Magnetfeldmeßgerät-7310.pdf', None),
 'helmholtz': ('Experimentierständer und Helmholtz-Spulenpaar LEYBOLD 555 05', 'Geräte/72-I-07_Leybold-Experimentierständer-Helmholtz-Spulenpaar-555 05.pdf', None),
 'eisenlos': ('Versuche mit eisenloser Spule NEVA 6533', 'Geräte/72-I-11_Neva-Versuch-mit-Eisenloser-Spule-6533-46.pdf', None),
 'hfgenerator': ('Hochfrequenzgenerator LEYBOLD 587 40', 'Geräte/72-I-15_Leybold-Hochfrequenzgenerator-587 40.pdf', None),
 'dipol': ('Dipolsender (Dezimeterwellen) LEYBOLD', 'Geräte/72-I-16_LD_Dipolsender.pdf', None),
 'kunstharz': ('Kunstharzplatten mit Stromleitern LEYBOLD 442 64', 'Geräte/72-I-18_Leybold-Satz-Kunstharzplatten-mit-Stromleitern-442 64.pdf', None),
 'kondensator': ('Kondensatorversuche NEVA 5900', 'Geräte/72-J-03_Neva-Kondensatorversuche-5900-772.pdf', None),
 'laser': ('Helium-Neon-Laser Spindler & Hoyer: Arbeitsunterlagen', 'Geräte/72-K-03_Spindler-Arbeitsunterlagen-HeNe-Laaser-500N.pdf', None),
 'laser2': ('Helium-Neon-Laser Spindler & Hoyer 04-155', A + 'x72-K-03_Spindler-Hoyer-HeNe-Laser-04-155.pdf', None),
 'interferometer': ('Interferometer-Grundplatte LEYBOLD 471 85', 'Geräte/72-K-05_Leybold-Interferometer-Grundplatte-471 85.pdf', None),
 'entladung': ('Entladungsröhre LEYBOLD 554 16', 'Geräte/72-K-12_Leybold-Entladungsröhre-554 16.pdf', None),
 'hglampe': ('Experimentierleuchte III PHYWE 08143.00', 'Geräte/72-K-1_Phywe-Experimentierleuchte-08143.00.pdf', None),
 'optischebank': ('Kleine optische Bank LEYBOLD 460 41', 'Geräte/72-K-20_Leybold-Kleine-Optische-Bank-mit-Seitenhalter-460 41.pdf', None),
 'movistrob': ('Hochleistungs-Stroboskop MOVISTROB MS 600', 'Geräte/72-K-21_Movistrob-Hochleistungs-Stroboskop-MS 600.00.pdf', None),
 'luftkissen': ('Luftkissenbahn PHYWE', 'Geräte/72-K-2_Phywe-Luftkissenbahn.pdf', None),
 'luftkissen2': ('Versuche mit der Luftkissenbahn PHYWE', 'Geräte/72-K-2_Phywe-Versuche-mit-Luftkissenbahn.pdf', None),
 'wellenerreger': ('Wellenerreger LEYBOLD 408 01', 'Geräte/72-L-03_Leybold-Wellenerreger-408 01.pdf', None),
 'wellenwanne': ('Wellenwanne LEYBOLD 408 02', 'Geräte/72-L-03_Leybold-Wellenwanne-40802.pdf', None),
 'drehspiegel': ('Drehspiegel zur Bestimmung der Lichtgeschwindigkeit LEYBOLD', 'Geräte/72-L-04_Leybold-Drehspiegel-zur-Bestimmung-der-Lichtgeschwindigkeit.pdf', None),
 'kundt': ('Kundtsches Rohr PHYWE 03475.88', 'Geräte/72-L-2_Phywe-Kundtsches-Rohr-03475.88.pdf', None),
 'beugung': ('Elektronenbeugungsröhre LEYBOLD 555 17', 'Geräte/72-M-1_Leybold-Heraeus_Elektronenbeugungsröhre-55517.pdf', None),
 'kernstrahlung': ('Kernstrahlungsmessgerät NEVA 7140', 'Geräte/72-M-08_Neva-Kernstrahlungsmessgerät-7140-177.pdf', None),
 'nebelkammer': ('Nebelkammer NEVA 7121', 'Geräte/72-M-08_Neva-Nebelkammer-7121-371.pdf', None),
 'ablenkkammer': ('Ablenkkammer für Nuklearstrahlen LEYBOLD 559 22', 'Geräte/72-M-09_Leybold-Ablenkkammer-für-Nuklearstrahlen-559 22.pdf', None),
 'ablenkkammer2': ('Gebrauchsanweisung Ablenkkammern', 'Geräte/72-M-09_GA-Ablenkkammern.pdf', None),
 'franckhertz': ('Franck-Hertz-Versuch NEVA 6750', 'Geräte/72-M-5_Neva-Franck-Hertz-Versuch-6750-872.pdf', None),
 'roentgen': ('Röntgenphysik im Schülerversuch LEYBOLD', 'Geräte/72-M-6_Leybold-Röntgenphysik-im-Schülerversuch.pdf', None),
 'mikrowelle': ('Mikrowellen-Netzgerät PHYWE', 'Geräte/72-N-11_Phywe-Mikrowellen-Netzgerät.pdf', None),
 'schiebe': ('Schiebewiderstände', 'Geräte/72-N-1_Schiebewiderstände.pdf', None),
 'uebungstrafo': ('Schülerübungs-Transformator LEYBOLD 562 80', 'Geräte/72-N-5_Schülerübungs-Transformator.pdf', None),
 'klein': ('Kleinspannungsspule LEYBOLD', 'Geräte/72-N-6_Kleinspannungsspule.pdf', None),
 'netzspule': ('Netzspule mit 500 Windungen LEYBOLD', 'Geräte/72-N-6_Netzspule-mit-500-Windungen.pdf', None),
 'polschuhe': ('Paar durchbohrte Polschuhe LEYBOLD', 'Geräte/72-N-6_Paar-durchbohrte-Polschuhe.pdf', None),
 'spule23000': ('Spule mit 23 000 Windungen LEYBOLD', 'Geräte/72-N-6_Spule-mit-23000-Windungen.pdf', None),
 'spule250': ('Spule mit 250 Windungen LEYBOLD', 'Geräte/72-N-6_Spule-mit-250-Windungen.pdf', None),
 'ukern': ('U-Kern mit Joch und Spannvorrichtung LEYBOLD', 'Geräte/72-N-6_U-Kern-mit-Joch-und-Spannvorrichtung.pdf', None),
 'motorneva': ('Experimentiermotor NEVA 5405', 'Geräte/72-O-10_Neva-Experimentier-Motor.pdf', None),
 'motor': ('Experimentiermotor PHYWE 11030.93', 'Geräte/72-O-12_Phywe-Experimentiermotor.pdf', None),
 'hm205': ('Oszilloskop HAMEG HM205-3', 'Geräte/72-O-20_Oszilloskop-HM205-3_deutsch.pdf', None),
 'laborboy': ('Laborboy LEYBOLD', 'Geräte/72-O-7_Leybold-Laborboy-Ständer-aus-Metall.pdf', None),
 'netzanschluss': ('Netzanschlussgerät PHYWE', 'Geräte/72-P-10_Phywe-Netzanschlußgerät.pdf', None),
 'hv52237': ('Hochspannungsnetzgerät LEYBOLD 522 37', 'Geräte/72-P-11_Leybold-Hochspannungsnetzgerät-52237.pdf', None),
 'digitalzaehler': ('Elektronischer Digitalzähler PHYWE', 'Geräte/72-P-13_Phywe-Elektronischer-Digitalzähler.pdf', None),
 'kurzzeit': ('Zähler und Kurzzeitmesser NEVA 7272', 'Geräte/72-P-14_Neva-Zähler-und-Kurzzeitmesser-7272.pdf', None),
 'leistungsmesser': ('Ein neuartiger elektrischer Leistungsmesser LEYBOLD', 'Geräte/72-P-15_Ein-neuartiger-elektrischer-Leistungsmesser.pdf', None),
 'nfverstaerker': ('NF-Messverstärker PHYWE', 'Geräte/72-P-19_Phywe-NF-Messverstärker.pdf', None),
 'netzneva': ('Stabilisiertes Netzgerät NEVA 5224', 'Geräte/72-P-20_Neva-Stabilisiertes-Netzgerät-5224.pdf', None),
 'netz671': ('Netzgerät Nr. 671', 'Geräte/72-P-21_Netzgerät-Nr671-gross.pdf', None),
 'ma4s': ('Multimeter MA 4S', 'Geräte/72-P-25_MA-4S-Bedienungsanleitung-Multimeter.pdf', None),
 'hv25': ('Hochspannungsnetzgerät 25 kV LEYBOLD', 'Geräte/72-P-27_Leybold-Hochspannungsnetzgerät-25kV.pdf', None),
 'voltmeter': ('Hochspannungs-Voltmeter 1 kV / 4 kV LEYBOLD', 'Geräte/72-P-3_Leybold-Hochspannungs-Voltmeter-1kV-4kV.pdf', None),
 'vielfach': ('Demonstrations-Vielfachinstrument PHYWE', 'Geräte/72-P-7_Phywe-Demonstrations-Vielfachinstrument.pdf', None),
 'tonfrequenz': ('Tonfrequenzgenerator PHYWE', 'Geräte/72-P-8_Phywe-Tonfrequenzgenerator.pdf', None),
 'hohlspiegel': ('Paar Hohlspiegel LEYBOLD 389 24', 'Geräte/72-W-1_Leybold-Paar-Hohlspiegel.pdf', None),
 'galvanometer': ('Schul-Spiegelgalvanometer LEYBOLD 532 10', 'Geräte/73-12_Leybold-Schul-Spiegelgalvanometer.pdf', None),
 'galvanometer2': ('Ladungsempfindlichkeit des ballistischen Galvanometers', 'Geräte/73-12_Leybold-Bestimmung-der-Ladungsempfindlichkeit-des-ballistischen-Galvanometers.pdf', None),
 'drehwaage': ('Gravitations-Drehwaage LEYBOLD 332 10', 'Geräte/73-13_Leybold-Gravitations-Drehwaage.pdf', None),
 'luftgewicht': ('Luftgewichtsmesser PHYWE 02605.02 (Dichte von Gasen)', A + 'Phywe-Luftgewichtsmesser.pdf', None),
 'lehroszi': ('Lehroszilloskop NEVA 6720', A + 'x72-K-18_Neva-Lehreroszilloskop-6720-680.pdf', None),
 'radioaktiv': ('Versuche zur Radioaktivität NEVA 7180', A + 'x72-M-07_Neva-Versuche-zur-Radioaktivität-7180-371.pdf', None),
 'elektroskop': ('Elektroskop, Bedienungsanleitung', O + 'Elektroskop-Bedienungsanleitung.pdf', None),
 'isolator': ('Experimentier-Isolator LEYBOLD 512 85', O + 'Leybold-Experimentier-Isolator-51285.pdf', None),
 'imess': ('I-Messverstärker D LEYBOLD 532 031 (ähnliches Modell)', O + 'Leybold-Heraeus_532031_I-Meßverstärker-D.pdf', None),
 'stimmgabeln': ('Paar Resonanzstimmgabeln 440 Hz LEYBOLD 414 72', O + 'Leybold-Heraeus_Paar-Resonanzstimmgabeln-440Hz_41472.pdf', None),
 'rotpendel': ('Rotierendes Pendel LEYBOLD 347 51', O + 'Leybold-Rotierendes-Pendel-rotierendes-Glasgefäß-34751.pdf', None),
 'thermometer': ('Thermometer LEYBOLD 382 33', O + 'Leybold-Thermometer-38233-82.pdf', None),
 'influenz': ('Influenzmaschine PHYWE 07616.00', O + 'Phywe-Influenzmaschine-0761600.pdf', None),
 'kalorimeterphywe': ('Kalorimeter PHYWE 04401.00', O + 'Phywe-Kalorimeter-04401.00.pdf', None),
 'messwagen': ('Messwagen mit Antrieb PHYWE 11061.00', O + 'Phywe-Messwagen-mit-Antrieb-11061.00.pdf', None),
 'halogen': ('Experimentierleuchte 2, 50 W Halogen, PHYWE 08129.88', O + 'Phywe_Experimentierleuchte-2-50W-Halogen_08129.88.pdf', None),
 'fahrbahn': ('Rollenfahrbahn PHYWE 11305.00', O + 'Phywe_Rollerfahrbahn-11305.00.pdf', None),
 'vc272': ('Digitalmultimeter VOLTCRAFT VC272, Bedienungsanleitung', O + 'Voltcraft-VC272-Digitalmultimeter/Digitalmultimeter_VOLTCRAFT-VC-272-Bedienungsanleitung.pdf', 50),
 'vc272daten': ('Digitalmultimeter VOLTCRAFT VC272, Datenblatt', O + 'Voltcraft-VC272-Digitalmultimeter/Digitalmultimeter_VOLTCRAFT-VC-272-Datenblatt.pdf', None),
 # Geräte, die im Raum stehen
 'vakuum': ('Drehschieber-Vakuumpumpe, einstufig, 3B Scientific', O + '2026-11-01_Drehschieber-Vakuumpumpe-Einstufig-1012855_DE.pdf', None),
 # Versuchsanleitungen
 'koffer': ('Bestückung des Elektronikkoffers', 'Dateien/Elektronikkoffer/Elektronikkoffer.pdf', None),
 'elektronik': ('PHYWE Versuche: Elektrik/Elektronik mit Bausteinsystem', V + 'Phywe_Elektrik-Elektronik-mit-Bausteinsystem.pdf', None),
 'mechanik': ('PHYWE Versuche: Mechanik, Teil 1–5', V + 'Phywe_Mechanik_Teil1-5.pdf', None),
 'optik1': ('PHYWE Versuche: Optik, Teil 1', V + 'Phywe_Optik_Teil1.pdf', None),
 'optik2': ('PHYWE Versuche: Optik, Teil 2', V + 'Phywe_Optik_Teil2.pdf', None),
 'efeld1': ('PHYWE Versuchseinheiten: Das elektrische Feld 1', VP + 'Das elektrische Feld 1.pdf', None),
 'efeld2': ('PHYWE Versuchseinheiten: Das elektrische Feld 2', VP + 'Das elektrische Feld 2.pdf', None),
 'bfeld2': ('PHYWE Versuchseinheiten: Das magnetische Feld 2', VP + 'Das magnetische Feld 2.pdf', None),
 'licht2': ('PHYWE Versuchseinheiten: Lichtwellen 2', VP + 'Lichtwellen 2.pdf', None),
 'schall1': ('PHYWE Versuchseinheiten: Schallwellen 1', VP + 'Schallwellen 1.pdf', None),
 'schall4': ('PHYWE Versuchseinheiten: Schallwellen 4', VP + 'Schallwellen 4.pdf', None),
 'transversal': ('PHYWE Versuchseinheiten: Transversalwellen 1', VP + 'Transversalwellen 1.pdf', None),
}

def seiten(pfad): return int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pfad], capture_output=True, text=True).stdout).group(1))
def mache(job):
    """Vier Seiten auf einmal: leere überspringen wir nicht, damit die Seitenzahlen stimmen"""
    from PIL import Image
    k, pfad, a, b = job
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['pdftoppm', '-f', str(a), '-l', str(b), '-r', '110', pfad, os.path.join(t, 's')], check=True, capture_output=True)
        for n in sorted(os.listdir(t)):
            im = Image.open(os.path.join(t, n)).convert('RGB'); f = 1000 / min(im.size) if min(im.size) < max(im.size) * .8 else 1200 / max(im.size); f = min(f, 1.25)
            im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).save(os.path.join(ZIEL, k, f"{int(re.search(r'(\d+)\.ppm', n).group(1))}.webp"), quality=45, method=4)
    return b - a + 1

if __name__ == '__main__':
    quelle, nur = sys.argv[1], sys.argv[2:]; fehlt = [k for k, (_, f, _) in U.items() if not os.path.exists(os.path.join(quelle, f))]; assert not fehlt, fehlt
    os.makedirs(ZIEL, exist_ok=True); index, jobs = {}, []
    for k, (titel, f, bis) in U.items():
        p = os.path.join(quelle, f); n = min(seiten(p), bis or 9999); index[k] = [titel, n]
        if nur and k not in nur: continue
        os.makedirs(os.path.join(ZIEL, k), exist_ok=True); jobs += [(k, p, a, min(n, a + 3)) for a in range(1, n + 1, 4)]
    with Pool(max(2, (os.cpu_count() or 4) // 2)) as pool: s = sum(pool.imap_unordered(mache, jobs))
    json.dump(index, open(os.path.join(ZIEL, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    g = sum(os.path.getsize(os.path.join(w, d)) for w, _, ds in os.walk(ZIEL) for d in ds); print(len(index), 'Unterlagen,', s, 'Seiten neu,', round(g / 1e6), 'MB')
