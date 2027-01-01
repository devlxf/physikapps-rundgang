// Was auf den Tafeln steht. Im normalen Rundgang: Strom, Spannung, U = R · I
// und Kennlinien in A314, die Schrödinger-Gleichung in A316. Im Escape-Room stehen
// dort die Hinweise zum Versuch: Flächensatz und c = λ · f. Die geführte Tour
// schreibt in A316 etwas zum Wellenkanal daneben an: c = λ · f und Überlagerung.
// Die Tafelbilder zu den einzelnen Versuchen stehen in tafelversuche.js, wann sie erscheinen, in tafelfolge.js.
import { Anschrieb } from './kreideschrift.js';
import { tafeln, kreide, STRICH } from './tafel.js';
import { BLATT, vorne, hinten } from './tafelversuche.js';

const PI = Math.PI, reihe = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const tabelle = (K, x, y, b, h, koepfe, zeilen) => { const n = koepfe.length; for (let i = 0; i <= zeilen; i++) K.linie([[x, y + i * h], [x + b, y + i * h + .003]], 'weiss', { dick: i ? .75 : 1 }); for (let i = 1; i < n; i++) K.linie([[x + b * i / n, y - h * .9], [x + b * i / n + .002, y + zeilen * h]], 'weiss', { dick: .75 }); koepfe.forEach((t, i) => K.text(x + b * (i + .5) / n, y - .03, t, .05, 'weiss', 'm')); };
const BILDER = {
  ohm(K) { // Strom, Spannung, Widerstand: passt zu Wassermodell und Messung an der Glühlampe
    const X = K.text(.1, .16, 'Der elektrische Strom', .095); K.unterstreiche(.09, X + .02, .2); K.rahme(.18, K.text(.18, .5, 'U = R · I', .15), .5, .15, 'rot', 1.5, .6);
    K.text(.1, .74, 'U: Spannung in Volt', .056, 'gelb'); K.text(.1, .88, 'R: Widerstand in Ohm', .056, 'gruen'); K.text(.1, 1.02, 'I: Stromstärke in Ampere', .056, 'blau');
    // Schaltplan: Quelle, Schalter, Amperemeter, Widerstand, Voltmeter daneben
    const x0 = 1.3, x1 = 2.12, y0 = .42, y1 = .94, kreis = (x, y, t, f) => { K.linie(reihe(18, u => [x + .062 * Math.cos(u * 6.5), y + .062 * Math.sin(u * 6.5)]), f, { glatt: true }); K.text(x, y + .028, t, .07, f, 'm'); };
    K.linie([[x0, .615], [x0, y0], [1.52, y0]]).linie([[1.52, y0], [1.625, y0 - .062]]).linie([[1.645, y0], [1.788, y0]]).linie([[1.912, y0], [x1, y0], [x1, .565]]).linie([[x1, .795], [x1, y1], [x0, y1], [x0, .665]]); K.linie([[x0 - .085, .62], [x0 + .085, .622]], 'gelb', { dick: 1.1 }).linie([[x0 - .045, .66], [x0 + .045, .661]], 'gelb', { dick: 1.9 }); K.text(x0 - .12, .6, '+', .055, 'gelb', 'm'); K.text(x0 - .12, .73, '–', .055, 'gelb', 'm');
    kreis(1.85, y0, 'A', 'blau'); K.linie([[x1 - .045, .565], [x1 + .045, .566], [x1 + .045, .795], [x1 - .045, .794], [x1 - .045, .565]], 'gruen', { dick: 1.2 }); K.text(x1 - .12, .7, 'R', .065, 'gruen', 'm'); K.linie([[x1, .5], [2.36, .5], [2.36, .618]]).linie([[2.36, .742], [2.36, .86], [x1, .86]]); kreis(2.36, .68, 'V', 'gelb'); for (const y of [.5, .86]) K.linie(reihe(6, u => [x1 + .008 * Math.cos(u * 6.5), y + .008 * Math.sin(u * 6.5)]), 'weiss', { dick: 1.6 }); K.pfeil(1.4, .345, 1.6 - .13, .345, 'blau'); K.text(1.36, .33, 'I', .06, 'blau', 'm');
    K.text(1.3, 1.08, 'A in Reihe,  V parallel', .05, 'gruen');
    K.text(2.5, .3, 'z. B.', .05); K.text(2.5, .42, '6 V : 0,3 A', .052); K.text(2.5, .54, '= 20 Ω', .06, 'rot');
  },
  kennlinie(K) {
    const X = K.text(.1, .16, 'Kennlinien', .095); K.unterstreiche(.09, X + .02, .2); K.achsen(.24, 1.0, 1.15, .72, 'U', 'I'); K.linie([[.24, 1.0], [1.2, .4]], 'gruen', { dick: 1.2 }); K.linie(reihe(30, t => [.24 + 1.0 * t, 1.0 - .5 * Math.pow(t, .5)]), 'gelb', { glatt: true, dick: 1.2 }); K.text(1.22, .38, 'Widerstand', .052, 'gruen'); K.text(1.27, .57, 'Glühlampe', .052, 'gelb');
    K.text(1.75, .4, 'R = \\frac{U}{I}', .1); K.text(1.75, .72, 'Gerade: R bleibt gleich', .054, 'gruen'); K.text(1.75, .88, 'Lampe: heißer Draht, R steigt', .054, 'gelb');
  },
  flaechensatz(K) {
    const X = K.text(.1, .14, 'Beschleunigte Bewegung: der Flächensatz', .08); K.unterstreiche(.09, X + .02, .18);
    const x0 = .26, y0 = 1.0, x1 = .98, y1 = .4, m = (y0 - y1) / (x1 - x0), q = .45; K.achsen(x0, y0, .88, .74, 't', 'v'); K.linie([[x0, y0], [x1 + .07, y1 - .07 * m]], 'gelb', { dick: 1.3 }).strichel(x1, y0, x1, y1).strichel(x0, y1, x1, y1);
    for (let x = x0 + .05; x < x1 - .01; x += .052) { const h = Math.min(m * (x - x0) / (1 - q * m), (x1 - x) / q) * .97; K.linie([[x, y0 - .008], [x + q * h, y0 - h]], 'blau', { dick: .7, ruhig: true }); }
    K.text(.72, .88, 's', .1); K.text(.17, .42, 'v', .06, 'gelb'); K.text(.96, 1.09, 't', .06, 'gelb');
    K.text(1.3, .34, 'Weg = Fläche unter der Linie', .06, 'blau'); K.text(1.3, .56, 's = \\frac{1}{2} · v · t', .072); K.text(2.05, .56, 'mit  v = a · t', .066, 'gelb');
    K.text(1.3, .83, '⇒', .07); K.rahme(1.5, K.text(1.5, .83, 's = \\frac{1}{2} · a · t^2', .078), .83, .078, 'rot', 1.75, 1); K.text(2.22, .83, '⇒  a = \\frac{2·s}{t^2}', .072);
    K.text(1.3, 1.08, 's: Weg ab dem Start,  t: Zeit ab dem Start', .054, 'gruen');
  },
  auftrag314(K) {
    const X = K.text(.1, .16, 'Auftrag: Wie groß ist die Beschleunigung a ?', .078, 'gelb'); K.unterstreiche(.09, X, .2, 'rot'); tabelle(K, .14, .42, 1.62, .15, ['s in m', 't in s', 'a in m/s^2'], 4); K.text(.14, 1.13, 's und t ab dem Start, nicht von Schranke zu Schranke!', .05, 'gruen');
    const a = .32, L = .86, x = 1.9, y = 1.0; K.linie([[x, y], [x + L, y]]).linie([[x, y - L * Math.tan(a)], [x + L, y]], 'weiss', { dick: 1.2 }).linie([[x, y], [x, y - L * Math.tan(a)]]); K.linie(reihe(8, t => [x + L - .26 * Math.cos(t * a), y - .26 * Math.sin(t * a)]), 'gelb', { glatt: true }); K.text(x + L - .22, y - .015, 'α', .045, 'gelb'); K.linie([[2.06, .665], [2.09, .575], [2.27, .637], [2.24, .727], [2.06, .665]]); K.pfeil(2.32, .69, 2.55, .77, 'rot'); K.text(2.44, .68, '\\vec{a}', .065, 'rot');
  },
  schroedinger(K) {
    const X = K.text(.08, .12, 'Der Weg zur Schrödinger-Gleichung', .072); K.unterstreiche(.07, X + .02, .155);
    K.text(.08, .305, 'ψ(x,t) = A · e^{i(kx – ωt)}', .068); K.text(1.3, .3, 'E = ħω', .066, 'gelb'); K.text(1.85, .3, 'p = ħk', .066, 'gelb');
    K.text(.08, .49, '\\frac{∂ψ}{∂t} = –iω ψ', .06); K.text(.72, .49, '⇒  iħ \\frac{∂ψ}{∂t} = ħω ψ = E ψ', .06);
    K.text(.08, .7, '\\frac{∂^2ψ}{∂x^2} = –k^2 ψ', .06); K.text(.72, .7, '⇒  –\\frac{ħ^2}{2m} \\frac{∂^2ψ}{∂x^2} = \\frac{p^2}{2m} ψ', .06);
    K.text(.08, .9, 'E = \\frac{p^2}{2m} + V(x)', .06, 'gelb'); K.text(.82, .9, '| · ψ', .056, 'gelb'); K.pfeil(1.1, .885, 1.4, .885, 'rot'); K.text(1.46, .9, 'einsetzen !', .054, 'rot');
    const w = (t, p) => .062 * Math.exp(-(((t - .5) / .24) ** 2)) * Math.cos(t * 34 + p); K.linie(reihe(70, t => [1.88 + .58 * t, .6 - w(t, 0)]), 'blau', { glatt: true }); K.pfeil(2.08, .47, 2.3, .47, 'blau'); K.text(2.15, .44, 'v', .042, 'blau');
  },
  kasten(K) {
    K.rahme(.12, K.text(.12, .2, 'iħ \\frac{∂}{∂t} ψ(x,t)  =  [ –\\frac{ħ^2}{2m} \\frac{∂^2}{∂x^2} + V(x) ] ψ(x,t)', .092), .2, .092, 'rot', 1.72, 1.05);
    const x = .16, b = .68, y = .905; K.linie([[x, .42], [x, y]], 'weiss', { dick: 1.3 }).linie([[x, y], [x + b, y]], 'weiss', { dick: 1.3 }).linie([[x + b, y], [x + b, .42]], 'weiss', { dick: 1.3 }); K.text(x - .06, y + .015, '0', .036); K.text(x + b + .03, y + .015, 'L', .036);
    [[1, 'gelb'], [2, 'gruen'], [3, 'blau']].forEach(([n, f]) => { const Y = y - .035 - .042 * n * n; K.strichel(x, Y, x + b, Y, f, .014); K.linie(reihe(12 * n + 6, t => [x + b * t, Y - .045 * Math.sin(n * PI * t)]), f, { glatt: true }); K.text(x + b + .03, Y + .015, 'E_{' + n + '}', .04, f); });
    K.text(1.15, .45, 'Teilchen im Kasten', .058, 'gelb'); K.text(1.15, .66, 'ψ_n(x) = \\sqrt{\\frac{2}{L}} · sin(\\frac{nπx}{L})', .066); K.text(1.15, .88, 'E_n = \\frac{h^2}{8mL^2} · n^2', .064);
  },
  welle(K) {
    const X = K.text(.08, .13, 'Wie schnell läuft eine Welle ?', .078); K.unterstreiche(.07, X + .02, .168);
    const x = .14, y = .56, l = .5, a = .1; K.pfeil(x - .04, y, 1.76, y); K.text(1.75, y + .08, 'x', .055, 'weiss', 'r'); K.linie(reihe(60, t => [x + 1.52 * t, y - a * Math.cos(2 * PI * 1.52 * t / l)]), 'gelb', { glatt: true, dick: 1.3 });
    for (const i of [1, 2]) K.strichel(x + i * l, y - a - .01, x + i * l, y - a - .13); K.pfeil(x + l, y - a - .09, x + 2 * l, y - a - .09, 'rot', { doppelt: true }); K.text(x + 1.5 * l, y - a - .115, 'λ', .075, 'rot', 'm');
    K.pfeil(1.36, .4, 1.66, .4, 'gruen'); K.text(1.48, .37, 'c', .06, 'gruen'); K.rahme(1.92, K.text(1.92, .42, 'c = λ · f', .092), .42, .092, 'rot', 1.6, .7);
    K.text(.08, .78, 'λ: Abstand von Wellenberg zu Wellenberg', .05, 'rot'); K.text(.08, .905, 'f: Schwingungen je Sekunde', .05, 'blau'); K.text(1.34, .905, 'c: Tempo eines Wellenbergs', .05, 'gruen');
  },
  ueberlagerung(K) { // für die Tour
    const X = K.text(.08, .13, 'Zwei Wellen treffen sich', .078); K.unterstreiche(.07, X + .02, .168);
    const bild = (x, titel, phase, farbe) => {
      K.text(x, .275, titel, .056, farbe); const w = (y, a, p, f, dick = 1) => { K.linie([[x, y], [x + .98, y + .002]], 'weiss', { dick: .6 }); K.linie(reihe(48, t => [x + .98 * t, y - a * Math.sin(4 * PI * t + p)]), f, { glatt: true, dick }); };
      w(.37, .042, 0, 'gelb'); w(.49, .042, phase, 'blau'); K.linie([[x + .02, .565], [x + .98, .567]], 'weiss', { dick: 1.2 }); K.text(x - .055, .513, '+', .07, 'weiss', 'm'); phase ? K.linie([[x, .69], [x + .98, .692]], farbe, { dick: 1.5 }) : w(.69, .084, 0, farbe, 1.5); K.text(x - .055, .713, '=', .07, 'weiss', 'm');
    };
    bild(.17, 'Berg auf Berg: verstärkt', 0, 'gruen'); bild(1.42, 'Berg auf Tal: ausgelöscht', PI, 'rot');
    K.text(.17, .89, 'Δs = n · λ', .058, 'gruen'); K.text(1.42, .89, 'Δs = (n + \\frac{1}{2}) · λ', .058, 'rot');
  },
  auftrag316(K) {
    const X = K.text(.08, .13, 'Auftrag: Wie groß ist c ?', .078, 'gelb'); K.unterstreiche(.07, X, .17, 'rot'); tabelle(K, .1, .36, 1.4, .135, ['f in Hz', 'λ in m', 'c in m/s'], 4);
    K.text(1.7, .4, 'c = \\frac{s}{t} = \\frac{λ}{T}', .072); K.text(1.7, .66, 'f = \\frac{1}{T}', .072, 'blau'); K.text(1.7, .89, '1 cm = 0,01 m', .056, 'gruen');
  },
};

// Escape-Room, alle Rätsel außer den großen Versuchen der Säle: vorn der Auftrag mit Tabelle, hinten die Formeln. In A313 passt beides auf ein Blatt, A315 hat keine Tafel
export function beschrifteRaetsel(raum, R) {
  const L = blaetter(raum), kurz = L.length < 2, titel = (K, t) => { const X = K.text(.1, .14, t, .078, 'gelb'); K.unterstreiche(.09, X, .18, 'rot'); };
  const formeln = (K, x, y, h, stufe, bis) => { const lang = Math.max(...R.formeln.map((t, i) => new Anschrieb().text(x, 0, t, i ? h * .82 : h))), k = Math.min(1, (bis - x) / (lang - x)); R.formeln.forEach((t, i) => { const g = h * k * (i ? .82 : 1); if (i) K.text(x, y + i * stufe, t, g); else K.rahme(x, K.text(x, y, t, g), y, g, 'rot', 1.75, 1); }); };
  const zeilen = (K, b, h, x, y) => tabelle(K, x, y, b, h, R.spalten.map(t => t.replace('F₁', 'F_1').replace('F₂', 'F_2')), 4);
  const merke = (K, x, y, breite) => { let z = '', n = 0; const raus = () => { K.text(x, y + n++ * .115, z.trim(), .054, 'gruen'); z = ''; }; for (const w of R.merk.split(' ')) { if (new Anschrieb().text(0, 0, z + w, .054) > breite) raus(); z += w + ' '; } raus(); };
  L.forEach((B, i) => { brichAb(B); const K = new Anschrieb(), [b, h] = B.flaeche; if (kurz) { titel(K, `Gesucht: ${R.kreide}`); formeln(K, .22, .46, .078, .24, 1.2); zeilen(K, 1.3, .13, b - 1.45, .42); } else if (!i) { titel(K, `Gesucht: ${R.kreide}`); zeilen(K, b * .72, (h - .42) / 5, .14, .4); } else { titel(K, R.titel); const n = R.formeln.length > 2; formeln(K, .24, n ? .4 : .43, n ? .078 : .095, n ? .27 : .28, 1.25); merke(K, 1.45, .42, b - 1.6); } bringeAn(B, K.s, 0); });
}
function maleStrich(B, s, von = 0, bis = s.p.length - 1) { const g = B.stift, k = B.k; g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round'; g.lineWidth = STRICH * .8 * k * s.dick; g.strokeStyle = kreide(s.farbe, g); g.beginPath(); g.moveTo(s.p[von][0] * k, s.p[von][1] * k); for (let i = von + 1; i <= bis; i++) g.lineTo(s.p[i][0] * k, s.p[i][1] * k); g.stroke(); }
let laufend = [];
// Schreibt ein Tafelbild. Mit dauer (Sekunden) entsteht es Strich für Strich wie von Geisterhand
export function schreibe(B, name, dauer = 0) {
  const K = new Anschrieb(); BILDER[name](K, ...B.flaeche); bringeAn(B, K.s, dauer);
}
function bringeAn(B, striche, dauer) {
  brichAb(B); B.stift; B.wische(); B.beschrieben = true; B.hand = false; B.fassung = (B.fassung || 0) + 1; if (!dauer) { for (const s of striche) maleStrich(B, s); B.tex.needsUpdate = true; return; }
  laufend.push({ B, s: striche, i: 0, j: 0, tempo: striche.reduce((n, s) => n + s.p.length + 2, 0) / dauer, rest: 0 });
}
// Für Blätter, die während eines Versuchs weiterwachsen (livetafel.js): von den Maßen des Blatts auf die Tafel im Raum vergrößern,
// alles neu anschreiben oder nur die neuen Striche dazusetzen
export function passeAn(B, K) { const [b, h] = B.flaeche, k = Math.min(b / BLATT[0], h / BLATT[1]), u = (b - BLATT[0] * k) / 2, v = (h - BLATT[1] * k) / 2; for (const s of K.s) { s.p = s.p.map(([x, y]) => [u + x * k, v + y * k]); s.dick *= k; } return K.s; }
export function schreibeMit(B, striche, neu, dauer = .5) { if (neu) bringeAn(B, striche, 0); else if (striche.length) laufend.push({ B, s: striche, i: 0, j: 0, tempo: striche.reduce((n, s) => n + s.p.length + 2, 0) / dauer, rest: 0 }); return B.fassung; }
// Tafelbild zu einem Versuch, passend vergrößert. A313 hat nur ein Blatt; in A314 rutscht das vordere hoch, damit beide zu sehen sind
export function schreibeVersuch(raum, id, titel, frage, { dauer = 0, schieben = true } = {}) {
  blaetter(raum).forEach((B, i) => { const K = new Anschrieb(); (i ? hinten : vorne)(K, id, titel, frage); bringeAn(B, passeAn(B, K), dauer); });
  if (schieben) zeigeBeideBlaetter(raum);
}
// Beim erneuten Öffnen eines Versuchs die Position unabhängig vom Anschrieb korrigieren.
export function zeigeBeideBlaetter(raum) {
  const [V, H] = blaetter(raum);
  if (H && Math.abs(V.ziel - H.ziel) < V.h) { V.schiebe(9); H.schiebe(V.ziel - H.h - .04); }
}
export function schreibeNormal(raum) { if (NORMAL[raum]) beschrifte(raum); else for (const B of blaetter(raum)) { brichAb(B); B.stift; B.wische(); B.hand = false; } }
const brichAb = B => { laufend = laufend.filter(l => l.B !== B); };
export function kreideSchritt(dt) {
  if (!laufend.length) return false; for (const l of laufend) { l.rest += l.tempo * dt; while (l.rest >= 1 && l.i < l.s.length) { const s = l.s[l.i], n = Math.min(s.p.length - 1 - l.j, Math.floor(l.rest)); if (n > 0) maleStrich(l.B, s, l.j, l.j + n); l.j += Math.max(0, n); l.rest -= Math.max(1, n); if (l.j >= s.p.length - 1) { l.i++; l.j = 0; l.rest -= 2; } } l.B.tex.needsUpdate = true; } laufend = laufend.filter(l => l.i < l.s.length); return true;
}
const blaetter = raum => tafeln.find(t => t.raum === raum)?.blaetter || []; // [vorderes, hinteres]
const NORMAL = { A314: ['ohm', 'kennlinie'], A316: ['schroedinger', 'kasten'] }, ESCAPE = { A314: ['flaechensatz', 'auftrag314'], A316: ['welle', 'auftrag316'] }, TOUR = { A316: ['welle', 'ueberlagerung'] };
export const beschrifte = (raum, escape = false, dauer = 0) => schreibeSatz((escape ? ESCAPE : NORMAL)[raum], raum, dauer), beschrifteTour = (raum, dauer = 0) => schreibeSatz(TOUR[raum], raum, dauer);
const schreibeSatz = (namen, raum, dauer) => blaetter(raum).forEach((B, i) => schreibe(B, namen[i], dauer));
export function baueTafelbilder() { for (const n in NORMAL) beschrifte(n); }
// Tafelanschrieb und Stellung der Blätter merken und später wiederherstellen
export function merke(raum) { return blaetter(raum).map(B => { brichAb(B); B.stift; const c = document.createElement('canvas'); c.width = B.g2.canvas.width; c.height = B.g2.canvas.height; c.getContext('2d').drawImage(B.g2.canvas, 0, 0); return { B, c, beschrieben: B.beschrieben, hand: B.hand, y: B.ziel }; }); }
export function stelleHer(l) { for (const { B, c, beschrieben, hand, y } of l) { brichAb(B); B.stift; B.g2.globalAlpha = 1; B.g2.drawImage(c, 0, 0); B.beschrieben = beschrieben; B.hand = hand; B.tex.needsUpdate = true; B.schiebe(y); } }
