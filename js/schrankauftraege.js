// Versuche mit den Geräten aus den Glasschränken 2 bis 5 in A313: Aufgaben, Startwerte und Rechnungen, ohne Grafik.
// Aufbauten nach den Fotos aus dem Unterricht. Sie stehen in ladungsversuche.js, kapazitaetsversuche.js, induktionsversuche.js, kraftversuche.js und sicherheitsversuche.js.
import { KAPAZ2, INDUKT2, PIEZO, MAGNET, POTENTIAL, STRAHLUNG } from './schrankauftraege2.js';
import { DREH3, HOERGRENZE, SALZFLAMME } from './schrankauftraege3.js';
import { BALLKABEL, REIBUNG, WIMZUBEHOER } from './schrankauftraege4.js';
const { PI, sqrt, exp, log, max, min, abs, sin, atan, sign } = Math;
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank: [].concat(schrank) });
const S2 = 'A313-2', S3 = 'A313-3', S4 = 'A313-4', S5 = 'A313-5';
export const EPS0 = 8.854e-12, G = 9.81, MU0 = 4e-7 * PI, KC = 1 / (4 * PI * EPS0);

// ---------------------------------------------------------------- Elektrostatik mit grafitierten Tischtennisbällen
export const LADUNG = [
  auf('ballpaar', 'Zwei Tischtennisbälle · Kraft zwischen Ladungen', 'Wovon hängt es ab, wie weit sich zwei geladene Bälle abstoßen?',
    ['Lade beide Bälle mit demselben Vorzeichen auf und erhöhe die Spannung in Schritten. Lies jedes Mal den Abstand der Bälle ab.', 'Trenne die Quelle ab. Bleibt der Abstand erhalten?', 'Pole einen Ball um und beginne mit großem Abstand der Drähte. Was passiert, wenn sich die Bälle berühren?'],
    ['F_{C} = 1/(4 π ε_{0}) · Q_{1} Q_{2} / r^{2}', 'tan α = F_{C} / (m g)', 'Q = 4 π ε_{0} R U'], 'Gleichnamige Ladungen stoßen sich ab, ungleichnamige ziehen sich an. Doppelte Spannung bringt doppelte Ladung auf jeden Ball und bei gleichem Abstand die vierfache Kraft.', ['Ladung', 'U / kV', 'Drähte / cm', 'r / cm'], ['esBallpaar', 'hv25'], [S3, S2]),
  ...BALLKABEL, ...REIBUNG,
  auf('ballpendel', 'Tischtennisball als Pendel im Kondensator', 'Warum klackt der Ball zwischen den Platten hin und her?',
    ['Stelle den Plattenabstand auf 10 cm und die Spannung auf 20 kV. Stoße den Ball an, bis er eine Platte berührt.', 'Zähle die Berührungen in 10 Sekunden. Erhöhe dann die Spannung und zähle noch einmal.', 'Vergrößere den Plattenabstand. Ab welcher Spannung läuft der Ball nicht mehr von selbst weiter?'],
    ['E = U / d', 'F = Q E', 'I = n Q / t'], 'Bei jeder Berührung nimmt der Ball die Ladung der Platte an und wird von ihr abgestoßen. So trägt er Ladung von Platte zu Platte. Das ist ein kleiner Strom.', ['U / kV', 'd / cm', 'n in 10 s', 'I / nA'], ['esBallpaar', 'hv25', 'ofNetzplatten'], [S3, S2, 'A313-O3']),
  auf('glockenspiel', 'Wimshurst-Maschine treibt das Glockenspiel', 'Wie bringt die Maschine die Glocken zum Klingen?',
    ['Dreh die Kurbel langsam und beobachte das Voltmeter. Ab welcher Spannung schlagen die Klöppel?', 'Dreh schneller. Wie verändert sich der Takt?', 'Hör auf zu drehen und zähle, wie oft die Glocken noch anschlagen. Woher kommt die Ladung dafür?'],
    ['Q = C U', 'n = Q / q_{Klöppel}'], 'Die Klöppel laden sich an der äußeren Glocke auf, werden abgestoßen und geben die Ladung an der geerdeten Glocke in der Mitte wieder ab.', ['Drehzahl', 'U / kV', 'Schläge in 5 s'], ['influenz', 'volt7'], S3),
  ...WIMZUBEHOER,
  auf('influenz', 'Influenz mit zwei Halbkugeln', 'Welche Ladung sitzt auf den Halbkugeln, ohne dass sie die geladene Kugel berühren?',
    ['Lade die große Kugel auf. Schließe die Halbkugeln um sie, ohne sie zu berühren, und öffne sie wieder. Miss alle drei Teile.', 'Schließe die Halbkugeln noch einmal und erde sie kurz von außen. Öffne sie und miss die Ladung jeder Halbkugel.', 'Lass die Kugel bei geschlossenen Halbkugeln innen anstoßen. Welche Ladung hat sie danach noch?'],
    ['Q_{innen} = - Q_{Kugel}', 'Q_{außen} = + Q_{Kugel}'], 'Die Ladung der Kugel verschiebt Elektronen in den Halbkugeln. Innen sammelt sich die entgegengesetzte Ladung, außen bleibt gleich viel vom Vorzeichen der Kugel übrig.', ['Was geschah', 'Kugel / nC', 'links / nC', 'rechts / nC'], ['esHalbkugel', 'esInfluenzkugel', 'faradaybecher', 'ladungsverstaerker', 'hv25'], [S3, S2]),
  auf('efeldlinien', 'Feldlinienbilder elektrischer Felder', 'Welche Form haben elektrische Feldlinien zwischen verschiedenen Elektroden?',
    ['Lege die beiden Platten ein und schalte die Hochspannung ein. Wie ordnen sich die Grießkörner zwischen den Platten an, wie am Rand?', 'Vergleiche zwei Punktladungen mit gleichem und mit verschiedenem Vorzeichen.', 'Setze den Metallring ein. Was fällt im Inneren auf?'],
    ['E = U / d', 'E senkrecht zur Metallfläche'], 'Feldlinien beginnen auf der positiven und enden auf der negativen Ladung. Auf Metall treffen sie senkrecht. Im Inneren eines Metallrings ist kein Feld.', ['Elektroden', 'U / kV', 'Beobachtung'], ['esFeldlinienkiste', 'hv25'], [S3, S2]),
  ...PIEZO,
];
export const BALLM = { R: .02, m: .0028, L: .6 };             // Radius, Masse mit Grafit, Fadenlänge
export const kugelladung = (U, R = BALLM.R) => 4 * PI * EPS0 * R * U * 1000;   // U in kV → C
export const coulombkraft = (q1, q2, r) => KC * q1 * q2 / (r * r);
// Abstand der Ballmitten im Gleichgewicht; a: Abstand der Fadenaufhängungen. Ziehen sich die Bälle zu stark an, ist es der Berührabstand
export function ballabstand(U1, U2, a) {
  const { R, m, L } = BALLM, k = m * G / L, q = kugelladung(U1) * kugelladung(U2), f = r => k * (r - a) / 2 - KC * q / (r * r);
  if (q >= 0) { let u = max(2 * R, a), o = u + .6; if (f(u) >= 0) return u; for (let i = 0; i < 60; i++) { const c = (u + o) / 2; if (f(c) < 0) u = c; else o = c; } return u; }
  for (let r = a; r > 2 * R; r -= .0005) if (f(r) <= 0) return r; return 2 * R;
}
// Ladung, die ein Ball an der Kondensatorplatte aufnimmt (Kugel auf leitender Ebene im Feld E)
export const PENDEL = { L: 1.0, stoss: .62, kC: 1.645 };
export const pendelladung = (U, d) => PENDEL.kC * 4 * PI * EPS0 * BALLM.R ** 2 * U * 1000 / d;
// Ein Zeitschritt des Balls im Kondensator: z = {x, v, q}; gibt bei einer Berührung ±1 zurück
export function pendelschritt(z, U, d, dt) {
  const s = d / 2 - BALLM.R, E = U * 1000 / d; z.v += (-G / PENDEL.L * z.x + z.q * E / BALLM.m - .05 * z.v) * dt; z.x += z.v * dt;
  if (abs(z.x) < s) return 0; const a = sign(z.x); z.x = a * s; const neu = abs(z.v) > 1e-4 || z.q * a >= 0; z.v = -z.v * PENDEL.stoss; z.q = -a * pendelladung(U, d); return neu ? a : 0;
}
export function schlagzahl(U, d, zeit = 10) { const z = { x: 0, v: .9, q: 0 }; let n = 0; const T = zeit + 5; for (let t = 0; t < T; t += .0005) { const s = pendelschritt(z, U, d, .0005); if (t > 5 && s && abs(z.v) > .02) n++; } return n; }
export const HALBKUGEL = { r: .048, R: .1 };
// Geladene Linien und Punkte in der Schale: [x, y, Ladung] in Metern, Feld einer Linienladung ~ 1/r
export const ELEKTRODEN = [
  { n: 'Zwei Platten', q: [-1, 1].flatMap(a => Array.from({ length: 25 }, (_, i) => [a * .032, (i / 24 - .5) * .09, a])) },
  { n: 'Plus und Minus', q: [[-.03, 0, 24], [.03, 0, -24]] },
  { n: 'Plus und Plus', q: [[-.03, 0, 24], [.03, 0, 24]] },
  { n: 'Spitze und Platte', q: [[-.035, 0, 25], ...Array.from({ length: 25 }, (_, i) => [.034, (i / 24 - .5) * .09, -1])] },
  { n: 'Ring und Pol', ring: .026, q: [] },
];
// Feld in der Schale (willkürliche Einheit). Beim Ring: homogenes Außenfeld zwischen zwei Streifen, innen null, außen Zylinder im Feld
export function efeld(art, x, y) {
  const e = ELEKTRODEN[art]; if (e.ring) { const r2 = x * x + y * y, k = e.ring ** 2; if (r2 < k) return [0, 0]; return [700 * (1 + k * (x * x - y * y) / (r2 * r2)), 700 * 2 * k * x * y / (r2 * r2)]; }
  let a = 0, b = 0; for (const [X, Y, q] of e.q) { const u = x - X, v = y - Y, r2 = u * u + v * v + 4e-6; a += q * u / r2; b += q * v / r2; } return [a, b];
}
// Glockenspiel: Spannung der Maschine und Takt der Klöppel
export const GLOCKEN = { C: 2.2e-10, Umax: 7, U0: 3.2, q: 1.6e-8 };
export const glockentakt = U => U <= GLOCKEN.U0 ? 0 : 1.6 * sqrt(U * U - GLOCKEN.U0 ** 2) / 2;   // Schläge je Sekunde und Klöppel

// ---------------------------------------------------------------- Plattenkondensator ausmessen
export const KAPAZ = [
  auf('epsilonnull', 'Elektrische Feldkonstante bestimmen', 'Wie viel Ladung speichert ein Kondensator bei bekannter Spannung?',
    ['Stelle den Plattenabstand auf 2 mm. Lade den Kondensator auf und entlade ihn über den Messverstärker. Notiere die Ladung.', 'Wiederhole die Messung für vier weitere Spannungen. Zeichne Q über U.', 'Die Steigung der Geraden ist die Kapazität. Berechne daraus die elektrische Feldkonstante. Der Durchmesser der Platten beträgt 26 cm.'],
    ['Q = C U', 'C = ε_{0} A / d', 'ε_{0} = Q d / (U A)'], 'Ladung und Spannung sind proportional. Aus Plattenfläche, Abstand und Kapazität folgt die elektrische Feldkonstante.', ['U / V', 'd / mm', 'Q / nC'], ['plattenkondensator', 'vsRoehrennetz', 'ladungsverstaerker', 'zehner'], [S3, S2]),
  auf('kondensatorgesetz', 'Plattenkondensator · Fläche und Abstand', 'Wie hängt die Kapazität von Plattenfläche und Plattenabstand ab?',
    ['Lass Spannung und Fläche gleich. Miss die Ladung für die Abstände 1, 2, 4 und 8 mm.', 'Stelle den Abstand auf 2 mm und wechsle die Platten: volle, halbe und viertel Fläche.', 'Welche Größe musst du verdoppeln, welche halbieren, damit sich die Kapazität verdoppelt?'],
    ['C ~ A', 'C ~ 1 / d', 'C = ε_{0} A / d'], 'Doppelte Fläche bedeutet doppelte Kapazität. Doppelter Abstand halbiert sie.', ['A / cm²', 'd / mm', 'U / V', 'Q / nC'], ['plattenkondensator', 'vsRoehrennetz', 'ladungsverstaerker', 'zehner'], [S3, S2]),
  auf('epsilonr', 'Isolierstoffe im Kondensator', 'Welcher Stoff zwischen den Platten erhöht die Kapazität am stärksten?',
    ['Miss die Ladung ohne Scheibe. Lies den Abstand ab und verändere ihn danach nicht mehr.', 'Schiebe eine Scheibe zwischen die Platten und miss wieder. Das Verhältnis der Ladungen ist die Dielektrizitätszahl.', 'Setze den Wasserbehälter ein, erst leer, dann gefüllt. Warum kommt nicht der Tabellenwert 80 heraus?'],
    ['ε_{r} = Q_{mit Stoff} / Q_{Luft}', 'C = ε_{0} ε_{r} A / d'], 'Im Isolierstoff richten sich Ladungen aus und schwächen das Feld. Bei gleicher Spannung passt dadurch mehr Ladung auf die Platten.', ['Stoff', 'd / mm', 'U / V', 'Q / nC'], ['plattenkondensator', 'esScheibe', 'esTrog', 'vsRoehrennetz', 'ladungsverstaerker', 'zehner'], [S3, S2]),
  auf('schnellentladung', 'Leistungskondensator schnell entladen', 'Warum knallt es, wenn man einen geladenen Kondensator kurzschließt?',
    ['Lade den Kondensator auf 1000 Volt und beobachte dabei die Ladekurve. Trenne das Netzgerät ab, wenn die Spannung kaum noch steigt. Berechne die gespeicherte Energie und schließe den Kondensator mit der Feile kurz.', 'Wiederhole den Versuch mit 2000 Volt. Wie laut ist der Knall jetzt?', 'Schalte den zweiten Kondensator dazu. Aus welcher Höhe müsste ein Kilogramm fallen, um dieselbe Energie zu haben?', 'Nur in der Simulation: Lies die Warnung und lade weit über 3000 Volt hinaus. Was geschieht mit dem Becher? Am echten Gerät ist das lebensgefährlich und verboten.'],
    ['E = 1/2 C U^{2}', 'P = E / Δt', 'h = E / (m g)'], 'Die Energie wächst mit dem Quadrat der Spannung. Sie wird in wenigen Mikrosekunden frei. Die Luft im Funken dehnt sich schlagartig aus, und das hören wir als Knall. So ein Kondensator ist lebensgefährlich.', ['C / µF', 'U / V', 'E / J', 'h für 1 kg / m'], ['siemens', 'vsHvDigital', 'volt7'], [S3, S2]),
  ...KAPAZ2,
];
export const PLATTEN = { A: PI * .13 ** 2, teil: [1, .5, .25] };
export const STOFFE = [
  { n: 'Luft', eps: 1, d: 0 }, { n: 'Plexiglas', eps: 3.2, d: 5, m: 'esKlar' }, { n: 'Glas', eps: 6.5, d: 4, m: 'thGlas' }, { n: 'Styropor', eps: 1.05, d: 20, m: 'esStyropor' }, { n: 'Hartpapier', eps: 4.8, d: 4, m: 'esElektrode' },
  { n: 'Behälter leer', wand: 3, innen: 24, d: 30, voll: 1 }, { n: 'Behälter mit Wasser', wand: 3, innen: 24, d: 30, voll: 80 },
];
// Kapazität in F: Fläche A (m²), Abstand d (mm), Stoff aus STOFFE, der den Raum ganz oder teilweise füllt (Reihenschaltung der Schichten)
export function kapazitaet(A, d, stoff = STOFFE[0]) {
  let l = d - stoff.d, s = 0; if (stoff.wand) s = 2 * stoff.wand / 3.2 + stoff.innen / stoff.voll; else if (stoff.d) s = stoff.d / stoff.eps; l = max(0, l); return EPS0 * A / ((l + s) / 1000);
}
export const STREU = 3e-12;                                     // Leitungen und Rand, bleibt beim Messen immer dabei
export const messladung = (U, A, d, stoff) => U * (kapazitaet(A, d, stoff) + STREU);
// Netzgerät: höchstens I Ampere, dazu sein Innenwiderstand R. raff: So viel schneller läuft das Laden im Modell
export const LEISTUNG = { C: 60e-6, R: 300e3, I: 2e-3, raff: 10, t: 25e-6 };
export const ladestrom = (U, uc) => Math.max(0, Math.min(LEISTUNG.I, (U - uc) / LEISTUNG.R));
// Spannung am Kondensator nach der Zeit t, in kleinen Schritten, damit auch das Umschalten von Grenzstrom auf Innenwiderstand stimmt
export function lade(uc, U, C, t) {
  const grenz = U - LEISTUNG.I * LEISTUNG.R; if (uc < grenz) { const dauer = (grenz - uc) * C / LEISTUNG.I; if (t <= dauer) return uc + LEISTUNG.I * t / C; t -= dauer; uc = grenz; }
  return U + (uc - U) * Math.exp(-t / (LEISTUNG.R * C));
}
export const kondenergie = (C, U) => .5 * C * U * U;

// ---------------------------------------------------------------- Induktion
export const INDUKT = [
  auf('ringversuch', 'Thomsonscher Ringversuch · Der springende Ring', 'Warum springt ein Ring in die Höhe, den kein Magnet anziehen kann?',
    ['Lege den Aluminiumring um den langen Schenkel und schalte die Netzspule kurz ein. Lies die Sprunghöhe ab.', 'Versuche es mit dem geschlitzten Ring. Was ist anders?', 'Kühle den Ring in flüssigem Stickstoff und wiederhole den Versuch. Warum springt er höher?'],
    ['U_{ind} = - n ΔΦ / Δt', 'I_{Ring} = U_{ind} / R'], 'Das wechselnde Magnetfeld erzeugt im Ring einen Strom. Dieser Strom macht den Ring selbst zum Magneten, der von der Spule abgestoßen wird. Im geschlitzten Ring kann kein Strom im Kreis fließen.', ['Ring', 'Strom', 'h / cm'], ['mfRingkern', 'mfNetzspule', 'mfUkern'], S4),
  auf('lenz', 'Lenzsche Regel · Magnet und Ring', 'Wohin weicht ein Aluminiumring aus, wenn man einen Magneten hineinschiebt?',
    ['Schiebe den Magneten schnell in den geschlossenen Ring. In welche Richtung schwingt der Ring?', 'Halte den Magneten im Ring still und ziehe ihn dann schnell heraus.', 'Wiederhole beides mit dem geschlitzten Ring und mit dem umgedrehten Magneten.'],
    ['U_{ind} = - ΔΦ / Δt'], 'Der induzierte Strom wirkt immer seiner Ursache entgegen. Der Ring weicht dem kommenden Magneten aus und läuft dem weggehenden hinterher. Der Pol des Magneten spielt keine Rolle.', ['Ring', 'Pol vorn', 'Bewegung', 'Ring weicht aus'], ['mfRingkern', 'mfMagnetkiste'], S4),
  auf('leiterinduktion', 'Induktion durch einen bewegten Leiter', 'Welche Spannung entsteht, wenn ein Stab durch ein Magnetfeld rollt?',
    ['Zieh den Stab mit 10 cm pro Sekunde über die Schienen. Lies die Spannung ab.', 'Verdopple die Geschwindigkeit. Verändere danach die Zahl der Magnete.', 'Wechsle zum breiteren Schienenpaar. Stelle aus deinen Werten eine Formel auf.'],
    ['U_{ind} = B l v'], 'Im bewegten Leiter wirkt auf die Elektronen die Lorentzkraft. Sie trennt Ladungen, und zwischen den Enden des Stabs entsteht eine Spannung.', ['B / mT', 'l / cm', 'v in cm/s', 'U / mV'], ['mfSchienen', 'vsDemoMV'], [S4, S2]),
  auf('waltenhofen', 'Waltenhofensches Pendel', 'Warum bleibt eine Metallplatte im Magnetfeld fast stehen?',
    ['Lass die volle Platte ohne Strom schwingen. Schalte dann den Elektromagneten ein.', 'Hänge die Platte mit den Schlitzen ein und vergleiche.', 'Probiere Scheibe und Ring. Bei welchem Pendelkörper bremst das Feld am stärksten?'],
    ['U_{ind} = - ΔΦ / Δt', 'P = U_{ind}^{2} / R'], 'In der Platte entstehen Wirbelströme. Sie bremsen die Bewegung, die sie erzeugt, und erwärmen das Metall. Schlitze unterbrechen die Strombahnen.', ['Körper', 'I / A', 'Schwingungen bis zum Stillstand'], ['mfPendelplatte', 'mfUkern', 'mfSpule', 'vsKonstanter'], [S4, S2]),
  auf('scheibenbremse', 'Wirbelstrombremse an der Aluminiumscheibe', 'Wie bremst man eine drehende Scheibe, ohne sie zu berühren?',
    ['Wirf die Scheibe an und stoppe, wann ihre Drehzahl auf die Hälfte gesunken ist: erst ohne, dann mit Magnetfeld.', 'Hänge ein Gewichtsstück an den Faden. Es zieht mit gleichbleibender Kraft an der Scheibe. Vergleiche die Drehzahl mit und ohne Magnetfeld.', 'Nimm ein schwereres Gewichtsstück und danach mehr Strom. Wie ändert sich die Enddrehzahl?'],
    ['M_{Brems} ~ B^{2} ω', 'ω(t) = ω_{0} e^{-k t}', 'm g r = k J ω_{Ende}'], 'Je schneller sich die Scheibe dreht, desto stärker sind die Wirbelströme und die Bremswirkung. Zieht das Gewichtsstück mit gleichbleibender Kraft, dreht sich die Scheibe schneller, bis beide Drehmomente gleich groß sind. Im Stillstand gibt es keine Bremskraft mehr. Deshalb brauchen Züge zusätzlich eine normale Bremse.', ['Antrieb', 'I / A', 'ω in 1/s', 'Halbwertszeit / s'], ['mfScheibe', 'mfUkern', 'mfSpule', 'vsKonstanter'], [S4, S2]),
  auf('wirbelrohr', 'Magnet fällt durch ein Kupferrohr', 'Warum fällt ein Magnet im Kupferrohr so langsam?',
    ['Lass zuerst das Stahlstück durch das Kupferrohr fallen und stoppe die Zeit. Nimm dann den Magneten.', 'Veranstalte ein Wettrennen: Lass zwei gleiche Magnete zugleich in das Kupferrohr und in das Rohr mit Schlitz fallen.', 'Kühle das Kupferrohr. Was sagt die neue Fallzeit über den Widerstand von Kupfer aus?'],
    ['m g = k v', 't = s / v', 't_{frei} = √(2 s / g)'], 'Der fallende Magnet erzeugt im Rohr Ringströme. Sie bremsen ihn, bis er mit gleichbleibender Geschwindigkeit sinkt.', ['Rohr', 'Körper', 't / s'], ['mfKupferrohr', 'mfFallmagnet'], S4),
  auf('fernleitung', 'Energie übertragen mit Hochspannung', 'Warum fließt der Strom zu uns über Hochspannungsleitungen?',
    ['Schließe die Lampe direkt über die lange Leitung an. Wie hell leuchtet sie?', 'Setze am Anfang und am Ende der Leitung einen Transformator ein. Vergleiche Strom und Verlust in der Leitung.', 'Erhöhe das Übersetzungsverhältnis und den Widerstand der Leitung. Wann lohnt sich die Hochspannung besonders?'],
    ['P_{Verlust} = I^{2} R_{Leitung}', 'U_{1} / U_{2} = n_{1} / n_{2}', 'P = U I'], 'Bei hoher Spannung genügt für dieselbe Leistung ein kleiner Strom. Der Verlust in der Leitung wächst mit dem Quadrat des Stroms und wird dadurch winzig.', ['Übersetzung', 'R / Ω', 'I_L / A', 'P_V / W', 'P_Lampe / W'], ['mfUkern', 'mfSpule', 'vsStelltrafo'], [S4, S2]),
  auf('ringentladung', 'Elektrodenlose Ringentladung', 'Wie kann ein Gas leuchten, ohne dass ein Draht hineinführt?',
    ['Schalte das Netzgerät ein und erhöhe langsam die Spannung für den Sender. Ab wann leuchtet das Gas in der Kugel?', 'Sieh von der Seite und in Richtung der Ringachse auf die Kugel. Welche Form und Lage hat das Leuchten?', 'Erhöhe die Frequenz des Senders. Wie viel Spannung brauchst du jetzt bis zum ersten Leuchten?'],
    ['U_{ind} = - ΔΦ / Δt', 'U_{ind} ~ f I'], 'Der hochfrequente Strom im Kupferring erzeugt ein schnell wechselndes Magnetfeld. Um dieses Feld herum entsteht ein ringförmiges elektrisches Feld. Es beschleunigt Elektronen im Gas auf einer Kreisbahn.', ['U / V', 'f / MHz', 'Leuchten'], ['ringentladung'], S5),
  ...INDUKT2,
  ...DREH3,
];
export const RINGE = [{ n: 'geschlossen', R: 5.4e-5 }, { n: 'geschlitzt', R: 1e3 }, { n: 'tiefgekühlt', R: 7.6e-6 }], RINGM = { m: .011, L: 1.05e-7, k: .0147, h0: .055, hmax: 1.1 };
// Kraft auf den Ring im 50-Hz-Feld bei der Höhe h: nur der Anteil des Ringstroms zählt, der dem Feld nacheilt
export function ringkraft(I, ring, h) { const X = 2 * PI * 50 * RINGM.L, R = RINGE[ring].R; return RINGM.k * I * I * X * X / (R * R + X * X) * exp(-2 * h / RINGM.h0) * 14; }
export const schwebehoehe = (I, ring) => { const F = ringkraft(I, ring, 0), g = RINGM.m * G; return F <= g ? 0 : RINGM.h0 / 2 * log(F / g); };
// Sprunghöhe: Der Ring wird aus der Ruhe beschleunigt, bis die Kraft nachlässt (Energiesatz)
export const sprunghoehe = (I, ring) => { const F = ringkraft(I, ring, 0), g = RINGM.m * G; if (F <= g) return 0; let u = 1e-4, o = 3; const W = h => F * RINGM.h0 / 2 * (1 - exp(-2 * h / RINGM.h0)) - g * h; for (let i = 0; i < 50; i++) { const c = (u + o) / 2; if (W(c) > 0) u = c; else o = c; } return min(u, RINGM.hmax); };
export const SCHIENEN = [.04, .08], magnetfeld = n => .035 * n;   // Schienenabstand in m, Feld bei n Magnetpaaren in T
export const bewegungsspannung = (n, l, v) => magnetfeld(n) * l * v;   // V
export const KOERPER = [{ n: 'Volle Platte', k: 1 }, { n: 'Platte mit Schlitzen', k: .045 }, { n: 'Scheibe', k: .62 }, { n: 'Ring', k: .3 }];
export const PENDELW = { L: .42, breite: .2, d0: .012, k: 1.15 };
// Dämpfung wirkt nur, solange der Körper zwischen den Polen ist
export function waltenschritt(z, art, I, dt) { const feld = exp(-((z.w / PENDELW.breite) ** 2)), d = PENDELW.d0 + PENDELW.k * KOERPER[art].k * I * I * feld; z.v += (-G / PENDELW.L * sin(z.w) - 2 * d * z.v) * dt; z.w += z.v * dt; }
export function schwingungen(art, I, w0 = .6) { const z = { w: w0, v: 0 }; let n = 0, alt = 1, spitze = w0; for (let t = 0; t < 400; t += .002) { const v0 = z.v; waltenschritt(z, art, I, .002); if (v0 * z.v < 0) { spitze = abs(z.w); if (spitze < .05) break; } if (alt * z.w < 0) { n += .5; alt = z.w; } } return n; }
export const bremsrate = I => .018 + .11 * I * I, halbwert = I => log(2) / bremsrate(I);
// Antrieb der Scheibe über einen Faden an der Schnurscheibe: J Trägheitsmoment der Scheibe, r Radius der Schnurscheibe, weg Fallhöhe. Liefert die gleichbleibende Drehzahl in 1/s
export const BREMSE = { J: 1.27e-3, r: .01, weg: .62, massen: [0, 10, 20, 50] }, bremsantrieb = m => m / 1000 * G * BREMSE.r / BREMSE.J / (2 * PI), enddrehzahl = (m, I) => bremsantrieb(m) / bremsrate(I);
export const ROHRE = [{ n: 'Kupferrohr', v: .19 }, { n: 'Kupferrohr, tiefgekühlt', v: .03 }, { n: 'Kupferrohr mit Schlitz', v: .62 }, { n: 'Kunststoffrohr', v: Infinity }], ROHRL = 1.2;
// Fallstrecke nach der Zeit t bei einer Bremskraft proportional zu v (Grenzgeschwindigkeit ve)
export const fallweg = (t, ve) => ve === Infinity ? G * t * t / 2 : ve * (t - ve / G * (1 - exp(-G * t / ve)));
export function rohrzeit(rohr, magnet) { const ve = magnet ? ROHRE[rohr].v : Infinity; let u = 0, o = 200; for (let i = 0; i < 60; i++) { const c = (u + o) / 2; if (fallweg(c, ve) < ROHRL) u = c; else o = c; } return u; }
export const LAMPE = { R: 12, U: 6 };
// Leitung mit dem Widerstand R, ue: Übersetzung beider Transformatoren (1 = ohne). Liefert Strom in der Leitung, Verlust, Lampe
export function leitung(ue, R, U0 = LAMPE.U) { const eta = ue > 1 ? .97 : 1, I = U0 * ue / (R + LAMPE.R * ue * ue), Il = I * ue, UL = Il * LAMPE.R; return { U: U0 * ue, I, PV: I * I * R, UL, PL: UL * UL / LAMPE.R * eta, P0: U0 * ue * I }; }
export const zuendspannung = f => 7600 / f;                      // V am Sender bei der Frequenz f in MHz
export const ringleuchten = (U, f) => max(0, U / zuendspannung(f) - 1);

// ---------------------------------------------------------------- Kraft auf Ströme
export const KRAFT = [
  auf('leiterschaukel', 'Leiterschaukel im Hufeisenmagneten', 'In welche Richtung drückt das Magnetfeld einen stromführenden Leiter?',
    ['Drück den Taster. In welche Richtung schwingt die Schaukel?', 'Pole den Strom um. Drehe danach den Magneten um. Drehe zum Schluss beides um.', 'Prüfe jede Beobachtung mit der Drei-Finger-Regel. Wie hängt die Auslenkung von der Stromstärke ab?'],
    ['F_{L} = B I s', 'tan α = F_{L} / (m g)'], 'Strom, Magnetfeld und Kraft stehen senkrecht aufeinander. Dreht man Strom oder Magnetfeld um, dreht sich auch die Kraft um.', ['I / A', 'Nordpol', 'Auslenkung / cm'], ['mfMagnetkiste', 'mfBuegel', 'vsKonstanter'], [S4, S2]),
  auf('oersted', 'Kompassnadel unter einem Draht', 'Was hat elektrischer Strom mit Magnetismus zu tun?',
    ['Richte den Draht in Nord-Süd-Richtung über der Nadel aus. Schalte den Strom kurz ein.', 'Pole um. Halte den Draht dann unter die Nadel.', 'Erhöhe die Stromstärke in Schritten und lies den Winkel ab. Das Feld der Erde beträgt hier waagerecht 20 Mikrotesla.'],
    ['B = μ_{0} I / (2 π r)', 'tan α = B_{Draht} / B_{Erde}'], 'Jeder Strom ist von einem Magnetfeld umgeben. Die Feldlinien sind Kreise um den Draht. Hans Christian Ørsted entdeckte das 1820.', ['I / A', 'Draht', 'r / cm', 'α / °'], ['mfNadelfuss', 'vsKonstanter'], [S4, S2]),
  auf('stromwaagealt', 'Stromwaage mit der Balkenwaage', 'Wie wiegt man die Kraft auf einen Strom?',
    ['Bring die Waage ohne Strom ins Gleichgewicht. Schalte den Strom ein: Die Leiterschleife wird nach unten gezogen.', 'Dreh an der Trommel, bis der Zeiger wieder auf null steht. Rechne die abgelesene Masse in eine Kraft um.', 'Verändere Stromstärke und Breite der Schleife. Bestimme aus allen Messungen B.'],
    ['m g = B I s', 'B = F / (I s)'], 'Die Kraft wächst im gleichen Maß wie die Stromstärke und wie die Länge des Leiters im Feld. Der Faktor davor ist die magnetische Flussdichte B.', ['I / A', 's / cm', 'm / g', 'F / mN'], ['mfBuegel', 'mfUkern', 'mfSpule', 'laborwaage'], [S4, 'A315-3']),
  auf('stromwaageneu', 'Stromwaage mit dem Leybold-Kraftsensor', 'Wie genau misst ein Kraftsensor die Lorentzkraft?',
    ['Hänge den 8 cm breiten Leiterbügel ein. Stelle die Anzeige ohne Strom auf null.', 'Erhöhe den Strom in Schritten von 2 Ampere und notiere die Kraft.', 'Wechsle die Leiterbügel bei 10 Ampere. Zeichne F über s und bestimme B aus der Steigung.'],
    ['F_{L} = B I s', 'B = F / (I s)'], 'Kraft und Stromstärke sind proportional, ebenso Kraft und Leiterlänge. Damit ist B = F / (I s) die Definition der magnetischen Flussdichte.', ['I / A', 's / cm', 'F / mN'], ['mfBuegel', 'mfMagnetkiste', 'vsKonstanter'], [S4, S2]),
  auf('stromzange', 'Strom messen mit der Stromzange', 'Wie misst man einen Strom, ohne den Draht aufzutrennen?',
    ['Lege die Zange um ein einzelnes Kabel. Vergleiche ihre Anzeige mit dem Amperemeter im Stromkreis.', 'Lege die Zange um Hin- und Rückleitung zugleich. Was zeigt sie an?', 'Wickle das Kabel mehrfach durch die Zange. Wie kannst du so auch kleine Ströme gut ablesen?'],
    ['I_{Anzeige} = n I', 'B = μ_{0} I / (2 π r)'], 'Die Zange misst das Magnetfeld rund um den Leiter. Fließt derselbe Strom hin und zurück, heben sich die Felder auf.', ['Kabel', 'R / Ω', 'Amperemeter / mA', 'Zange / A'], ['mfStromzange', 'vsStelltrafo', 'vsDemoMA'], [S4, S2]),
];
export const SCHAUKEL = { m: .012, s: .05, B: .06, L: .32 };
export const WIDERSTAENDE = [100, 200, 400, 800], zangenstrom = (U, R, kabel, windungen) => kabel ? 0 : windungen * U / R;   // A, U effektiv
export const schaukelwinkel = I => atan(SCHAUKEL.B * I * SCHAUKEL.s / (SCHAUKEL.m * G));
export const BERDE = 20e-6, drahtfeld = (I, r) => MU0 * I / (2 * PI * r), nadelwinkel = (I, r) => atan(drahtfeld(I, r) / BERDE);
export const WAAGEB = .11, SENSORB = .085, BREITEN = [.0125, .025, .05], BUEGELN = [.01, .02, .04, .08];
export const stromkraft = (B, I, s) => B * I * s;                // N

// ---------------------------------------------------------------- Elektrische Sicherheit mit der Schale aus A313-5
export const SICHER = [
  auf('sicherschuhe', 'Berührung einer Leitung · Der Mensch im Stromkreis', 'Wann wird eine Berührung lebensgefährlich?',
    ['Lass den Modellmenschen barfuß den Außenleiter berühren. Wie groß ist der Strom durch den Körper?', 'Zieh ihm Schuhe an und stelle ihn auf eine Isoliermatte. Vergleiche die Stromstärken.', 'Lass ihn mit der anderen Hand den Neutralleiter anfassen. Helfen die Schuhe jetzt noch?'],
    ['I = U / (R_{Körper} + R_{Schuhe})'], 'Der Strom fließt über den Menschen zur Erde zurück. Ab etwa 30 Milliampere kann das Herz aus dem Takt geraten.', ['Füße', 'Zweite Hand', 'I / mA', 'Wirkung'], ['siMensch', 'siSchale'], S5),
  auf('sicherschutzleiter', 'Defektes Gerät · Schutzleiter und Sicherung', 'Was schützt mich, wenn das Gehäuse unter Spannung steht?',
    ['Schalte die Lampe im Metallgehäuse ein. Löse den Fehler aus: Der Draht berührt das Gehäuse. Merkt man es dem Gerät an?', 'Lass den Modellmenschen das Gehäuse anfassen, einmal ohne und einmal mit Schutzleiter.', 'Warum löst mit Schutzleiter der Leitungsschutzschalter aus, ohne ihn aber nicht?'],
    ['I = U / R', 'I_{Fehler} > I_{Auslösung}'], 'Der Schutzleiter verbindet das Gehäuse mit der Erde. Im Fehlerfall fließt darüber ein sehr großer Strom, und der Schutzschalter trennt den Kreis sofort.', ['Schutzleiter', 'Fehler', 'I Leitung / A', 'I Mensch / mA'], ['siMensch', 'siSchale'], S5),
  auf('sicherfi', 'Der FI-Schutzschalter', 'Wie erkennt ein Schalter, dass Strom durch einen Menschen fließt?',
    ['Betreibe die Lampe über den FI-Schalter. Vergleiche den Strom im Außenleiter und im Neutralleiter.', 'Lass den Modellmenschen das defekte Gehäuse ohne Schutzleiter anfassen. Wie schnell schaltet der FI ab?', 'Lass ihn beide Leiter zugleich anfassen. Warum hilft der FI jetzt nicht?'],
    ['ΔI = I_{hin} - I_{zurück}', 'Auslösung bei ΔI ≥ 30 mA'], 'Der FI vergleicht den Strom, der hinfließt, mit dem Strom, der zurückkommt. Fehlen 30 Milliampere, schaltet er in weniger als 0,04 Sekunden ab.', ['Berührung', 'I hin / mA', 'I zurück / mA', 'FI'], ['siMensch', 'siSchale'], S5),
];
export const NETZ = { U: 230, koerper: 1000, lampe: 60, LS: 16, FI: .03, schleife: 1.4 };
export const FUESSE = [{ n: 'Barfuß', R: 0 }, { n: 'Schuhe', R: 47000 }, { n: 'Isoliermatte', R: 1e7 }];
export const koerperstrom = (fuss, hand) => NETZ.U / NETZ.koerper * (hand ? 1 : 0) + (hand ? 0 : NETZ.U / (NETZ.koerper + FUESSE[fuss].R));   // A
export const wirkung = I => I < .0005 ? 'nicht spürbar' : I < .01 ? 'Kribbeln, Schreck' : I < .03 ? 'Muskelkrampf' : I < .1 ? 'Herzkammerflimmern möglich' : 'lebensgefährlich';
export const SCHRANKVERSUCHE = [...LADUNG, ...KAPAZ, ...INDUKT, ...KRAFT, ...SICHER, ...MAGNET, ...POTENTIAL, ...STRAHLUNG, ...HOERGRENZE, ...SALZFLAMME];
