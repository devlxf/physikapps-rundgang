// Formelsammlungen aus dem Hängeschrank in A315 (Beschriftung von Alexander Ferling): IQB-Formelsammlung, Merkhilfe
// Mathematik und Merkhilfe Physik. Geheftete A4-Blätter zum Aufschlagen (T). Die Doppelseiten sind eigene Zusammen-
// stellungen; die Originale werden nicht veröffentlicht, das Geräteblatt sagt, wo was steht.
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, bild } from './nachbau.js';

const B = 1000, H = 1414, SCHRIFT = '"Cambria Math", "STIX Two Text", Cambria, Georgia, serif';
// Formel setzen: Text, [Zähler, Nenner] als Bruch, {h} hoch-, {t} tiefgestellt, {w} unter der Wurzel, {k} kursiv
function setze(g, teile, x, y, px = 34, malen = true) {
  for (const t of [].concat(teile)) {
    const text = (s, q, dy = 0, art = '') => { g.font = `${art} ${q}px ${SCHRIFT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#16181b'; if (malen) g.fillText(s, x, y + dy); x += g.measureText(s).width; };
    if (typeof t === 'string') text(t, px);
    else if (Array.isArray(t)) { const q = px * .84, [a, b] = t.map(u => setze(g, u, 0, 0, q, false)), w = Math.max(a, b) + 10; if (malen) { setze(g, t[0], x + (w - a) / 2, y - px * .56, q); setze(g, t[1], x + (w - b) / 2, y + px * .6, q); g.fillRect(x, y - 1, w, 2.4); } x += w + 5; }
    else if (t.h) text(t.h, px * .66, -px * .34); else if (t.t) text(t.t, px * .64, px * .26); else if (t.k) text(t.k, px, 0, 'italic');
    else if (t.w) { const w = setze(g, t.w, 0, 0, px * .92, false), hoch = [].concat(t.w).some(Array.isArray) ? px * 1.16 : px * .62; if (malen) { g.strokeStyle = '#16181b'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + px * .1); g.lineTo(x + 7, y + px * .04); g.lineTo(x + 15, y + hoch * .92); g.lineTo(x + 24, y - hoch); g.lineTo(x + 30 + w, y - hoch); g.stroke(); setze(g, t.w, x + 28, y, px * .92); } x += w + 34; }
  }
  return x;
}
const t = s => ({ t: s }), h = s => ({ h: s }), w = (...s) => ({ w: s });
const blatt = (farbe, kopf, nr, zeilen, falz) => leinwand(B, H, (g, b, hh) => {
  g.fillStyle = '#fdfdfa'; g.fillRect(0, 0, b, hh); const l = g.createLinearGradient(falz > 0 ? b : 0, 0, falz > 0 ? b - 150 : 150, 0); l.addColorStop(0, 'rgba(0,0,0,.2)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, b, hh);
  schrift(g, kopf, 90, 74, 26, '#7a7f84', 500, 'left'); g.fillStyle = farbe; g.fillRect(90, 98, b - 180, 3); schrift(g, nr, b - 90, hh - 58, 26, '#7a7f84', 500, 'right'); let y = 150;
  for (const z of zeilen) { if (typeof z === 'string') { y += 14; g.fillStyle = farbe; g.globalAlpha = .13; g.fillRect(90, y - 24, b - 180, 48); g.globalAlpha = 1; schrift(g, z, 104, y, 29, farbe, 700, 'left'); y += 76; } else { schrift(g, z[0], 104, y, 25, '#4b5055', 500, 'left'); setze(g, z[1], 430, y, 35); y += z[2] || 74; } }
});
const deckel = (farbe, zeilen, unten) => leinwand(B, H, (g, b, hh) => { g.fillStyle = '#fdfdfa'; g.fillRect(0, 0, b, hh); g.fillStyle = farbe; g.fillRect(90, 250, b - 180, 5); g.fillRect(90, hh - 250, b - 180, 5); zeilen.forEach(([s, y, px, dick = 700, f = farbe]) => schrift(g, s, 90, y, px, f, dick, 'left')); schrift(g, unten, 90, hh - 200, 27, '#6a6f75', 500, 'left'); });

const HEFTE = {
  iqbheft: { dick: .0042, farbe: '#8f1d24', titel: [['Mathematisch-', 340, 66], ['naturwissenschaftliche', 420, 66], ['Formelsammlung', 500, 66], ['Mathematik · Chemie · Physik', 610, 36, 500, '#3c4146'], ['Hilfsmittel für das Abitur (IQB-Aufgabenpool)', 670, 31, 500, '#3c4146']], unten: 'Klassensatz Physik',
    links: ['Physik · Auswahl', '15', ['Mechanik', ['beschleunigte Bewegung', ['s(t) = ', ['1', '2'], ' a · t', h('2'), ' + v', t('0'), ' · t + s', t('0')], 92], ['Grundgleichung', ['F = m · a']], ['kinetische Energie', ['E', t('kin'), ' = ', ['1', '2'], ' m · v', h('2')], 88], ['Lageenergie', ['E', t('pot'), ' = m · g · h']], ['Spannenergie', ['E', t('Sp'), ' = ', ['1', '2'], ' D · s', h('2')], 88], ['Impuls', ['p = m · v']], ['Kreisbewegung', ['F', t('Z'), ' = ', [['m · v', h('2')], 'r'], ' = m · ω', h('2'), ' · r'], 92], 'Schwingungen', ['Fadenpendel', ['T = 2π · ', w(['l', 'g'])], 112], ['Federpendel', ['T = 2π · ', w(['m', 'D'])], 112]]],
    rechts: ['Physik · Auswahl', '24', ['Elektrisches Feld', ['Feldstärke', ['E = ', ['F', 'q'], '     E = ', ['U', 'd']], 92], ['Coulomb-Kraft', ['F = ', ['1', ['4π · ε', t('0')]], ' · ', [['Q', t('1'), ' · Q', t('2')], ['r', h('2')]]], 98], ['Kondensator', ['C = ', ['Q', 'U'], ' = ε', t('0'), ' · ε', t('r'), ' · ', ['A', 'd']], 92], 'Magnetisches Feld', ['Flussdichte', ['B = ', ['F', 'I · s']], 92], ['lange Spule', ['B = µ', t('0'), ' · µ', t('r'), ' · ', ['N', 'l'], ' · I'], 92], ['Lorentz-Kraft', ['F = q · v · B']], ['Induktion', ['U', t('ind'), ' = −N · ', ['ΔΦ', 'Δt']], 92], 'Quantenphysik', ['Photon', ['E = h · f     p = ', ['h', 'λ']], 92], ['Fotoeffekt', ['E', t('kin'), ' = h · f − W', t('A')]]]] },
  mathemerkhilfe: { dick: .0016, farbe: '#24508c', titel: [['Merkhilfe', 350, 92], ['Mathematik', 460, 92], ['Sekundarstufe II an beruflichen Schulen', 580, 36, 500, '#3c4146']], unten: 'Klassensatz Mathematik',
    links: ['Merkhilfe Mathematik · Auswahl', '3', ['Gleichungen', ['x² + px + q = 0', ['x', t('1;2'), ' = −', ['p', '2'], ' ± ', w([['p', h('2')], '4'], ' − q')], 120], ['Gerade', ['y = m · x + b     m = ', ['Δy', 'Δx']], 92], ['Parabel, Scheitel (u | v)', ['y = a · (x − u)', h('2'), ' + v']], 'Ableitung', ['Potenzregel', ['(x', h('n'), ')′ = n · x', h('n−1')]], ['Produktregel', ['(u · v)′ = u′ · v + u · v′']], ['Kettenregel', ['f(g(x))′ = f ′(g(x)) · g′(x)']], ['Tangente in (u | f(u))', ['y = f ′(u) · (x − u) + f(u)']], ['e-Funktion', ['(e', h('k·x'), ')′ = k · e', h('k·x')]], ['Sinus', ['(sin(b·x))′ = b · cos(b·x)']]]],
    rechts: ['Merkhilfe Mathematik · Auswahl', '5', ['Integral', ['Hauptsatz', ['∫ f(x) dx = F(b) − F(a)']], ['Mittelwert', ['m = ', ['1', 'b − a'], ' · ∫ f(x) dx'], 92], 'Vektoren', ['Betrag', ['|a| = ', w('a', t('1'), h('2'), ' + a', t('2'), h('2'), ' + a', t('3'), h('2'))], 84], ['Skalarprodukt', ['a · b = a', t('1'), 'b', t('1'), ' + a', t('2'), 'b', t('2'), ' + a', t('3'), 'b', t('3')]], ['Winkel', ['cos(φ) = ', ['a · b', '|a| · |b|']], 96], 'Stochastik', ['Erwartungswert', ['µ = n · p']], ['Standardabweichung', ['σ = ', w('n · p · (1 − p)')], 84], ['unabhängig', ['P(A ∩ B) = P(A) · P(B)']]]] },
  bkmerkhilfe: { dick: .002, farbe: '#3a3f45', titel: [['Merkhilfe', 350, 92], ['PHYSIK', 465, 92], ['Berufskolleg und Berufsoberschule', 585, 38, 500, '#3c4146']], unten: 'Klassensatz Physik',
    links: ['Merkhilfe Physik · Auswahl', '4', ['Mechanik', ['mittlere Geschwindigkeit', ['v = ', ['Δs', 'Δt']], 92], ['gleichmäßig beschleunigt', ['s = ', ['1', '2'], ' a · t', h('2'), '     v = a · t'], 92], ['ohne Zeit', ['v = ', w('2 · a · s')], 84], ['waagerechter Wurf', ['y = ', ['g', ['2 · v', t('0'), h('2')]], ' · x', h('2')], 98], ['Impulserhaltung', ['m', t('1'), 'v', t('1'), ' + m', t('2'), 'v', t('2'), ' = m', t('1'), 'u', t('1'), ' + m', t('2'), 'u', t('2')]], ['Hebel', ['F', t('1'), ' · l', t('1'), ' = F', t('2'), ' · l', t('2')]], ['Wirkungsgrad', ['η = ', [['P', t('ab')], ['P', t('zu')]]], 98], ['Leistung', ['P = ', ['W', 't'], ' = F · v'], 92]]],
    rechts: ['Merkhilfe Physik · Auswahl', '9', ['Elektrizitätslehre', ['Widerstand', ['R = ', ['U', 'I'], '     P = U · I'], 92], ['Reihenschaltung', ['R', t('ges'), ' = R', t('1'), ' + R', t('2')]], ['Parallelschaltung', [['1', ['R', t('ges')]], ' = ', ['1', ['R', t('1')]], ' + ', ['1', ['R', t('2')]]], 98], ['schlanke Spule', ['B = µ', t('0'), ' · ', ['N', 'l'], ' · I'], 92], ['Induktion', ['U', t('i'), ' = −N · A · ', ['ΔB', 'Δt']], 92], 'Wellen und Quanten', ['Wellengleichung', ['c = λ · f']], ['Doppelspalt, Gitter', ['sin(α', t('k'), ') = ', ['k · λ', 'g']], 92], ['Photon', ['E = h · f = ', ['h · c', 'λ']], 92], ['Materiewelle', ['λ = ', ['h', 'm · v']], 92]]] },
};
for (const n in HEFTE) {
  const q = HEFTE[n]; neueMaterialien({ [n + '0']: { map: () => deckel(q.farbe, q.titel, q.unten), roughness: .8 }, [n + '1']: { map: () => blatt(q.farbe, ...q.links, 1), roughness: .8 }, [n + '2']: { map: () => blatt(q.farbe, ...q.rechts, -1), roughness: .8 } });
  MODELLE[n] = { blick: 1.3, gerade: true, stufen: ['zuklappen', 'aufschlagen'], schatten: [.3, .3], baue: (s, stufe) => {
    const b = .21, t = .297, d = q.dick; if (!stufe) { s.kasten('papier', b, d, t, 0, d / 2, 0); bild(s, n + '0', b, t, 0, d + .0003, 0, -Math.PI / 2); for (const z of [-.07, .07]) s.kasten('metall', .0008, .0006, .013, -b / 2 + .006, d + .0006, z); }
    else for (const v of [-1, 1]) { const e = d * (v < 0 ? .4 : .7); s.kasten('papier', b, e, t, v * b / 2, e / 2, 0); bild(s, n + (v < 0 ? 1 : 2), b, t, v * b / 2, e + .0003, 0, -Math.PI / 2); }
  } };
}
