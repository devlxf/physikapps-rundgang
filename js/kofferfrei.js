// Frei experimentieren mit dem Elektronikkoffer: welche Bausteine es gibt, wie sie auf dem Raster liegen und wo Stecker passen.
// Kommt ohne Bild aus. elektrikversuche.js rechnet damit, kofferfeld.js zeichnet und bedient, elektrikplatz.js baut es auf dem Tisch.
import { W, L, S, U, li } from './elektrikteile.js';
import { lese, BAUART } from './schaltung.js';

export const SPALTEN = 7, REIHEN = 5, ZAHL = SPALTEN * REIHEN;
const RUND = 'loru', WINKEL = ['', '|', ':d', ':u'], NACHBAR = { l: [-1, 0, 'r'], r: [1, 0, 'l'], o: [0, -1, 'u'], u: [0, 1, 'o'] };
const dreheUhr = (s, w) => RUND[(RUND.indexOf(s) + w) % 4], sortiert = s => [...s].sort((a, b) => RUND.indexOf(a) - RUND.indexOf(b)).join('');

// Bausteine nach der Bestückungsliste des Koffers. l: Leitung mit ihren Seiten, b: Buchse (# = unterbrochen, zwei Buchsen), t: Bauteil
let B = null; // C, D … kommen aus elektrikversuche.js (dort stehen die Kennlinien)
export function bausteine(T) {
  const l = (n, seiten, buchse = '') => ({ n, leitung: seiten, buchse }), t = (n, kurz, teil, w = 0) => ({ n, kurz, teil, w });
  B = {
    gerade: l('Leitung, gerade', 'lr'), ecke: l('Leitung, Ecke', 'ru'), abzweig: l('Abzweig, drei Leitungen verbunden', 'lru'), endbuchse: l('Leitungsende mit Buchse', 'o', 'b'), geradeb: l('Leitung, gerade mit Buchse', 'lr', 'b'), eckeb: l('Leitung, Ecke mit Buchse', 'ru', 'b'), offen: l('Unterbrochene Leitung mit zwei Buchsen', 'lr', '#'),
    schalter: t('Schalter', '', () => S()), wechsler: t('Umschalter', '', () => U()),
    lampe4: t('Lampe 4 V / 0,04 A', '4 V', () => L('4 V / 0,04 A')), lampe6: t('Lampe 6 V / 0,5 A', '6 V', () => L('6 V / 0,5 A')), lampe12: t('Lampe 12 V / 0,1 A', '12 V', () => L('12 V / 0,1 A')), zelle: t('Batterie 1,5 V', '1,5 V', () => T.B()),
    r50: t('Widerstand 50 Ω', '50', () => W(50)), r100: t('Widerstand 100 Ω', '100', () => W(100)), r500: t('Widerstand 500 Ω', '500', () => W(500)), r1k: t('Widerstand 1 kΩ', '1k', () => W(1e3)), r10k: t('Widerstand 10 kΩ', '10k', () => W(1e4)), r47k: t('Widerstand 47 kΩ', '47k', () => W(4.7e4)),
    p250: t('Drehwiderstand 250 Ω', '250', () => T.POT(250)), p10k: t('Drehwiderstand 10 kΩ', '10k', () => T.POT(1e4)), ldr: t('Fotowiderstand (LDR)', '', o => T.LDR(o)), ntc: t('Heißleiter (NTC)', 'NTC', () => T.NTC()), ptc: t('Kaltleiter (PTC)', 'PTC', () => T.PTC()),
    c47n: t('Kondensator 47 nF', '47n', () => T.C(47e-9)), c47: t('Kondensator 47 µF', '47µ', () => T.C(47e-6)), c100: t('Kondensator 100 µF', '100µ', () => T.C(1e-4)), c470: t('Kondensator 470 µF', '470µ', () => T.C(470e-6)),
    diode: t('Siliziumdiode 1N4007', 'Si', () => T.D()), zdiode: t('Z-Diode 4,7 V', 'Z', () => T.D('ZF 4,7')), led: t('Leuchtdiode, rot', '', () => T.D('rot')), fotodiode: t('Fotodiode', '', o => ({ ...T.D('foto'), iz: 6e-5 * o.licht ** 2 })),
    npn: t('Transistor BC337 (NPN)', '', () => T.T()), bruecke: t('Brückengleichrichter', '', () => ({ art: 'bruecke', bau: 'bruecke' })), relais: t('Relais: Spule', '', () => T.RELAIS(), 1), kontakt: t('Relais: Kontakt, neben die Spule setzen', '', () => T.KONTAKT()),
  }; return B;
}
export const baustein = k => B[k], ALLE = () => Object.keys(B);
export const ist = (q, ...arten) => { const t = q && B[q.k].teil; return !!t && arten.some(a => q.k.startsWith(a)); };
export const name = n => 'X' + n, stelleVon = n => `${n % SPALTEN},${Math.floor(n / SPALTEN)}`;
export function seiten(q) { const b = B[q.k]; if (b.leitung) return sortiert([...b.leitung].map(s => dreheUhr(s, q.w)).join('')); const A = BAUART[b.teil({ licht: .5 }).bau || 'zwei']; return sortiert(Object.values(A).map(s => dreheUhr(s, q.w)).join('')); }
export const nachbarn = n => Object.entries(NACHBAR).map(([s, [dx, dz, g]]) => { const x = n % SPALTEN + dx, z = Math.floor(n / SPALTEN) + dz; return [s, g, x >= 0 && x < SPALTEN && z >= 0 && z < REIHEN ? z * SPALTEN + x : -1]; });
const kuerzel = (q, n) => { const b = B[q.k]; return b.leitung ? seiten(q) + b.buchse : name(n) + WINKEL[q.w]; };
export const planAus = feld => Array.from({ length: REIHEN }, (_, z) => Array.from({ length: SPALTEN }, (_, s) => { const n = z * SPALTEN + s, q = feld[n]; return q ? kuerzel(q, n) : '.'; }).join(' '));
export function teileAus(o) {
  const T = {}; o.feld.forEach((q, n) => { const b = q && B[q.k]; if (!b?.teil) return; const t = T[name(n)] = b.teil(o); if (q.k === 'kontakt') { const nah = nachbarn(n).find(([, , m]) => o.feld[m]?.k === 'relais'); t.spule = nah ? name(nah[2]) : 'ohne'; } }); return T;
}

// ---------------------------------------------------------------- Stecker
export const STECKER = { Qp: ['Netzgerät +', 'rot'], Qm: ['Netzgerät −', 'blau'], '0p': ['Multimeter links, V oder A', 'rot'], '0m': ['Multimeter links, COM', 'blau'], '1p': ['Multimeter rechts, V oder A', 'rot'], '1m': ['Multimeter rechts, COM', 'blau'] };
export const zelleVon = ort => { const [s, z] = ort.split(',').map(Number); return z * SPALTEN + s; };
export const steckt = (stecker, n) => Object.keys(stecker).filter(k => stecker[k] && zelleVon(stecker[k]) === n);
export function buchse(o, n, werk, zweite = null) { // Stelle für einen Stecker auf Feld n, null ohne Buchse
  const q = o.feld[n], b = q && B[q.k]; if (!b?.buchse) return null; if (b.buchse !== '#') return stelleVon(n); const frei = [1, 2].map(i => `${stelleVon(n)},${i}`); if (zweite !== null) return frei[zweite ? 1 : 0];
  if (o.stecker[werk] === frei[0]) return frei[1]; const zahl = f => Object.values(o.stecker).filter(s => s === f).length; return zahl(frei[0]) > zahl(frei[1]) ? frei[1] : frei[0];
}
// ---------------------------------------------------------------- Sicherung im Multimeter
// Beim Strommessen hat das Gerät fast keinen Widerstand. Liegt es wie ein Spannungsmesser parallel, fließt ein Kurzschlussstrom, und der Schmelzdraht brennt durch.
export const SICHERUNG = { mA: .6, uA: .6, A: 10 }, sicherungVon = art => art === 'A' ? 'A' : 'mA'; // Bemessungsstrom in A, wie auf dem VC272 aufgedruckt; µA und mA teilen sich Buchse und Sicherung
const TRAEGE = 1.5, SCHMELZ = 1.5; // Zeitkonstante in s; Erwärmung, bezogen auf die beim Bemessungsstrom
export function belaste(e, art, dt) { // true in dem Augenblick, in dem der Draht schmilzt
  const I = SICHERUNG[art]; if (!I || e.durch) return false; e.waerme ||= 0; e.waerme += ((e.i / I) ** 2 - e.waerme) * dt / TRAEGE; e.spitze = Math.max((e.spitze || 0) * (1 - dt), Math.abs(e.i));
  if (e.waerme < SCHMELZ) return false; e.durch = true; e.strom = e.spitze; e.R = 1e11; return true;
}
// Wie liegt ein Amperemeter in der Schaltung? { quelle: verbindet deren Pole direkt, neben: Baustein, zu dem es parallel liegt, parallel: überbrückt
// irgendetwas, schuld: Nummer des anderen Multimeters, wenn dieses hier richtig liegt und das andere den Kurzschluss macht }
export function lage(K, mess) {
  const n = K.plan.anzahl + 1, messer = new Set(K.messer.map(m => m.e)), strom = e => messer.has(e) && e.R < 100;
  const gruppen = (ohne, passt) => { const w = Array.from({ length: n }, (_, i) => i), f = i => { while (w[i] !== i) i = w[i]; return i; }; for (const e of K.netz.teile) if (e !== ohne && !e.bezug && passt(e)) for (const [a, b] of [[e.a, e.b], ...(e.c === undefined ? [] : [[e.a, e.c]])]) w[f(a)] = f(b); return f; };
  const pruefe = (m, durchMesser) => {
    const blank = gruppen(m, e => e.art === 'schalter' && e.zu || durchMesser && strom(e)), gleich = e => { const [a, b, c, d] = [m.a, m.b, e.a, e.b].map(blank); return a !== b && (a === c && b === d || a === d && b === c); };
    return { quelle: K.netz.teile.some(e => e.art === 'quelle' && !messer.has(e) && gleich(e)), neben: Object.keys(K.nach).find(k => /^X/.test(k) && !['schalter', 'quelle'].includes(K.nach[k].art) && K.nach[k].a !== undefined && gleich(K.nach[k])) || null };
  };
  const last = gruppen(mess, e => e.art !== 'quelle' && !(e.art === 'schalter' && !e.zu) && !(messer.has(e) && e.R > 1e3) && !e.kaputt), L = pruefe(mess, false), parallel = last(mess.a) === last(mess.b); if (L.quelle || L.neben) return { ...L, parallel };
  const anderer = K.messer.find(m => m.e !== mess && SICHERUNG[m.art] && (q => q.quelle || q.neben)(pruefe(m.e, false))); return anderer ? { quelle: false, neben: null, parallel: false, schuld: anderer.i } : { ...pruefe(mess, true), parallel };
}
// Einen Zeitschritt lang alle Sicherungen belasten. Liefert das Messgerät, dessen Draht gerade geschmolzen ist. Fließt derselbe Strom durch zwei gleiche
// Sicherungen, entscheidet der Zufall; hier trifft es dann das falsch angeschlossene Gerät
export function sicherungen(K, dt) {
  for (const m of K.messer) {
    const R = m.e.R; if (!belaste(m.e, m.art, dt)) continue; const L = lage(K, Object.assign(m.e, { R })), o = K.messer[L.schuld]; m.e.R = 1e11;
    if (!o || sicherungVon(o.art) !== sicherungVon(m.art) || o.e.durch) return m; Object.assign(m.e, { durch: false, R, waerme: 0 }); Object.assign(o.e, { durch: true, strom: Math.max(o.e.spitze || 0, Math.abs(o.e.i)), R: 1e11 }); return o;
  } return null;
}

// Drehung, die am besten zu den Nachbarn passt: verbundene Seiten zählen dafür, Enden ins Leere und verpasste Anschlüsse dagegen
export function besteDrehung(feld, k, n) {
  let gut = B[k].w || 0, best = -99; for (let i = 0; i < 4; i++) { const w = ((B[k].w || 0) + i) % 4, S = seiten({ k, w }); let p = 0; for (const [s, g, m] of nachbarn(n)) { const q = feld[m], hin = q && seiten(q).includes(g), her = S.includes(s); if (her && hin) p += 3; else if (her && (q || m < 0)) p -= 2; else if (hin && !her) p -= 1; } if (p > best + .001) { best = p; gut = w; } } return gut;
}

// ---------------------------------------------------------------- Beispiele zum Weiterbauen
function vorlage(titel, reihen, namen, stecker, messen = ['V', 'mA'], mehr = {}) {
  return { titel, start: () => { const feld = Array(ZAHL).fill(null); for (const q of lese(reihen)) { const n = q.z * SPALTEN + q.s; if (q.name) { feld[n] = { k: namen[q.name], w: q.w }; continue; } const k = ALLE().find(k => B[k].leitung && B[k].buchse === q.buchse && [0, 1, 2, 3].some(w => seiten({ k, w }) === sortiert(q.leitung))); if (!k) throw new Error('Kein Baustein für ' + q.leitung + q.buchse); feld[n] = { k, w: [0, 1, 2, 3].find(w => seiten({ k, w }) === sortiert(q.leitung)) }; } return { feld, stecker: { Qp: null, Qm: null, '0p': null, '0m': null, '1p': null, '1m': null, ...stecker }, messen: [...messen], ...mehr }; } };
}
const UEBER = z => ({ Qp: '1,0', Qm: `1,${z}`, '0p': '3,0', '0m': `3,${z}`, '1p': `2,${z},2`, '1m': `2,${z},1` });
export const BEISPIELE = [
  vorlage('Lampe', ['. rb S lub', '. . . L|', '. rb lr# lob'], { S: 'schalter', L: 'lampe12' }, UEBER(2), ['V', 'mA'], { U: 6 }),
  vorlage('Zwei in Reihe', ['. rb S lub', '. . . L|', '. . . oub', '. . . K|', '. rb lr# lob'], { S: 'schalter', L: 'lampe12', K: 'lampe12' }, { ...UEBER(4), '0m': '3,2' }, ['V', 'mA'], { U: 12 }),
  vorlage('Zwei parallel', ['. rb S lru lub', '. . . L| K|', '. rb lr# lro lob'], { S: 'schalter', L: 'lampe12', K: 'lampe12' }, { ...UEBER(2), '0p': '4,0', '0m': '4,2' }, ['V', 'mA'], { U: 12 }),
  vorlage('Spannungsteiler', ['. rb S lu .', '. . . R| .', '. . . oru lb', '. . . K| .', '. rb lrb lo .'], { S: 'schalter', R: 'r1k', K: 'r500' }, { Qp: '1,0', Qm: '1,4', '0p': '4,2', '0m': '2,4' }, ['V', 'aus'], { U: 6 }),
  vorlage('Kondensator laden', ['. rb lr# U:d lu', '. . . R| ou', '. . . oub ou', '. . . C| ou', '. rb lrb lro lo'], { U: 'wechsler', R: 'r10k', C: 'c470' }, { Qp: '1,0', Qm: '1,4', '0p': '3,2', '0m': '2,4', '1p': '2,0,1', '1m': '2,0,2' }, ['V', 'mA'], { U: 10 }),
  vorlage('Widerstand messen', ['. . . . . .', '. rb R K lb .'], { R: 'r100', K: 'r500' }, { '0p': '1,1', '0m': '4,1' }, ['ohm', 'aus'], { U: 0 }),
];

// ---------------------------------------------------------------- Der Versuch für elektrikversuche.js
export const FREI = {
  id: 'ebfrei', nr: '0', kap: 0, titel: 'Frei experimentieren', frage: 'Was geschieht, wenn du den Stromkreis selbst entwirfst?', bauen: true, quelle: { U: 6, plus: o => o.stecker.Qp, minus: o => o.stecker.Qm, arten: [0, 6, 12] },
  anfang: () => ({ licht: .54, ...BEISPIELE[0].start() }), plan: o => planAus(o.feld), teile: teileAus, messer: o => o.messen.map((art, i) => ({ art, rot: o.stecker[i + 'p'], schwarz: o.stecker[i + 'm'], ...(art === 'ohm' ? { gleich: true } : {}), ...(SICHERUNG[art] && o.durch?.[i + sicherungVon(art)] ? { durch: o.durch[i + sicherungVon(art)] } : {}) })), tabelle: true,
  schritte: ['Schließe den Schalter und lies beide Multimeter ab.', 'Ziehe eine zweite Lampe in die Schaltung, erst in Reihe, dann parallel. Sage vorher, was heller wird.', 'Miss den Widerstand eines Bausteins: Netzgerät abziehen, Multimeter auf Ω.', 'Leere das Raster und stecke eine eigene Schaltung.'],
  wissen: li('Bausteine|Im Koffer liegt jeder Baustein ein- bis viermal. Hier gehen sie dir nicht aus.', 'Spannung|Das Multimeter liegt parallel zum Bauteil.', 'Stromstärke|Das Multimeter liegt im Stromkreis. Dafür gibt es die unterbrochene Leitung mit zwei Buchsen.', 'Sicherung|Im Bereich mA schützt ein Schmelzdraht für 0,6 A das Multimeter.', 'Widerstand|Das Multimeter schickt selbst einen kleinen Strom durch das Bauteil. Eine andere Quelle stört dabei.', 'Lampen|Der Fadenwiderstand ist kalt viel kleiner als im Betrieb.'),
};
