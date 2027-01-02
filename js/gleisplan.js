// Rechnung zur frei gelegten Gartenbahn (grossbahn.js): Gleisstücke, Lage auf der Strecke, freier Boden, Schließen zur Runde.
// Lage: [x, z, w] in Metern und Bogenmaß, Fahrtrichtung (cos w, −sin w); w wächst bei einer Linkskurve. Ohne three, auch für werkzeuge/pruefe_bahnfrei.mjs
const { PI, sin, cos, abs, hypot, max, min, acos, sqrt, atan2, ceil } = Math, ZWEI = 2 * PI;
export const RADIUS = .6, BOGEN = PI / 6, HALB = .062;              // Halbmesser der Kurven, Winkel eines Kurvenstücks, halbe Breite des Zugs mit etwas Luft
export const STUECKE = { k: { L: .15, name: 'Gerade 15 cm' }, g: { L: .3, name: 'Gerade 30 cm' }, G: { L: 1.2, name: 'Gerade 1,2 m' }, l: { L: RADIUS * BOGEN, k: 1, name: 'Kurve links' }, r: { L: RADIUS * BOGEN, k: -1, name: 'Kurve rechts' } };
export const START = [7.72, 7.497, PI / 2];                            // Bahnhof in A314, Fahrtrichtung nach Norden
// Fertige Strecken als Folge von Stücken, l und r Kurven, k g G Geraden
export const FERTIG = {
  rund: ['Runde in A314', 'GggglllGGlllGGGklllGGlllgk'],
  vier: ['Durch A313 und A315', 'GGGGrrrGGGGGrrrGGGGGGGGgkrrrGGGGGrrrGGGgk'],
  alles: ['Durch alle Räume', 'GGGGrrrGGGGGrrrGGGGGGGrrrGGgggklllGGGGGGGGggrrrGkrrrGGGGGGGGGGGgg'],
};
export const DURCHFAHRT = .17;                                       // so hoch ist der Zug: Was höher beginnt, darf über dem Gleis stehen

// Wo liegt ein Punkt s Meter hinter der Lage p auf einem Stück mit Krümmung k (1 links, −1 rechts, 0 gerade)?
export function weiter([x, z, w], k, s) { if (!k) return [x + cos(w) * s, z - sin(w) * s, w]; const q = w + k * s / RADIUS; return [x + k * RADIUS * (sin(q) - sin(w)), z + k * RADIUS * (cos(q) - cos(w)), q]; }

// ---------------------------------------------------------------- Die Strecke
// teile: [{ art, k, L, p: Lage am Anfang, s: Weg bis dahin }]; zu: geschlossene Runde
export class Strecke {
  constructor(start) { this.start = start; this.teile = []; this.zu = false; this.lege('G'); }
  get L() { const t = this.teile.at(-1); return t ? t.s + t.L : 0; }
  get ende() { const t = this.teile.at(-1); return t ? weiter(t.p, t.k, t.L) : this.start; }
  get frei() { return this.teile.length - 1; }                       // ohne das feste Stück am Bahnhof
  lege(art, k = STUECKE[art]?.k || 0, L = STUECKE[art]?.L) { const t = { art, k, L, p: this.ende, s: this.L }; this.teile.push(t); return t; }
  nimm() { const weg = []; this.zu = false; if (this.teile.at(-1).art === 'p') while (this.teile.at(-1).art === 'p') weg.push(this.teile.pop()); else if (this.teile.length > 1) weg.push(this.teile.pop()); return weg; } // die weggenommenen Stücke
  amAnfang([x, z, w] = this.ende) { const [a, b, c] = this.start; return this.teile.length > 4 && hypot(x - a, z - b) < .01 && abs(sin((w - c) / 2)) < .005; } // trifft das Ende genau auf den Bahnhof?
  // Lage bei Weg s. Auf einer Runde geht es vorn weiter, am offenen Ende geradeaus
  bei(s) {
    const L = this.L; if (this.zu) s = (s % L + L) % L; else if (s <= 0) return weiter(this.start, 0, s); else if (s >= L) return weiter(this.ende, 0, s - L);
    let a = 0, b = this.teile.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.teile[m].s <= s) a = m; else b = m - 1; } const t = this.teile[a]; return weiter(t.p, t.k, s - t.s);
  }
  // Fahrzeug mit zwei Achsen: beide stehen auf dem Gleis
  fahrzeug(s, a) { const [x0, z0] = this.bei(s - a), [x1, z1] = this.bei(s + a); return [(x0 + x1) / 2, (z0 + z1) / 2, atan2(z0 - z1, x1 - x0)]; }
  get text() { return this.teile.slice(1).map(t => t.art).join(''); }
  zaehle() { const n = {}; for (const t of this.teile) n[t.art] = (n[t.art] || 0) + 1; return n; }
}
export const punkte = (p, k, L, schritt = .05) => { const n = ceil(L / schritt - 1e-9); return Array.from({ length: n + 1 }, (_, i) => weiter(p, k, L * i / n)); };

// ---------------------------------------------------------------- Liegt etwas im Weg?
// hier: { raeume: {Name: {x0, x1, z0, z1}}, tore: [{ wand, von, bis, a, b, id }], klotz: [{ x, z, b, t, w, was }] }
const ragt = (k, x, z, r) => { const c = cos(k.w || 0), s = sin(k.w || 0), dx = x - k.x, dz = z - k.z, u = c * dx - s * dz, v = s * dx + c * dz; return hypot(max(0, abs(u) - k.b / 2), max(0, abs(v) - k.t / 2)) < r; };
export function torBei(hier, x, z, r = HALB) { return hier.tore.find(o => { const [q, l] = o.wand === 'x' ? [x, z] : [z, x]; return q > o.von - r - .01 && q < o.bis + r + .01 && l > o.a + r && l < o.b - r; }) || null; }
export function stoertBei(hier, x, z, r = HALB) {
  let drin = false; for (const n in hier.raeume) { const R = hier.raeume[n]; if (x > R.x0 + r && x < R.x1 - r && z > R.z0 + r && z < R.z1 - r) { drin = true; break; } }
  if (!drin && !torBei(hier, x, z, r)) return 'die Wand'; const k = hier.klotz.find(k => ragt(k, x, z, r)); return k ? k.was || 'ein Möbelstück' : '';
}
// Was verhindert ein Stück mit Krümmung k und Länge L hinter der Lage p? '' = frei. ohne: Anfang der Strecke nicht prüfen (beim Schließen)
export function imWeg(hier, strecke, p, k, L, schliesst = false) {
  const P = punkte(p, k, L); schliesst ||= strecke.amAnfang(P.at(-1)); for (const [x, z] of P) { const w = stoertBei(hier, x, z); if (w) return w; }
  const alt = strecke.teile, n = strecke.L; for (const t of alt) for (const [i, [x, z]] of punkte(t.p, t.k, t.L).entries()) { const s = t.s + i * t.L / ceil(t.L / .05 - 1e-9); if (n - s < .2 || schliesst && s < .2) continue; for (const [a, b] of P) if (abs(a - x) < .125 && abs(b - z) < .125 && hypot(a - x, b - z) < .125) return 'dein eigenes Gleis'; }
  return '';
}

// ---------------------------------------------------------------- Zurück zum Anfang: kürzester Weg aus Bogen, Gerade, Bogen (Dubins)
// liefert alle vier Möglichkeiten als [[k, L], …], die kürzeste zuerst
export function rueckwege([x0, z0, w0], [x1, z1, w1]) {
  const R = RADIUS, um = a => { a = (a % ZWEI + ZWEI) % ZWEI; return a > ZWEI - 1e-6 || a < 1e-6 ? 0 : a; }, mitte = ([x, z, w], k) => [x - k * R * sin(w), z - k * R * cos(w)], wege = [];
  for (const [a, b] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const [ax, az] = mitte([x0, z0, w0], a), [bx, bz] = mitte([x1, z1, w1], b), d = hypot(bx - ax, bz - az); let richtung = atan2(az - bz, bx - ax), G = d;
    if (a !== b) { if (d < 2 * R - 1e-9) continue; G = sqrt(max(0, d * d - 4 * R * R)); richtung += a * atan2(2 * R, G); } else if (d < 1e-6) richtung = w0;
    const B0 = um(a * (richtung - w0)), B1 = um(b * (w1 - richtung)); wege.push([[a, B0 * R], [0, G], [b, B1 * R]].filter(t => t[1] > 1e-4));
  }
  return wege.sort((p, q) => p.reduce((s, t) => s + t[1], 0) - q.reduce((s, t) => s + t[1], 0));
}
// Schließt die Strecke zur Runde, wenn einer der Wege frei ist und nicht länger als hoechstens wird. '' = geschlossen, sonst der Grund
export function rueckweg(hier, strecke, hoechstens = Infinity) {
  let grund = ''; for (const w of rueckwege(strecke.ende, strecke.start)) { if (w.reduce((s, t) => s + t[1], 0) > hoechstens) { grund ||= 'der weite Weg'; continue; } let p = strecke.ende, g = ''; for (const [k, L] of w) { g = imWeg(hier, strecke, p, k, L, true); if (g) break; p = weiter(p, k, L); } if (!g) return { weg: w }; grund ||= g; }
  return { grund: grund || 'die enge Kurve' };
}
export function schliesse(strecke, weg) { for (const [k, L] of weg) strecke.lege('p', k, L); strecke.zu = true; }
