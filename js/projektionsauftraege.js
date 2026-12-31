// Projektionsversuche in A316: Aufgaben, Startwerte und Rechnungen, ohne Grafik. Der Aufbau steht auf dem hinteren Tisch,
// das Bild entsteht vorn an der weißen Wand über der heruntergeschobenen Tafel. Den Aufbau zeigen projektion.js und projektionsbilder.js.
import { EPS0, G, BALLM } from './schrankauftraege.js';
const { PI, sin, cos, tan, abs, max, min, hypot, round, atan } = Math;
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank });

export const PROJEKTION = [
  auf('lissajous', 'Lissajous-Figuren mit zwei Lasern', 'Wie malen zwei Lautsprecher eine Figur an die Wand?',
    ['Schalte die Laser ein und verdunkle den Raum. Schalte erst nur den linken, dann nur den rechten Generator ein. In welche Richtung bewegt jeder Spiegel den Lichtpunkt?', 'Schalte beide Generatoren ein. Stelle Frequenzen im Verhältnis 1 : 1, 1 : 2 und 2 : 3 ein und zähle, wie oft die Figur den Rand oben und den Rand an der Seite berührt.', 'Verstimme einen Generator um weniger als ein Hertz. Stoppe, wie lange die Figur für eine volle Drehung braucht.', 'Setze die Rot-Grün-Brille auf und verschiebe die grüne Figur. Wann schwebt das Bild vor der Wand, wann dahinter?'],
    ['x(t) = A_{x} sin(2 π f_{x} t)', 'y(t) = A_{y} sin(2 π f_{y} t + φ)', 'T = 1 / |f_{y} - f_{x}|'], 'Die Figur steht still, wenn die Frequenzen in einem Verhältnis kleiner ganzer Zahlen stehen. Bei einer kleinen Abweichung ändert sich die Phase langsam und die Figur scheint sich im Raum zu drehen.', ['f links', 'f rechts', 'Versatz / cm', 'Drehung / s'], ['vorFunktion', 'laserrot', 'lasergruen', 'ofBrillenkarton'], ['A315-2', 'A316-5', 'A315-O1']),
  auf('diaschau', 'Diaprojektor · Bilder aus der Physik', 'Wie wird aus einem kleinen Dia ein großes Bild an der Wand?',
    ['Schalte den Projektor ein und verdunkle den Raum. Das erste Dia steht falsch im Schlitten. Wie muss es hinein?', 'Drehe am Objektiv, bis das Bild scharf ist. Miss die Bildbreite an der Wand und berechne die Vergrößerung.', 'Stelle eine andere Brennweite ein. Wie ändert sich das Bild? Stelle wieder scharf.', 'Blättere durch die zehn Dias. Welche Bilder entstehen durch Interferenz, welche durch Brechung?'],
    ['B / G = b / g', '1/f = 1/g + 1/b', 'B = G (b/f - 1)'], 'Das Dia steht knapp außerhalb der Brennweite. Das Objektiv entwirft ein reelles, stark vergrößertes und umgekehrtes Bild. Deshalb kommt das Dia auf dem Kopf in den Schlitten.', ['f / mm', 'b / m', 'Breite / m', 'Vergrößerung'], ['ofDiaprojektor'], ['A315-O1']),
  auf('raumbild', 'Raumbilder mit zwei Projektoren', 'Wie macht dein Gehirn aus zwei flachen Bildern einen Körper?',
    ['Schalte beide Projektoren ein und verdunkle den Raum. Warum siehst du ohne Brille ein doppeltes Bild?', 'Setze die Rot-Grün-Brille auf. Halte ein Auge zu und vergleiche, was jedes Auge sieht.', 'Wechsle zu Polfiltern auf der weißen Wand. Warum klappt es nicht? Hänge die Silberleinwand auf.', 'Neige den Kopf zur Seite. Bei welcher Brille wird das Bild wieder doppelt?'],
    ['I = I_{0} cos^{2} α', 'z = D s / (e + s)'], 'Jedes Auge bekommt nur sein eigenes Bild. Farbfilter funktionieren auf jeder hellen Wand, verfälschen aber die Farben. Polfilter erhalten die Farben, brauchen aber eine metallische Leinwand, weil eine weiße Wand die Polarisation zerstört.', ['Verfahren', 'Leinwand', 'Kopf / °', 'falsches Bild'], ['ofDiaprojektor', 'ofBrillenkarton'], ['A315-O1']),
  auf('ballgitter', 'Tischtennisball im Gitterkondensator · Schattenbild', 'Wie misst du eine Ablenkung von wenigen Millimetern?',
    ['Verdunkle den Raum und schalte die Lampe ein. Der Ball ist 4 cm dick. Wie breit ist sein Schatten?', 'Lade den Ball auf und erhöhe die Spannung an den Gittern. Lies an der Wand ab, wie weit der Schatten wandert.', 'Verdopple die Spannung und danach den Abstand der Gitter. Wie ändert sich die Ablenkung?', 'Berechne aus der Ablenkung die Kraft und die Ladung des Balls.'],
    ['E = U / d', 'tan α = Q E / (m g)', 'X = x · l_{Wand} / l_{Ball}'], 'Im homogenen Feld ist die Kraft auf den Ball überall gleich groß. Die Ablenkung ist proportional zur Spannung und umgekehrt proportional zum Plattenabstand. Die Lampe steht weit weg, der Ball nahe an der Wand. Deshalb ist der Schatten kaum vergrößert und seine Verschiebung leicht abzulesen.', ['U / kV', 'd / cm', 'X / mm', 'x / mm'], ['esBallpaar', 'hv25', 'ofNetzplatten', 'lghalogen'], ['A313-3', 'A313-2', 'A313-O3', 'A316-5']),
];

// ---------------------------------------------------------------- Lissajous-Figuren
export const AUGE = .065;                                     // Abstand der Augen in m
export const NACHBILD = .055;                                 // So lange hält das Auge einen Lichteindruck fest, in s
export const HUB = .05;                                       // Ausschlag des Lichtpunkts an der Wand in m je Volt am Lautsprecher
export const VERHAELTNIS = [[1, 1], [1, 2], [2, 3], [3, 4], [3, 5], [1, 3]];
// Ort des Lichtpunkts zur Zeit t: Der linke Generator bewegt ihn waagerecht, der rechte senkrecht. px, py: Phase am Ende (t = 0)
export const punkt = (z, t) => [z.g1 ? z.u1 * HUB * sin(z.p1 + 2 * PI * z.f1 * t) : 0, z.g2 ? z.u2 * HUB * sin(z.p2 + 2 * PI * (z.f2 + z.fein) * t) : 0];
// Kleinstes ganzzahliges Verhältnis, das zu den Frequenzen passt, und die Dauer einer vollen Drehung der Figur in s
export function umlauf(f1, f2) {
  let best = null;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const d = abs(f2 * a - f1 * b); if (!best || d < best.d - 1e-9) best = { a, b, d }; }
  return { ...best, T: best.d < 1e-4 ? Infinity : 1 / best.d, nah: best.d < 5 };
}
// Zwei Bilder an der Wand, um s nach rechts versetzt (rechtes Auge minus linkes): Entfernung des Raumbilds vor der Wand in m.
// D: Abstand der Augen von der Wand. null: Die Augen müssten nach außen schielen, das Bild zerfällt
export const vorDerWand = (s, D, e = AUGE) => s >= e * .97 ? null : -D * s / (e - s);

// ---------------------------------------------------------------- Diaprojektor
export const DIA = { b: .036, h: .024, f: [120, 150] };       // Bild auf dem Film in m, Brennweite des Objektivs in mm
export const gegenstandsweite = (f, b) => f * b / (b - f);
export const diabild = (f, b) => { const m = b / f - 1; return { m, B: DIA.b * m, H: DIA.h * m }; };   // f, b in m
// Unschärfescheibe an der Wand in m, wenn das Objektiv um dx (in m) falsch steht. Öffnung 1 : 2,8
export const unschaerfe = (f, b, dx) => { const m = b / f - 1; return abs(dx) * m * (m + 1) / b * (f / 2.8) * 1; };

// ---------------------------------------------------------------- Raumbilder. Anteil des falschen Bilds, das ein Auge trotzdem sieht
// art 0: Rot-Grün, 1: Polfilter. leinwand 0: weiße Wand, 1: Silberleinwand. neigung in Grad
export function uebersprechen(art, leinwand, neigung) {
  if (!art) return .03;
  if (!leinwand) return .5;
  return .01 + .98 * sin(neigung * PI / 180) ** 2;
}

// ---------------------------------------------------------------- Ball im Gitterkondensator
export const GITTER = { L: 1.32, m: BALLM.m, R: BALLM.R, wand: 1.3, voll: 120 };   // Fadenlänge, Ball, Entfernung Ball–Wand in m, Entladezeit in s
export const ballladung = U => 4 * PI * EPS0 * GITTER.R * U * 1000;                // U in kV
export const ballkraft = (q, U, d) => q * U * 1000 / d;
export const ballort = (q, U, d) => { const k = ballkraft(q, U, d) / (GITTER.m * G); return GITTER.L * k / hypot(1, k); };
export const schattenmass = l => (GITTER.wand + l) / l;                            // l: Lampe–Ball in m
