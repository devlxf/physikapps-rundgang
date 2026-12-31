// Piezoeffekt am Seignettesalz-Kristall in Kapsel LEYBOLD 587 25 (A313, Schrank 4): Gewichte und Messverstärker, Stimmgabel und
// Oszilloskop, Tongenerator und Ton aus dem Kristall. Zahlen nach der Gerätekarte, Texte in schrankauftraege2.js
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, weich } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { hm205, hmteile, hmort, BNC } from './hm205.js';
import { FG } from './generatorgeraete.js';
import { zupfe, dauerton } from './ton.js';
import { regler, wahl } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { piezoladung, piezospannung } from './schrankauftraege2.js';

const { PI, sin, exp, min, max, abs, round } = Math;
neueMaterialien({
  pzKlar: { color: '#e6eef0', transparent: true, opacity: .2, roughness: .08, depthWrite: false }, pzKante: { color: '#eef6f8', transparent: true, opacity: .45, roughness: .1 }, pzKristall: { color: '#e9ecea', transparent: true, opacity: .82, roughness: .22 },
  pzGummi: { color: '#26282b', roughness: .85 }, pzFolie: { color: '#c9ced1', roughness: .3, metalness: .8 }
});
const HOCH = .034, BX = .044;                                                 // Oberkante der Gummiauflage; Buchsen bei (±BX, .017, 0)
export function kapsel(s) {
  s.kasten('pzKlar', .07, .03, .06, 0, .017, 0); for (const a of seiten) { for (const b of seiten) s.kasten('pzKante', .07, .0014, .0014, 0, .017 + a * .0145, b * .0295).kasten('pzKante', .0014, .0014, .06, a * .0345, .017 + b * .0145, 0).kasten('pzKante', .0014, .03, .0014, a * .0345, .017, b * .0295); s.kasten('pzGummi', .034, .002, .034, 0, a > 0 ? .033 : .001, 0); }
  s.kasten('pzKristall', .032, .0236, .022, 0, .017, 0).kasten('pzFolie', .032, .0008, .022, 0, .0293, 0).kasten('pzFolie', .032, .0008, .022, 0, .0047, 0);
  for (const a of seiten) s.rohr('pzFolie', [[a * .015, a > 0 ? .0293 : .0047, 0], [a * .024, a > 0 ? .028 : .007, 0], [a * .034, .017, 0]], .0009, 14).zyl('schwarz', .006, .011, a * .0395, .017, 0, { ...quer, n: 20 }).zyl('chrom', .0036, .004, a * .0465, .017, 0, { ...quer, n: 16 });
}
MODELLE.mfSeignette = { baue: s => kapsel(s), blick: .22, schatten: [.12] };
const gabelbau = s => s.zyl('metall', .0042, .042, 0, .021, 0, { n: 16 }).kasten('metall', .03, .009, .009, 0, .0455, 0), zinke = s => s.kasten('metall', .0065, .112, .009, 0, .056, 0);

const X = -.06, Z = .1, MASSEN = [0, .5, 1, 2], ARTEN = ['mit Gewichten', 'mit der Stimmgabel', 'mit dem Tongenerator'], F1 = 440, RUHE = [[-.46, .02], [-.375, .0], [-.27, -.02]];
const druecken = z => { z.druck = 1; }, anschlagen = z => { z.g = 1; z.gs = 0; zupfe(F1, .22, .5, 3); };
// Bild im Kristall: Ladungen im Gitter, verschoben um s (−1 … 1); an den Folien sammelt sich die Gegenladung
function gitter(g, s) {
  g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 150); const O = 34, U = 116; g.fillStyle = '#c9ced1'; g.fillRect(60, O - 14, 220, 5); g.fillRect(60, U + 9, 220, 5); g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const r of reihe(4)) for (const c of reihe(9)) { const plus = (r + c) % 2 === 0, x = 74 + c * 24, y = O + 5 + r * 24 + (plus ? -1 : 1) * s * 6; g.fillStyle = plus ? '#e0594b' : '#4f8fe0'; g.beginPath(); g.arc(x, y, 8.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(plus ? '+' : '−', x, y + .5); }
  const k = round(abs(s) * 8), o = s > 0 ? '−' : '+', u = s > 0 ? '+' : '−'; for (let i = 0; i < k; i++) { const x = 170 + (i - (k - 1) / 2) * 25; g.fillStyle = s > 0 ? '#8dbbff' : '#ff9c8f'; g.fillText(o, x, O - 22); g.fillStyle = s > 0 ? '#ff9c8f' : '#8dbbff'; g.fillText(u, x, U + 24); }
  g.textBaseline = 'alphabetic';
}
const piezo = {
  strom: true, blick: [0, .13, 0, 1.18, .5, -.08, .3], details: [[X, .035, Z, .26, .2, -.15, .42], z => z.v === 0 ? [.42, .2, 0, .4, .38, -.1, .05] : z.v === 1 ? [.33, .1, 0, .38, .24, 0, .1] : [.33, .06, 0, .34, .18, 0, .15]], blicke: ['Aufbau', 'Kristall', 'Gerät'],
  wissen: 'Der Kristall sitzt fest in einer klaren Kapsel. Oben und unten liegt Metallfolie an, von dort führen Drähte zu den Buchsen. Er verträgt höchstens 49 Newton, also etwa 5 Kilogramm. Seignettesalz löst sich in Wasser und verliert ab 55 °C sein Kristallwasser. Auf dem Messverstärker lässt sich die Ladung auch bei belastetem Kristall auf null stellen.',
  start: { v: 0, m: 0, druck: 0, dt: 0, F: 0, Q0: 0, zeig: 0, g: 0, gs: 0, gl: 0, f: 1000, U: 5, an: false, t: 0 },
  felder: (p, z) => { const da = v => ({ wenn: () => z.v === v }); return [
    wahl(p, 'Den Kristall untersuchen', 'v', ARTEN, () => { z.m = z.druck = z.F = z.Q0 = z.g = 0; z.an = false; p.stumm(); p.app.geraeteplatz.passe?.(); }),
    { ...wahl(p, 'Gewicht auflegen', 'm', MASSEN.map(m => m ? n(m, m % 1 ? 1 : 0) + ' kg' : 'keins')), ...da(0) },
    { ...tasten(knopf('Mit dem Finger drücken', () => druecken(z), true), knopf('Anzeige auf null stellen', () => { z.Q0 = piezoladung(z.F); })), ...da(0) },
    { ...tasten(knopf('Stimmgabel anschlagen und aufsetzen', () => anschlagen(z), true)), ...da(1) },
    { ...tasten(knopf(() => z.an ? 'Tongenerator ausschalten' : 'Tongenerator einschalten', () => { z.an = !z.an; }, true)), ...da(2) }, { ...regler(p, 'Frequenz', 'f', 200, 4000, 50, 'Hz'), ...da(2) }, { ...regler(p, 'Spannung', 'U', 0, 10, 1, 'V'), ...da(2) },
    anzeige('Im Kristall (Verschiebung stark vergrößert)', 150, g => gitter(g, z.v === 0 ? min(1, z.F / 32) : z.v === 1 ? z.g * .8 * sin(z.t * 9) : z.an ? z.U / 10 * .8 * sin(z.t * 9) : 0)),
    { ...werte(['Kraft auf den Kristall', () => n(z.F, 1) + ' N'], ['Messverstärker', () => n(z.zeig * 1e9, 2) + ' nC']), ...da(0) }, { ...werte(['Oszilloskop, 1 Kästchen', () => '1 ms und 50 mV']), ...da(1) }, { ...werte(['Ton', () => z.an && z.U ? 'zu hören' : 'aus']), ...da(2) }
  ]; },
  takt(z, dt, p) {
    z.t += dt; if (z.druck) { z.dt += dt; if (z.dt > 1.1) { z.druck = 0; z.dt = 0; } } const soll = z.v ? 0 : MASSEN[z.m] * 9.81 + (z.druck ? 25 * sin(PI * z.dt / 1.1) : 0); z.F += (soll - z.F) * min(1, dt * 14); if (abs(z.F - soll) < .01) z.F = soll;
    z.zeig += (piezoladung(z.F) - z.Q0 - z.zeig) * min(1, dt * 9); if (z.g) { z.gs += dt; if (z.gs > .35) z.g *= exp(-dt / 2.2); if (z.g < .02) z.g = 0; } z.gl += klemm((z.g > .05 ? 1 : 0) - z.gl, -dt * 2, dt * 3.4);
    dauerton(z.v === 2 && z.an && z.U ? .09 * z.U / 10 * min(1, .15 + z.f / 1800) : 0, z.f, 'platz');
  },
  zeile: z => [z.Q0 ? 'mit Nullen' : z.m ? 'Gewicht' : 'unbelastet', n(z.F, 1), n(z.zeig * 1e9, 2)], gesperrt: z => z.v !== 0,
  bau(A, p) {
    ausruesten(A); A.gruppe(kapsel, X, 0, Z); A.klick([.075, .05, .065], [X, .03, Z], 'Kristall belasten', () => { const z = p.z; if (z.v === 0) druecken(z); else if (z.v === 1) anschlagen(z); else z.an = !z.an; });
    const gew = [500, 1000, 2000].map((g, i) => { const o = A.gruppe(s => MODELLE['gwknopf' + g].baue(s), RUHE[i][0], 0, RUHE[i][1]); A.klick([.07, .09, .07], [0, .045, 0], 'Gewicht auflegen oder abnehmen', () => { const z = p.z; if (z.v) z.v = 0; z.m = z.m === i + 1 ? 0 : i + 1; }, null, o); return o; }), ort = gew.map(() => 0);
    const pfeil = A.gruppe(s => s.zyl('rot', .0026, .05, 0, .045, 0, { n: 16 }).zyl('rot', .0001, .02, 0, .01, 0, { r2: .008, n: 24 }), X, HOCH, Z), ga = A.gruppe(gabelbau), zi = seiten.map(a => A.gruppe(zinke, a * .0117, .05, 0, ga)); ga.rotation.order = 'YXZ';
    A.klick([.04, .17, .03], [0, .08, 0], 'Stimmgabel anschlagen und aufsetzen', () => { const z = p.z; z.v = 1; z.m = z.F = 0; anschlagen(z); }, null, ga);
    // Drei Messplätze, sichtbar ist der jeweils benutzte
    const G = [0, 1, 2].map(() => A.gruppe(() => {}, 0, 0, 0)), rein = (i, f) => { const vor = new Set(A.g.children); f(); for (const c of [...A.g.children]) if (!vor.has(c)) G[i].add(c); };
    let skala, osz; const L = [X - BX, .017, Z], R = [X + BX, .017, Z];
    rein(0, () => { const M = A.geraet('vsMessrot', .18, -.12), D = A.geraet('vsDemoMV', .42, -.1, -.1); skala = D.skala([16, 19, 203, 166], ['−0,5', '−0,25', '0', '0,25', '0,5'], 'nC', { teil: 5, px: 13, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 46 }); A.kabel('rot', R, [[X + .09, .008, .1], [.1, .01, .06]], M.ort(25, 97)); A.kabel('blau', L, [[X - .08, .006, .13], [X - .02, .004, .19], [.1, .004, .16]], M.ort(32, 120)); A.kabel('rot', M.ort(118, 105), [[.28, .04, .06], [.36, .02, .08]], D.ort(113, 319)); A.kabel('blau', M.ort(118, 118), [[.27, .02, .08], [.37, .01, .1]], D.ort(130, 319)); });
    rein(1, () => { A.gruppe(s => hm205(s), .33, 0, -.12); osz = hmteile(A, .33, -.12); const b = hmort(BNC.I, .02), q = [.33 + b[0], b[1], -.12 + b[2]]; A.gruppe(s => s.zyl('schwarz', .008, .03, ...q, { ...tief, n: 20 })); const e = [q[0], q[1], q[2] + .014]; A.kabel('rot', R, [[X + .1, .008, .11], [.2, .008, .13]], e); A.kabel('blau', L, [[X - .08, .006, .13], [X - .02, .004, .19], [.18, .004, .17]], [e[0] + .006, e[1], e[2]]); });
    rein(2, () => { A.teil('vorFunktion', .33, 0, -.12); const q = [.33 + FG.aus[0], FG.aus[1], -.12 + FG.vorn + .02]; A.gruppe(s => s.zyl('schwarz', .008, .026, ...q, { ...tief, n: 20 })); const e = [q[0], q[1], q[2] + .012]; A.kabel('rot', R, [[X + .1, .008, .11], [.25, .008, .13]], e); A.kabel('blau', L, [[X - .08, .006, .13], [X - .02, .004, .19], [.25, .004, .17]], [e[0] + .006, e[1], e[2]]); });
    A.leiste([.18, -.27, .05], [.33, -.31, .05]); let alt = '';
    A.zeige = (z, dt) => {
      G.forEach((g, i) => { g.visible = i === z.v; }); gew.forEach((g, i) => { const da = z.v === 0 && z.m === i + 1 ? 1 : 0; ort[i] += dt ? klemm(da - ort[i], -dt * 2.6, dt * 2.6) : da - ort[i]; const q = weich(ort[i]), [x, t] = RUHE[i]; g.position.set(x + (X - x) * q, HOCH * q + .12 * sin(PI * q), t + (Z - t) * q); });
      const f = z.v === 0 && z.druck ? z.F / 25 : 0; pfeil.visible = f > .06; pfeil.scale.setScalar(max(.001, .5 + f * .6)); skala(.5 + z.zeig / 1e-9);
      const q = weich(z.gl); ga.position.set(-.44 + (X + .44) * q, .006 + (HOCH - .006) * q + .05 * sin(PI * q), .24 + (Z - .24) * q); ga.rotation.set((1 - q) * -PI / 2, (1 - q) * .3, 0); zi.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * z.g * .018 * sin(z.t * 70); });
      if (z.v === 1) { const amp = round(piezospannung(4) * z.g * z.gl * 1e3) / 1e3, k = amp + ''; if (k !== alt) { alt = k; osz({ an: true, zeit: 7, volt: [8, 8], start: 0, kurven: [{ y: t => amp * sin(2 * PI * F1 * t), volt: 8, lage: 0, f: F1 }] }); } }
    };
  }
};
export const PIEZOVERSUCHE = { piezo };
