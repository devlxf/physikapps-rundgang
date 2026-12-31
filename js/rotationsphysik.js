// Rechnung zu allen Versuchen aus Schrank 1 in A316 (Kreisbewegung, Fliehkraft, Trägheitsmoment, Hohlspiegel, Erde und Himmel).
// Kein three.js, kein Bildschirm: werkzeuge/pruefe_dreh.mjs rechnet damit nach. Längen in m, Massen in kg, Frequenzen in Hz, Winkel im Bogenmaß.
export const g0 = 9.81;
const { PI, sin, cos, tan, asin, acos, sqrt, abs, min, max, exp, sign, atan2, hypot, floor, log10 } = Math, zp = 2 * PI, klemm = (x, a, b) => min(b, max(a, x));

// ---------------------------------------------------------------- Rotor mit Radiergummi, Stroboskop
export const RO = { r: .052, mu: [.72, .78] };                      // Abstand des Schwerpunkts von der Achse; Haftreibungszahl Gummi auf Kunststoff, bei jedem Einlegen etwas anders
export const rotorgrenze = (mu, r = RO.r) => sqrt(g0 / (mu * r)) / zp;  // kleinste Drehfrequenz, bei der die Haftreibung das Gewicht trägt
export const reibungszahl = (f, r = RO.r) => g0 / ((zp * f) ** 2 * r);
export const stehbilder = (f, fb, n = 6, eps = .012) => { for (let k = 1; k <= n; k++) { const q = k * f / fb; if (abs(q - Math.round(q)) < eps * k && Math.round(q) > 0) return k; } return 0; }; // so viele stehende Marken, 0: nichts steht
// ---------------------------------------------------------------- Kugelschwebe
// Kräfte je kg im mitrotierenden System (radial nach außen, vertikal nach oben).
export function schwebekraefte(a,f,R) {
  const x = (zp*f)**2 * R*sin(a);
  return {x,y:-g0,betrag:hypot(x,g0)};
}
export const schwebewinkel = (f, R) => { const c = g0 / ((zp * f) ** 2 * R); return c < 1 ? acos(c) : 0; };
export const schwebehoehe = (f, R) => R * (1 - cos(schwebewinkel(f, R)));
export function schwebe(q, dt, f, R, daempf = 1.1) { // q = { a, v }: Winkel gegen die Senkrechte; Kugel rollt in der Rinne (Faktor 5/7)
  const w = zp * f, n = Math.ceil(dt / .002), h = dt / n; for (let i = 0; i < n; i++) { q.v += h * (5 / 7 * (w * w * sin(q.a) * cos(q.a) - g0 / R * sin(q.a)) - daempf * q.v); q.a += h * q.v; if (q.a < .004) { q.a = .004; q.v = max(0, q.v); } } return q;
}
// ---------------------------------------------------------------- Rotierendes Pendel: kleine Schwingung in der Ebene, der Bügel dreht nur den Aufhängepunkt
export function pendel(q, dt, l, tau = 90) { const w2 = g0 / l, n = Math.ceil(dt / .004), h = dt / n; for (let i = 0; i < n; i++) { q.vx -= h * (w2 * q.x + 2 / tau * q.vx); q.vz -= h * (w2 * q.z + 2 / tau * q.vz); q.x += h * q.vx; q.z += h * q.vz; } return q; }
export const foucault = breite => 23.934 / max(1e-9, abs(sin(breite))); // Stunden für eine volle Drehung der Schwingungsebene
// ---------------------------------------------------------------- Zentralkraft
export const zentralkraft = (m, r, f) => m * (zp * f) ** 2 * r;
// ---------------------------------------------------------------- Kerzen auf dem Drehteller
export const KZ = { aus: 1, tau: .35 };                              // Fahrtwind in m/s, der die Flamme ausbläst, und wie lange er dafür braucht
export const flammenneigung = (f, r) => atan2((zp * f) ** 2 * r, g0); // mit Glasring: nach innen
export const windneigung = (f, r) => 1.2 * (1 - exp(-zp * f * r / .32)); // ohne Glasring: nach hinten
// ---------------------------------------------------------------- Zentrifugalküvette: flache Kammer mit der halben Breite b, Füllhöhe H
export const scheitel = (f, b, H) => H - b * b * (zp * f) ** 2 / (6 * g0);
export function wasserlinie(f, b, H) { // y(x) der Oberfläche; liegt der Scheitel unter dem Boden, bleibt die Mitte trocken
  const k = (zp * f) ** 2 / (2 * g0), y0 = scheitel(f, b, H); if (y0 >= 0) return x => y0 + k * x * x; let lo = 0, hi = b; for (let i = 0; i < 50; i++) { const x0 = (lo + hi) / 2, v = k * ((b ** 3 - x0 ** 3) / 3 - x0 * x0 * (b - x0)); v > H * b ? lo = x0 : hi = x0; } const x0 = lo; return x => max(0, k * (x * x - x0 * x0));
}
// ---------------------------------------------------------------- Nutrolle und Seil: links erregt, rechts fest
export const NW = { L: 1.02, mu: .0125, daempf: .28 };                // Seillänge in m, Masse je Meter in kg/m, Dämpfung je Meter
export const seiltempo = F => sqrt(F / NW.mu);
export const eigenfrequenz = (n, F) => n * seiltempo(F) / (2 * NW.L);
export function seilwelle(x, f, F) { // komplexe Auslenkung bei x für die Erregung 1 am Anfang: [Re, Im]
  const k = zp * f / seiltempo(F), a = NW.daempf, sh = (u, v) => [Math.sinh(u) * cos(v), Math.cosh(u) * sin(v)], [p, q] = sh(a * (NW.L - x), k * (NW.L - x)), [r, s] = sh(a * NW.L, k * NW.L), d = r * r + s * s || 1e-12; return [(p * r + q * s) / d, (q * r - p * s) / d];
}
// Bewegung des Seilanfangs in m: [senkrecht, waagerecht] zur Phase p. bohrung 0 … 2: Hub 0, 5, 10 mm; schräge Nut: dazu 7 mm waagerecht; versatz: Winkel zwischen Nut und Bohrung
export const NB = { hub: [0, .005, .01], quer: .005 };
export const nutbewegung = (bohrung, schraeg, versatz) => ({ y: NB.hub[bohrung], z: schraeg ? NB.quer : 0, d: versatz });
export const seilanfang = (B, p) => [B.y * cos(p), B.z * cos(p + B.d)];
export const schwingform = B => { const { y, z, d } = B; if (!y && !z) return 'Ruhe'; if (!z) return 'linear, senkrecht'; if (!y) return 'linear, waagerecht'; if (abs(sin(d)) < .02) return 'linear, schräg'; if (abs(cos(d)) < .02) return abs(y - z) < 1e-4 ? 'zirkular' : 'elliptisch'; return 'elliptisch, schräg'; };
// ---------------------------------------------------------------- Metallreifen: Der Umfang bleibt gleich, die Ellipse wird mit ω² breiter
export const RF = { k: 1.5, f: 8 };
export const abplattung = f => { const x = RF.k * (f / RF.f) ** 2; return .24 * x / (1 + x); };        // Anteil e: Halbachsen a = R (1 + e'), b = R (1 − e)
export function ellipse(e, R) { const b = R * (1 - e); let lo = R, hi = 1.5 * R; for (let i = 0; i < 40; i++) { const a = (lo + hi) / 2, h = ((a - b) / (a + b)) ** 2; (a + b) * (1 + 3 * h / (10 + sqrt(4 - 3 * h))) > 2 * R ? hi = a : lo = a; } return { a: lo, b }; }
// ---------------------------------------------------------------- Fliehkraftregler: zwei Kugeln an Armen, eine Feder drückt die Hülse nach unten
export const FL = { l: .1, r0: .012, s: .055, m: .063, D: 34, huelse: .02 };  // Armlänge, Abstand des Gelenks, Anlenkpunkt, Masse je Kugel, Federhärte, Masse der Hülse
export function reglerwinkel(f, P = FL) { const w2 = (zp * f) ** 2, M = a => w2 * (P.r0 + P.l * sin(a)) * P.l * cos(a) - sin(a) * (g0 * P.l + (P.D * 2 * P.s * (1 - cos(a)) + P.huelse * g0) * P.s / P.m); let lo = 0, hi = 1.45; if (M(1e-4) <= 0) return 0; for (let i = 0; i < 50; i++) { const a = (lo + hi) / 2; M(a) > 0 ? lo = a : hi = a; } return lo; }
export const reglerhub = (f, P = FL) => 2 * P.s * (1 - cos(reglerwinkel(f, P)));
export const RV = { voll: .06, last: .35 };                           // Hub, bei dem das Ventil ganz zu ist; Einbruch durch die Last
export const ventil = f => klemm(1 - reglerhub(f) / RV.voll, 0, 1);
// ---------------------------------------------------------------- Zwei Kugeln auf der Stange, mit einem Faden verbunden
export const KP = { m: [.025, .058], faden: .11, halb: .15, r: [.0095, .0125], mu: .012 };
export const ausgewogen = (P = KP) => P.faden * P.m[1] / (P.m[0] + P.m[1]);  // Abstand der leichten Kugel von der Achse
export function kugelpaar(q, dt, f, P = KP) { // q = { x, v }: x Abstand der leichten Kugel links von der Achse; der Faden ist gespannt
  const w2 = (zp * f) ** 2, M = P.m[0] + P.m[1], n = Math.ceil(dt / .002), h = dt / n; for (let i = 0; i < n; i++) { const F = w2 * (P.m[0] * q.x - P.m[1] * (P.faden - q.x)), R = P.mu * M * g0; if (q.v === 0 && abs(F) <= R) continue; const a = (F - (q.v ? sign(q.v) : sign(F)) * R) / M, v = q.v + a * h; q.v = q.v && v * q.v < 0 && abs(F) <= R ? 0 : v; q.x += q.v * h; const lo = P.faden - P.halb + P.r[1], hi = P.halb - P.r[0]; if (q.x >= hi || q.x <= lo) { q.x = klemm(q.x, lo, hi); q.v = 0; q.an = true; break; } } return q;
}
// ---------------------------------------------------------------- Trägheitsmoment: Ein Gewicht am Faden treibt die Achse an
export const TM = { rolle: .02, fall: .55, stab: { J: 5.2e-4, m: .1 }, achse: 1.4e-5, reib: 1.1e-4, scheiben: [[.15, 1.02], [.11, .72], [.075, .21]] }; // Schnurrolle, Fallweg; Stab mit Achse, Masse eines Messingstücks; Reibungsmoment in N·m
export const stabmoment = r => TM.stab.J + TM.achse + 2 * TM.stab.m * r * r;
export const scheibenmoment = i => TM.achse + (i < 0 ? 0 : TM.scheiben[i][1] * TM.scheiben[i][0] ** 2 / 2);
export const fallbeschleunigung = (J, m) => max(0, (m * g0 * TM.rolle - TM.reib) * TM.rolle / (J + m * TM.rolle ** 2));
export const fallzeit = (J, m, h = TM.fall) => sqrt(2 * h / fallbeschleunigung(J, m));
// ---------------------------------------------------------------- Paar Hohlspiegel: f = 10 cm, Abstand der Scheitel 90 cm. Abstände immer vom eigenen Spiegel
export const HP = { f: .16, D: 2, R: .195, warm: { breit: .006, quelle: .02 }, schall: { breit: .03, quelle: .05 } };
export const buendelung = (q, e, art) => { const P = HP[art], a = abs(q - HP.f) + abs(e - HP.f); return 1 / (1 + (a / (art === 'warm' ? .011 : .035)) ** 2); }; // 1: beide genau im Brennpunkt
export const SB = 5.67e-8;
export const strahlung = Tq => SB * (Tq ** 4 - 293 ** 4);              // W/m² gegen Raumtemperatur
export const sensorwaerme = (Tq, G, direkt = .004) => strahlung(Tq) * (.09 * G + direkt) / 18; // K über (unter) Raumtemperatur im Gleichgewicht
export const schallpegel = (G, L0 = 31, still = 30) => 10 * log10(10 ** ((L0 + 10 * log10(G * 60 + 1)) / 10) + 10 ** (still / 10));
// ---------------------------------------------------------------- Erde und Himmel
export const SCHIEFE = 23.44 * PI / 180;
export const sternzeit = (tag, stunde) => { const l = zp * (tag - 80) / 365.25; return ((atan2(cos(SCHIEFE) * sin(l), cos(l)) * 12 / PI + stunde - 12) % 24 + 24) % 24; }; // Stunden, wahre Ortszeit
export const deklination = tag => asin(sin(SCHIEFE) * sin(zp * (tag - 80) / 365.25)); // tag 1 … 365, 80: 21. März
export const tagbogen = (breite, dekl) => { const c = -tan(breite) * tan(dekl); return c >= 1 ? 0 : c <= -1 ? 24 : 24 * acos(c) / PI; }; // Stunden, ohne Lichtbrechung
export const sonnenhoehe = (breite, dekl, stunde) => asin(sin(breite) * sin(dekl) + cos(breite) * cos(dekl) * cos((stunde - 12) * PI / 12));
export const sternhoehe = (breite, dekl, stundenwinkel) => asin(sin(breite) * sin(dekl) + cos(breite) * cos(dekl) * cos(stundenwinkel));
// ---------------------------------------------------------------- Planeten: mittlere Bahnen (Kreise), t in Tagen seit dem 1. Januar 2000, 12 Uhr
// a in AE, T in Tagen, l0: mittlere Länge zum Zeitpunkt null, neig und knoten: Neigung der Bahn und Länge des aufsteigenden Knotens in Grad
export const PLANETENBAHN = [['Merkur', .3871, 87.969, 252.25, 7.0, 48.3], ['Venus', .7233, 224.701, 181.98, 3.39, 76.7], ['Erde', 1, 365.256, 100.46, 0, 0], ['Mars', 1.5237, 686.98, 355.43, 1.85, 49.6], ['Jupiter', 5.2026, 4332.59, 34.4, 1.3, 100.5], ['Saturn', 9.5549, 10759.22, 49.94, 2.49, 113.7]].map(([name, a, T, l0, neig, knoten]) => ({ name, a, T, l0, neig, knoten }));
export const laenge = (i, t) => { const p = PLANETENBAHN[i]; return ((p.l0 * PI / 180 + zp * t / p.T) % zp + zp) % zp; }; // von der Sonne aus
export const MOND = t => (218.3 * PI / 180 + zp * t / 27.3217) % zp;                                                     // von der Erde aus
export function sichtrichtung(i, t) { // Länge und Breite an der Himmelskugel, von der Erde aus gesehen
  const ort = i => { const p = PLANETENBAHN[i], l = laenge(i, t), b = p.neig * PI / 180 * sin(l - p.knoten * PI / 180); return [p.a * cos(b) * cos(l), p.a * cos(b) * sin(l), p.a * sin(b)]; }, [x, y, z] = ort(i), [u, v] = ort(2); return { l: atan2(y - v, x - u), b: atan2(z, Math.hypot(x - u, y - v)) };
}
// ---------------------------------------------------------------- Wassereimer
export const eimergrenze = r => sqrt(g0 / r) / zp;                    // kleinste Frequenz am höchsten Punkt
export const eimerkraft = (m, f, r, w) => m * ((zp * f) ** 2 * r - g0 * cos(w)); // Kraft des Bodens auf das Wasser; w: Winkel gegen den höchsten Punkt
// Wasser im Eimer, in einem Bezugssystem, das sich mit dem Eimer dreht. Zwei Bewegungen, beide getrieben von g und der Drehung:
//   kipp: Die Oberfläche pendelt wie ein Pendel der Länge l (erste Eigenschwingung des Wassers im runden Gefäß); ab: So weit hat sich das Wasser vom Boden gelöst
export const ES = { h: .24, unten: .082, oben: .112, griff: .372, arm: .627, l: .058, daempf: 6, rest: .3 }; // Eimer innen; griff: vom Henkel bis zum Boden; arm: Schulter bis Henkel; rest: Anteil der Querkraft, den das Wasser noch spürt, weil der Eimer beweglich am Henkel hängt und sich mit einstellt (geschätzt)
export function fuellhoehe(liter) { let y = 0, v = 0; const k = (ES.oben - ES.unten) / ES.h; while (v < liter / 1000 && y < ES.h) { v += PI * (ES.unten + k * y) ** 2 * .0005; y += .0005; } return y; }
export const eimerradius = liter => ES.arm + ES.griff - fuellhoehe(liter) / 2;                       // Schulter bis zum Schwerpunkt des Wassers
export function eimerschritt(q, dt) { // q: { w: Winkel gegen den tiefsten Punkt, om, al: Winkelbeschleunigung, liter, kipp, kv, ab, av }; zurück: Liter, die verloren gehen
  if (q.liter < .02) { q.kipp *= .98; q.ab = q.av = 0; return 0; } const h = fuellhoehe(q.liter), r = ES.arm + ES.griff - h / 2, n = max(1, Math.ceil(dt / .002)), d = dt / n, frei = ES.h - h; let weg = 0;
  for (let i = 0; i < n; i++) {
    const quer = ES.rest * (r * q.al + g0 * sin(q.w)), a = r * q.om ** 2 + g0 * cos(q.w); q.kv += (-(quer * cos(q.kipp) + max(0, a) * sin(q.kipp)) / ES.l - ES.daempf * q.kv) * d; q.kipp += q.kv * d; if (abs(q.kipp) > 1.35) { q.kipp = 1.35 * Math.sign(q.kipp); q.kv *= -.2; }
    q.av -= a * d; q.ab += q.av * d; if (q.ab < 0) { q.ab = 0; q.av *= -.1; } const y = q.ab + tan(abs(q.kipp)) * ES.oben; q.rand = y / frei; if (q.ab > frei * .8) weg += q.liter * d * 14; else if (y > frei) weg += min(1, (y - frei) / .05) * q.liter * d * 5;
  } return min(weg, q.liter);
}
