// Zwei Versuche mit Strom im Wasser: das MHD-Boot in der Wanne vom Schrank in A314 und die Elektrolyse in A313.
// Aufgaben und Rechnungen, ohne three.js, damit werkzeuge/pruefe_gross.mjs sie nachrechnen kann. Aufbauten: mhdboot.js, elektrolyse.js
const { abs, max, min, sqrt, exp } = Math;
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank: [].concat(schrank) });
export const zwischen = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P.at(-1)[1]; };

// ---------------------------------------------------------------- MHD-Boot
export const MHD = [auf('mhdboot', 'Boot ohne Schraube: der MHD-Antrieb', 'Was schiebt das Boot an, wenn sich nichts an ihm dreht?',
  ['Sieh dir die Unterseite an: zwei Metallplatten, darüber ein starker Magnet. Überlege, wohin die Lorentzkraft die Ladungen im Wasser drückt.', 'Setze das Boot ins Salzwasser und schalte ein. Tropfe Tinte vor den Bug und verfolge die Strömung.', 'Vertausche die Pole der Batterie, drehe dann den Magneten um. Wann fährt das Boot rückwärts?', 'Binde das Boot am Kraftmesser fest. Miss die Kraft bei verschiedenem Salzgehalt und trage F gegen I auf.'],
  ['F = B · I · b', 'I = (U - U_{z}) / R', 'R = b / (σ · A)'], 'Die Lorentzkraft schiebt das Wasser nach hinten, das Wasser schiebt das Boot nach vorn.', ['Salz / (g/l)', 'U / V', 'I / A', 'F / mN'], ['mfNeodym'], ['A314-3', 'A313-4'])];
// Maße des Kanals unter dem Rumpf in Metern, B in Tesla (Mittelwert im Kanal), Masse mit mitgeführtem Wasser in kg
export const KANAL = { b: .025, l: .06, h: .015, B: .2, m: .26, k: .63, Uz: 2.2, stand: .07 }, BATTERIE = [['4,5 V', 4.5, .8], ['9 V', 9, 1.8], ['2 × 9 V', 18, 3.6]];
const SALZ = [[0, .05], [5, .88], [10, 1.7], [20, 3.1], [35, 5], [50, 6.8], [75, 9.4], [100, 11.8]], RHO = 1020;
export const leitwert = c => zwischen(SALZ, c); // Kochsalzlösung bei 20 °C, S/m
export const bootstrom = (c, bat) => { const [, U, Ri] = BATTERIE[bat]; return max(0, U - KANAL.Uz) / (Ri + KANAL.b / (leitwert(c) * KANAL.l * KANAL.h)); };
export const bootkraft = (I, mag = 1) => abs(mag) * KANAL.B * I * KANAL.b;
export const endtempo = F => sqrt(F / KANAL.k);
// Strahl hinter dem Kanal, vom Becken aus gesehen: F = ρ · A · u · (u − v)
export const strahltempo = (F, v = 0) => -v / 2 + sqrt(v * v / 4 + F / (RHO * KANAL.b * KANAL.h));
// Strömung im Becken: q Abstand vom Kanalausgang in Strahlrichtung, r Abstand zur Mittellinie, front: so weit ist der Strahl schon gekommen. Gibt [längs, quer] zurück
export function stroemung(q, r, u, front = 9) {
  const d = KANAL.b / 2, a = abs(r), s = r < 0 ? -1 : 1;
  if (q > 0) { if (q > front) return [0, 0]; const w = d + .13 * q, m = u * min(1, 1.25 * d / w), k = exp(-((a / w) ** 2)), zurueck = m * w * 1.77 / .38; return [m * k - zurueck * (1 - k), -s * .07 * m * (1 - k) * exp(-a / .09)]; }
  if (q > -KANAL.l) return a < d ? [u, 0] : [0, 0];
  const x = -(q + KANAL.l), R = max(.012, sqrt(x * x + r * r)), v = u * KANAL.b * KANAL.h / (2 * Math.PI * R * R) * 1.6; return [v * x / R, -v * r / R];
}

// ---------------------------------------------------------------- Elektrolyse
export const ELYSE = [auf('elektrolyse', 'Elektrolyse: Wasserstoff aus Wasser', 'Wie viel Gas entsteht an den beiden Polen, und welches Gas ist wo?',
  ['Fülle verdünnte Sodalösung ein. Schalte das Netzgerät ein und stelle etwa 1 Ampere ein.', 'Lies alle 30 Sekunden beide Gasmengen ab. In welchem Verhältnis stehen sie?', 'Schalte ab und prüfe die Gase: Halte eine Flamme an das eine Glas und einen glimmenden Holzspan in das andere.', 'Berechne aus Stromstärke, Zeit und Gasmenge die Ladung für ein Mol Elektronen.'],
  ['2 H_{2}O → 2 H_{2} + O_{2}', 'Q = I · t', 'V = I · t · V_{m} / (z · F)'], 'Am Minuspol entsteht doppelt so viel Wasserstoff wie am Pluspol Sauerstoff. Die Gasmenge wächst mit der Ladung I · t.', ['U / V', 'I / A', 't / s', 'links / ml', 'rechts / ml'], ['samEinsaetze', 'samZelle'], ['A313-N1'])];
export const ZELLE = { F: 96485, Vm: 24055, voll: 25, Uz: 2.1, K: 12, Ri: .3, Imax: 2.5, flaeche: 1.911e-4 }; // Vm in ml/mol bei 20 °C, K Zellenkonstante in 1/m, Imax Strombegrenzung
const SODA = [[0, .03], [1, 1.25], [2, 2.25], [4, 3.9], [6, 5.2], [8, 6.3], [10, 7.1]];
export const sodaleitwert = c => zwischen(SODA, c);
export const zellenstrom = (U, c) => min(ZELLE.Imax, max(0, U - ZELLE.Uz) / (ZELLE.Ri + ZELLE.K / sodaleitwert(c)));
export const gas = (I, t, z) => I * t * ZELLE.Vm / (z * ZELLE.F); // ml, z = 2 für Wasserstoff, 4 für Sauerstoff
// Was geschieht mit Flamme (0) oder Glimmspan (1) am Glas mit h ml Wasserstoff und o ml Sauerstoff?
export function gasprobe(h, o, span) { const V = h + o, x = h / (V || 1); if (V < 3) return 'wenig'; if (x > .04 && x < .9) return 'knall'; if (x >= .9) return span ? 'aus' : 'plopp'; return span ? 'auf' : 'hell'; }
