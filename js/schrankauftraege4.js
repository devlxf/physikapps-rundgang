// Zehnte Liste: Reibungselektrizität zum Anfassen und Zubehör für die Wimshurst-Maschine in A313. Aufgaben und Rechnungen, ohne Grafik.
// Aufbauten: reibversuche.js (Ballons, Stäbe, Elektroskop, Ladekabel) und wimshurstzubehoer.js (Papierbüschel, Glimmlampe, Kästchen, Teller).
const { PI, sqrt, exp, max, min, abs, cos, sin, hypot, sign } = Math;
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank: [].concat(schrank) });
const S2 = 'A313-2', S3 = 'A313-3', E0 = 8.854e-12, K = 1 / (4 * PI * E0), g = 9.81;

export const BALLKABEL = [
  auf('ballkabel', 'Zwei Bälle mit dem Hochspannungskabel laden', 'Was machen die Bälle, wenn du sie mit dem Kabel der Hochspannungsquelle berührst?',
    ['Schalte die Quelle ein und führe die Kabelspitze langsam an einen Ball heran. Beobachte ihn vor und nach der Berührung.', 'Berühre auch den zweiten Ball. Lege das Kabel weg und beobachte beide Bälle.', 'Entlade die Bälle. Lade sie dann verschieden auf, den einen am Pluspol und den anderen am Minuspol.'],
    ['Q = 4 π ε_{0} R U', 'F_{C} = 1/(4 π ε_{0}) · Q_{1} Q_{2} / r^{2}'], 'Ein ungeladener Ball wird vom geladenen Kabel angezogen, weil sich in ihm Ladungen verschieben. Bei der Berührung bekommt er die Ladung des Kabels und wird abgestoßen.', ['Ball links', 'Ball rechts', 'r / cm'], ['esBallpaar', 'hv25'], [S3, S2]),
];
export const REIBUNG = [
  auf('luftballons', 'Zwei Luftballons laden sich auf', 'Wie verhalten sich zwei Luftballons, die du mit einem Katzenfell reibst?',
    ['Reibe nur einen Ballon mit dem Fell. Bewege das Fell dabei mehrmals hin und her.', 'Reibe auch den zweiten Ballon. Lege das Fell weg und beobachte beide Ballons.', 'Entlade die Ballons. Streife sie jetzt mit dem Kabel der Hochspannungsquelle ab und vergleiche. Was ändert sich, wenn du für einen Ballon den anderen Pol nimmst?'],
    ['F_{C} = 1/(4 π ε_{0}) · Q_{1} Q_{2} / r^{2}', 'tan α = F_{C} / F_{G}'], 'Beim Reiben gehen Elektronen vom Fell auf den Ballon über. Zwei gleich geladene Ballons stoßen sich ab, zwei verschieden geladene ziehen sich an.', ['Ballon links', 'Ballon rechts', 'Abstand / cm'], ['katzenfell', 'hv25'], [S3, S2]),
  auf('reibstaebe', 'Geriebene Stäbe am Elektroskop', 'Wann geht der Ausschlag des Elektroskops zurück und wann bleibt er?',
    ['Reibe den PVC-Stab am Katzenfell. Nähere ihn dem Elektroskop, ohne es zu berühren, und nimm ihn wieder weg.', 'Berühre das Elektroskop mit dem geriebenen Stab. Was ist jetzt anders, wenn du ihn wegnimmst?', 'Reibe den Acrylglasstab und berühre damit das geladene Elektroskop. Probiere es auch in der anderen Reihenfolge.', 'Halte einen geriebenen Stab nahe an das Elektroskop und tippe es mit dem Finger an. Nimm erst den Finger weg, dann den Stab. Woher kommt die Ladung?'],
    ['Q_{1} + Q_{2} = Q', 'entgegengesetzt gleich: Q = 0'], 'In der Nähe des Stabes verschieben sich die Elektronen im Elektroskop nur. Das heißt Influenz. Bei der Berührung geht Ladung über und bleibt. Entgegengesetzte Ladungen gleichen sich aus.', ['Stab', 'Abstand', 'Ausschlag / Grad'], ['elektroskop', 'reibstab', 'katzenfell'], S3),
];
export const WIMZUBEHOER = [
  auf('wimpapier', 'Wimshurst-Maschine mit Papierbüschel', 'Warum stellt sich das Papierbüschel auf und warum sackt es beim Funken zusammen?',
    ['Dreh die Kurbel und beobachte die Papierstreifen bis zum Überschlag.', 'Ziehe die Kugeln weiter auseinander. Was ändert sich am Büschel und an der Zeit bis zum Funken?', 'Halte die Kurbel kurz vor dem Funken an. Wie lange bleibt das Büschel stehen?'],
    ['U = Q / C', 'U_{Funke} ≈ 3 kV/mm · s'], 'Alle Streifen tragen Ladung mit demselben Vorzeichen und stoßen sich ab. Der Funke gleicht die Ladung aus. Danach fehlt die Abstoßung, bis die Maschine wieder geladen hat.', ['Kugeln / mm', 'Drehzahl', 'Zeit bis zum Funken / s'], ['influenz', 'papierbueschel'], S3),
  auf('wimglimm', 'Glimmlampe zeigt den Minuspol', 'Welcher Pol der Maschine ist negativ?',
    ['Dreh die Kurbel und führe das Kabel der Glimmlampe an den linken Pol. Welche Seite der Lampe leuchtet?', 'Halte das Kabel an den rechten Pol und vergleiche. Welcher Pol ist negativ?', 'Berühre auch die beiden Kugeln, zwischen denen der Funke überspringt. Zu welchem Pol gehört jede Kugel?', 'Entlade die Maschine und fange neu an. Prüfe die Pole noch einmal, denn sie können sich vertauschen.'],
    ['U_{Zünd} ≈ 100 V', 'I = Q / t'], 'In der Glimmlampe leuchtet das Gas an der negativen Elektrode. Leuchtet die Seite am Kabel, berührst du den Minuspol. Leuchtet die andere Seite, ist es der Pluspol.', ['Kabel an', 'leuchtende Seite'], ['influenz', 'glimmlampe'], S3),
  auf('wimkugeln', 'Styroporkügelchen tanzen im Kästchen', 'Was treibt die Kügelchen zwischen Boden und Deckel hin und her?',
    ['Dreh die Kurbel langsam. Ab wann springen die ersten Kügelchen?', 'Dreh schneller und beobachte ein einzelnes Kügelchen. Was geschieht oben und was unten?', 'Halte die Kurbel an. Warum hört die Bewegung nach kurzer Zeit auf?'],
    ['E = U / d', 'Q E > m g'], 'Ein Kügelchen nimmt am Boden Ladung auf, wird von ihm abgestoßen und vom Deckel angezogen. Dort wird es umgeladen und fliegt zurück. So wandert Ladung von Platte zu Platte.', ['Drehzahl', 'Beobachtung', 'nach dem Anhalten'], ['influenz'], S3),
  auf('wimteller', 'Kugel läuft im Metallteller', 'Warum kommt die Kugel auf dem Teller nicht zur Ruhe?',
    ['Dreh die Kurbel und beobachte die Kugel. Wann läuft sie zum Rand, wann zur Mitte?', 'Zähle in 10 Sekunden, wie oft sie den Ring berührt. Dreh schneller und zähle noch einmal.', 'Halte die Kurbel an. Wie lange läuft die Kugel weiter?'],
    ['F = Q E', 'I = n · 2 Q / t'], 'Auf dem Teller bekommt die Kugel dessen Ladung. Sie wird vom entgegengesetzt geladenen Ring angezogen, lädt sich dort um und wird zurückgestoßen. So trägt sie Ladung vom Teller zum Ring.', ['Drehzahl', 'Berührungen in 10 s'], ['influenz'], S3),
];

// ---------------------------------------------------------------- Kräfte zwischen Kugeln an Fäden
export const leiterladung = (U, R) => 4 * PI * E0 * R * U * 1000;              // U in kV → C
// Kraft einer Punktladung q auf eine isolierte Metallkugel (Ladung Q, Halbmesser R) im Abstand d der Mitten, mit Spiegelladung. Positiv: Abstoßung
export const leiterkraft = (q, Q, R, d) => K * (q * Q / (d * d) + q * q * R / d ** 3 - q * q * R * d / (d * d - R * R) ** 2);
export const SPITZE = { r: .008 };                                              // so viel Kugel steckt elektrisch im Stecker am Ende des Kabels
// Luftballon: Die Luft darin trägt sich selbst, muss aber mitbewegt werden. Deshalb ist er leicht und trotzdem träge
export const BALLON = { R: .095, G: .0031 * g, traege: .0031 + 1.5 * 1.2 * 4 / 3 * PI * .095 ** 3, L: .5, a: .15, fell: -2.1e-7, weg: .5 };
export const geriebenauf = (q, ziel, weg, k) => ziel + (q - ziel) * exp(-weg / k);      // jeder weitere Strich bringt weniger
// Abstand der Mitten im Gleichgewicht; a: Abstand der Fäden oben, D: kleinster Abstand, G: Gewichtskraft, L: Fadenlänge bis zur Mitte
export function haengeabstand(q1, q2, { a, G, L, D }) { const f = r => G / L * (r - a) / 2 - K * q1 * q2 / (r * r); let u = D, o = 3; if (f(u) >= 0) return u; for (let i = 0; i < 60; i++) { const m = (u + o) / 2; f(m) < 0 ? u = m : o = m; } return (u + o) / 2; }

// ---------------------------------------------------------------- Elektroskop: Der Zeiger zeigt die Spannung gegen das Gehäuse
export const ESK = { C: 10e-12, pvc: -40e-9, acryl: 36e-9, strich: .16, fleck: .35, streif: .3, grenze: 32e-9 };
export const naehe = d => .6 / (1 + (max(0, d) / .06) ** 2);                    // Anteil der Stabladung, der im Abstand d wirkt
export const eskspannung = (Q, q, d) => (Q + q * naehe(d)) / ESK.C;             // in V
export const ausschlag = U => 80 * (1 - exp(-((abs(U) / 2000) ** 1.6)));         // in Grad
// Ein Isolator gibt nur da Ladung ab, wo er berührt wird: einmal beim Aufsetzen, mehr erst beim Entlangstreifen (weg in m)
export function uebertrage(z, q, neu, weg) { const dq = q * ((neu ? ESK.fleck : 0) + (1 - (neu ? ESK.fleck : 0)) * (1 - exp(-weg / ESK.streif))), Q = max(-ESK.grenze, min(ESK.grenze, z.Q + dq)), ab = Q - z.Q; z.Q = Q; return q - ab; }
export const geerdet = (q, d) => -q * naehe(d);                                  // Ladung, die nach dem Antippen mit dem Finger bleibt

// ---------------------------------------------------------------- Wimshurst-Maschine mit Zubehör
export const WIM = { I: 2.6e-6, C: 90e-12, Umax: 65 };                           // Strom bei einer Umdrehung je Sekunde, Leidener Flaschen, Grenze durch Sprühen in kV
export const funkenspannung = mm => 3 * mm;                                      // kV, Kugeln in Luft
// Ein Zeitschritt der Maschine: U in kV. ab: zusätzlicher Strom durch das Zubehör in A. Rückgabe: Ist ein Funke übergesprungen?
export function maschinenschritt(z, dt, ab = 0) { z.w += z.dreh * 2 * PI * dt; z.U = max(0, z.U + (WIM.I * z.dreh * (1 - z.U / WIM.Umax) - ab) * dt / WIM.C / 1000) * exp(-dt / 40); if (z.U < funkenspannung(z.spalt)) return false; z.U *= .06; return true; }
export const papierhebung = U => U * U / (U * U + 196);                          // 0 hängt, 1 steht ab
// Glimmlampe: ende 0 hängt am Kabel, 1 an der Erde. Es leuchtet die Elektrode, an der die Elektronen ankommen
export const glimmseite = vorzeichen => vorzeichen < 0 ? 0 : 1;
// Leitende Teile je Seite, Ursprung unten in der Mitte der Maschine: Pol auf der Leidener Flasche, Metallstab und Funkenkugel an seinem Ende
export const ARM = { x: .155, y: .24, l: .166, kugel: .012, stab: .003, pol: .009, spitze: .003 };
export function armlage(spalt) { const a = Math.acos((ARM.x - ARM.kugel - spalt / 2000) / ARM.l); return { a, x: ARM.kugel + spalt / 2000, y: ARM.y + ARM.l * Math.sin(a) }; }
// Nächstes leitendes Teil zu einem Punkt: i Seite (0 links), teil, d Abstand zur Oberfläche in m, x und y Mitte des Teils, r sein Radius
export function naechsterLeiter(x, y, spalt) {
  const K = armlage(spalt); let b = null;
  for (const i of [0, 1]) {
    const v = i ? 1 : -1, px = v * ARM.x, kx = v * K.x, ux = kx - px, uy = K.y - ARM.y, t = max(0, min(1, ((x - px) * ux + (y - ARM.y) * uy) / (ARM.l * ARM.l)));
    for (const [teil, cx, cy, r] of [['pol', px, ARM.y, ARM.pol], ['stab', px + ux * t, ARM.y + uy * t, ARM.stab], ['kugel', kx, K.y, ARM.kugel]]) { const d = Math.hypot(x - cx, y - cy) - r; if (!b || d < b.d) b = { i, teil, d, x: cx, y: cy, r }; }
  }
  return b;
}
// Die Kabelspitze dringt nicht in das Metall ein, sie gleitet daran entlang
export function anlegen(x, y, spalt) {
  for (let n = 0; n < 6; n++) { const b = naechsterLeiter(x, y, spalt); if (b.d >= ARM.spitze) break; const u = x - b.x, v = y - b.y, e = Math.hypot(u, v) || 1e-9, s = b.r + ARM.spitze + 1e-4; x = b.x + u / e * s; y = e > 1e-8 ? b.y + v / e * s : b.y - s; }
  return [x, y];
}
export const LAMPE = { U: .1 };                                                  // Zündspannung in kV

// Styroporkügelchen zwischen zwei Platten: Ladung beim Berühren q = 1,64 · 4π ε0 r² E
export const HAGEL = { b: .15, t: .1, h: .08, r: .0026, rho: 18 };
const hm = 4 / 3 * PI * HAGEL.r ** 3 * HAGEL.rho, hq = E => 1.64 * 4 * PI * E0 * HAGEL.r ** 2 * E;
export const mindestspannung = () => sqrt(HAGEL.r * HAGEL.rho * g / (3 * 1.64 * E0)) * HAGEL.h / 1000; // kV
export const neueKuegelchen = (n, zufall = Math.random) => Array.from({ length: n }, () => ({ x: (zufall() - .5) * (HAGEL.b - .01), y: HAGEL.r, z: (zufall() - .5) * (HAGEL.t - .01), u: 0, v: 0, w: 0, q: 0, k: .75 + zufall() * .5 }));
export function hagelschritt(P, U, dt, zufall = Math.random) {
  const E = U * 1000 / HAGEL.h, o = HAGEL.h - HAGEL.r; let auf = 0;
  for (const p of P) {
    if (p.y <= HAGEL.r + 1e-5 && p.v <= 0) { p.q = hq(E) * p.k; if (p.q * E <= hm * g) { p.v = p.y = 0; p.y = HAGEL.r; p.u *= exp(-dt * 20); p.w *= exp(-dt * 20); continue; } const s = .5 * sqrt(E / 1e5); p.u += (zufall() - .5) * s; p.w += (zufall() - .5) * s; p.v = .02; auf++; }
    p.v += (p.q * E / hm - g) * dt; const b = exp(-dt * 9); p.u *= b; p.v *= b; p.w *= b; p.x += p.u * dt; p.y += p.v * dt; p.z += p.w * dt;       // Luft bremst die leichten Kugeln stark
    if (p.y >= o) { p.y = o; p.v = -abs(p.v) * .3; p.q = -hq(E) * p.k; const s = .5 * sqrt(E / 1e5); p.u += (zufall() - .5) * s; p.w += (zufall() - .5) * s; auf++; } else if (p.y < HAGEL.r) { p.y = HAGEL.r; p.v = min(0, p.v); }
    for (const [a, c, L] of [['x', 'u', HAGEL.b], ['z', 'w', HAGEL.t]]) { const m = L / 2 - HAGEL.r; if (abs(p[a]) > m) { p[a] = m * sign(p[a]); p[c] *= -.5; } }
  }
  return auf; // Anzahl der Umladungen: Jede trägt Ladung von Platte zu Platte
}
export const hagelstrom = (auf, U, dt) => dt ? auf * hq(U * 1000 / HAGEL.h) / dt : 0;

// Kugel auf dem Teller: Der Teller lädt sie durch die dünne Schicht allmählich um (je höher die Spannung, desto schneller), der Ring auf einen Schlag
export const TELLER = { R: .115, r: .014, m: .0008, tau: 8, roll: .12 };
export const tellerladung = U => leiterladung(U, TELLER.r) * .6;
export function tellerschritt(k, U, dt, zufall = Math.random) {                  // k: { x, z, u, w, q }
  const q0 = tellerladung(U), rand = TELLER.R - TELLER.r; k.q += (q0 - k.q) * (1 - exp(-dt * U / TELLER.tau));
  const r = hypot(k.x, k.z), e = r > 1e-4 ? [k.x / r, k.z / r] : [1, 0], E = U * 1000 / TELLER.R * (.5 + 2 * (r / TELLER.R) ** 2), F = k.q * E / (TELLER.m * 5 / 3), v = hypot(k.u, k.w);
  if (v < .004 && abs(F) < TELLER.roll) { k.u = k.w = 0; return false; }
  const br = v > 1e-4 ? min(v, TELLER.roll * dt) / v : 0; k.u += e[0] * F * dt - k.u * (br + .5 * dt); k.w += e[1] * F * dt - k.w * (br + .5 * dt); k.x += k.u * dt; k.z += k.w * dt;
  const n = hypot(k.x, k.z); if (n < rand) return false;
  // Am Ring prallt sie ab, wird umgeladen und verliert beim Entlangrollen an Tempo
  const a = [k.x / n, k.z / n], vr = k.u * a[0] + k.w * a[1], s = (zufall() - .5) * .9 * min(1, U / 12); k.x = a[0] * rand; k.z = a[1] * rand; const vt = (k.w * a[0] - k.u * a[1]) * .55 + s, ab = vr > 0 ? -.45 * vr : vr; k.u = ab * a[0] - vt * a[1]; k.w = ab * a[1] + vt * a[0]; k.q = -q0; return vr > .01;
}
