// Dritter Teil der Schrankversuche: Aufgaben und Rechnungen, ohne Grafik. Kompass im Spulenfeld, Helmholtz-Spulenpaar 555 06,
// Kubisches Magnetmodell 560 61, Käfigläufer und Glühdrahtröhre 413 51 nach den Gerätekarten von Leybold, dazu die Salzflamme.
// Aufbauten: erdfeldversuche.js, magnetmodell.js, kaefiglaeufer.js, gluehdrahtroehre.js und salzflamme.js.
const { PI, sin, cos, sqrt, abs, max, min, hypot, atan2, exp, sign, log } = Math, M0 = 4e-7 * PI;
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank: [].concat(schrank) });
const S4 = 'A313-4', O4 = 'A313-O4';

// ---------------------------------------------------------------- Kompass zwischen Erdfeld und Spulenfeld
export const FELD3 = [
  auf('erdfeldkompass', 'Kompass im Spulenfeld · Wie stark ist das Erdmagnetfeld?', 'Wie misst man das Magnetfeld der Erde nur mit einem Kompass und einer Spule?',
    ['Der Strom ist noch null. Drehe die Spule, bis die Nadel auf der Skala genau auf 0 Grad zeigt. Dann liegt die Spulenachse quer zum Erdmagnetfeld.', 'Schalte ein und erhöhe den Strom langsam. Bei welcher Stromstärke steht die Nadel genau im Winkel von 45 Grad?', 'Berechne für diesen Strom das Feld der Spule. Prüfe dein Ergebnis mit umgepoltem Strom und mit den beiden anderen Spulen.'],
    ['tan α = B_{Spule} / B_{Erde}', 'α = 45°: B_{Spule} = B_{Erde}', 'B_{Helmholtz} = 0,716 μ_{0} n I / R'], 'Beide Felder überlagern sich, und die Nadel zeigt in die Richtung der Summe. Bei 45 Grad sind beide gleich stark. Damit ist das Erdfeld auf das bekannte Feld einer Spule zurückgeführt.', ['Spule', 'I / mA', 'α / °', 'B_{Spule} / µT'], ['helmholtz', 'helmholtzklein', 'spuleAcryl', 'mfKompass'], [S4, O4]),
  auf('helmholtzpaar', 'Helmholtz-Spulenpaar · Das Feld dazwischen', 'Warum stellt man zwei Spulen genau im Abstand ihres Radius auf?',
    ['Schalte nur eine der beiden Spulen ein. Fahre die Hallsonde langsam auf der Achse hindurch und zeichne die Kurve auf.', 'Wiederhole die Messung mit der anderen Spule und dann mit beiden zusammen. Vergleiche die drei Kurven in der Mitte.', 'Pole eine Spule um. Was misst die Sonde jetzt genau in der Mitte? Untersuche zum Schluss, wie das Feld vom Strom abhängt.'],
    ['B = B_{1} + B_{2}', 'B_{Mitte} = (4/5)^{3/2} μ_{0} n I / R'], 'Die Felder beider Spulen addieren sich. Ist der Abstand so groß wie der Radius, gleicht der Anstieg der einen genau den Abfall der anderen aus. In der Mitte ist das Feld fast überall gleich.', ['Schaltung', 'I / A', 'x / cm', 'B / mT'], ['helmholtzklein', 'ofNeva7310'], O4),
];
// Erdmagnetfeld in Heidenheim: 48 µT unter 65° nach unten, waagerecht bleiben gut 20 µT
export const BERDE = 48e-6 * cos(65 * PI / 180);
export const PAAR = { n: 320, R: .068, Imax: 1.5, y: .235 }, HELM = (8 / (5 * sqrt(5))) * M0;      // Leybold 555 06: 320 Windungen, mittlerer Radius 68 mm
export const KOMPASS = [
  { n: 'große Helmholtz-Spulen', kurz: 'groß', k: HELM * 154 / .2, Imax: 60, stufe: .5 },
  { n: 'kleines Helmholtz-Paar', kurz: 'klein', k: HELM * PAAR.n / PAAR.R, Imax: 10, stufe: .1 },
  { n: 'rote Spule im Acrylrahmen', kurz: 'rot', k: M0 * 120 / hypot(.4, .12), Imax: 120, stufe: 1 },
];
export const spulenfeld = (i, mA) => KOMPASS[i].k * mA / 1000;                                         // T, in der Mitte der Spule
// Nadel gegen die Nullmarke der Skala. dreh: Spulenachse aus der Ost-West-Richtung verdreht (rad), Skala sitzt fest an der Spule
export function nadelgegen(i, mA, dreh) { const B = spulenfeld(i, mA), n = BERDE - B * sin(dreh), o = B * cos(dreh); return [atan2(o, n) + dreh, hypot(n, o)]; }
export const strom45 = i => 1000 * BERDE / KOMPASS[i].k;                                              // mA
// Feld des kleinen Paars auf der Achse, x von der Mitte aus. a, b: Umlaufsinn der hinteren und vorderen Spule (1, 0, −1)
export function paarfeld(I, x, a = 1, b = 1) { const { n, R } = PAAR, f = u => M0 * n * I * R * R / 2 / (R * R + u * u) ** 1.5; return a * f(x + R / 2) + b * f(x - R / 2); }
export const PAARSCHALTUNG = [{ n: 'nur vorn', a: 0, b: 1 }, { n: 'nur hinten', a: 1, b: 0 }, { n: 'beide gleich', a: 1, b: 1 }, { n: 'eine umgepolt', a: -1, b: 1 }];

// ---------------------------------------------------------------- Käfigläufer
export const DREH3 = [
  auf('kaefiglaeufer', 'Käfigläufer · Der einfachste Elektromotor', 'Wie dreht sich ein Käfig aus Aluminium mit, obwohl ihn kein Magnet anzieht und kein Kabel zu ihm führt?',
    ['Setze den Käfig zwischen die Pole des Hufeisenmagneten und lass den Magneten langsam rotieren. Was macht der Käfig?', 'Vergleiche die Drehzahlen von Magnet und Käfig. Bremse den Käfig etwas ab. Kann er jemals genauso schnell werden wie der Magnet?', 'Ersetze den Magneten durch drei Spulen am Stelltrafo, zwei davon hängen über einen Kondensator. Setze auch den aufgesägten Käfig und die Magnetnadel ein und vergleiche.'],
    ['s = (f_{Feld} - f_{Läufer}) / f_{Feld}', 'M ~ f_{Feld} - f_{Läufer}'], 'Das drehende Feld induziert Ströme in den Stäben des Käfigs. Nach der Lenzschen Regel läuft er dem Feld hinterher, bleibt aber immer etwas langsamer. So arbeiten die meisten Motoren in Fabriken.', ['Läufer', 'f_{Feld} / Hz', 'f_{Läufer} / Hz', 'Schlupf / %'], ['mfDrehmodelle', 'mfKaefig'], S4),
];
// c: Drehmoment je Unterschied der Winkelgeschwindigkeiten in N·m·s, J: Trägheitsmoment, syn: Kippmoment der Magnetnadel in N·m
export const LAEUFER = [{ n: 'Käfig', c: 1e-5, J: 1.5e-5 }, { n: 'Käfig, aufgesägt', c: 1.5e-7, J: 1.5e-5 }, { n: 'Aluminiumdose', c: 1.35e-5, J: 1.7e-5 }, { n: 'Magnetnadel', c: 1e-7, J: 1.4e-6, syn: 2.6e-5 }];
export const LAGER = 5e-6, KIPP = 60, LUFT = 5e-9, spulenfeldstaerke = U => 1.1 * (U / 25) ** 2; // Luftwiderstand in N·m·s², Feld der drei Spulen zum Quadrat, verglichen mit dem Magneten
// LAGER: Reibung an der Spitze in N·m, Kippfrequenz in rad/s
// Zeitschritt: z.phi Läufer, z.om seine Winkelgeschwindigkeit, z.feld Winkel des Drehfelds, wf dessen Winkelgeschwindigkeit, k Feldstärke zum Quadrat, last in N·m
export function laeuferschritt(z, art, wf, k, last, dt) {
  const L = LAEUFER[art], d = wf - z.om, M = k * L.c * d / (1 + (d / KIPP) ** 2) + (L.syn ? sqrt(k) * L.syn * sin(z.feld - z.phi) : 0), R = LAGER * (L.syn ? .25 : 1) + last;
  if (abs(z.om) < .02 && abs(M) <= R * 1.15) { z.om = 0; return; }
  const v = z.om + M / L.J * dt, r = R / L.J * dt; z.om = abs(v) <= r ? 0 : v - sign(v) * r; z.om -= z.om * (L.syn ? 1.6 : .02) * dt; z.phi += z.om * dt;
}
// Endwert der Frequenz für einen Käfig unter Last
export const laeuferfrequenz = (art, f, k, last) => { const L = LAEUFER[art], w = 2 * PI * f; let a = 0, b = w; const M = o => k * L.c * (w - o) / (1 + ((w - o) / KIPP) ** 2) - LAGER - last - L.J * .02 * o; if (M(0) <= 0) return 0; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; M(m) > 0 ? a = m : b = m; } return a / (2 * PI); };

// ---------------------------------------------------------------- Kubisches Magnetmodell 560 61: Weißsche Bezirke
export const MODELL3 = [
  auf('magnetmodell', 'Weißsche Bezirke · Kubisches Magnetmodell', 'Warum ist ein Eisennagel nicht magnetisch, obwohl er aus lauter kleinen Magneten besteht?',
    ['Bringe die Nadeln mit dem schwachen Magneten durcheinander und warte, bis sie ruhen. Suche Bezirke, in denen alle Nadeln in dieselbe Richtung zeigen.', 'Erhöhe den Spulenstrom ganz langsam. An welchen Stellen drehen sich die Nadeln zuerst? Wann klappt eine ganze Reihe auf einmal um?', 'Stelle den Strom nach der Sättigung auf null und danach auf negative Werte. Vergleiche deine Kurve mit einer Hystereseschleife.'],
    ['M / M_{S} = Mittelwert von cos α', 'M_{R} = M_{S} cos 45° = 0,7 M_{S}'], 'Benachbarte Elementarmagnete richten sich aneinander aus und bilden Weißsche Bezirke. Zeigen die Bezirke in verschiedene Richtungen, heben sie sich nach außen auf. Ein äußeres Feld verschiebt ihre Grenzen, die Bloch-Wände.', ['Lage', 'I / A', 'M / M_{S} in %', 'umgeklappt'], ['mfMagnetmodell', 'helmholtz'], S4),
  auf('graphitschwebe', 'Graphit schwebt · Diamagnetismus', 'Kann ein Stoff ohne Strom und ohne Berührung über einem Magneten schweben?',
    ['Lege das Plättchen aus Graphit auf die Mitte der vier Magnete. Stupse es an und beschreibe, was es tut. Vergleiche mit Aluminium und Eisen.', 'Miss die Höhe: Schiebe Papierblätter darunter, jedes ist 0,1 mm dick. Bei wie vielen Blättern liegt das Plättchen auf?', 'Verändere die Dicke des Plättchens und trage die Höhe auf. Was geschieht, wenn alle Magnete gleich herum stehen?'],
    ['F_{mag} = m g', 'B_{innen} < B_{außen}'], 'Diamagnetische Stoffe werden aus einem Magnetfeld herausgedrängt. Das Plättchen schwebt dort, wo diese Kraft so groß ist wie seine Gewichtskraft. Über dem Schachbrett ist das Feld in der Mitte am schwächsten, deshalb bleibt es dort gefangen.', ['Stoff', 'd / mm', 'Blätter', 'Plättchen'], ['mfGraphit'], S4),
];
// Schachbrett aus Würfeln der Kante a: Das Feld fällt nach oben mit exp(−k y) ab, k = √2 π / a. w: Energiedichte im Plättchen direkt an den Würfeln in J/m³,
// aus B = 1,05 T, χ = −45 · 10⁻⁵ quer zu den Schichten und −8,5 · 10⁻⁵ längs. rho in kg/m³, b Kantenlänge des Plättchens, blatt Papierdicke in m, f Schwingung zur Seite in Hz
export const GRAPHIT = { a: .012, k: Math.SQRT2 * Math.PI / .012, w: 58.8, rho: 2200, b: .014, blatt: 1e-4, f: 3.2 };
export const schwebehoehe = d => { const { k, w, rho } = GRAPHIT, q = 2 * k; return max(0, log(w * q / (rho * 9.81) * (1 - exp(-q * d)) / (q * d)) / q); };
// 11 × 11 Plätze im Abstand von 13 mm, in den vier Ecken sitzen Schrauben: 96 Quadrate und 117 Nadeln
export const NADELN = (() => { const a = .013, O = []; for (let r = 0; r < 11; r++) for (let q = 0; q < 11; q++) if (!(r % 10 === 0 && q % 10 === 0)) O.push([(q - 5) * a, (r - 5) * a]); return O; })();
const NG = .013, NL = .004, EPS2 = .0025 ** 2, NH0 = 1 / (NG * NG), NJ = 2 * NL * NH0 / (55 * 55), NR = .03 * 2 * NL * NH0, NP = (() => { const P = []; NADELN.forEach((a, i) => NADELN.forEach((b, j) => { const x = b[0] - a[0], z = b[1] - a[1]; if (j > i && hypot(x, z) < 2.9 * NG) P.push(i, j, x, z); })); return new Float64Array(P); })();
export const FELDJE = 2;                                                                               // äußeres Feld je Ampere in der Einheit des Modells
const mc = new Float64Array(117), ms = new Float64Array(117), mm = new Float64Array(117);
// Alle Nadeln um dt weiter: zwei Pole je Nadel, Kräfte zwischen Nachbarn bis zum Abstand 2,9, äußeres Feld H in Richtung hw, lokal(i): zusätzliches Feld [x, z]
// Liefert true, solange sich etwas bewegt
export function nadelschritt(t, w, H, hw, dt, lokal = null) {
  const N = 117; for (let i = 0; i < N; i++) { mc[i] = cos(t[i]) * NL; ms[i] = sin(t[i]) * NL; } mm.fill(0);
  for (let k = 0; k < NP.length; k += 4) {
    const i = NP[k], j = NP[k + 1], X = NP[k + 2], Z = NP[k + 3], ci = mc[i], si = ms[i], cj = mc[j], sj = ms[j];
    for (let p = 0; p < 4; p++) { const a = p & 1 ? 1 : -1, b = p & 2 ? 1 : -1, dx = X + b * cj - a * ci, dz = Z + b * sj - a * si, r2 = dx * dx + dz * dz + EPS2, f = a * b / (r2 * sqrt(r2)); mm[j] += b * f * (cj * dz - sj * dx); mm[i] -= a * f * (ci * dz - si * dx); }
  }
  const hx = H * NH0 * cos(hw), hz = H * NH0 * sin(hw); let lebt = false;
  for (let i = 0; i < N; i++) {
    let x = hx, z = hz; if (lokal) { const l = lokal(i); x += l[0] * NH0; z += l[1] * NH0; } const M = mm[i] + 2 * (mc[i] * z - ms[i] * x);
    if (abs(w[i]) < .05 && abs(M) < NR) { w[i] = 0; continue; } lebt = true; const v = w[i] + M / NJ * dt, r = NR / NJ * dt; w[i] = (abs(v) < r ? 0 : v - sign(v) * r) * (1 - 16 * dt); t[i] += w[i] * dt;
  }
  return lebt;
}
export const magnetisierung = (t, hw) => { let m = 0; for (let i = 0; i < 117; i++) m += cos(t[i] - hw); return m / 117; };

// ---------------------------------------------------------------- Glühdrahtröhre 413 51 mit Galton-Pfeife 412 70
export const HOERGRENZE = [
  auf('gluehdrahtroehre', 'Glühdrahtröhre · Schall an der Hörgrenze', 'Wie misst man die Wellenlänge eines Tons, den kaum noch jemand hören kann?',
    ['Verkleinere den Schiebewiderstand langsam, bis der Draht mäßig rot glüht. Verdunkle den Raum.', 'Schalte die Galton-Pfeife ein. Verändere ihre Länge ein wenig, bis der Draht abwechselnd helle und dunkle Stellen zeigt.', 'Stelle die Marken auf zwei dunkle Stellen und zähle die Abstände dazwischen. Berechne Wellenlänge und Frequenz. Vergleiche mit der Frequenz der Pfeife.'],
    ['λ = 2 · d / n', 'f = c / λ', 'f_{Pfeife} = c / (4 (l + 2,4 mm))'], 'Wo die Luft kräftig hin und her schwingt, kühlt sie den Draht und er wird dunkel. An den Knoten ruht sie, dort glüht er hell. Von dunkel zu dunkel ist es eine halbe Wellenlänge. In der heißen Röhre läuft der Schall bis zu 15 % schneller als im Zimmer.', ['l / mm', 'Abstände n', 'Strecke d / cm', 'f_{Pfeife} / kHz'], ['gluehroehre', 'galtonpfeife'], 'A316-3'),
];
// Rohr 30 cm, an einem Ende zu. Widerstand des Drahts aus den Angaben der Anleitung: 20 bis 30 V bei 0,7 bis 1 A
export const GLUEH = { L: .3, r: .004, R: 29, U: 230 * 250 / 1000, Rmax: 110, durch: 1.2, c0: 343.4 };
export const gluehstrom = R => GLUEH.U / (GLUEH.R + R), drahttemperatur = I => 20 + 760 * (I / .85) ** 1.3, rohrschall = I => GLUEH.c0 * (1 + .15 * min(1, I * I));
export const galton = l => GLUEH.c0 / (4 * (l + 2.4) / 1000);                                              // l in mm, Ergebnis in Hz
export const rohrresonanz = (f, c) => .24 / sqrt(cos(2 * PI * f / c * (GLUEH.L + .6 * GLUEH.r)) ** 2 + .24 ** 2);
// Temperatur an der Stelle x (vom geschlossenen Ende aus in m): In den Bäuchen kühlt die bewegte Luft
export const gluehstelle = (T0, x, f, c, s) => T0 - (T0 - 20) * .46 * s * sin(2 * PI * f / c * x) ** 2;

// ---------------------------------------------------------------- Natriumdampf in der Flamme nimmt Natriumlicht auf
export const SALZFLAMME = [
  auf('salzflamme', 'Schatten einer Flamme · Lichtabsorption durch Kochsalz', 'Kann eine leuchtende Flamme einen dunklen Schatten werfen?',
    ['Verdunkle den Raum, schalte die Natriumröhre ein und zünde den Brenner. Was siehst du von der blauen Flamme auf dem Schirm?', 'Streue Kochsalz in die Flamme. Beobachte die Flamme und den Schirm, bis das Salz verbraucht ist.', 'Sage vorher, was mit der Heliumröhre und mit der Halogenleuchte geschieht. Prüfe es und streue jedes Mal gleich viel Salz ein.', 'Blicke mit dem Taschenspektroskop durch die Flamme zur Lampe. Was verändert sich bei 589 nm?'],
    ['h f = E_{2} - E_{1}', 'λ = h c / (E_{2} - E_{1})', 'I = I_{0} e^{-τ}'], 'Natriumatome nehmen genau das Licht auf, das sie selbst aussenden. Sie geben es sofort wieder ab, aber in alle Richtungen. Hinter der Flamme fehlt es deshalb. Licht mit anderer Wellenlänge geht fast ungeschwächt hindurch.', ['Lampe', 'Salz', 'Helligkeit im Schatten / %'], ['aqNatrium', 'aqStrahler', 'lghalogen', 'samBrenner', 'schirm4', 'laborboy', 'lgtasche'], ['A316-7', 'A316-5', 'A316-4', 'A315-4', 'A313-N3']),
];
// Linien: Wellenlänge in nm und Stärke. band: Glühlampe mit allen Farben
export const SALZLAMPEN = [
  { n: 'Natriumröhre', kurz: 'Natrium', farbe: [1, .62, .07], linien: [[588.995, 1], [589.592, .6], [568.5, .07], [615.8, .05], [498, .03]] },
  { n: 'Heliumröhre', kurz: 'Helium', farbe: [1, .66, .42], linien: [[587.562, 1], [667.815, .5], [501.568, .4], [447.148, .3], [492.193, .12], [471.314, .08], [706.519, .15]] },
  { n: 'Halogenleuchte', kurz: 'Halogen', farbe: [1, .93, .8], band: true }];
export const DLINIEN = [[588.995, 1], [589.592, .5]], TAU = 1.9, SALZZEIT = 9;                              // TAU: optische Dicke in der Flammenmitte direkt nach dem Einstreuen, SALZZEIT in s
export const durchlass = (nm, salz, breite = .035) => exp(-TAU * salz * DLINIEN.reduce((s, [l, f]) => s + f * exp(-(((nm - l) / breite) ** 2)), 0));
// Anteil des Lampenlichts, der hinter der Flammenmitte noch ankommt
export const schattenhelle = (lampe, salz) => { const L = SALZLAMPEN[lampe]; if (L.band) return 1 - (1 - durchlass(588.995, salz)) * .15 / 320; const S = L.linien.reduce((s, l) => s + l[1], 0); return L.linien.reduce((s, [nm, f]) => s + f * durchlass(nm, salz), 0) / S; };
