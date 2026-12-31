// Zweiter Teil der Schrankversuche: Aufgaben, Startwerte und Rechnungen, ohne Grafik. Die Zahlen folgen den Anleitungen von
// Leybold und Neva und dem eigenen Arbeitsblatt zu den Äquipotenziallinien. Aufbauten: potentialversuch.js, magnetversuche.js,
// induktionsgeraete.js, nevaversuche.js, piezoversuch.js und strahlungsversuche.js.
const { PI, sqrt, exp, max, min, abs, sin, cos, tan, atan2, hypot } = Math;
const auf = (id, titel, frage, schritte, formeln, merk, spalten, teile, schrank) => ({ id, titel, frage, schritte, formeln, merk, spalten, teile, schrank: [].concat(schrank) });
const S2 = 'A313-2', S4 = 'A313-4', S6 = 'A313-O3';
const E0 = 8.854e-12, M0 = 4e-7 * PI;

// ---------------------------------------------------------------- Äquipotenziallinien auf nassem Papier (Schülerversuch in A314)
export const POTENTIAL = [
  auf('aequipotential', 'Äquipotenziallinien auf nassem Papier', 'Wo auf dem Papier ist die Spannung überall gleich groß?',
    ['Setze die Messspitze auf das nasse Papier und lies das Multimeter ab. Es misst gegen den Blechstreifen am Minuspol.', 'Suche weitere Stellen mit derselben Spannung und markiere sie. Zeichne so im Abstand von 1 Volt eine Linie nach der anderen.', 'Wechsle die Blechstreifen. Was fällt dir im Inneren des Faradaybechers auf? Zeichne zum Schluss die Feldlinien ein.'],
    ['φ = W / q', 'E = - Δφ / Δs', 'E senkrecht zur Linie φ = konst.'], 'Entlang einer Äquipotenziallinie ist keine Arbeit nötig, um eine Ladung zu verschieben. Die Feldlinien stehen deshalb überall senkrecht auf ihr.', ['Streifen', 'x / cm', 'y / cm', 'φ / V'], ['blechstreifen', 'ps2403', 'vc272'], ['A314-5', 'A314-6']),
];
export const PAPIER = { b: .297, t: .21, nx: 100, nz: 71 };
const kreis = (x, z, X, Z, r) => hypot(x - X, z - Z) <= r, strich = (x, z, X, l) => abs(x - X) <= .0032 && abs(z) <= l, rand = (x, z) => abs(x) > .136 || abs(z) > .0925;
// fest(x, z): Potenzial als Anteil der Spannung, wo Blech auf dem Papier steht, sonst null
export const STREIFEN = [
  { n: 'Zwei Platten', fest: (x, z) => strich(x, z, -.05, .05) ? 0 : strich(x, z, .05, .05) ? 1 : null },
  { n: 'Plus und Minus', fest: (x, z) => kreis(x, z, -.055, 0, .0135) ? 0 : kreis(x, z, .055, 0, .0135) ? 1 : null },
  { n: 'Plus und Plus im Blechrahmen', fest: (x, z) => kreis(x, z, -.045, 0, .0135) || kreis(x, z, .045, 0, .0135) ? 1 : rand(x, z) ? 0 : null },
  { n: 'Kugel vor einer Platte', fest: (x, z) => strich(x, z, -.045, .055) ? 0 : kreis(x, z, .035, 0, .0135) ? 1 : null },
  { n: 'Faradaybecher im Blechrahmen', fest: (x, z) => { const r = hypot(x, z); return r >= .034 && r <= .0392 ? 1 : rand(x, z) ? 0 : null; } },
];
// Laplacegleichung im leitenden Papier: feste Werte am Blech, am Papierrand fließt kein Strom hinaus. Überrelaxation bis zur Ruhe
export function potentialfeld(art) {
  const { b, t, nx, nz } = PAPIER, f = STREIFEN[art].fest, U = new Float64Array(nx * nz).fill(.5), fest = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const v = f((i / (nx - 1) - .5) * b, (j / (nz - 1) - .5) * t); if (v !== null) { U[j * nx + i] = v; fest[j * nx + i] = 1; } }
  for (let n = 0; n < 420; n++) { let ruhe = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (fest[k]) continue; const l = U[i ? k - 1 : k + 1], r = U[i < nx - 1 ? k + 1 : k - 1], o = U[j ? k - nx : k + nx], u = U[j < nz - 1 ? k + nx : k - nx], d = 1.93 * ((l + r + o + u) / 4 - U[k]); U[k] += d; ruhe = max(ruhe, abs(d)); } if (ruhe < 2e-6) break; }
  const bei = (x, z) => { const u = min(nx - 1.001, max(0, (x / b + .5) * (nx - 1))), v = min(nz - 1.001, max(0, (z / t + .5) * (nz - 1))), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * nx + i; return (U[k] * (1 - p) + U[k + 1] * p) * (1 - q) + (U[k + nx] * (1 - p) + U[k + nx + 1] * p) * q; };
  return { U, fest, bei, grad(x, z, h = .003) { return [(bei(x + h, z) - bei(x - h, z)) / (2 * h), (bei(x, z + h) - bei(x, z - h)) / (2 * h)]; } };
}
// Linie gleichen Potenzials: kurze Strecken [x0, z0, x1, z1] durch alle Gitterfelder
export function hoehenlinie(F, wert) {
  const { b, t, nx, nz } = PAPIER, L = [], X = i => (i / (nx - 1) - .5) * b, Z = j => (j / (nz - 1) - .5) * t;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const e = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], w = e.map(([a, c]) => F.U[c * nx + a] - wert), P = [];
    for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; if (w[k] < 0 !== w[m] < 0) { const s = w[k] / (w[k] - w[m]); P.push([X(e[k][0] + (e[m][0] - e[k][0]) * s), Z(e[k][1] + (e[m][1] - e[k][1]) * s)]); } }
    for (let k = 0; k + 1 < P.length; k += 2) L.push([...P[k], ...P[k + 1]]);
  }
  return L;
}
// Feldlinie ab (x, z) dem Gefälle des Potenzials nach, vor = 1 zum Minuspol, −1 zum Pluspol
export function feldlinie(F, x, z, vor = 1) {
  const P = [[x, z]], { b, t } = PAPIER; for (let i = 0; i < 700; i++) { const [a, c] = F.grad(x, z), l = hypot(a, c); if (l < .4) break; x -= vor * a / l * .0008; z -= vor * c / l * .0008; if (abs(x) > b / 2 - .001 || abs(z) > t / 2 - .001) break; P.push([x, z]); const v = F.bei(x, z); if (vor > 0 ? v < .004 : v > .996) break; } return P;
}

// ---------------------------------------------------------------- Magnetfelder und Dauermagnete aus Schrank 4
export const MAGNET = [
  auf('magnetspiel', 'Freies Spiel mit Magneten', 'Wie weit reicht die Kraft eines Magneten?',
    ['Schiebe einen Magneten langsam an den anderen heran. Ab welchem Abstand bewegt sich der zweite?', 'Drehe den Magneten in deiner Hand um und probiere es noch einmal. Kannst du den anderen vor dir herschieben?', 'Lege einen Magneten auf die Tischplatte und führe ihn mit dem Magneten darunter. Wie dick darf die Platte sein?'],
    ['F ~ 1 / r^{2} (zwei Pole)', 'gleiche Pole: Abstoßung'], 'Gleiche Pole stoßen sich ab, verschiedene ziehen sich an. Magnetische Kräfte wirken durch Holz, Glas und Luft hindurch.', ['Spiel', 'Pole', 'Abstand / cm'], ['mfMagnetkiste'], S4),
  auf('feldzylinder', 'Eisenspäne im Zylinder · Magnetfeld im Raum', 'Wie sieht ein Magnetfeld nicht nur auf dem Papier, sondern im Raum aus?',
    ['Schiebe den Stabmagneten in das Rohr des liegenden Zylinders. Schüttle die Späne auf. Wo sammeln sie sich?', 'Drehe den Zylinder und sieh dir die Stacheln an beiden Polen von allen Seiten an. In welche Richtung zeigen sie?', 'Setze die Neodymmagnete außen an den stehenden Zylinder. Verschiebe sie und beobachte, wie die Späne folgen.'],
    ['B ~ 1 / r^{2} vor einem Pol'], 'Das Magnetfeld umgibt den Magneten auf allen Seiten. Jeder Span wird selbst zum kleinen Magneten und stellt sich entlang der Feldlinien auf.', ['Zylinder', 'Magnet bei', 'Beobachtung'], ['mfFeldzylinder', 'mfSpaenebehaelter'], S4),
  auf('inklination', 'Inklinatorium · Das Erdmagnetfeld zeigt nach unten', 'Unter welchem Winkel trifft das Magnetfeld der Erde auf den Boden?',
    ['Lege das Gerät flach hin und lass die Nadel nach Norden zeigen. Drehe den Rahmen, bis er in Nord-Süd-Richtung steht.', 'Kippe den Teilkreis nun senkrecht. Lies den Winkel zwischen Nadel und Waagerechter ab.', 'Drehe das Gerät Schritt für Schritt nach Osten. Warum steht die Nadel am Ende senkrecht? Vergleiche dann andere Orte auf der Erde.'],
    ['tan i = B_{senkrecht} / B_{waagerecht}', 'tan i = 2 tan φ_{magnetisch}'], 'In Deutschland zeigt das Erdmagnetfeld steil nach unten, um etwa 65 Grad. Eine Kompassnadel richtet sich nur nach dem kleinen waagerechten Anteil.', ['Ort', 'Drehung / °', 'Winkel / °'], ['mfInklination'], S4),
  auf('torsionswaage', 'Torsionsdrehwaage mit Drahtwinkel im Spulenfeld', 'Wie stark ist das Magnetfeld in einer Spule, wenn man es mit einem Draht abtastet?',
    ['Eiche zuerst die Waage: Setze den Schwingstab ein, stoße ihn an und stoppe die Zeit für 5 Schwingungen. Berechne daraus D.', 'Hänge den Drahtwinkel ein. Sein kurzes Stück steckt in der Spule. Schalte beide Ströme ein und lies den Lichtzeiger ab.', 'Verdopple den Spulenstrom und danach den Strom im Drahtwinkel. Berechne aus dem Ausschlag die Flussdichte B.'],
    ['D = 4 π^{2} J / T^{2}', 'M = D α = B I s r', 'B = μ_{0} n I_{Sp} / l'], 'Auf das kurze Drahtstück quer zum Feld wirkt eine Kraft und verdrillt die Torsionsdrähte. Der Lichtzeiger macht den winzigen Winkel sichtbar.', ['I_{Sp} / A', 'I_{Draht} / A', 'Skala / cm', 'B / mT'], ['mfDrahtwinkel'], S4),
];
// Zwei Pole je Stabmagnet: Kraft zwischen den Polen, q in Einheiten von N·m²
export const POLKRAFT = 1.2e-4;
export const polkraft = (r, q = 1) => POLKRAFT * q / (r * r + 6e-5);
// Magnet: x, z, w (Richtung des Nordpols), l halber Polabstand. Kraft und Drehmoment von A auf B in der Tischebene, h: Höhenunterschied
export function wechselwirkung(A, B, h = 0) {
  let fx = 0, fz = 0, m = 0; for (const a of [1, -1]) for (const b of [1, -1]) { const ax = A.x + a * A.l * cos(A.w), az = A.z - a * A.l * sin(A.w), rx = b * B.l * cos(B.w), rz = -b * B.l * sin(B.w), dx = B.x + rx - ax, dz = B.z + rz - az, r = sqrt(dx * dx + dz * dz + h * h), F = a * b * polkraft(r), x = F * dx / r, z = F * dz / r; fx += x; fz += z; m += rz * x - rx * z; } return { x: fx, z: fz, m };
}
// Feld eines Stabmagneten aus zwei Punktpolen auf der x-Achse bei ±a, in willkürlicher Einheit
export function stabfeld(x, y, z, a) { let bx = 0, by = 0, bz = 0; for (const s of [1, -1]) { const u = x - s * a, r2 = u * u + y * y + z * z + 2e-5, k = s / (r2 * sqrt(r2)); bx += k * u; by += k * y; bz += k * z; } return [bx, by, bz]; }
export const ORTE = [{ n: 'Heidenheim', i: 65 }, { n: 'Nordkap', i: 78 }, { n: 'Äquator (Kenia)', i: -23 }, { n: 'magnetischer Äquator', i: 0 }, { n: 'Kapstadt', i: -65 }, { n: 'magnetischer Nordpol', i: 90 }];
// Winkel der Nadel, wenn die Ebene des Teilkreises um das Azimut a (Grad) aus der Nord-Süd-Richtung gedreht ist
export const nadelneigung = (ort, a) => { const i = ORTE[ort].i * PI / 180, w = a * PI / 180; return atan2(sin(i), cos(i) * cos(w)) * 180 / PI; };
// Torsionsdrehwaage nach Schürholz 516 01: Richtgröße D, Schwingstab J, Drahtwinkel s × r, Skala im Abstand a
export const DREHWAAGE = { D: 2.9e-4, J: 2.72e-4, s: .02, r: .12, a: .5, n: 300, l: .16, c: .045 };
export const spulenfeldB = I => M0 * DREHWAAGE.n * I / sqrt(DREHWAAGE.l ** 2 + 4 * DREHWAAGE.c ** 2);
export const drehwinkel = (Isp, Id) => spulenfeldB(Isp) * Id * DREHWAAGE.s * DREHWAAGE.r / DREHWAAGE.D;     // rad
export const lichtweg = w => DREHWAAGE.a * tan(2 * w) * 100;                                                  // cm auf der Skala
export const schwingdauer = () => 2 * PI * sqrt(DREHWAAGE.J / DREHWAAGE.D);

// ---------------------------------------------------------------- Weitere Versuche zur Induktion
export const INDUKT2 = [
  auf('flaecheninduktion', 'Induktion durch Flächenänderung', 'Welche Spannung entsteht, wenn eine Leiterschleife aus einem Magnetfeld gezogen wird?',
    ['Setze die breite Leiterschleife ein. Lass den Motor den Schlitten langsam durch das Feld ziehen und lies die Spannung ab.', 'Lege den Faden auf das nächste Rad der Stufenkupplung. Was macht die doppelte Geschwindigkeit mit der Spannung?', 'Wechsle die Leiterschleife und nimm Magnetpaare heraus. Warum ist die Spannung plötzlich null, sobald das hintere Ende der Schleife das Feld verlässt?'],
    ['U_{ind} = - n ΔΦ / Δt', 'U_{ind} = - B b v'], 'Das Magnetfeld bleibt gleich, aber die durchsetzte Fläche ändert sich. Die Spannung wächst mit der Flussdichte, der Breite der Schleife und der Geschwindigkeit.', ['Magnetpaare', 'b / cm', 'v in cm/s', 'U / µV'], ['mfInduktionsgeraet', 'mfSteuergeraet', 'mfLeiterschleifen'], S4),
  auf('schmelzrinne', 'Schmelzrinne · Der Transformator als Ofen', 'Wie bringt eine Spannung von einem halben Volt Zinn zum Schmelzen?',
    ['Fülle etwas Wasser in die Rinne und schalte die Netzspule ein. Wie lange dauert es, bis das Wasser kocht?', 'Lege Zinn in die trockene Rinne. Beobachte die Temperatur und die Stromstärke. Wann schmilzt das Metall?', 'Setze die Ringspule mit den Holzgriffen ein und klemme einen Nagel dazwischen. Vergleiche die Ströme in beiden Wicklungen.'],
    ['U_{1} / U_{2} = n_{1} / n_{2}', 'I_{2} / I_{1} = n_{1} / n_{2}', 'P = I^{2} R'], 'Die Rinne ist die Sekundärspule mit nur einer Windung. Die Spannung ist winzig, der Strom dafür mehrere Hundert Ampere groß. Damit arbeiten Induktionsöfen und Punktschweißgeräte.', ['Inhalt', 't / s', 'I_1 / A', 'I_2 / A', 'T / °C'], ['mfGriffspule', 'mfNetzspule', 'mfUkern'], S4),
  auf('trafowickeln', 'Transformator selbst wickeln', 'Wie viele Windungen brauchst du, damit die Lampe richtig leuchtet?',
    ['Wickle das Kabel einmal um den Eisenkern und miss die Spannung. Wickle weiter und lies jedes Mal ab.', 'Wie viel Volt bringt jede einzelne Windung? Sage voraus, bei wie vielen Windungen die Lampe mit 3,5 Volt richtig leuchtet.', 'Nimm das Joch vom Kern. Warum wird die Lampe dunkel, obwohl sich an den Windungen nichts geändert hat?'],
    ['U_{2} / U_{1} = n_{2} / n_{1}', 'U_{Windung} = U_{1} / n_{1}'], 'Jede Windung liefert dieselbe Spannung. Mehr Windungen bedeuten mehr Spannung. Der geschlossene Eisenkern führt das Magnetfeld von der einen Spule zur anderen.', ['n_2', 'Kern', 'U_2 / V', 'Lampe'], ['mfNetzspule', 'mfUkern', 'mfJoch'], S4),
];
// Leybold 516 40: U = B b v. Die Zahl der Magnetpaare bestimmt die mittlere Flussdichte, die Stufenkupplung die Geschwindigkeit
export const SCHLEIFEN = [{ n: '4,0 cm breit', b: .04 }, { n: '2,8 cm breit, schräg', b: .028 }, { n: '2,0 cm breit', b: .02 }], STUFEN = [.02, .04, .08], FELDLAENGE = .24, SCHLEIFENLAENGE = .3;
export const flaechenfeld = n => .00797 * n;
// weg: Strecke, die das hintere Ende der Schleife im Feld zurückgelegt hat, in m. Spannung in V, solange nur ein Teil der Schleife im Feld liegt
export const flaechenspannung = (n, art, v, weg) => weg > .001 && weg < FELDLAENGE ? flaechenfeld(n) * SCHLEIFEN[art].b * v : 0;
// Schmelzrinne: Netzspule 500 Windungen an 230 V, Rinne als einzelne Windung. Schmelzwärme und Verdampfen halten die Temperatur an
export const RINNE = { n1: 500, U: 230, R: 4e-4, X: 4.5e-4, C: 48, k: .2, T0: 21 };
export const FUELLUNG = [{ n: 'Wasser', m: .02, c: 4190, halt: 100, L: 2.257e6 }, { n: 'Zinn', m: .04, c: 230, halt: 232, L: 5.96e4 }, { n: 'leer', m: 0, c: 0, halt: 1e4, L: 0 }];
export const rinnenstrom = joch => { const U = RINNE.U / RINNE.n1 * (joch ? 1 : .35); return U / hypot(RINNE.R, RINNE.X * (joch ? 1 : 2.2)); };
// Zeitschritt: z.T Temperatur, z.L aufgenommene Schmelz- oder Verdampfungswärme als Anteil
export function rinnenschritt(z, art, an, joch, dt) {
  const f = FUELLUNG[art], I = an ? rinnenstrom(joch) : 0, P = I * I * RINNE.R - RINNE.k * (z.T - RINNE.T0), W = f.m * f.L, C = RINNE.C + f.m * f.c * (art === 0 ? 1 - z.L : 1);
  if (W && P > 0 && z.T >= f.halt && z.L < 1) { z.T = f.halt; z.L = min(1, z.L + P * dt / W); }
  else if (W && art === 1 && P < 0 && z.T <= f.halt && z.L > 0) { z.T = f.halt; z.L = max(0, z.L + P * dt / W); }
  else z.T += P * dt / C;
  return I;
}
// Nagel zwischen den Klemmen der Ringspule mit fünf Windungen: Sein Widerstand steigt beim Erhitzen stark an, glühend strahlt er Wärme ab
export const NAGEL = { n2: 5, R0: 1.35e-3, Rs: 2e-3, X: .011, C: .85, schmelz: 1500 };
export const nagelwiderstand = T => NAGEL.R0 * (1 + min(6.5, .0055 * max(0, T - 20)));
export const nagelstrom = (T, joch) => RINNE.U / RINNE.n1 * NAGEL.n2 * (joch ? 1 : .35) / hypot(NAGEL.Rs + nagelwiderstand(T), NAGEL.X * (joch ? 1 : 2.2));
export function nagelschritt(z, an, joch, dt) { const I = an && !z.durch ? nagelstrom(z.T, joch) : 0, K = z.T + 273; z.T += (I * I * nagelwiderstand(z.T) - 1.39e-11 * (K ** 4 - 294 ** 4) - .02 * (z.T - 21)) / NAGEL.C * dt; if (z.T >= NAGEL.schmelz) z.durch = true; return I; }
export function kochzeit(art) { const z = { T: RINNE.T0, L: 0 }; let t = 0; while (z.L < (art ? 1 : .02) && t < 900) { rinnenschritt(z, art, true, true, .05); t += .05; } return t; }
// Selbst gewickelter Transformator: Netzspule mit 500 Windungen an 230 V
export const WICKEL = { n1: 500, U: 230, lampe: 3.5, R: 17.5 };
export const wickelspannung = (n, kern) => WICKEL.U / WICKEL.n1 * n * [.985, .31, .06][kern];
export const lampenlicht = U => U < .9 ? 0 : min(1.8, (U / WICKEL.lampe) ** 3.4);

// ---------------------------------------------------------------- Kondensatorversuche nach Neva 5900 772
export const KAPAZ2 = [
  auf('nevastrom', 'Strom und Spannungsänderung · Netzgerät NEVA 5224', 'Wann fließt in einen Kondensator ein gleichmäßiger Strom?',
    ['Lege den Kippschalter nach oben. Die Spannung steigt gleichmäßig an. Was zeigt das Mikroamperemeter?', 'Lege den Schalter nach unten und lass die Spannung wieder sinken. Was hat sich am Strom geändert?', 'Verdopple die Anstiegsgeschwindigkeit. Schalte danach die beiden Kondensatoren mit je 8 µF parallel und hintereinander.'],
    ['I = ΔQ / Δt', 'I = C ΔU / Δt'], 'Der Strom hängt nicht von der Spannung ab, sondern davon, wie schnell sie sich ändert. Ändert sie sich doppelt so schnell, fließt der doppelte Strom.', ['C / µF', 'ΔU/Δt in V/s', 'I / µA'], ['vsNeva5224', 'vorSynchronmotor', 'neKondensator'], [S2, 'A315-2']),
  auf('nevakapazitaet', 'Unbekannte Kapazität mit der Stoppuhr messen', 'Wie groß ist ein Kondensator, auf dem kein Wert steht?',
    ['Schließe einen Kondensator an. Netzgerät und Stoppuhr starten gemeinsam mit dem Kippschalter.', 'Halte bei 100 oder 200 Volt an. Notiere Strom, Zeit und Spannung und berechne die Kapazität.', 'Miss alle Kondensatoren. Warum brauchst du für das Koaxialkabel einen Messverstärker?'],
    ['Q = I Δt', 'C = I Δt / ΔU'], 'Bei konstantem Strom ist die Ladung einfach Strom mal Zeit. Teilt man sie durch die Spannung, erhält man die Kapazität.', ['Kondensator', 'I', 'Δt / s', 'ΔU / V', 'C'], ['vsNeva5224', 'vorSynchronmotor', 'neKondensator', 'ladungsverstaerker'], [S2, 'A315-2']),
  auf('nevaplatten', 'Plattenkondensator mit konstantem Ladestrom', 'Wovon hängt der Ladestrom ab, wenn die Spannung gleichmäßig wächst?',
    ['Stelle 1 mm Abstand und die großen Platten ein. Lass die Spannung steigen und lies den Strom ab.', 'Halbiere die Fläche. Verdopple danach den Abstand. Vergleiche die Ströme.', 'Schiebe die Kunststoffplatte ein. Berechne zum Schluss aus Strom, Fläche und Abstand die elektrische Feldkonstante.'],
    ['I = ε_{0} ε_{r} A / d · ΔU / Δt', 'ε_{0} = I Δt d / (ΔU A)'], 'Der Strom misst die Kapazität: Er wächst mit der Fläche und sinkt mit dem Abstand. Aus einem einzigen Messwert folgt die elektrische Feldkonstante.', ['A / cm²', 'd / mm', 'Stoff', 'I / nA'], ['vsNeva5224', 'vorSynchronmotor', 'ofPlattenkondensator', 'ladungsverstaerker'], [S2, 'A315-2', S6]),
];
export const NEVA = { Umax: 250, raten: [2.5, 5, 10, 25, 45] };
export const REIHE = [{ n: '8 µF', C: 8e-6 }, { n: '2 × 8 µF parallel', C: 16e-6 }, { n: '2 × 8 µF hintereinander', C: 4e-6 }];
export const UNBEKANNT = [{ n: 'Becher, silbern', C: 1.02e-6, rate: 10 }, { n: 'Rollkondensator, gelb', C: 4.7e-7, rate: 45 }, { n: 'MP-Kondensator, groß', C: 1.28e-4, rate: 10 }, { n: 'Keramikscheibe', C: 1.03e-8, rate: 45 }, { n: 'Koaxialkabel, 1 m', C: 8.0e-11, rate: 45 }];
export const NPLATTEN = [500, 250, 125], NSTOFFE = [{ n: 'Luft', eps: 1 }, { n: 'Kunststoff', eps: 2.7 }];
export const ladestrom = (C, rate) => C * rate;
export const plattenkapazitaet = (a, d, stoff) => E0 * NSTOFFE[stoff].eps * NPLATTEN[a] * 1e-4 / (d / 1000);
// Strom als Text mit passender Einheit
export const stromtext = (I, komma = (x, n) => x.toFixed(n).replace('.', ',')) => { const a = abs(I), [k, e] = a >= 1e-3 ? [1e3, 'mA'] : a >= 1e-6 ? [1e6, 'µA'] : a >= 1e-7 || a === 0 ? [1e9, 'nA'] : [1e9, 'nA'], w = I * k; return komma(w, abs(w) >= 100 ? 0 : abs(w) >= 10 ? 1 : 2) + ' ' + e; };

// ---------------------------------------------------------------- Piezoeffekt am Seignettesalz-Kristall 587 25
export const PIEZO = [
  auf('piezo', 'Piezoeffekt am Seignettesalz-Kristall', 'Kann ein Kristall Spannung erzeugen, wenn man auf ihn drückt?',
    ['Belaste den Kristall nacheinander mit Gewichten und lies die Ladung am Messverstärker ab. Was passiert beim Entlasten?', 'Setze den Fuß der angeschlagenen Stimmgabel auf den Kristall. Was zeigt das Oszilloskop?', 'Drehe den Versuch um: Lege die Wechselspannung des Tongenerators an den Kristall. Woher kommt der Ton?'],
    ['Q = d F', 'U = Q / C'], 'Unter Druck verschieben sich im Kristall positive und negative Ladungen gegeneinander. An den Metallfolien entsteht eine Spannung. Umgekehrt verformt eine Spannung den Kristall. So arbeiten Feuerzeuge, Tonabnehmer und Ultraschallsender.', ['Versuch', 'F / N', 'Q / nC'], ['mfSeignette', 'ladungsverstaerker', 'zehner'], [S4, S2]),
];
export const PIEZOK = { d: 1.71e-11, C: 5.4e-10, Fmax: 49 };                          // As/N aus 1,2·10⁻¹⁰ As/cm² bei 5 kp und 7 cm²
export const piezoladung = F => PIEZOK.d * min(F, 60);
export const piezospannung = F => piezoladung(F) / PIEZOK.C;

// ---------------------------------------------------------------- Ultraviolett, Phosphoreszenz und Wärmestrahlung in A316
export const STRAHLUNG = [
  auf('uvschirm', 'Unsichtbares Licht am Ultraviolett-Leuchtschirm', 'Hört das Spektrum beim Violett wirklich auf?',
    ['Wirf das Spektrum der Quecksilberlampe auf den Schirm. Vergleiche die weiße mit der bestrichenen Hälfte.', 'Tausche Linse und Prisma aus Quarz gegen Glas. Welche Linien fehlen jetzt?', 'Halte verschiedene Stoffe in den Strahlengang. Was schützt am besten vor ultraviolettem Licht?'],
    ['E = h f = h c / λ'], 'Jenseits von Violett geht das Spektrum weiter. Der Leuchtstoff verwandelt ultraviolettes Licht in sichtbares Licht mit größerer Wellenlänge. Glas lässt kurzwelliges UV nicht durch.', ['Lampe', 'Optik', 'im Weg', 'kürzeste Linie / nm'], ['stUvschirm'], 'A316-4'),
  auf('zinksulfid', 'Nachleuchten und Löschen am Zinksulfidschirm', 'Kann man mit Licht ein Leuchten auslöschen?',
    ['Verdunkle den Raum. Hänge den Schlüssel vor den Schirm und belichte mit ultraviolettem Licht. Nimm den Schlüssel danach weg.', 'Beobachte eine Minute lang, wie das Nachleuchten schwächer wird.', 'Belichte neu und bilde die Glühwendel hinter dem Infrarotfilter ab. Was siehst du kurz und was bleibt danach zurück?'],
    ['I(t) ~ 1 / (1 + t / τ)^{2}'], 'Ultraviolettes Licht hebt Elektronen in Fallen, aus denen sie nur langsam zurückkehren. Dabei leuchtet der Schirm nach. Infrarotes Licht leert die Fallen sofort: Es blitzt kurz auf, danach bleibt eine dunkle Stelle.', ['Belichtung / s', 'nach / s', 'Helligkeit / %'], ['stZinkschirm'], 'A316-4'),
  auf('strahlungswuerfel', 'Strahlungswürfel nach Leslie', 'Welche Oberfläche strahlt bei gleicher Temperatur am meisten Wärme ab?',
    ['Fülle heißes Wasser ein und schalte das Rührwerk ein. Richte die schwarze Seite auf die Thermosäule und lies die Spannung ab.', 'Drehe den Würfel auf die weiße, die matte und die polierte Seite. Sage vorher, welche am wenigsten strahlt.', 'Lass den Würfel abkühlen und miss bei verschiedenen Temperaturen. Trage die Spannung über T⁴ auf.'],
    ['P = ε σ A (T^{4} - T_{0}^{4})'], 'Schwarz und Weiß strahlen im Infraroten fast gleich stark, blankes Metall kaum. Die abgestrahlte Leistung wächst mit der vierten Potenz der absoluten Temperatur.', ['Seite', 'T / °C', 'U_{Th} / mV'], ['stWuerfel', 'stThermosaeule'], 'A316-4'),
];
const stufe = (l, mitte, breite) => 1 / (1 + exp(-(l - mitte) / breite));
// Quecksilberlinien: Wellenlänge in nm, Stärke, Farbe auf weißem Papier (null = unsichtbar)
export const HGLINIEN = [[578, .7, '#ffd34a'], [546, 1, '#6dff5a'], [436, .75, '#4a55ff'], [405, .5, '#8a3cff'], [365, .95, null], [334, .35, null], [313, .7, null], [297, .4, null], [280, .3, null], [265, .4, null], [254, .85, null]];
export const UVSTOFFE = [{ n: 'nichts', t: () => 1 }, { n: 'Quarzglas', t: () => .93 }, { n: 'Fensterglas', t: l => stufe(l, 335, 10) }, { n: 'Plexiglas mit UV-Schutz', t: l => stufe(l, 385, 5) }, { n: 'Klarsichtfolie', t: l => .5 + .45 * stufe(l, 300, 25) }, { n: 'Sonnencreme auf Quarz', t: l => .04 + .9 * stufe(l, 388, 9) }];
export const optikdurchlass = (l, glas) => glas ? stufe(l, 338, 7) : 1;
// Ablenkung im Prisma: kurzwelliges Licht wird stärker gebrochen (Cauchy). Lage auf dem Schirm in mm ab 578 nm
export const spektrallage = (l, glas) => (glas ? 1.28 : 1) * 5.9e6 * (1 / (l * l) - 1 / (578 * 578));
export const kuerzeste = (stoff, glas) => HGLINIEN.filter(([l, s]) => s * UVSTOFFE[stoff].t(l) * optikdurchlass(l, glas) > .07).at(-1)?.[0] ?? null;
export const nachleuchten = (t, tau = 9) => 1 / (1 + t / tau) ** 2;
// Leslie-Würfel: Emissionsgrade und Spannung der Thermosäule
export const SEITEN = [{ n: 'schwarz', e: .95 }, { n: 'poliert', e: .06 }, { n: 'weiß', e: .92 }, { n: 'matt', e: .22 }];
export const thermospannung = (e, T, abstand = .1, T0 = 293.15) => e * 5.67e-8 * ((T + 273.15) ** 4 - T0 ** 4) * .01 / (PI * (abstand ** 2 + .0032)) * .042;    // mV
export const abkuehlung = (T, dt, ruehrt, T0 = 20) => T0 + (T - T0) * exp(-dt / (ruehrt ? 1700 : 1950));
