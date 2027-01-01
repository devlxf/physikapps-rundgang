// Selbstfahrende Laborwagen (PHYWE 11061.00, Schrank A314-4, Fach 14) im Mittelgang von A314 oder im Flur davor. Neben dem Maßband am Boden
// fährt ein Wagen oder es fahren zwei. Man misst Zeit und Ort, Tabelle und t-s-Diagramm wachsen dabei an der Tafel mit.
// Abgelesen wird am roten Zeiger in der Wagenmitte. Die Uhr läuft ab t = 0, ein Wagen mit Startzeit wartet so lange.
// Laut Anleitung ist die kleinste Geschwindigkeit je nach Wagen 2 bis 16 cm/s, das Getriebe ändert sie mindestens im
// Verhältnis 3 : 1. Der Bereich bis 0,6 m/s ist danach angenommen, ebenso dass beide Wagen ihr Tempo genau halten.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, schrift, strich, seiten, reihe } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, zahl } from './versuchsaufbau.js';
import { Bodenplatz } from './bodenplatz.js';
import { motorwagen, wagenrad, wagenschalter, WG } from './mechanikteile.js';
import { Livetafel } from './livetafel.js';
import { messblatt, achslaenge, teilung, komma, ZEILEN } from './messblatt.js';
import { tafeln } from './tafel.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, abs, max, min, round, floor, sign } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_laborwagen.mjs benutzt)
export const LANG = 6, RAND = .2;                                 // Länge des Maßbands, so weit darf ein Wagen darüber hinaus
// w: { v, s0, t0 } in m/s, m und s. Bis t0 steht der Wagen bei s0
export const ortBei = (w, t) => t <= w.t0 ? w.s0 : w.s0 + w.v * (t - w.t0);
export const ende = w => w.v ? w.t0 + ((w.v > 0 ? LANG + RAND : -RAND) - w.s0) / w.v : Infinity; // dann ist das Band zu Ende
// Erster Zeitpunkt, zu dem beide Wagen an derselben Stelle sind. Starten sie nebeneinander, zählt erst das nächste Treffen.
// Null, wenn es auf dem Band keines gibt
export function treffpunkt(a, b) {
  const halt = min(ende(a), ende(b), 1e6), zeiten = [0, min(a.t0, b.t0), max(a.t0, b.t0), halt], d = t => ortBei(a, t) - ortBei(b, t); let getrennt = abs(d(0)) > 1e-9;
  for (let i = 0; i < 3; i++) { const t1 = zeiten[i], t2 = min(zeiten[i + 1], halt); if (t2 <= t1) continue; const d1 = d(t1), d2 = d(t2); if (getrennt && (abs(d2) < 1e-9 || d1 * d2 < 0)) { const t = t1 + (t2 - t1) * d1 / (d1 - d2); return { t, s: ortBei(a, t) }; } getrennt ||= abs(d2) > 1e-9; }
  return null;
}
export const stimmt = (a, b) => abs(a.v - b.v) < 1e-9 && abs(ortBei(a, 99) - ortBei(b, 99)) < 1e-9 && abs(a.s0 - b.s0) < 1e-9 && a.t0 === b.t0; // fahren die ganze Zeit nebeneinander
export const takt = (dauer, mehr = 0) => [1, 2, 5, 10, 20].find(d => dauer / d <= ZEILEN - 1 - mehr + 1e-9) || 20;   // so passen alle Messwerte in die Tabelle, mehr: weitere Zeilen, etwa für den Treffpunkt
// Gesetz s(t) als Text für die Kreideschrift
const glied = (x, n = 2) => (x < 0 ? '– ' : '+ ') + komma(abs(x), n);
export const gesetz = w => { const z = w.t0 ? `(t – ${komma(w.t0, 1)})` : 't'; return w.v ? komma(w.v) + ' · ' + z + (w.s0 ? ' ' + glied(w.s0) : '') : komma(w.s0); };
export const gerade = w => [w.v, w.s0 - w.v * w.t0];                // Steigung und Achsenabschnitt der Geraden nach dem Start
// Rechnung an der Tafel, Schritt für Schritt wie im Heft: Gesetze, gleichsetzen, nach t auflösen, einsetzen, Probe
export function rechnung(a, b) {
  const T = treffpunkt(a, b), Z = [['gelb', 's_A(t) = ' + gesetz(a)], ['gruen', 's_B(t) = ' + gesetz(b)]]; if (!T) return { T, Z: [...Z, ['weiss', 'Auf dem Band treffen sie sich nicht.']] };
  const wartet = [a, b].findIndex(w => T.t < w.t0 - 1e-9), [x, y] = wartet === 0 ? [b, a] : [a, b], [N, M] = wartet === 0 ? ['B', 'A'] : ['A', 'B'];
  if (wartet >= 0) Z.push(['weiss', `Wagen ${M} steht noch: s_${M} = ${komma(y.s0)}`], ['weiss', `${gesetz(x)} = ${komma(y.s0)}`]);
  else { const [m1, q1] = gerade(a), [m2, q2] = gerade(b), m = m1 - m2, q = q2 - q1; Z.push(['weiss', `${gesetz(a)} = ${gesetz(b)}`], ['weiss', `${komma(m)} · t = ${komma(q)}`]); }
  Z.push(['rot', `t_T = ${komma(T.t)}`], ['rot', `s_T = s_${N}(${komma(T.t)}) = ${komma(T.s)}`], ['blau', `Probe: s_${M}(${komma(T.t)}) = ${komma(ortBei(y, T.t))}`]); return { T, Z };
}

// ---------------------------------------------------------------- Teile
const MITTE = LANG / 2, SPUR = .074, FARBE = ['gelb', 'gruen'], BILDFARBE = { gelb: '#FDC300', gruen: '#48AE83', blau: '#56B7E0', rot: '#E94362' }, BUNT = ['gelb', 'blau', 'gruen', 'rot'];
const blatt = (text, grund, farbe = '#17203a') => ({ map: () => leinwand(192, 128, (g, b, h) => { g.fillStyle = grund; g.fillRect(0, 0, b, h); schrift(g, text, b / 2, h / 2 + 5, 84, farbe, 800); }), roughness: .8 });
neueMaterialien({
  // Jeder Meter des Bands ist ein eigenes Bild. Gelesen wird vom Nullpunkt aus, mit Blick zur Tafel
  ...Object.fromEntries(reihe(LANG).map(m => ['gangband' + m, { map: () => leinwand(100, 2000, (g, b, h) => {
    g.fillStyle = '#f5dc58'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 200; i++) { const y = h - i * 10, voll = i % 20 === 0; g.fillStyle = '#17191b'; const l = voll ? 30 : i % 10 ? i % 2 ? 9 : 15 : 22; g.fillRect(0, y - 1.5, l, 3); g.fillRect(b - l, y - 1.5, l, 3); }
    for (let d = 1; d < 10; d++) schrift(g, String(m * 100 + d * 10), b / 2, h - d * 200 + 1, 27, '#17191b', 700); g.fillStyle = '#c4312a'; g.fillRect(0, h - 4, b, 4); schrift(g, m + ' m', b / 2, h - 26, 30, '#c4312a', 800); if (m === LANG - 1) { g.fillRect(0, 0, b, 5); }
  }), roughness: .6 }])),
  ...Object.fromEntries(reihe(LANG + 1).map(m => ['meterkarte' + m, blatt(m + ' m', '#f7f7f2')])),
  wagenkarte0: blatt('A', '#FDC300'), wagenkarte1: blatt('B', '#48AE83', '#ffffff'), treffkarte: blatt('T', '#E94362', '#ffffff'), treffband: { color: '#E94362', roughness: .7 }, ratekarte: blatt('T ?', '#56B7E0'), rateband: { color: '#56B7E0', roughness: .7 }, wagenzeiger: { color: '#e02a24', roughness: .5 },
});
export const zelt = (s, m, x, z, b = .15, h = .105) => { bild(s, m, b, h, x, h / 2 * .94, z - .014, -.34, PI); bild(s, m, b, h, x, h / 2 * .94, z + .014, -.34, 0); }; // gefaltete Karte, von beiden Seiten lesbar
MODELLE.laborwagenplatz = { baue: s => { for (const m of reihe(LANG)) bild(s, 'gangband' + m, .05, 1, 0, .0016, m + .5 - MITTE, -PI / 2, 0, PI); s.kasten('leistenholz', .07, .006, .02, 0, .003, -MITTE - .012); for (const m of reihe(LANG + 1)) zelt(s, 'meterkarte' + m, -.27, m - MITTE); }, schatten: [0] };

const NORMAL = { v: .4, s0: 0, t0: 0 }, ZWEI = { v: -.6, s0: 5, t0: 0 };
// Zwei Plätze: [x, z beim Nullpunkt des Maßbands]. Der Flur liegt gleich vor der Tür von A314
const platz = (raum, x, z, mehr) => ({ raum, x, z: z + MITTE, z0: z, g: 0, stellen: reihe(13).map(i => [x, z - .1 + i * .52]), radius: .24, ...mehr });
const ORTE = [
  platz('A314', 4.055, 2, { nachbarn: ['cavendish', 'riesenpendel', 'kletterseil', 'seil', 'wurf', 'wasserwurf', 'wasserrakete', 'raketepult', 'energiependel', 'kugelwurf', 'affenschuss', 'gummipfeil'], nur: 'Die Laborwagen fahren im Mittelgang von A314 oder im Flur davor. Baue den Versuch dort auf.', voll: 'Im Mittelgang von A314 steht etwas im Weg. Schiebe es weg, drücke auf „Möbel ordnen“ oder nimm den Flur.' }),
  platz('FLUR', 10.45, 9.7, { nachbarn: [], nur: 'Die Laborwagen fahren im Mittelgang von A314 oder im Flur davor. Baue den Versuch dort auf.', voll: 'Im Flur steht etwas im Weg. Schiebe es zur Seite.' }),
];
export class Laborwagen extends Bodenplatz {
  titel = 'Laborwagen: Zeit und Ort';
  wissen = '<li><b>Messen</b> · Der rote Zeiger am Wagen zeigt am Maßband den Ort, die Uhr dazu die Zeit. Zu gleichen Zeiten gehören gleiche Wege.</li><li><b>Diagramm</b> · Die Zeit gehört nach rechts, der Ort nach oben. Je schneller der Wagen, desto steiler die Gerade.</li><li><b>Startort s₀</b> · Der Wagen steht beim Start der Uhr nicht bei null: s(t) = v · t + s₀. Im Diagramm beginnt die Gerade weiter oben.</li><li><b>Startzeit t₀</b> · Der Wagen fährt erst später los: s(t) = v · (t − t₀) + s₀. Die Gerade rückt nach rechts.</li><li><b>Rückwärts</b> · Fährt der Wagen auf die Null zu, ist die Geschwindigkeit negativ und die Gerade fällt.</li><li><b>Treffpunkt</b> · Beide Wagen sind zur selben Zeit am selben Ort: s<sub>A</sub>(t) = s<sub>B</sub>(t). Im Diagramm ist das der Schnittpunkt der Geraden.</li><li><b>Am Gerät</b> · Stehen beide Schalter gleich, fährt der Wagen in Pfeilrichtung. Der weiße Schieber ändert die Übersetzung und damit das Tempo.</li><li>Der einstellbare Bereich bis 0,6 m/s ist angenommen. Echte Wagen halten ihr Tempo nicht ganz so genau.</li>';
  wo = 0; get ort() { return ORTE[this.wo]; }
  constructor(app) {
    super(); const mein = t => t.modell === 'm_motorwagen' || /Messwagen mit Antrieb/.test(t.n); let n = 0; this.richteEin(app, { name: 'Laborwagen mit Maßband am Boden', kurz: 'Laborwagen', modell: 'laborwagenplatz', mass: [.6, .12, LANG + .4], teile: mein, einzeln: t => t.modell === 'm_motorwagen' && n++ < 2, leiste: [0, 0, 0] });
    this.t.griffmass = [.5, .2, LANG]; this.t.u = ['messwagen']; this.tafel = new Livetafel(app, 'A314', this, 1); this.vorn = new Livetafel(app, 'A314', this, 0); this.art = 0; this.beginne();
    const laeuft = () => this.lage === 'laeuft', zwei = f => ({ ...f, wenn: () => this.art === 1 }), eins = f => ({ ...f, wenn: () => !this.art }), fahrt = (i, name, key, ...r) => { const f = this.regler(name, key, ...r); return { ...f, lies: () => (this.w[i] || ZWEI)[key], stelle: v => { this.w[i][key] = round(v * 100) / 100; this.lege(); }, fest: laeuft }; };
    const regler = (i, x) => [fahrt(i, `Geschwindigkeit v${x}`, 'v', -.6, .6, .05, 'm/s', 2), fahrt(i, `Startort s_0${x}`, 's0', 0, LANG, .05, 'm', 2), fahrt(i, `Startzeit t_0${x}`, 't0', 0, 10, .5, 's', 1)], blicke = (w, liste) => ({ ...this.wahl('Blick', 'nah', liste, i => { this.nah = w[i]; this.app.geraeteplatz.passe(true); }), lies: () => w.indexOf(this.nah) });
    this.felder = [
      tasten(knopf(() => laeuft() ? 'Anhalten' : this.lage === 'fertig' ? 'Zurück zum Start' : 'Start', () => this.weiter(), true), knopf('Messwert nehmen', () => this.messe(), false, () => this.lage === 'bereit')),
      { ...this.wahl('Versuch', 'art', ['ein Wagen', 'zwei Wagen'], i => this.waehle(i)), fest: laeuft }, { ...this.wahl('Ort', 'wo', ['Mittelgang in A314', 'Flur vor A314'], i => this.ziehUm(i)), lies: () => this.wo, fest: laeuft }, ...regler(0, '').map(eins), ...regler(0, ' von Wagen A').map(zwei), ...regler(1, ' von Wagen B').map(zwei),
      zwei(tasten(knopf(() => this.marke === null ? 'Markierung hinlegen' : 'Markierung wegnehmen', () => { this.marke = this.marke === null ? 3 : null; this.tafel.frisch(); Ton.plopp(.4); }, false, laeuft))), { ...this.regler('Markierung für den Treffpunkt bei', 'marke', 0, LANG, .01, 'm', 2, v => { this.marke = round(v * 100) / 100; this.tafel.frisch(); }), lies: () => this.marke ?? 3, wenn: () => this.art === 1 && this.marke !== null, fest: laeuft },
      zwei({ art: 'werte', liste: [['Treffpunkt bis Markierung', () => this.abstand]] }), zwei(this.wahl('Am Treffpunkt', 'halte', ['weiterfahren', 'anhalten'])),
      { ...this.wahl('Messwerte', 'messart', ['von Hand', 'nach der Uhr', 'jeden Meter']), fest: i => laeuft() || i === 2 && this.art === 1 }, this.wahl('Gerade durch die Messpunkte', 'strich', ['ohne', 'zeichnen'], i => { this.strich = i; this.tafel.frisch(); }), { ...this.wahl('Zeit', 'eile', ['normal', '4-mal schneller']) },
      ...[0, 1].flatMap(wo => [[0, [0, 1, 4], ['Gang', 'Wagen', 'Tafel']], [1, [0, 1, 2, 3, 4], ['Gang', 'Wagen A', 'Wagen B', 'Treffpunkt', 'Tafel']]].map(([art, w, l]) => ({ ...blicke(wo ? w.slice(0, -1) : w, wo ? l.slice(0, -1) : l), wenn: () => this.wo === wo && this.art === art }))),
      { art: 'bild', name: 'Uhr, letzter Messwert und t-s-Diagramm', b: 340, h: 214, zeichne: (g, b, h) => this.male(g, b, h) },
      { art: 'werte', liste: [['Mitgeschrieben wird auch', () => 'an der Tafel in A314']], wenn: () => this.wo === 1 },
      zwei(this.wahl('Vorderes Blatt der Tafel', 'loesung', ['Skizze', 'Rechnung mit diesen Werten'], i => this.zeigeRechnung(i))), tasten(knopf('Diagramm wischen', () => { this.laeufe = []; this.lege(); this.tafel.frisch(); }, false, laeuft)),
    ];
  }
  tasten = { KeyM: () => this.messe() };
  beginne() { Object.assign(this, { nah: 0, messart: 1, strich: 1, eile: 0, halte: 0, marke: null, loesung: 0, laeufe: [], w: this.art ? [{ ...NORMAL }, { ...ZWEI }] : [{ ...NORMAL }] }); this.lege(); }
  waehle(art) { this.art = art; this.laeufe = []; this.marke = null; this.loesung = 0; this.nah = 0; this.w = art ? [this.w[0], this.w[1] || { ...ZWEI }] : [this.w[0]]; if (art && this.messart === 2) this.messart = 1; this.lege(); this.tafel.frisch(); this.app.geraeteplatz.passe(true); }
  // Startwerte für eine Aufgabe (versuchsliste.js)
  stelle(art, a, b = ZWEI, mehr = {}) { this.art = art; Object.assign(this, { laeufe: [], marke: null, nah: 0, loesung: 0, messart: 1, strich: 1, halte: 0, eile: 0, w: art ? [{ ...NORMAL, ...a }, { ...NORMAL, ...b }] : [{ ...NORMAL, ...a }], ...mehr }); this.lege(); this.tafel.frisch(); this.app.geraeteplatz.passe(true); }
  // Wagen zurück an den Start. Die Messwerte der letzten Fahrt bleiben stehen, bis die nächste beginnt
  lege() { this.lage = 'bereit'; this.uhr = 0; this.treffen = null; if (this.loesung) this.vorn.frisch(); }
  get dauer() { const E = this.w.map(ende), T = this.art && this.halte ? treffpunkt(...this.w) : null, d = T ? T.t : min(...E); return Number.isFinite(d) ? min(d, 150) : max(...E) < 1e9 ? max(...E) : 20; }
  get abstand() { return !this.treffen ? '?' : this.marke === null ? 'keine Markierung' : round(abs(this.treffen.s - this.marke) * 100) + ' cm'; }
  geheHin() { const O = this.ort; this.app.steuerung.setze(O.x - .1, O.z0 - .9, PI, -.25); this.app.unruhe(1500); }
  baueAuf() { const r = this.app.steuerung.raum; if (!this.t.draussen && (r === 'FLUR' || r === 'A314')) this.wo = +(r === 'FLUR'); return super.baueAuf(); }
  // Mit allen Einstellungen an den anderen Platz
  async ziehUm(wo) {
    if (wo === this.wo && this.t.draussen || this.zieht) return; this.zieht = true; const { art, w, marke, eile, messart, strich } = this, a = this.app;
    try { a.ohneFang = true; this.abbauen(); for (let i = 0; i < 80 && (this.t.draussen || !this.frei); i++) await new Promise(ok => setTimeout(ok, 50)); this.wo = wo; a.begruessung?.beende?.(); this.geheHin(); a.steuerung.aktiv = true; await this.baueAuf(); this.stelle(art, w[0], w[1], { marke, eile, messart, strich }); } finally { this.zieht = false; a.ohneFang = false; }
  }
  leer(an) { if (an) this.weiter(); }
  weiter() {
    Ton.riegel(); this.app.unruhe(2500); if (this.lage === 'laeuft') { this.halt(); return; } if (this.lage === 'fertig') { this.lege(); return; }
    if (this.art) this.laeufe = []; else { this.laeufe = this.laeufe.filter(l => l.reihen[0].punkte.length > 1).slice(-3); for (const l of this.laeufe) l.alt = true; }
    const belegt = this.laeufe.map(l => l.reihen[0].farbe), f = BUNT.find(f => !belegt.includes(f)); this.lauf = { zeilen: [], dauer: this.dauer, reihen: this.w.map((w, i) => ({ w: { ...w }, punkte: [], farbe: this.art ? FARBE[i] : f })) }; this.laeufe.push(this.lauf);
    this.lage = 'laeuft'; this.uhr = 0; this.treffen = null; this.dt = takt(this.lauf.dauer, this.art); this.tafel.frisch(); this.messe(true);
  }
  halt() { this.lage = 'fertig'; this.lauf.bis = this.uhr; Ton.riegel(); if (this.treffen || this.strich) this.tafel.dazu(); summen(0, 0, 'laborwagen'); }
  // Zeit auf Zehntelsekunden, Ort auf Zentimeter: genauer liest niemand ab
  messe(still = false) { const L = this.lauf; if (this.lage === 'bereit' || !L) return; const t = round(this.uhr * 10) / 10; if (L.zeilen.at(-1)?.t === t) return; if (L.zeilen.length >= ZEILEN) { if (!this.voll) this.app.melde('Die Tabelle an der Tafel ist voll.', 3500); this.voll = true; return; } this.voll = false; const s = this.w.map(w => round(ortBei(w, this.uhr) * 100) / 100); L.zeilen.push({ t, s }); L.reihen.forEach((r, i) => r.punkte.push([t, s[i]])); this.tafel.dazu(); if (!still) Ton.tick(.7); }
  tipp() {
    const [a, b] = this.w; if (this.lage === 'laeuft') return this.messart ? 'Lies mit: Wo steht der rote Zeiger am Maßband, was zeigt die Uhr?' : 'Drücke „Messwert nehmen“ oder die Taste M.';
    if (this.lage === 'fertig') return this.art ? this.treffen ? this.marke === null ? 'Die rote Karte T steht am Treffpunkt. Lies dort den Ort ab und vergleiche mit dem Schnittpunkt im Diagramm.' : abs(this.treffen.s - this.marke) < .035 ? 'Die Wagen treffen sich an deiner Markierung.' : 'Die Wagen treffen sich nicht an deiner Markierung. Rechne noch einmal nach.' : 'Diesmal haben sich die Wagen nicht getroffen. Woran erkennst du das an den Geraden?' : this.laeufe.length > 1 ? 'Vergleiche die Geraden: Was ändert sich mit der Geschwindigkeit, was mit dem Start?' : 'Bestimme aus der Geraden die Geschwindigkeit. Ändere dann einen Wert und starte noch einmal.';
    if (this.w.some(w => ende(w) < w.t0 + 1)) return 'Der Wagen fährt gleich über das Ende des Maßbands hinaus. Wähle einen anderen Startort oder ein anderes Vorzeichen.'; if (!this.art) return a.v < 0 ? 'Der Wagen fährt auf die Null zu. Wie verläuft die Gerade?' : a.v ? 'Überlege vor dem Start, wie die Gerade aussehen wird.' : 'Der Wagen bleibt stehen. Wie sieht das Diagramm dazu aus?';
    return stimmt(a, b) ? 'Beide Wagen fahren genau gleich. Ändere bei einem etwas.' : this.marke === null ? 'Lege Geschwindigkeiten und Startorte fest. Berechne den Treffpunkt und lege dort die Markierung hin.' : 'Liegt die Markierung an deinem berechneten Ort? Dann starte die Wagen.';
  }
  wagenort(i) { const w = this.w[i] || this.w[0]; return ortBei(w, this.uhr) - MITTE; }
  blick() {
    const g = this.ort.g + PI; if (this.nah === 4) { const B = tafeln.find(t => t.raum === 'A314'), y = B.blaetter.map(b => b.g.position.y), h = B.blaetter[0].h; return { mitte: new THREE.Vector3(B.g.position.x, (min(...y) + max(...y) + h) / 2, B.g.position.z - .1), w: g, a: 0, b: .02, breite: 2.9, hoch: 2.15, von: .8, bis: 4 }; }
    if (this.nah === 3 || this.nah && this.art && this.treffen && this.halte) return { mitte: this.welt(0, .04, (this.treffen?.s ?? this.marke ?? 3) - MITTE), w: g, a: .25, b: .7, breite: .75, hoch: .5, von: .4, bis: 2.4 };
    if (this.nah) return { mitte: this.welt((this.nah === 2 ? -1 : 1) * SPUR * .4, .04, this.wagenort(this.nah - 1) + .03), w: g, a: this.nah === 2 ? .35 : -.35, b: .75, breite: .52, hoch: .36, von: .35, bis: 2.4 };
    const hinten = min(...this.w.map((_, i) => this.wagenort(i))) + MITTE, hoch = innerWidth < innerHeight; /* Handy hochkant: tiefer, sonst steht der Wagen unter dem Bedienfeld */ return { mitte: this.welt(0, .2, 0), auge: new THREE.Vector3(this.ort.x - .1, hoch ? .9 : 1.3, this.ort.z0 - 1.16 + .7 * klemm(hinten, 0, LANG)), w: g, a: 0, b: hoch ? .42 : .3, breite: 2, von: .5, bis: 3 }; // geht langsam hinter dem hinteren Wagen her
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = { wagen: [], raeder: [], mitte: [], schalter: [], schieber: [] };
    for (const i of [0, 1]) {
      const v = i ? -1 : 1, G = new THREE.Group(); g.add(G); G.position.x = v * SPUR; G.rotation.y = -PI / 2; T.wagen.push(G); // vorn am Wagen ist zur Tafel
      W.gruppe(s => { motorwagen(s, 'nackt'); s.kasten('wagenzeiger', .0022, .0016, SPUR - .052, 0, .006, v * (.052 + (SPUR - .052) / 2)).kasten('wagenzeiger', .0022, .012, .0016, 0, .012, v * .0525); }, 0, 0, 0, G);
      T.raeder.push(seiten.map(u => W.gruppe(wagenrad, u * WG.achse, WG.r, 0, G))); T.schalter.push(seiten.map(u => W.gruppe(s => wagenschalter(s), WG.schalter[0], .0905, u * WG.schalter[1], G))); T.schieber.push(W.gruppe(s => s.kasten('weiss', .008, .007, .013, 0, 0, 0), .03, .094, 0, G));
      const K = T.mitte[i] = W.gruppe(s => { s.kasten('klemmschwarz', .012, .006, .03, 0, .003, 0); for (const u of seiten) bild(s, 'wagenkarte' + i, .06, .04, u * .0012, .026, 0, 0, u * PI / 2); }, .008, .0902, 0, G); K.visible = !!this.art;
      this.ziehgriff(G, [.16, .12, .09], [0, .05, 0], () => this.lage === 'laeuft' ? 'Wagen anhalten' : 'Wagen an einen anderen Ort schieben', { entlang: [0, 0, 1], beginn: () => this.w[i]?.s0 ?? 0, zieh: (d, a) => { if (this.lage === 'laeuft' || !this.w[i]) return; if (this.lage === 'fertig') this.lege(); this.w[i].s0 = round(klemm(a + d, 0, LANG) * 20) / 20; if (this.loesung) this.vorn.frisch(); } }, () => this.weiter());
    }
    // blau: wo man den Treffpunkt erwartet; rot: wo sich die Wagen wirklich begegnet sind
    T.marke = W.gruppe(s => { s.kasten('rateband', .34, .0012, .012, 0, .0026, 0); zelt(s, 'ratekarte', .2, 0, .1, .075); });
    T.treff = W.gruppe(s => { s.kasten('treffband', .5, .0014, .016, .04, .0028, 0); zelt(s, 'treffkarte', .3, 0, .13, .1); });
    this.ziehgriff(T.marke, [.5, .1, .1], [.05, .04, 0], () => 'Markierung verschieben', { entlang: [0, 0, 1], wenn: () => this.art === 1 && this.marke !== null && this.lage !== 'laeuft', beginn: () => this.marke, zieh: (d, a) => { this.marke = round(klemm(a + d, 0, LANG) * 100) / 100; }, lass: () => this.tafel.frisch() });
    this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; T.wagen.forEach((G, i) => {
      const w = this.w[i]; G.visible = !!w; if (!w) return; const s = ortBei(w, this.uhr), weg = s - w.s0, dreht = this.lage === 'laeuft' && this.uhr >= w.t0 && w.v; G.position.z = s - MITTE; T.raeder[i].forEach(r => { r.rotation.z = -weg / WG.r; }); T.mitte[i].visible = !!this.art;
      const r = w.v >= 0 ? 1 : -1; T.schalter[i].forEach((n, j) => { n.rotation.y = (j && !dreht ? -r : r) > 0 ? PI : 0; }); T.schieber[i].position.x = .02 + .022 * min(1, abs(w.v) / .6);
    }); T.marke.visible = this.art === 1 && this.marke !== null; if (T.marke.visible) T.marke.position.z = this.marke - MITTE; T.treff.visible = !!(this.art && this.treffen); if (this.treffen) T.treff.position.z = this.treffen.s - MITTE;
  }
  aktualisiere(dt) {
    const faehrt = this.lage === 'laeuft';
    if (faehrt) {
      const alt = this.uhr, E = this.w.map(ende), T = this.art ? treffpunkt(...this.w) : null, schluss = min(...E, 200), D = this.w.every(w => !w.v) ? 20 : schluss; let neu = min(alt + dt * (this.eile ? 4 : 1), D);
      const marken = []; if (this.messart === 1) for (let k = floor(alt / this.dt + 1e-9) + 1; k * this.dt <= neu + 1e-9; k++) marken.push(k * this.dt); // Messwerte genau zu ihrem Zeitpunkt nehmen, auch wenn ein Bild länger dauert
      if (this.messart === 2 && !this.art) { const w = this.w[0]; if (w.v) for (const m of reihe(LANG + 1)) { const t = w.t0 + (m - w.s0) / w.v; if (t > alt + 1e-9 && t <= neu + 1e-9 && t > w.t0) marken.push(t); } }
      const trifft = T && !this.treffen && T.t > alt - 1e-9 && T.t <= neu + 1e-9; if (trifft && this.halte) neu = T.t; else if (trifft && this.messart === 1) marken.push(T.t); /* auch zum Treffpunkt ein Messwert */ for (const t of marken.sort((a, b) => a - b)) if (t <= neu + 1e-9) { this.uhr = t; this.messe(); } this.uhr = neu;
      if (trifft) { this.treffen = { ...T, nach: this.lauf.zeilen.length }; Ton.glocke(.06); this.tafel.dazu(); if (this.halte) { this.messe(true); this.halt(); } } if (this.lage === 'laeuft' && this.uhr >= D - 1e-9) this.halt();
    }
    const offen = this.app.geraeteplatz.geraet === this, v = this.lage === 'laeuft' && offen ? max(...this.w.map(w => this.uhr >= w.t0 ? abs(w.v) : 0)) : 0; summen(v ? .012 + .02 * v : 0, 120 + 260 * v, 'laborwagen');
    if (this.wo && offen) { const f = this.app.tafelfolge, id = this.app.versuchsliste?.auftrag(this) || (this.art ? 'wagentreff' : 'laborwagen'), s = f?.stand.A314; if (f && (s?.G !== this || s.id !== id)) { f.zeige(id, 'A314', this); this.tafel.frisch(); } } // im Flur schreibt die Tafel nebenan mit
    this.zeige(); this.tafel.schritt(K => messblatt(K, this.blattdaten())); if (this.loesung) this.vorn.schritt(K => this.maleRechnung(K)); return faehrt;
  }
  raeumeEin() { summen(0, 0, 'laborwagen'); super.raeumeEin(); }
  geschlossen() { summen(0, 0, 'laborwagen'); super.geschlossen(); }

  // ------------------------------------------------------------ Tafel und Bedienfeld
  get linien() { return this.strich; }
  blattdaten() {
    const L = this.laeufe, letzte = L.at(-1), te = achslaenge(max(5, ...L.map(l => l.dauer * 1.02))), strich = (r, l) => { const bis = l.bis ?? 0, w = r.w, e = ortBei(w, bis); return this.strich && l.bis > .3 ? [[0, w.s0], ...(w.t0 > 0 && w.t0 < bis ? [[w.t0, w.s0]] : []), [bis, klemm(e, 0, LANG)]] : null; };
    const reihen = L.flatMap(l => l.reihen.map((r, i) => ({ punkte: r.punkte, farbe: r.farbe, linie: strich(r, l), name: this.art ? 'AB'[i] : L.length > 1 ? String(L.indexOf(l) + 1) : '', fertig: l.alt })));
    return { koepfe: this.art ? [['t in s'], ['s_A in m', 'gelb'], ['s_B in m', 'gruen']] : [['t in s'], ['s in m', letzte?.reihen[0].farbe]], zeilen: (letzte?.zeilen || []).map(z => [komma(z.t, 1), ...z.s.map(s => komma(s))]), t: ['t in s', te], s: ['s in m', LANG], reihen, vorn: !!this.art, marke: this.art && this.marke !== null ? { s: this.marke, text: 'Markierung' } : null, treffer: this.art ? this.treffen : null };
  }
  zeigeRechnung(an) { this.loesung = an; if (an) this.vorn.frisch(); else this.app.tafelfolge?.zeige(this.app.tafelfolge.stand.A314?.id || 'wagentreff', 'A314', this); }
  maleRechnung(K) {
    const { T, Z } = rechnung(...this.w), X = K.text(.08, .125, 'Wo und wann treffen sich die Wagen?', .078); K.unterstreiche(.07, X + .02, .163);
    Z.forEach(([f, t], i) => { const h = min(.062, .062 * (i < 2 ? 2.3 : 1.62) / K.breite(t, .062)); K.text(i < 2 ? .12 : .24, .285 + i * .106, t, h, f); });
    if (T) { const t = `T(${komma(T.t)} s | ${komma(T.s)} m)`, E = K.text(2.42, .66, t, .062, 'rot', 'r'); K.rahme(E - K.breite(t, .062), E, .66, .062, 'rot', 1.9, 1.1); } K.text(2.45, .93, 't in s,  s in m', .04, 'weiss', 'r');
  }
  male(g, b, h) { // dasselbe Diagramm klein im Bedienfeld, darüber Uhr und letzter Messwert
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const D = this.blattdaten(), z = this.lauf && this.lage !== 'bereit' ? this.lauf.zeilen.at(-1) : null; schrift(g, zahl(this.uhr, 1) + ' s', 84, 20, 24, '#ffffff', 700, 'right'); schrift(g, 'zuletzt gemessen', b - 10, 11, 10.5, '#a9c3d4', 500, 'right'); schrift(g, z ? `t = ${zahl(z.t, 1)} s · ` + (this.art ? z.s.map((s, i) => `s${'AB'[i]} = ${zahl(s, 2)} m`).join(' · ') : `s = ${zahl(z.s[0], 2)} m`) : 'noch nichts', b - 10, 27, 12, '#f2f6f8', 600, 'right');
    const x0 = 34, y0 = h - 26, B = b - x0 - 26, H = h - 78, te = D.t[1], X = t => x0 + t / te * B, Y = s => y0 - s / LANG * H; g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; const dt = teilung(te); for (let t = 0; t <= te + 1e-9; t += dt) { strich(g, X(t), y0, X(t), y0 - H); schrift(g, String(t), X(t), y0 + 10, 10.5, '#a9c3d4', 500); } for (let s = 0; s <= LANG; s++) { strich(g, x0, Y(s), x0 + B, Y(s)); schrift(g, String(s), x0 - 9, Y(s), 10.5, '#a9c3d4', 500); }
    g.strokeStyle = '#dfe8ee'; g.lineWidth = 1.4; strich(g, x0, y0, x0 + B + 12, y0); strich(g, x0, y0, x0, y0 - H - 10); schrift(g, 't in s', b - 6, y0 - 8, 11, '#dfe8ee', 600, 'right'); schrift(g, 's in m', x0 + 5, y0 - H - 9, 11, '#dfe8ee', 600, 'left');
    if (D.marke) { g.strokeStyle = BILDFARBE.blau; g.setLineDash([5, 4]); strich(g, x0, Y(D.marke.s), x0 + B, Y(D.marke.s)); g.setLineDash([]); }
    for (const r of D.reihen) { const f = BILDFARBE[r.farbe]; g.strokeStyle = f; if (r.linie) { g.lineWidth = 2; r.linie.slice(1).forEach((p, i) => strich(g, X(r.linie[i][0]), Y(r.linie[i][1]), X(p[0]), Y(p[1]))); } g.lineWidth = 1.8; for (const [t, s] of r.punkte) { const x = X(t), y = Y(s); strich(g, x - 3.2, y - 3.2, x + 3.2, y + 3.2); strich(g, x - 3.2, y + 3.2, x + 3.2, y - 3.2); } if (r.name && r.punkte.length) schrift(g, r.name, X(r.punkte[0][0]) + 9, Y(r.punkte[0][1]) - 9, 12, f, 700); }
    if (D.treffer) { g.strokeStyle = BILDFARBE.rot; g.lineWidth = 2; g.beginPath(); g.arc(X(D.treffer.t), Y(D.treffer.s), 7, 0, 7); g.stroke(); }
  }
}
