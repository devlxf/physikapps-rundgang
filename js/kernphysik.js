// Rechnung zu den Versuchen der Kernphysik und zur Rauchkammer. Reine Funktionen ohne Bilder, geprüft in werkzeuge/pruefe_kernphysik.mjs.
// Quellen: Anleitungen NEVA 7140 und 7121, LEYBOLD 559 22 und 372 51 (Messkurven, Maße, Aktivitäten).
const { exp, sqrt, PI, min, max, log, cos } = Math, klemm = (x, a, b) => min(b, max(a, x));
// Fehlerfunktion nach Abramowitz und Stegun, und die Summe der Normalverteilung oberhalb von x
export const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * exp(-x * x); return x < 0 ? -y : y; };
export const oberhalb = x => .5 * (1 - erf(x / Math.SQRT2));
export const poisson = (m, zufall = Math.random) => { if (m <= 0) return 0; if (m > 60) { const g = sqrt(-2 * log(1 - zufall())) * cos(2 * PI * zufall()); return max(0, Math.round(m + sqrt(m) * g)); } const L = exp(-m); let k = 0, p = zufall(); while (p > L) { k++; p *= zufall(); } return k; };

// ---------------------------------------------------------------- α-Strahler
// Energien in MeV hinter der dünnen Schutzfolie des Präparats, Anteil je Zerfall des Mutterkerns
export const RA226 = { name: 'Ra-226', A: 48000, linien: [[4.0, 1, 'Ra-226'], [4.75, .95, 'Rn-222'], [5.3, .95, 'Po-218'], [7.09, .95, 'Po-214'], [4.55, .8, 'Po-210']] };
export const AM241 = { name: 'Am-241', A: 74000, linien: [[4.55, 1, 'Am-241']] };
// Reichweite in Luft in cm und Energie nach der Strecke x (Geigersche Regel R ~ E^1,5)
export const reichweite = E => .318 * E ** 1.5;
export const restenergie = (E, x) => { const R = reichweite(E) - x; return R > 0 ? (R / .318) ** (2 / 3) : 0; };
// Anteil des Raumwinkels einer Kreisfläche mit dem Halbmesser a im Abstand r
export const raumwinkel = (r, a) => .5 * (1 - r / sqrt(r * r + a * a));
export const DETEKTOR = { a: .195, straggle: .1, schwelle: .8, lampen: 100 };                              // Halbmesser in cm (12 mm²), Streuung der Reichweite in cm, MeV je Teilstrich
// Zählrate des Halbleiterdetektors. x in cm, schwelle in Skalenteilen, papier: Blatt vor dem Präparat, licht 0…1
export function alpharate(quelle, x, schwelle = 0, papier = false, licht = 0) {
  if (papier) return 0; let n = 0; for (const [E, w] of quelle.linien) { const R = reichweite(E), Es = max(.25, schwelle * DETEKTOR.schwelle), Rs = reichweite(Es); n += w * oberhalb((x + Rs - R) / DETEKTOR.straggle); }
  return quelle.A * n * raumwinkel(x, DETEKTOR.a) * (1 - licht) ** 6;
}
// β-Teilchen erzeugen im dünnen Detektor nur kleine Impulse, sie erscheinen erst bei zehnfacher Verstärkung
export const betarate = (quelle, x, schwelle = 0, beta = true) => beta ? quelle.A * 1.6 * raumwinkel(x + .2, DETEKTOR.a) * .5 * exp(-schwelle * .9) : 0;

// ---------------------------------------------------------------- Fensterzählrohr 559 05
export const ZAEHLROHR = { a: .45, null: .4, am: [74000, 1], sr: [45000, 1], co: [74000, .011] };
// art 0 α (Am-241), 1 β⁻ (Sr-90), 2 γ (Co-60), 3 ohne. x in cm vom Fenster, mm Blei
export function rohrrate(art, x, mm = 0) {
  const Z = ZAEHLROHR, o = raumwinkel(x + .5, Z.a); let n = 0;
  if (art === 0) n = mm ? 0 : Z.am[0] * oberhalb((x + .7 - reichweite(4.55)) / .12) * o * .8; if (art === 1) n = Z.sr[0] * exp(-x * .012) * exp(-mm * 11 * .55) * o; if (art === 2) n = Z.co[0] * 2 * Z.co[1] * o * 2 ** (-mm / 12) * 4;
  return Z.null + n;
}
// Totzeit 100 µs
export const mittotzeit = n => n / (1 + n * 1e-4);

// ---------------------------------------------------------------- Nebelkammer 7121
export const NEBEL = { kappa: 1.38, k: .34, aufloesen: 1.7 };                                             // Volumen wächst beim Loslassen höchstens um 34 %
export const nebeltemperatur = (druck, T0 = 20) => (T0 + 273.15) * (1 + NEBEL.k * druck) ** (1 - NEBEL.kappa) - 273.15;
// 0: zu warm, 1: Tröpfchen an den Ionen
export const nebelart = druck => druck < .62 ? 0 : 1;
export const SPUREN = [[3.6, .8], [6.3, .2]];                                                              // Reichweiten in cm und ihr Anteil

// ---------------------------------------------------------------- Ablenkkammern 559 22
export const QM = 4.822e7;                                                                                 // spezifische Ladung des Heliumkerns in As/kg
export const AKD = { d: .9e-3, l: .065, r: 1.05, v: 1.52e7, N0: 9.6, NB: 11.5, grund: .32 };               // Plattenabstand, Länge, Bahnradius der versetzten Spalte, α-Geschwindigkeit, Zählraten in 1/s
const FELD = [[0, 0], [5, .275], [6, .315], [8, .39], [10, .43], [11, .445]];
export const flussdichte = I => { const s = Math.sign(I), a = Math.abs(I); for (let i = 1; i < FELD.length; i++) if (a <= FELD[i][0]) { const [x, y] = FELD[i - 1], [u, w] = FELD[i]; return s * (y + (w - y) * (a - x) / (u - x)); } return s * .445; };
// Durchlass des engen Kanals: u = Pfeilhöhe der gekrümmten Bahn geteilt durch den Plattenabstand
const DURCH = [[0, 1], [.15, .96], [.3, .78], [.44, .57], [.6, .27], [.75, .08], [.95, 0]];
export const durchlass = u => { u = Math.abs(u); for (let i = 1; i < DURCH.length; i++) if (u <= DURCH[i][0]) { const [x, y] = DURCH[i - 1], [a, b] = DURCH[i]; return y + (b - y) * (u - x) / (a - x); } return 0; };
// β⁻-Teilchen werden an den Platten zurückgestreut, deshalb sinkt ihre Zählrate flacher (Messkurven in Abb. 5 und 6 der Anleitung)
export const betadurchlass = u => exp(-(sqrt(u * u + .04) - .2) / 1.4);
// β⁻-Teilchen aus Sr-90 und Y-90: Energien in MeV mit Anteilen, relativistisch gerechnet
const BETA = [[.35, .1], [.6, .18], [.9, .22], [1.25, .22], [1.65, .17], [2.05, .11]], C = 299792458, ME = .511;
export const betateilchen = E => { const pc = sqrt(E * E + 2 * E * ME), v = C * pc / (E + ME); return { v, br: pc * 1e6 / C }; };
// Krümmung 1/r im elektrischen und magnetischen Feld. E = U/d. Richtung der Kräfte: bei richtiger Polung entgegengesetzt
export const kruemmung = (E, B, v, br) => E / (v * br) - B / br;
export const pfeil = k => k * AKD.l * AKD.l / 8 / AKD.d;
// Zählrate hinter Kammer 1 (Plattenkondensator) oder Kammer 2 (versetzte Spalte). art 0 α, 1 β⁻. U in V, B in T
export function kammerrate(kammer, art, U, B) {
  if (kammer === 0) { const E = U / AKD.d; if (!art) return AKD.grund * .3 + AKD.N0 * durchlass(pfeil(kruemmung(E, B, AKD.v, AKD.v / QM))); let n = 0; for (const [T, w] of BETA) { const { v, br } = betateilchen(T); n += w * betadurchlass(pfeil(kruemmung(E, B, v, br))); } return AKD.grund + AKD.NB * n; }
  if (art) return AKD.grund + BETA.reduce((n, [T, w]) => n + w * 2.4 * exp(-(((-B - betateilchen(T).br / AKD.r) / .0015) ** 2) / 2), 0); const b0 = AKD.v / QM / AKD.r; return AKD.grund + 3.9 * exp(-(((B - b0) / .024) ** 2) / 2);
}
// Druck beim Abpumpen in mbar, Luftweg in cm: α-Teilchen kommen erst bei verdünnter Luft an
export const luftdurchlass = (p, weg = 11) => oberhalb((weg * p / 1013 - 3) / .15);
export const zuendet = (U, p) => p > .04 && p < 60 && U > 300 + 180 * Math.abs(log(p / 3)) ** 1.4;                // Gasentladung zwischen den Platten

// ---------------------------------------------------------------- Rauchkammer 372 51: Brownsche Bewegung
export const KB = 1.380649e-23;
// Zähigkeit der Luft in Pa·s und Beiwert nach Cunningham für kleine Teilchen (Halbmesser a in µm)
export const zaehigkeit = T => 1.716e-5 * ((T + 273.15) / 273.15) ** 1.5 * (273.15 + 110.4) / (T + 273.15 + 110.4);
export const cunningham = a => { const kn = .066 / a; return 1 + kn * (1.257 + .4 * exp(-1.1 / kn)); };
// Diffusionskonstante in µm²/s nach Einstein, a in µm, T in °C
export const diffusion = (a, T = 20) => KB * (T + 273.15) * cunningham(a) / (6 * PI * zaehigkeit(T) * a * 1e-6) * 1e12;
export const sinkgeschwindigkeit = a => 2 / 9 * 1200 * 9.81 * (a * 1e-6) ** 2 * cunningham(a) / zaehigkeit(20) * 1e6;   // µm/s
export const verschiebungsquadrat = (a, T, t) => 4 * diffusion(a, T) * t;                                   // zwei Richtungen, µm²
export const gauss = (zufall = Math.random) => sqrt(-2 * log(1 - zufall())) * cos(2 * PI * zufall());
export { klemm };
