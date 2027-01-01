// Rechnungen zum Fahrrad auf der Rolle (fahrrad.js, geprüft von werkzeuge/pruefe_fahrrad.mjs). Einheiten: m, s, kg, N, V.
// Angenommen sind Maße eines 28-Zoll-Rads, Luftwiderstand, Rollreibung, Haftreibungszahlen und die Kennwerte des Dynamos.
const { PI, max, min, sin, hypot } = Math;
export const G = 9.81, RADIUS = .345, KURBEL = .17, TEIL = .0127, UMFANG = 2 * PI * RADIUS;
export const BLAETTER = [28, 38, 48], RITZEL = [14, 17, 20, 24, 28];
export const ritzelradius = z => z * TEIL / (2 * PI);                 // aus Zähnezahl und Kettenteilung
// Hebel an der Kurbel: F senkrecht nach unten, w: Winkel der Kurbel zur Senkrechten
export const hebelarm = w => KURBEL * sin(w);
export const kettenkraft = (F, w, z1) => F * hebelarm(w) / ritzelradius(z1);
export const reifenkraft = (FK, z2) => FK * ritzelradius(z2) / RADIUS;
export const uebersetzung = (z1, z2) => z1 / z2;                      // Umdrehungen des Hinterrads je Kurbelumdrehung
// Anfahren: Je schneller man tritt, desto weniger Kraft bringt man auf das Pedal. F0: mittlere Kraft quer zur Kurbel beim Losfahren
export const NMAX = 2.5, LUFT = .5 * 1.2 * .6, ROLLT = .006;
export function beschleunigung(v, F0, m, z1, z2) { const n = v / UMFANG / uebersetzung(z1, z2), FA = F0 * max(0, 1 - n / NMAX) * KURBEL / (RADIUS * uebersetzung(z1, z2)); return (FA - LUFT * v * v - (v > 0 || FA > ROLLT * m * G ? ROLLT * m * G : FA)) / m; }
export function endtempo(T, F0, m, z1, z2) { let v = 0; for (let i = 0; i < T * 50; i++) v = max(0, v + beschleunigung(v, F0, m, z1, z2) * .02); return v; }
// Bremsen mit blockierfreien Rädern an der Haftgrenze. Nur hinten: Beim Bremsen wird das Hinterrad entlastet
export const WEGE = [['trocken', .6], ['nass', .4], ['Laub', .25], ['Eis', .1]], STAND = 1.04, SPVORN = .65, SPHOCH = 1;
export const verzoegerung = (mu, beide) => beide ? min(mu * G, G * SPVORN / SPHOCH) : mu * G * SPVORN / (STAND + mu * SPHOCH);
export const bremsweg = (v, a) => v * v / (2 * a);
// Ort und Geschwindigkeit t Sekunden nach dem Signal, gebremst wird nach der Reaktionszeit tr
export function anhalten(v0, tr, a, t) { if (t <= tr) return { s: v0 * t, v: v0 }; const q = min(t - tr, v0 / a); return { s: v0 * tr + v0 * q - a * q * q / 2, v: max(0, v0 - a * q) }; }
// Seitenläufer-Dynamo 6 V / 3 W: Leerlaufspannung und innerer Widerstand der Spule wachsen beide mit der Fahrgeschwindigkeit
export const REIB = .0115, POLPAARE = 4, LEER = 1.184 * 3.6, SPULE = 2.115 * 3.6, INNEN = 4, VORNE = 15, HINTENR = 60;
export const frequenz = v => POLPAARE * v / (2 * PI * REIB);
export const dynamo = (v, R) => { const U0 = LEER * v; if (!Number.isFinite(R)) return { U: U0, I: 0 }; const I = U0 / hypot(R + INNEN, SPULE * v); return { U: I * R, I }; };
// Lichtanlage. reihe: in Reihe statt parallel. fehler: 0 keiner, 1 Kabel zum Scheinwerfer unterbrochen, 2 Lampe im Rücklicht
// durchgebrannt, 3 verrosteter Kontakt am Rahmen beim Rücklicht, 4 blankes Kabel berührt den Rahmen
export const ROST = 240, BLANK = .3;
export function lichtanlage(v, reihe, fehler) {
  const rest = fehler === 3 ? ROST : 0; let R, D, vorn, hinten;
  if (fehler === 4) { D = dynamo(v, BLANK); return { U: D.U, I: D.I, vorn: reihe ? 0 : D.U, hinten: reihe ? 0 : D.U, Pv: reihe ? 0 : D.U ** 2 / VORNE, Ph: reihe ? 0 : D.U ** 2 / HINTENR }; }
  if (reihe) { if (fehler === 1 || fehler === 2) { D = dynamo(v, Infinity); return { ...D, vorn: 0, hinten: fehler === 2 ? D.U : 0, Pv: 0, Ph: 0 }; } R = VORNE + HINTENR + rest; D = dynamo(v, R); vorn = D.I * VORNE; hinten = D.I * HINTENR; return { ...D, vorn, hinten, Pv: vorn ** 2 / VORNE, Ph: hinten ** 2 / HINTENR }; }
  const a = fehler === 1 ? 0 : 1 / VORNE, b = fehler === 2 ? 0 : 1 / (HINTENR + rest); D = dynamo(v, 1 / (a + b)); vorn = fehler === 1 ? 0 : D.U; hinten = fehler === 2 ? D.U : D.U * HINTENR / (HINTENR + rest); return { ...D, vorn, hinten, Pv: vorn ** 2 * a, Ph: fehler === 2 ? 0 : hinten ** 2 / HINTENR };
}
// Mittlere Kraft am Pedal bei gleichbleibender Fahrt, mit und ohne Licht. Der Dynamo setzt 40 % der Arbeit in Strom um
export const WIRK = .4, LEERLAUF = .6;                                 // LEERLAUF: Reibung des mitlaufenden Dynamos in N am Reifen
export function tretkraft(v, strom, z1, z2, m = 90) { const P = (LUFT * v * v + ROLLT * m * G + LEERLAUF) * v + strom / WIRK; return v > .01 ? P / v * RADIUS * uebersetzung(z1, z2) / KURBEL : 0; }
