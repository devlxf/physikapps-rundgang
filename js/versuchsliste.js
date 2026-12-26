// Liste aller Versuche im Rundgang: L, Knopf „Versuche“ oder V an einem Schrank, in dem
// Material für Versuche liegt. Ein Klick bringt einen in den Raum, baut auf, stellt alles
// für die Aufgabe ein und zeigt im Bedienfeld den Auftrag dazu.
// Die Schülerversuche folgen den PHYWE-Heften Mechanik 1–5 und Lineare Bewegungen; die
// Texte sind eigene. Die Kennungen stehen auch in daten/blaetter.json und in Adressen
// wie …/#/versuch/dunkelzeit.
import * as lehr from './lehrmittel.js';
import { raumBei } from './plan.js';
import { moebel, herunterstellen } from './beweglich.js';
import { Versuch } from './versuch.js';
import { vorne } from './fahrphysik.js';
import { ART } from './kraefteplatz.js';
import { ELEKTRIK, KAPITEL } from './elektrikversuche.js';
import { OPTIK, OPTIKKAPITEL } from './optikversuche.js';
import { raeumeTisch } from './versuchsaufbau.js';

const PI = Math.PI, $ = s => document.querySelector(s); let app = null, jetzt = null;

// ---------------------------------------------------------------- Hingehen
// Freie Stelle neben x|z, von der aus man darauf blickt; seite: Richtung, aus der man am liebsten schaut
function geheZu(raum, x, z, { seite = 0, y = .85, weit = 1.15 } = {}) {
  const s = app.steuerung; let best = null; for (let i = 0; i < 24; i++) for (const d of [weit, weit + .25, weit - .2, weit + .5]) { const w = i * PI / 12, a = x + Math.sin(w) * d, b = z + Math.cos(w) * d; if (!app.begehbar(a, b) || raumBei(a, b) !== raum) continue; const wert = 1 - Math.cos(w - seite) + Math.abs(d - weit); if (!best || wert < best.wert) best = { wert, a, b }; }
  const [a, b] = best ? [best.a, best.b] : [x, z + weit]; s.setze(a, b, Math.atan2(a - x, b - z), Math.atan2(y - 1.65, Math.hypot(a - x, b - z)) * .8); app.unruhe(1500);
}
const stehe = (...a) => { app.steuerung.setze(...a); app.unruhe(1500); }, schlaf = ms => new Promise(ok => setTimeout(ok, ms));
const tisch = (raum, x, z) => moebel.find(T => T.raum === raum && T.plan.x === x && T.plan.z === z);
const zu = (raum, x, z, o) => () => geheZu(raum, x, z, o);

// ---------------------------------------------------------------- Fahrbahn: aufstellen und für die Aufgabe einstellen
const REIHE = [3.1, 4.25, 1.95, 5.4];                     // Tischreihen in A314 mit freier Kante zum Mittelgang
async function holeFahrbahn(reihe = REIHE) {
  let t = lehr.teile.find(t => t.modell === 'fahrbahn' && t.draussen && t.raum === 'A314' && t.ort?.x !== undefined);
  if (!t) {
    t = lehr.teile.find(t => t.modell === 'fahrbahn' && !t.draussen && !t.fort); if (!t) return null;
    const gut = z => { const [A, B] = [tisch('A314', 1.55, z), tisch('A314', 2.86, z)]; return A && B && Math.hypot(A.x - B.x, A.z - B.z) < 1.36 && Math.abs(A.w - B.w) < .03 && ![A, B].some(T => lehr.teile.some(q => q.ort?.rt === T)) && [A, B]; };
    let P = null; for (const z of reihe) if (P = gut(z)) break; if (!P) { for (const x of [1.55, 2.86]) { const T = tisch('A314', x, reihe[0]); if (T) raeumeTisch(app, T); } P = gut(reihe[0]); } if (!P) { /* erst abbauen, dann aufbauen */ app.melde('Für die Fahrbahn müssen in A314 zwei Tische nebeneinander frei sein. Räume eine Reihe links vom Mittelgang ab.', 6500); return null; }
    for (const T of P) for (const S of [...T.oben]) if (S.auf) herunterstellen(S); if (P.some(T => T.oben.length)) await schlaf(700);
    const T = P[1]; await lehr.stelleHin(t, { raum: 'A314', x: T.x + .65 - .78, z: T.z, y: T.y + T.flaechen[0].h1 + .002, g: T.w, rt: T });
  }
  const v = t.versuch || new Versuch(t); v.alles(); return v;
}
const VORGABE = { stoss: 0, klotz: 0, faden: false, stueck: 1, neigung: 0, fuss: 0, art: 'lauf', wege: [.3, .6], bild: 's-t' };
function stelleBahn(v, wahl) {
  const e = { ...VORGABE, ...wahl }, f = v.fahrt; v.holt = false; if (v.greift !== null) v.lass(); f.hand = false; f.raste(); v.stelle('neigung', e.neigung); if (!e.neigung) v.stelle('fuss', e.fuss);
  v.stelle('klotz', e.klotz); v.stelle('stueck', e.stueck); v.stelle('faden', e.faden); v.stelle('stoss', e.stoss); v.stelle('art', e.art);
  const [a, b] = e.wege.map(s => vorne + s); if (b > f.schranken[1]) { v.schiebe(1, b); v.schiebe(0, a); } else { v.schiebe(0, a); v.schiebe(1, b); }
  v.protokoll = { reihen: new Map(), wahl: null, bild: e.bild, gerade: false };
}
// Für die Führung: Beschleunigungsversuch auf der ersten Reihe beim Lehrerplatz, fertig aufgebaut, ohne Bedienfeld
export async function stelleBahnHin() { const v = await holeFahrbahn([6.5]); if (!v) return null; for (let i = 0; i < 100 && !v.t.koerper; i++) await schlaf(20); stelleBahn(v, { faden: true, stueck: 1, bild: 'v-t', wege: [.3, .6] }); return v; }
const bahn = wahl => async () => {
  geheZu('A314', 2.86, 3.1); const v = await holeFahrbahn(); if (!v) return null; const o = v.t.ort; geheZu('A314', o.x, o.z, { seite: o.g }); for (let i = 0; i < 40 && !v.t.koerper; i++) await schlaf(20);
  if (app.messplatz.offen) app.messplatz.schliesse(); stelleBahn(v, wahl); app.messplatz.oeffne(v); return v;
};

// ---------------------------------------------------------------- Andere Plätze
const offen = async (G, ms = 12000) => { for (let i = 0; i < ms / 50; i++) { if (app.geraeteplatz.geraet === G) return G; await schlaf(50); } return null; };
// Ist in dem Raum kein Tisch mehr frei, macht der am längsten stehende andere Versuch Platz
async function machePlatz(G) {
  if (G.t.draussen || G.ort || !G.frei) return; const raum = app.steuerung.raum;
  for (const v of app.aufbauten.filter(v => v !== G && !v.ort && v.steht && v.t.draussen && v.t.raum === raum).sort((a, b) => a.seit - b.seit)) { v.abbauen(); await schlaf(30); await G.baueAuf(); if (G.t.draussen) { app.melde(`${v.kurz}: abgebaut, damit ein Tisch frei ist.`, 4500); return; } }
}
// Aufbau, der mit baueAuf() entsteht; danach stelle(G) für die Aufgabe
const platz = (name, hin, stelle) => async () => { const G = app[name]; if (app.geraeteplatz.offen && app.geraeteplatz.geraet !== G) app.geraeteplatz.schliesse(); hin(); app.steuerung.aktiv = true; if (app.geraeteplatz.geraet !== G) { await G.baueAuf(); await machePlatz(G); if (!await offen(G)) return null; } if (stelle) { stelle(G); app.unruhe(1500); } return G; };
const direkt = (name, hin) => async () => { hin(); app.geraeteplatz.oeffne(app[name]); return app[name]; };
const kraefte = (i, stelle) => platz('kraefte', zu('A314', 2.86, 4.25), G => { G.wechsle(i); stelle?.(G); G.liste[i] = []; });
const stoss = werte => platz('impuls', () => stehe(3.95, 2.75, 1.14, -.35), G => { Object.assign(G, { an: true, wind: 4, gegen: 0, real: 0, lupe: false }, werte); G.zurueck(); });
const hbahn = (i, werte = {}) => platz('handybahn', zu('A314', 5.25, 3.15), G => { Object.assign(G, werte); G.wechsle(i); G.liste[i] = []; });
const ebene = i => platz('schiefeebene', zu('A314', 6.56, 3.15), G => { G.wechsle(i); G.liste[i] = []; });
const samml = () => stehe(9.86, 2.45, -PI / 2, -.5);
const kr = n => ART.indexOf(n);

// ---------------------------------------------------------------- Die Versuche
// Gruppe: [Überschrift, Raum, Bereich]; die Bereiche sind die Reiter in der Liste
export const BEREICHE = { mechanik: 'Mechanik', gross: 'Große Versuche', koffer: 'Elektronikkoffer', optik: 'Optikkasten', feld: 'Felder und Induktion', quant: 'Wellen und Quanten' };
export const GRUPPEN = {
  bahn: ['Bewegungen auf der Fahrbahn', 'A314', 'mechanik'], luft: ['Luftkissenbahn: ohne Reibung', 'A314', 'mechanik'], kraft: ['Kräfte, Hebel und Rollen', 'A314', 'mechanik'], schwing: ['Schwingungen und Auftrieb', 'A314', 'mechanik'],
  reib: ['Reibung und schiefe Ebene', 'A314', 'mechanik'], handy: ['Messen mit dem Handy', 'A314', 'mechanik'],
  gross: ['Große Versuche zum Miterleben', '', 'gross'], pult: ['Großversuche vorn am Pult', 'A314', 'gross'],
  ...Object.fromEntries(Object.entries(KAPITEL).map(([k, t]) => ['e' + k, [`${k} ${t}`, 'A314', 'koffer']])),
  ...Object.fromEntries(Object.entries(OPTIKKAPITEL).map(([k, t]) => ['o' + k, [`${k} ${t}`, 'A314', 'optik']])),
  feld: ['Elektrizität und Magnetismus', '', 'feld'], quant: ['Wellen, Licht und Quanten', '', 'quant'],
};
const MECH = ['A314-4'], SEIL = ['A314-1'], REIB = ['A314-3'];
export const VERSUCHE = [
  { id: 'gleichfoermig', gruppe: 'bahn', schrank: MECH, titel: 'Gleichförmige Bewegung', frage: 'Wie hängen Weg und Zeit zusammen, wenn nichts mehr anschiebt?',
    schritte: ['Starte den Wagen. Der Startstoß ist eingestellt, die Stoppuhr misst vom Start bis zu den Lichtschranken.', 'Verschiebe die Lichtschranken und miss sechs verschiedene Wege.', 'Sieh dir das s-t-Diagramm an. Welche Größe steckt in der Steigung?'], start: bahn({ stoss: 2, fuss: 1 }) },
  { id: 'dunkelzeit', gruppe: 'bahn', schrank: MECH, titel: 'Geschwindigkeit aus der Dunkelzeit', frage: 'Wie schnell ist der Wagen genau an dieser Stelle?',
    schritte: ['Die Stoppuhr steht auf Dunkelzeit: So lange unterbricht die 10 cm lange Blende den Lichtstrahl.', 'Starte und berechne v = 10 cm : Dunkelzeit, zuerst selbst, dann vergleiche mit der Tabelle.', 'Sind beide Geschwindigkeiten gleich? Drehe die Stellschraube, bis die Reibung ausgeglichen ist.', 'Wiederhole mit einem anderen Startstoß.'], start: bahn({ stoss: 2, art: 'dunkel', wege: [.2, .8] }) },
  { id: 'schiefebahn', gruppe: 'bahn', schrank: MECH, titel: 'Beschleunigung auf der schiefen Bahn', frage: 'Wie wird der Wagen schneller, wenn die Bahn schräg steht?',
    schritte: ['Die Bahn ist um 5° geneigt, der Wagen startet aus der Ruhe.', 'Miss die Laufzeit für mindestens fünf Wege.', 'Wähle das Diagramm „s über t²“ und zeichne den Ausgleich ein. Aus der Steigung folgt die Beschleunigung.', 'Was ändert sich bei 10° und 20°? Und mit 400 g Zusatzmasse?'], start: bahn({ neigung: 1, bild: 's-t2', wege: [.2, .5] }) },
  { id: 'geschwindigkeitzeit', gruppe: 'bahn', schrank: MECH, titel: 'Geschwindigkeit und Zeit', frage: 'Wächst die Geschwindigkeit gleichmäßig?',
    schritte: ['Ein Gewicht zieht den Wagen mit immer gleicher Kraft.', 'Miss für jeden Weg zuerst die Laufzeit, dann schalte auf Dunkelzeit um und miss noch einmal.', 'Sobald ein Weg beide Zeiten hat, erscheint er im v-t-Diagramm. Welche Bedeutung hat die Steigung?'], start: bahn({ faden: true, stueck: 1, bild: 'v-t', wege: [.2, .5] }) },
  { id: 'kraftbeschleunigung', gruppe: 'bahn', schrank: MECH, titel: 'Mehr Kraft, mehr Beschleunigung', frage: 'Doppelte Kraft: doppelte Beschleunigung?',
    schritte: ['Miss die Laufzeit für einen festen Weg mit 10 g am Faden.', 'Lege dann 20 g, 30 g und so weiter an den Faden. Die Stücke kommen vom Wagen, deshalb bleibt die Gesamtmasse gleich.', 'Das Diagramm „a über F“ sammelt alle Messreihen. Was sagt die Gerade?'], start: bahn({ faden: true, stueck: 0, bild: 'a-F', wege: [.3, .6] }) },
  { id: 'massebeschleunigung', gruppe: 'bahn', schrank: MECH, titel: 'Mehr Masse, weniger Beschleunigung', frage: 'Was passiert bei gleicher Kraft, wenn der Wagen schwerer wird?',
    schritte: ['30 g ziehen am Faden, das bleibt so.', 'Miss die Laufzeit mit leerem Wagen, mit 400 g und mit 800 g Zusatzmasse.', 'Im Diagramm „a über 1/m“ sollten die Punkte auf einer Ursprungsgeraden liegen. Ihre Steigung ist die Kraft.'], start: bahn({ faden: true, stueck: 2, bild: 'a-m', wege: [.3, .6] }) },
  { id: 'energie', gruppe: 'bahn', schrank: MECH, titel: 'Aus Höhe wird Tempo', frage: 'Wie wird aus Lageenergie Bewegungsenergie?',
    schritte: ['Die Bahn steht mit 10° schräg. Nach dem Weg s ist der Wagen um h = s · sin 10° tiefer.', 'Miss die Dunkelzeit für mehrere Wege.', 'Trage v² über s auf. Vergleiche m · g · h mit ½ · m · v².', 'Wo bleibt die fehlende Energie?'], start: bahn({ neigung: 2, art: 'dunkel', bild: 'v2-s', wege: [.2, .5] }) },

  { id: 'kraftfrei', gruppe: 'luft', schrank: ['A314-4', 'A315-O4'], titel: 'Bewegung ohne Kraft', frage: 'Bleibt ein Körper von selbst stehen?',
    schritte: ['Schalte den Haltestrom aus und beobachte den Schlitten eine Weile.', 'Vergleiche die Dunkelzeiten an beiden Lichtschranken.', 'Stelle auf „mit Reibung“ um oder schalte das Gebläse ab. Was hat den Schlitten vorher in Bewegung gehalten?'], start: stoss({ art: 0, m1: 1, kraft: 1 }) },
  { id: 'impuls', gruppe: 'luft', schrank: ['A314-4', 'A315-O4'], titel: 'Elastischer Stoß', frage: 'Was bleibt beim Stoß erhalten?',
    schritte: ['Stelle eine Vermutung auf, dann starte den ersten Schlitten.', 'Berechne aus den Dunkelzeiten die Geschwindigkeiten vor und nach dem Stoß.', 'Vergleiche die Summe von m · v vorher und nachher. Wiederhole mit ungleichen Massen.'], start: stoss({ art: 1, m1: 1, m2: 1, kraft: 1 }) },
  { id: 'unelastisch', gruppe: 'luft', schrank: ['A314-4', 'A315-O4'], titel: 'Unelastischer Stoß', frage: 'Beide kleben zusammen: Wie schnell geht es weiter?',
    schritte: ['Starte und miss die Geschwindigkeit vor und nach dem Stoß.', 'Prüfe den Impuls, dann die Bewegungsenergie. Welche der beiden Größen bleibt erhalten?', 'Verdopple die Masse des ruhenden Schlittens.'], start: stoss({ art: 2, m1: 1, m2: 1, kraft: 1 }) },
  { id: 'abstoss', gruppe: 'luft', schrank: ['A314-4', 'A315-O4'], titel: 'Kraft und Gegenkraft', frage: 'Wer stößt hier wen ab?',
    schritte: ['Ein gespanntes Gummiband sitzt zwischen den Schlitten, ein Faden hält sie zusammen. Brenne ihn durch.', 'Miss beide Geschwindigkeiten.', 'Mache einen Schlitten schwerer. In welchem Verhältnis stehen jetzt die Geschwindigkeiten?'], start: stoss({ art: 3, m1: 0, m2: 0, kraft: 1 }) },
  { id: 'luftkissentisch', gruppe: 'luft', raum: 'A316', schrank: ['A315-H1'], titel: 'Ein Gas zum Zuschauen', frage: 'Sind alle Teilchen in einem Gas gleich schnell?',
    schritte: ['Stelle das Gebläse auf Stufe 4 und stoße die Scheiben an.', 'Mach ein Foto mit 0,5 s Belichtung. Wie lang ist die längste Spur, wie lang die kürzeste?', 'Verkürze die Fläche mit der Barriere auf die Hälfte. Wie oft wird sie jetzt getroffen?', 'Neige den Tisch ein wenig. Wo halten sich die meisten Scheiben auf?', 'Trenne die Farben, stoße an und nimm dann die Trennwand weg.'], start: platz('luftkissentisch', () => app.luftkissentisch.geheHin(), G => G.beginne()) },
  { id: 'induktion', gruppe: 'feld', raum: 'A314', schrank: ['A313-4'], titel: 'Induktion durch Magnetfeldänderung', frage: 'Welche Spannung entsteht, wenn sich nur das Magnetfeld ändert?',
    schritte: ['Starte die Messung mit Dreieckstrom. Der Computer zeichnet Strom und Spannung auf, das Bild steht auch an der Wand.', 'Vergleiche: Wann ist die Spannung groß, wann wechselt sie ihr Vorzeichen? Achte auf die Steigung des Stroms.', 'Sage die Spannung für Rechteck, Sägezahn und Sinus voraus. Miss dann nach.', 'Trage bei Dreieckstrom Mittelwerte ein: erst für verschiedene ΔI/Δt, dann für 100, 200 und 300 Windungen, dann für die drei Flächen.', 'Fasse zusammen: Wovon hängt die Induktionsspannung ab?'], start: platz('induktion', () => app.induktion.geheHin(), G => G.beginne()) },
  { id: 'zylinderspulen', gruppe: 'feld', raum: 'A313', schrank: ['A313-4'], titel: 'Magnetfeld einer langen Spule', frage: 'Wovon hängt das Feld im Inneren einer Spule ab?',
    schritte: ['Stelle das Teslameter ohne Strom auf null. Schalte dann ein und stelle 4 A ein.', 'Schiebe die Sonde langsam durch die Spule und trage alle 5 cm den Wert ein. Wo ist das Feld überall gleich?', 'Sonde in die Mitte: Miss für sechs Stromstärken.', 'Halbiere die Windungszahl, dann die Länge, dann den Radius. Rücke die Sonde immer in die Mitte des Teils, der Strom führt.', 'Trage B über „Windungen/Länge“ auf. Welche Formel passt?'], start: platz('feldspulen', () => geheZu('A313', app.feldspulen.stamm.x, app.feldspulen.stamm.z), G => { G.beginne(); G.key = ''; }) },
  { id: 'windungsdichte', gruppe: 'feld', raum: 'A313', schrank: ['A313-4'], titel: 'Dieselben Windungen, mehr Länge', frage: 'Was passiert mit dem Magnetfeld, wenn man eine Spule auseinanderzieht?',
    schritte: ['Stelle das Teslameter ohne Strom auf null, dann 10 A einstellen.', 'Ziehe die Spule von 12 cm auf 43 cm auseinander. Rücke die Sonde jedes Mal in die neue Mitte.', 'Trage jeden Wert ein und wähle „Windungen/Länge“.', 'Warum liegen die Werte der ganz kurzen Spule unter der Geraden?'], start: platz('feldspulen', () => geheZu('A313', app.feldspulen.stamm.x, app.feldspulen.stamm.z), G => { G.beginne(); G.key = ''; G.art = 2; G.x = -.11; G.xart = 1; }) },
  { id: 'stromwaage', gruppe: 'feld', raum: 'A313', schrank: ['A313-4'], titel: 'Leiterrahmen im Magnetfeld', frage: 'Wie stark zieht ein Magnetfeld an einem Leiter, in dem Strom fließt?',
    schritte: ['Stelle die Kraft bei offener Taste auf null und schließe dann die Morsetaste.', 'Miss die Kraft für mehrere Ströme im Rahmen. Der Spulenstrom bleibt gleich.', 'Hänge den Rahmen mit 100 Windungen ein. Höchstens 0,5 A!', 'Berechne B = F : (I · s) und ändere dann den Spulenstrom.', 'Polen vertauschen, nur eine Lage anschließen, die Enden weglassen: Sage die Kraft jedes Mal voraus.'], start: platz('stromwaage', () => geheZu('A313', app.stromwaage.stamm.x, app.stromwaage.stamm.z, { seite: app.stromwaage.stamm.w }), G => G.beginne()) },
  { id: 'pukstoss', gruppe: 'luft', raum: 'A316', schrank: ['A315-H1'], titel: 'Stoßen ohne Berührung', frage: 'Unter welchem Winkel fliegen zwei gleiche Scheiben nach dem Stoß auseinander?',
    schritte: ['Das Gebläse läuft, zwei Scheiben liegen bereit. Stoße die grüne an und beobachte.', 'Stelle 1 s Belichtung ein, stoße an und drücke sofort auf „Foto von der Wand“.', 'Miss den Winkel zwischen den beiden Bahnen nach dem Stoß.', 'Berühren sich die Scheiben? Begründe mit dem Foto.'], start: platz('luftkissentisch', () => app.luftkissentisch.geheHin(), G => { G.beginne(); G.luft = 4; G.zeit = 2; G.lage = 2; G.legeAuf(); }) },

  { id: 'hebel', gruppe: 'kraft', schrank: MECH, titel: 'Zweiseitiger Hebel', frage: 'Wie schafft es das leichte Gewicht, das schwere zu halten?',
    schritte: ['Der Hebel ist nicht im Gleichgewicht. Bringe ihn dazu, ohne links etwas zu ändern.', 'Trage den Wert ein und suche drei weitere Möglichkeiten.', 'Berechne auf jeder Seite Kraft mal Hebelarm. Von Marke zu Marke sind es 2 cm.'], start: kraefte(kr('Hebel, zweiseitig'), G => Object.assign(G, { mL: 100, aL: 4, mR: 50, aR: 5 })) },
  { id: 'einseitig', gruppe: 'kraft', schrank: MECH, titel: 'Einseitiger Hebel', frage: 'Warum hebt eine Schubkarre so leicht?',
    schritte: ['Die Last hängt an Marke 4, der Kraftmesser hält den Hebel waagrecht.', 'Verschiebe den Kraftmesser von Marke 10 nach innen und trage jedes Mal die Kraft ein.', 'Wann ist die Kraft kleiner als die Gewichtskraft der Last, wann größer?'], start: kraefte(kr('Hebel, einseitig'), G => Object.assign(G, { mE: 100, aE: 4, aK: 10 })) },
  { id: 'rollen', gruppe: 'kraft', schrank: MECH, titel: 'Feste und lose Rolle', frage: 'Welche Rolle spart Kraft?',
    schritte: ['Zuerst die feste Rolle: Lies die Kraft ab und vergleiche sie mit der Gewichtskraft der Last.', 'Ziehe am Seil und miss am Maßstab, wie weit die Last steigt.', 'Wechsle oben zur losen Rolle und miss beides noch einmal.', 'Berechne für beide Kraft mal Seilweg.'], start: kraefte(kr('Feste Rolle')), passt: () => [kr('Feste Rolle'), kr('Lose Rolle')].includes(app.kraefte.art) },
  { id: 'flaschenzug', gruppe: 'kraft', schrank: MECH, titel: 'Flaschenzug', frage: 'Wie zieht man viel mit wenig Kraft?',
    schritte: ['Zähle die Seilstücke, an denen die Last hängt.', 'Lies die Kraft ab. Welcher Bruchteil der Gewichtskraft ist das? Der untere Block wiegt 20 g.', 'Ziehe 24 cm Seil. Wie hoch steigt die Last? Was sparst du, was bezahlst du dafür?'], start: kraefte(kr('Flaschenzug'), G => { G.mS = 300; }) },
  { id: 'feder', gruppe: 'kraft', schrank: MECH, titel: 'Hookesches Gesetz', frage: 'Wie weit dehnt sich eine Feder?',
    schritte: ['Notiere den Stand des Reiters mit dem Teller allein.', 'Hänge nacheinander gleich große Gewichte an und trage jeden Wert ein.', 'Teile Kraft durch Verlängerung. Wechsle dann die Feder.'], start: kraefte(kr('Schraubenfeder')) },
  { id: 'ebene', gruppe: 'kraft', schrank: MECH, titel: 'Geneigte Ebene', frage: 'Warum ist eine Rampe leichter als eine Treppe?',
    schritte: ['Lies die Kraft ab, die den Wagen auf dem Brett hält.', 'Verändere die Höhe. Das Brett bleibt 50 cm lang.', 'Vergleiche F : Gewichtskraft mit h : l.', 'Miss auch die Kraft senkrecht zum Brett.'], start: kraefte(kr('Geneigte Ebene')) },
  { id: 'reibung', gruppe: 'kraft', schrank: MECH, titel: 'Haften und Gleiten', frage: 'Wann rutscht der Klotz los?',
    schritte: ['Ziehe langsam und achte auf die größte Kraft kurz vor dem Losrutschen.', 'Lies ab, welche Kraft beim Gleiten bleibt.', 'Lege Gewichte auf und wechsle die Unterseite. Wovon hängt die Reibung ab?'], start: kraefte(kr('Reibung')) },
  { id: 'kraefteparallelogramm', gruppe: 'kraft', schrank: MECH, titel: 'Kräfte an einem Punkt', frage: 'Drei Kräfte ziehen an einem Knoten, und nichts bewegt sich. Wie geht das?',
    schritte: ['Zwei Kraftmesser halten gemeinsam eine Last, der dritte zeigt ihre Gewichtskraft. Lies alle drei ab, dazu beide Winkel.', 'Trage ein: Aus den Messwerten entsteht das Kräfteparallelogramm. Vergleiche die Diagonale mit der Gewichtskraft.', 'Ziehe die Seile flacher. Kann das Seil je ganz waagrecht werden?'], start: kraefte(kr('Kräfte an einem Punkt')) },

  { id: 'statik', gruppe: 'kraft', schrank: ['A314-5'], titel: 'Kräfte in Konstruktionen', frage: 'Welcher Stab wird gezogen, welcher gedrückt?',
    schritte: ['Der Ausleger trägt ein Schild. Überlege, welcher Stab zieht und welcher drückt.', 'Zeichne den Kräfteplan: Stelle beide Pfeile so ein, dass die Diagonale im roten Ring endet.', 'Lies die beiden Kraftmesser ab, rechne in Newton um und vergleiche.', 'Baue die Brücke und die Werbetafel. Welche Rolle spielt der Winkel?'], start: platz('statik', zu('A314', 1.55, 4.25)) },
  { id: 'fadenpendel', gruppe: 'schwing', schrank: MECH, titel: 'Fadenpendel', frage: 'Wovon hängt die Schwingungsdauer ab: Länge, Masse oder Auslenkung?',
    schritte: ['Lenke aus, lasse los und stoppe zehn volle Schwingungen.', 'Verändere immer nur eine Größe und trage ein.', 'Vierfache Länge: Was passiert mit der Zeit?', 'Berechne aus Länge und Schwingungsdauer die Fallbeschleunigung g.'], start: kraefte(kr('Fadenpendel')) },
  { id: 'federpendel', gruppe: 'schwing', schrank: MECH, titel: 'Federpendel', frage: 'Schwingt eine schwere Last langsamer?',
    schritte: ['Drücke „Auslenken und loslassen“ und starte die Stoppuhr.', 'Miss zehn Schwingungen und teile durch zehn.', 'Verändere die Masse und vergleiche T² mit m. Der Teller zählt mit.'], start: kraefte(kr('Schraubenfeder'), G => { G.fd = 0; G.m3 = 50; }) },
  { id: 'auftrieb', gruppe: 'schwing', schrank: MECH, titel: 'Auftrieb nach Archimedes', frage: 'Warum wird ein Stein unter Wasser leichter?',
    schritte: ['Lies die Kraft in der Luft ab.', 'Tauche den Körper schrittweise ein. Das verdrängte Wasser läuft in den kleinen Messzylinder.', 'Vergleiche die fehlende Kraft mit der Gewichtskraft dieses Wassers. 1 ml Wasser wiegt 1 g.', 'Nimm den anderen Körper: gleiche Größe, andere Masse. Was ändert sich am Auftrieb?'], start: kraefte(kr('Auftrieb')) },

  { id: 'kletterseil', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Sich selbst an die Decke ziehen', frage: 'Wie stark muss man sein, um sich selbst hochzuziehen?',
    schritte: ['Halte „Ziehen“ gedrückt und lies die Kraft am Kraftmesser im Seil ab.', 'Hänge weitere Rollen ein. Wie viele Seilstücke tragen jetzt?', 'Vergleiche: Du ziehst selbst, oder die Winde am Boden zieht. Woher kommt der Unterschied?'], start: platz('kletterseil', () => app.kletterseil.geheHin()) },
  { id: 'wasserwurf', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Wurfparabel aus Wasser', frage: 'Trifft ein Wasserstrahl alle vier Stabenden zugleich?',
    schritte: ['Drehe den Hahn auf und suche das Tempo, bei dem der Strahl alle vier orangen Spitzen trifft.', 'Miss die Stablängen. In welchem Verhältnis stehen sie?', 'Stelle die Leiste schräg nach oben. Trifft der Strahl immer noch?'], start: platz('wasserwurf', () => app.wasserwurf.geheHin()) },
  { id: 'riesenpendel', gruppe: 'gross', raum: 'A314', schrank: [...MECH, 'A315-3'], titel: 'Riesenpendel', frage: 'Schwingt eine schwere Kugel schneller als eine leichte?',
    schritte: ['Lass die Kugel los und stoppe fünf volle Schwingungen. Trage den Messwert ein.', 'Wechsle die Kugel und miss noch einmal. Verändere sonst nichts.', 'Kürze den Faden auf ein Viertel. Was passiert mit der Schwingungsdauer?', 'Mutprobe: Wähle den Blick „vor deiner Nase“, lass los und bleib stehen.'], start: platz('riesenpendel', () => app.riesenpendel.geheHin()) },
  { id: 'wurf', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Wurfgerät: Triffst du die Höhe?', frage: 'Wie hoch fliegt die Kugel, wenn du nur weißt, wie weit sie fliegt?',
    schritte: ['Schieße dreimal waagerecht und lies jede Schussweite in der Lupe ab.', 'Berechne aus Abschusshöhe und mittlerer Weite die Geschwindigkeit.', 'Stelle das Rohr auf 90° und berechne, wie hoch die Kugel steigt. Stelle den Höhenschieber ein.', 'Stelle die Unterseite des Deckels auf dieselbe Höhe und schieße. Hörst du ein Klack, oder kehrt die Kugel knapp darunter um?', 'Schau dir den höchsten Punkt in der Nahaufnahme an.'], start: platz('wurf', () => app.wurf.geheHin()) },
  { id: 'wasserrakete', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Wasserrakete am Faden', frage: 'Wie viel Wasser braucht die Rakete für den schnellsten Flug?',
    schritte: ['Fülle 100 ml Wasser ein, pumpe auf etwa 1 bar und löse aus.', 'Verändere nur die Wassermenge. Ab wann kommt die Rakete bis nach hinten?', 'Suche die Füllung mit der kürzesten Flugzeit.', 'Was passiert ganz ohne Wasser und was mit einer vollen Flasche?'], start: platz('wasserrakete', () => app.wasserrakete.geheHin()) },
  { id: 'seil', gruppe: 'gross', raum: 'A314', schrank: ['A315-4'], titel: 'Kräfteparallelogramm am Seil', frage: 'Welche Kraft hält die Schnur über dem Mittelgang aus?',
    schritte: ['Hänge ein Gewicht an den Knoten und lege den Winkelmesser links an die Schnur. Drehe ihn, bis die Kante anliegt.', 'Lies am Faden den Winkel zur Senkrechten ab. Miss dann auch rechts.', 'Zeichne den Kräfteplan und bestimme beide Kräfte in der Schnur.', 'Lüfte das Papier an den Kraftmessern und vergleiche.', 'Spanne die Schnur straffer. Was passiert mit der Kraft?'], start: platz('seil', () => app.seil.geheHin()) },
  { id: 'fallrad', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Maxwellsches Rad', frage: 'Warum fällt das Rad so langsam und kommt fast wieder oben an?',
    schritte: ['Lass das Rad los und beobachte es über mehrere Umkehrungen.', 'Stoppe die Zeit für den Weg nach unten und berechne die Beschleunigung.', 'Beobachte den Kraftmesser: Was zeigt er in Ruhe, beim Sinken, beim Umkehren und beim Steigen?'], start: platz('fallrad', () => { const T = app.fallrad.stamm; geheZu('A314', T.x, T.z); }) },
  { id: 'segnerrad', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Segnersches Wasserrad', frage: 'Was dreht das Rad, wenn das Wasser doch einfach nur herausläuft?',
    schritte: ['Fülle den Zylinder und öffne die Rohre. In welche Richtung dreht er sich?', 'Stoppe zehn Umdrehungen bei vollem und bei halb vollem Zylinder.', 'Drehe jede zweite Düse um. Was passiert jetzt?'], start: platz('segnerrad', () => { const T = app.segnerrad.stamm; geheZu('A314', T.x, T.z); }) },
  { id: 'hubschrauber', gruppe: 'gross', raum: 'A314', schrank: SEIL, titel: 'Hubschrauber fliegen', frage: 'Schaffst du eine Landung auf einem anderen Tisch?',
    schritte: ['Starte die Rotoren und steige mit dem linken Knüppel oder mit W.', 'Fliege und lenke mit dem rechten Knüppel oder mit den Pfeiltasten.', 'Suche das Blatt mit dem H und lande darauf.'], start: platz('hubschrauber', () => { const T = app.hubschrauber.stamm; geheZu('A314', T.x, T.z); }) },
  { id: 'springkugel', gruppe: 'kraft', schrank: REIB, titel: 'Ortsfaktor aus Klicks', frage: 'Wie bekommt man g, wenn man eine Kugel nur springen hört?',
    schritte: ['Lass die Kugel aus 30 cm Höhe fallen und nimm den Ton auf.', 'Miss den Abstand zwischen dem ersten und dem zweiten Klick, danach zwischen dem zweiten und dem dritten.', 'Berechne daraus die erste Sprunghöhe und den Ortsfaktor g.', 'Prüfe die Sprunghöhe in der Zeitlupe am Maßstab.'], start: platz('springkugel', zu('A314', 6.56, 4.35)) },
  { id: 'kraefteebene', gruppe: 'reib', schrank: REIB, titel: 'Kräfteparallelogramm an der schiefen Ebene', frage: 'Welche Kraft hält den Wagen, und wie stark drückt er auf das Brett?',
    schritte: ['Hänge so viel Gewicht an den Faden, dass der Wagen stehen bleibt.', 'Zeichne die beiden Pfeile so lang, dass ihre Diagonale die Gewichtskraft ergibt.', 'Prüfe beide Längen: mit dem Gewicht am Faden und mit dem Kraftmesser senkrecht zur Ebene.', 'Wiederhole das bei zwei anderen Winkeln.'], start: ebene(0) },
  { id: 'balkenwaage', gruppe: 'kraft', schrank: ['A315-3'], titel: 'Wiegen mit der Balkenwaage', frage: 'Aus welchem Material ist der Körper?',
    schritte: ['Stelle die leere Waage mit der Stellmutter auf null.', 'Lege einen Körper auf und wiege ihn mit dem Gewichtssatz aus, vom größten Gewicht zum kleinsten.', 'Berechne aus den Maßen sein Volumen und daraus die Dichte.', 'Bestimme das Material. Prüfe es mit einem zweiten Körper.'], start: platz('balkenwaage', zu('A314', 2.86, 3.1), G => { G.raeumeAb(); G.art = 0; }) },
  { id: 'doppelwaegung', gruppe: 'kraft', schrank: ['A315-3'], titel: 'Richtig wiegen mit einer falschen Waage', frage: 'Wie findet man die Masse, wenn die Arme verschieden lang sind?',
    schritte: ['Stelle die leere Waage auf null.', 'Wiege einen Körper auf der linken Schale und trage das Ergebnis ein.', 'Vertausche die Seiten und wiege noch einmal.', 'Leite aus dem Hebelgesetz her, wie aus beiden Werten die richtige Masse folgt.'], start: platz('balkenwaage', zu('A314', 2.86, 3.1), G => { G.raeumeAb(); G.art = 1; }) },
  { id: 'haftwinkel', gruppe: 'reib', schrank: REIB, titel: 'Haftreibungszahl aus dem Winkel', frage: 'Ab welcher Neigung rutscht der Klotz?',
    schritte: ['Hebe das Brett langsam an, bis der Klotz rutscht, und lies den Winkel ab.', 'Miss dreimal und bilde den Mittelwert. Sein Tangens ist die Haftreibungszahl.', 'Lege Gewichte auf und wiederhole. Ändert sich der Winkel?', 'Stelle das Brett flacher und suche mit Antippen den Winkel für gleichmäßiges Gleiten.'], start: ebene(1) },
  { id: 'zugkraft', gruppe: 'reib', schrank: REIB, titel: 'Haft- und Gleitreibung am Kraftmesser', frage: 'Wie viel Kraft braucht man zum Losziehen und wie viel zum Weiterziehen?',
    schritte: ['Ziehe langsam und merke dir die größte Kraft kurz vor dem Losrutschen.', 'Trage die Kraft beim Gleiten ein.', 'Teile beide durch die Gewichtskraft des Klotzes.', 'Vergleiche Holz, Schleifpapier und Glas.'], start: ebene(2) },
  { id: 'bandschleifer', gruppe: 'reib', schrank: REIB, titel: 'Reibung auf dem Bandschleifer', frage: 'Bremst ein schnelleres Band den Klotz stärker?',
    schritte: ['Setze den Gehörschutz auf und schalte das Band ein.', 'Ändere nur das Tempo des Bands und trage jedes Mal die Kraft ein.', 'Stelle den Klotz auf eine kleinere Seite und miss noch einmal.', 'Lege Gewichte auf. Zeichne F über m und bestimme die Gleitreibungszahl.'], start: platz('bandschleifer', zu('A314', 5.25, 4.35)) },
  { id: 'handyebene', gruppe: 'handy', schrank: REIB, titel: 'Handy auf der schiefen Ebene', frage: 'Was misst ein Beschleunigungssensor auf einem rollenden Wagen?',
    schritte: ['Nimm eine Fahrt mit dem Sensor „ohne g“ auf und bilde den Mittelwert über das ruhige Stück.', 'Vergleiche ihn mit g mal Sinus des Neigungswinkels. Die Stützen stehen 1 m auseinander.', 'Wiederhole das mit anderen Höhen und mit mehr Masse.', 'Schalte auf „mit g“ um. Erkläre, warum der Sensor vor dem Start mehr anzeigt als beim Rollen.'], start: hbahn(0, { mitg: 0 }) },
  { id: 'handystoss', gruppe: 'handy', schrank: REIB, titel: 'Stoß mit dem Handy', frage: 'Warum ist ein weicher Aufprall weniger gefährlich, obwohl sich das Tempo gleich stark ändert?',
    schritte: ['Lass den Wagen gegen die Schraubenfeder fahren.', 'Setze die Marken vor und hinter die Spitze und lies Dauer, größte Beschleunigung und Fläche ab.', 'Nimm die harte Feder und vergleiche alle drei Werte.', 'Wiederhole es mit Schaumstoff. Was bedeutet die kleinere Fläche?'], start: hbahn(1) },
  { id: 'handyfeder', gruppe: 'handy', schrank: REIB, titel: 'Schwingender Wagen mit Handy', frage: 'Kann man eine Masse bestimmen, indem man sie schwingen lässt?',
    schritte: ['Nimm eine Schwingung auf und miss die Zeit für fünf volle Schwingungen.', 'Lege Massestücke dazu und miss noch einmal.', 'Ändere die Auslenkung. Ändert sich die Schwingungsdauer?', 'Berechne aus Federhärte und Schwingungsdauer die Masse des Wagens. Beide Federn wirken zusammen.'], start: hbahn(2) },
  { id: 'handymagnet', gruppe: 'handy', schrank: REIB, titel: 'Magnetisches Lineal', frage: 'Wie misst ein Handy, wo der Wagen gerade ist?',
    schritte: ['Lass den Wagen an den sechs Magneten vorbeifahren.', 'Lies die Zeit jeder Spitze ab und trage sie der Reihe nach ein.', 'Bestimme aus der Steigung im s-t-Diagramm die Geschwindigkeit.', 'Hebe das linke Ende an und wiederhole. Woran erkennst du die Beschleunigung?'], start: hbahn(3) },
  { id: 'handypendel', gruppe: 'handy', schrank: REIB, titel: 'Handy als Pendel', frage: 'Wie genau bekommt man g mit einem Handy und einem Faden?',
    schritte: ['Nimm die Schwingung auf und miss die Zeit für möglichst viele Schwingungen.', 'Berechne g aus Fadenlänge und Schwingungsdauer.', 'Miss drei weitere Fadenlängen und zeichne T² über der Länge.', 'Vergleiche eine kleine mit einer großen Auslenkung.'], start: platz('handypendel', zu('A314', 5.25, 1.95)) },
  { id: 'handyteller', gruppe: 'handy', schrank: REIB, titel: 'Zentripetalbeschleunigung', frage: 'Wie stark wächst die Beschleunigung, wenn sich der Teller doppelt so schnell dreht?',
    schritte: ['Drehe den Teller an und lass ihn auslaufen. Das Handy zeichnet viele Wertepaare auf.', 'Lies zwei Punkte ab, bei denen sich ω verdoppelt.', 'Trage a über ω² auf und bestimme die Steigung.', 'Vergleiche sie mit dem eingestellten Abstand. Wo im Handy sitzt der Sensor?'], start: platz('handyteller', zu('A314', 6.56, 1.95)) },
  { id: 'dampfmaschine', gruppe: 'gross', raum: 'A314', schrank: REIB, titel: 'Dampfmaschine', frage: 'Wie viel von der Wärme des Brennstoffs wird zu Hubarbeit?',
    schritte: ['Fülle 250 ml Wasser ein und heize mit drei Tabletten, bis das Manometer 1 bar zeigt.', 'Öffne das Dampfventil und wirf das Schwungrad an.', 'Hebe eine Last 40 cm hoch, stoppe die Zeit und berechne die Leistung.', 'Vergleiche mit der Wärme, die die Tabletten in jeder Sekunde abgeben.'], start: platz('dampfmaschine', zu('A314', 2.86, 5.4)) },
  { id: 'prandtl', gruppe: 'gross', raum: 'A313', titel: 'Drehstuhl nach Prandtl', frage: 'Warum dreht man sich schneller, wenn man die Arme anzieht?', start: platz('prandtl', () => stehe(14.2, 5.37, 0, -.42)) },
  { id: 'brachistochrone', gruppe: 'gross', raum: 'A313', titel: 'Wettrennen der Kugeln', frage: 'Ist der kürzeste Weg auch der schnellste?', start: direkt('brachistochrone', () => stehe(9.75, 2.1, 0, -.1)) },
  { id: 'gaerballon', gruppe: 'gross', raum: 'A313', titel: 'Warme Luft braucht Platz', frage: 'Warum blubbert es, wenn man den Draht im Gärballon heizt?',
    schritte: ['Schalte das Netzgerät ein und beobachte das Wasser im Steigrohr.', 'Fange die Luftblasen im Zylinder auf, bis keine mehr kommen.', 'Schalte aus und warte, bis der Ballon wieder kalt ist. Wie hoch steigt das Wasser?', 'Trage Luftmenge und Steighöhe ein. Berechne daraus, wie viele Liter der Ballon fasst.', 'Lüfte das Rohr und lege statt des Stroms die Hände auf.'], start: platz('gaerballon', () => app.gaerballon.geheHin()) },
  { id: 'vakuum', gruppe: 'gross', raum: 'A313', titel: 'Vakuum und Magdeburger Halbkugeln', frage: 'Was macht der Luftdruck mit uns?', start: direkt('vakuum', () => stehe(13.93, 5.62, PI / 2, -.63)) },
  { id: 'drehscheibe', gruppe: 'gross', raum: 'A315', titel: 'Drehscheibe', frage: 'Welche Kraft hält einen auf der Kreisbahn?', start: async () => { const D = app.drehscheibe; geheZu(D.raum || 'A315', D.T?.x ?? D.x, D.T?.z ?? D.z); app.drehplatz.oeffne(); return D; } },
  { id: 'motor', gruppe: 'gross', raum: 'A314', titel: 'Motor von Hand kurbeln', frage: 'Wie viel Leistung schafft dein Arm?', start: async () => { geheZu('A314', 5.25, 3.15); app.steuerung.aktiv = true; app.motor.hole(); return offen(app.motor); } },
  { id: 'seilpult', gruppe: 'pult', raum: 'A314', schrank: ['A315-4'], titel: 'Kräfteparallelogramm am Pult', frage: 'Wie groß ist die Kraft in jeder Schnur?',
    schritte: ['Hänge ein Gewicht an den Knoten und lege den Winkelmesser links an die Schnur. Drehe ihn, bis die Kante anliegt.', 'Lies am Faden den Winkel zur Senkrechten ab. Miss dann auch rechts.', 'Zeichne den Kräfteplan und bestimme beide Kräfte in der Schnur.', 'Lüfte das Papier an den Kraftmessern und vergleiche.', 'Spanne die Schnur straffer. Was passiert mit der Kraft?'], start: platz('seilpult', () => app.seilpult.geheHin()) },
  { id: 'flaschenzugpult', gruppe: 'pult', raum: 'A314', schrank: ['A315-4'], titel: 'Flaschenzug am Pult', frage: 'Wie hebt man 5 kg, ohne sich anzustrengen?',
    schritte: ['Beginne mit einer Rolle und lies die Kraft am Kraftmesser ab.', 'Nimm zwei, drei und vier Rollen. Zähle jedes Mal die tragenden Seilstücke.', 'Ziehe 40 cm Seil und miss am Maßstab, wie weit die Last steigt.', 'Berechne Kraft mal Seilweg und Gewichtskraft mal Hubhöhe.'], start: platz('flaschenzugpult', () => app.flaschenzugpult.geheHin()) },
  { id: 'raketepult', gruppe: 'pult', raum: 'A314', schrank: SEIL, titel: 'Wasserrakete vom Pult aus', frage: 'Fliegt die Rakete vom Pult bis an die Rückwand?',
    schritte: ['Fülle 100 ml Wasser ein, pumpe auf etwa 1 bar und löse aus.', 'Verändere nur die Wassermenge. Ab wann kommt die Rakete bis nach hinten?', 'Suche zu 200 ml Wasser den kleinsten Druck, der gerade reicht.'], start: platz('raketepult', () => app.raketepult.geheHin()) },

  { id: 'wimshurst', gruppe: 'feld', raum: 'A313', titel: 'Wimshurst-Maschine', frage: 'Wie macht man Blitze mit der Hand?', start: platz('wimshurst', samml) },
  { id: 'bandgenerator', gruppe: 'feld', raum: 'A313', titel: 'Bandgenerator', frage: 'Warum stehen die Haare zu Berge?', start: platz('bandgenerator', samml) },
  { id: 'ladung', gruppe: 'feld', raum: 'A313', titel: 'Ladung messen', frage: 'Wie viel Ladung passt auf einen Löffel?', start: platz('ladung', samml) },
  { id: 'coulomb', gruppe: 'feld', raum: 'A313', titel: 'Coulomb-Kraft', frage: 'Wie schnell nimmt die Kraft mit dem Abstand ab?', start: platz('coulomb', () => geheZu('A313', app.coulomb.stamm.x, app.coulomb.stamm.z)) },
  { id: 'millikan', gruppe: 'feld', raum: 'A313', titel: 'Millikan-Versuch', frage: 'Gibt es eine kleinste Ladung?', start: platz('millikan', () => geheZu('A313', app.millikan.stamm.x, app.millikan.stamm.z)) },
  { id: 'kondensator', gruppe: 'e4', raum: 'A314', schrank: ['A314-5'], titel: '4.2 Kondensator laden und entladen', frage: 'Wie verändert sich die Spannung mit der Zeit?', start: startKondensator },
  { id: 'schwingkreis', gruppe: 'feld', raum: 'A313', titel: 'Elektrischer Schwingkreis', frage: 'Kann Strom hin und her pendeln?', start: platz('schwingkreis', samml) },
  { id: 'tesla', gruppe: 'feld', raum: 'A313', titel: 'Tesla-Transformator', frage: 'Wie leuchtet eine Röhre ohne Kabel?', start: platz('tesla', samml) },
  { id: 'eschke', gruppe: 'feld', raum: 'A314', titel: 'Elektromotor aus dem Bausatz', frage: 'Was bringt einen Motor zum Drehen?', start: platz('eschke', () => { const T = app.eschke.stamm || tisch('A314', 6.56, 3.15); geheZu('A314', T.x, T.z); }) },
  { id: 'roehre', gruppe: 'feld', raum: 'A313', titel: 'Elektronenstrahlröhre', frage: 'Wie lenkt man Elektronen ab?', start: async () => { const T = app.roehre.T; geheZu(T.raum, T.x, T.z); app.geraeteplatz.oeffne(app.roehre); return app.roehre; } },
  { id: 'fadenstrahl', gruppe: 'feld', raum: 'A316', titel: 'Fadenstrahlrohr: e/m bestimmen', frage: 'Wie wiegt man etwas so Kleines wie ein Elektron?', start: platz('fadenstrahl', () => geheZu('A316', 6.56, 22.55)) },

  { id: 'kanal', gruppe: 'quant', raum: 'A315', titel: 'Wellenkanal', frage: 'Wie schnell läuft eine Wasserwelle?', start: startKanal },
  { id: 'hallwachs', gruppe: 'quant', raum: 'A315', titel: 'Hallwachs-Versuch', frage: 'Kann Licht Elektronen herausschlagen?', start: platz('hallwachs', () => geheZu('A315', 5.42, 13.74)) },
  { id: 'led', gruppe: 'quant', raum: 'A316', titel: 'h-Bestimmung mit LEDs', frage: 'Wie viel Energie hat ein Photon?', start: platz('led', () => stehe(1.54, 23.27, 0, -.8)) },
  { id: 'hanlage', gruppe: 'quant', raum: 'A313', titel: 'Photoeffekt im schwarzen Kasten', frage: 'Wie viel Energie bringt ein Lichtteilchen mit?',
    schritte: ['Nimm den Deckel ab, schalte die Lampe ein und verfolge das Licht bis zur Fotozelle. Setze den Deckel danach wieder auf.', 'Stelle die Fotozelle auf eine Spektrallinie.', 'Schließe das Fenster und erhöhe die Gegenspannung, bis gerade kein Strom mehr fließt. Trage ein.', 'Wiederhole das für alle fünf Farben.', 'Zeichne die Ausgleichsgerade ein und bestimme aus ihrer Steigung die Planck-Konstante.'], start: platz('hanlage', () => geheZu('A313', app.hanlage.stamm.x, app.hanlage.stamm.z)) },
  { id: 'franckhertz', gruppe: 'quant', raum: 'A316', titel: 'Franck-Hertz-Versuch', frage: 'Nehmen Atome jede Energie an?', start: platz('franckhertz', () => stehe(2.87, 23.33, 0, -.7)) },
];
// Elektronikkoffer: alle Versuche stehen in elektrikversuche.js, aufgebaut wird immer am Tisch bei der Tür
const kofferversuch = id => platz('elektrik', zu('A314', 6.56, 3.15), G => { if (G.v.id !== id) G.wechsle(id); });
VERSUCHE.push(...ELEKTRIK.map(v => ({ id: v.id, gruppe: 'e' + v.kap, schrank: ['A314-5'], titel: v.id === 'birne' ? v.titel : `${v.nr} ${v.titel}`, frage: v.frage, schritte: v.schritte, start: kofferversuch(v.id) })));
// Optikkästen: optikversuche.js, aufgebaut am Tisch hinten links, vom Lehrerplatz aus gesehen
const optikversuch = id => platz('optik', zu('A314', 1.55, 1.95), G => { if (G.v.id !== id) G.wechsle(id); });
VERSUCHE.push(...OPTIK.map(v => ({ id: v.id, gruppe: 'o' + v.kap, schrank: v.art === 'tisch' ? ['A314-7'] : ['A314-7', 'A314-6'], titel: `${v.nr} ${v.titel}`, frage: v.frage, schritte: v.schritte, start: optikversuch(v.id) })));
for (const e of VERSUCHE) e.raum ||= GRUPPEN[e.gruppe][1];
export const versuchZu = id => VERSUCHE.find(e => e.id === id);

async function startKondensator() {
  app.elektrik.koffer = null; { const T = tisch('A314', 6.56, 3.15), K = lehr.teile.filter(t => t.modell === 'koffer'); if (!app.kondensator.t.draussen) raeumeTisch(app, T, app.kondensator.t, K); }
  let K = lehr.teile.find(t => t.modell === 'koffer' && t.draussen && t.raum === 'A314' && t.ort?.rt), T = K?.ort.rt; if (!K) { K = lehr.teile.find(t => t.modell === 'koffer' && !t.draussen && !t.fort); T = tisch('A314', 6.56, 3.15); if (!K || !T) return null; geheZu('A314', T.x, T.z); const c = Math.cos(T.w), s = Math.sin(T.w); await lehr.stelleHin(K, { raum: 'A314', x: T.x - .32 * c, z: T.z + .32 * s, y: T.y + T.flaechen[0].h1 + .002, g: T.w, rt: T }); }
  geheZu('A314', T.x, T.z); app.steuerung.aktiv = true; if (app.kondensator.t.draussen) app.kondensator.hole(); else app.kondensator.baueAuf(K); return offen(app.kondensator);
}
async function startKanal() {
  const k = app.kanal; if (!k.steht) { stehe(5.2, 12.4, 0, -.2); const geht = () => k.baueAuf(null, { danach: () => {} }); let ok = geht(); for (const V of app.aufbauten.filter(V => V.steht && V.t.raum === 'A315').sort((a, b) => a.seit - b.seit)) { if (ok) break; V.abbauen(); app.melde(`${V.kurz}: abgebaut, der Wellenkanal braucht den Platz.`, 4500); await schlaf(450); ok = geht(); } if (!ok) { app.melde('Für den Wellenkanal ist gerade kein Platz auf den Labortischen.', 4000); return null; } for (let i = 0; i < 160 && !k.steht; i++) await schlaf(50); if (!k.steht) return null; }
  geheZu(k.raum, k.T.x, k.T.z); app.wellenplatz.oeffne(); return k;
}

// ---------------------------------------------------------------- Starten
export async function starte(id) {
  const e = versuchZu(id); if (!e) return; if (app.escape?.laeuft || app.tour?.laeuft) { app.melde('Beende zuerst die Tour oder den Escape-Room.'); return; }
  app.begruessung?.beende?.(); app.ohneFang = true; for (const p of ['messplatz', 'geraeteplatz', 'wellenplatz', 'drehplatz', 'tafelplatz']) if (app[p]?.offen) app[p].schliesse(); if (lehr.hand) lehr.legeZurueck(); jetzt = null; app.steuerung.aktiv = true; app.steuerung.setzePause(false);
  try { const da = await e.start(); jetzt = da ? { e, da } : null; if (!da && !app.messplatz.offen && !app.geraeteplatz.offen) { app.ohneFang = false; app.weiter(); } } catch (f) { console.error(f); app.melde('Der Versuch ließ sich nicht aufbauen.'); } finally { app.ohneFang = false; }
  male(); app.unruhe(1500);
}

// ---------------------------------------------------------------- Auftrag im Bedienfeld
const el = (art, o = {}, ...kinder) => { const n = Object.assign(document.createElement(art), o); n.append(...kinder); return n; };
let gemalt = null;
function male() {
  const w = jetzt?.da.v?.id; if (w && w !== jetzt.e.id) jetzt.e = versuchZu(w) || jetzt.e; // im Bedienfeld gewechselt
  const passt = jetzt?.e.schritte && (app.messplatz.versuch === jetzt.da || app.geraeteplatz.geraet === jetzt.da) && (jetzt.e.passt?.() ?? (jetzt.art === undefined || jetzt.da.art === jetzt.art)), stand = passt ? jetzt.e.id : ''; if (jetzt && jetzt.art === undefined && ['kraft', 'schwing', 'luft'].includes(jetzt.e.gruppe)) jetzt.art = jetzt.da.art;
  if (stand === gemalt) return; gemalt = stand;
  for (const id of ['#platz', '#geraet']) {
    let s = $(id + ' .aufgabe'); if (!s) { s = el('section', { className: 'aufgabe' }); $(id + ' header').after(s); } s.hidden = !stand; if (!stand) continue; const e = jetzt.e;
    s.replaceChildren(el('h3', { textContent: e.titel }), el('p', { textContent: e.frage }), el('ol', {}, ...e.schritte.map(t => el('li', { textContent: t }))), el('div', {}, el('button', { textContent: 'Andere Versuche', onclick: () => zeige() }), el('button', { textContent: 'Auftrag ausblenden', onclick: () => { jetzt = null; male(); } })));
  }
}
export const schritt = () => { if (jetzt || gemalt) male(); };
export const auftrag = G => gemalt && jetzt?.da === G ? jetzt.e.id : ''; // Kennung der Aufgabe, die gerade zu diesem Aufbau gehört

// ---------------------------------------------------------------- Liste: oben Bereiche und Suche, darunter die Karten nach Kapiteln
let bereich = 'mechanik';
function karte(e) { return el('button', { className: 'versuch', onclick: () => { app.ohneFang = true; $('#versuche').close(); starte(e.id); } }, el('b', { textContent: e.titel }), el('span', { textContent: e.frage }), el('small', { textContent: e.raum })); }
const karten = liste => Object.entries(GRUPPEN).flatMap(([g, [titel]]) => { const l = liste.filter(e => e.gruppe === g); return l.length ? [el('h3', { textContent: titel }), el('div', {}, ...l.map(karte))] : []; });
const glatt = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), findet = (e, worte) => { const t = glatt([e.titel, e.frage, GRUPPEN[e.gruppe][0], BEREICHE[GRUPPEN[e.gruppe][2]], e.raum].join(' ')); return worte.every(w => t.includes(w)); };
export function zeige(schrank = null) { // schrank: Kennung wie A314-4, zeigt zuerst, was dort Material hat
  const D = $('#versuche'), mein = schrank && VERSUCHE.filter(e => e.schrank?.includes(schrank)), nur = mein?.length ? mein : null, L = $('#versuche .liste'), F = $('#versuche .filter'), suche = $('#versuche input'); $('#versuche h2').textContent = nur ? 'Schülerversuche aus diesem Schrank' : 'Versuche';
  const ordne = () => {
    const worte = glatt(suche.value).split(/\s+/).filter(Boolean), l = worte.length ? (nur || VERSUCHE).filter(e => findet(e, worte)) : nur || VERSUCHE.filter(e => GRUPPEN[e.gruppe][2] === bereich);
    for (const b of F.children) b.setAttribute('aria-pressed', !worte.length && b.value === bereich); F.hidden = !!nur;
    L.replaceChildren(...karten(l), ...l.length ? [] : [el('p', { textContent: 'Dazu gibt es keinen Versuch. Probiere ein anderes Wort.' })], ...nur ? [el('button', { className: 'alle', textContent: 'Alle Versuche im Rundgang zeigen', onclick: () => { D.close(); app.ohneFang = false; zeige(); } })] : []); D.scrollTop = 0;
  };
  F.replaceChildren(...Object.entries(BEREICHE).map(([k, t]) => el('button', { value: k, textContent: t, onclick: () => { suche.value = ''; bereich = k; ordne(); } }))); suche.value = ''; suche.oninput = ordne; ordne(); if (!D.open) app.zeige(D);
}
export const hatVersuche = z => { const id = z?.schrank?.plan.id; return !!id && VERSUCHE.some(e => e.schrank?.includes(id)); };
export const ausAdresse = () => { const m = location.hash.match(/^#\/?versuch\/([a-z][a-z0-9-]*)$/i); return m && versuchZu(m[1].toLowerCase()) ? m[1].toLowerCase() : null; };
export const listeAusAdresse = () => /^#\/?versuche$/i.test(location.hash);
export function richteVersuchslisteEin(a) { app = a; app.versuchsliste = { zeige, starte, schritt, hatVersuche, versuchZu, VERSUCHE }; }
