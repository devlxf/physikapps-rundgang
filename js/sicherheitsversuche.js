// Elektrische Sicherheit mit Modellmensch, Schutzschalter und blauen Steckbausteinen (Schrank 5 in A313, Aufbau nach den Fotos im Ordner 028).
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf } from './messgeraete.js';
import { tasten } from './messgeraete.js';
import { bild, seiten, reihe } from './nachbau.js';
import { zahl as n, klemm, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { siMensch, siBaustein } from './magnetteile.js';
import { GERAEUSCH } from './ton.js';
import { Sammlungsplatz, wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { multimeter } from './echtgeraete.js';
import { SICHER, NETZ, FUESSE, koerperstrom, wirkung } from './schrankauftraege.js';

const { PI, min } = Math, flach = PI / 2, RM = .056, X0 = -.15, Z0 = -.1;
const linie = f => front(200, 200, '#2f3f9a', [], g => { g.strokeStyle = g.fillStyle = '#f6f6f2'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; f(g); });
const weg = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, loch = (g, x, y) => { g.fillStyle = '#f6f6f2'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = '#17181a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); };
neueMaterialien({
  sfBlau: { color: '#2f3f9a', roughness: .45 }, sfSockel: { color: '#cfe0ea', transparent: true, opacity: .5, roughness: .2 }, sfGrgelb: { color: '#b7c91f', roughness: .5 }, 
  sfGerade: linie(g => weg(g, [0, 100], [200, 100])), sfEcke: linie(g => weg(g, [100, 200], [100, 100], [200, 100])), sfT: linie(g => { weg(g, [0, 100], [200, 100]); weg(g, [100, 100], [100, 200]); g.beginPath(); g.arc(100, 100, 14, 0, 7); g.fill(); }), sfPunkt: linie(g => { weg(g, [100, 0], [100, 100]); loch(g, 100, 100); }),
  sfQuelle: linie(g => { weg(g, [100, 0], [100, 50]); weg(g, [100, 200], [100, 150]); loch(g, 100, 58); loch(g, 100, 142); }), sfLampe: linie(g => { weg(g, [100, 0], [100, 200]); g.fillStyle = '#2f3f9a'; g.beginPath(); g.arc(100, 100, 34, 0, 7); g.fill(); g.stroke(); weg(g, [77, 77], [123, 123]); weg(g, [123, 77], [77, 123]); }),
  sfWiderstand: linie(g => { weg(g, [100, 0], [100, 200]); g.fillStyle = '#2f3f9a'; g.fillRect(72, 44, 56, 112); g.strokeRect(72, 44, 56, 112); }), sfSchalter: linie(g => { weg(g, [0, 100], [60, 100]); weg(g, [140, 100], [200, 100]); }), sfErde: linie(g => { weg(g, [100, 0], [100, 90]); for (const [w, y] of [[60, 90], [40, 118], [20, 146]]) weg(g, [100 - w, y], [100 + w, y]); }),
  sfMatte: front(300, 300, '#5b6a5e', [['Isoliermatte', 150, 160, 40, '#e8ede8']]),
});
const ort = (c, r, y = .024) => [X0 + c * RM, y, Z0 + r * RM];
function stein(s, m, c, r, w = 0) { const [x, , z] = ort(c, r); s.zyl('sfSockel', .025, .014, x, .008, z, { n: 24 }).zyl('sfBlau', .0268, .007, x, .0185, z, { n: 24 }); for (const i of reihe(4)) { const a = i * flach; s.kasten('sfBlau', .009, .007, .009, x + Math.cos(a) * .0265, .0185, z + Math.sin(a) * .0265, 0, a); } bild(s, m, .0385, .0385, x, .0223, z, -flach, 0, w); }
// art 0: Berührung einer Leitung, 1: Schutzleiter, 2: FI-Schalter
const sicher = (art, wissen) => {
  const V = {
    strom: true, blick: [.02, .1, .03, 1.1, .5, -.06, .62], details: [[.37, .03, .05, .3, .24, 0, .9], [-.06, .04, 0, .4, .3, 0, .9]], blicke: ['Aufbau', 'Modellmensch', 'Stromkreis'], wissen,
    start: { an: false, fass: false, fuss: 0, hand: 0, fehler: false, pe: art === 1 ? 0 : 0, ls: true, fi: true, t: 0, IM: 0, kurz: 0, letzt: 0 },
    felder: (p, z) => [
      tasten(um(p, 'an', 'Netz einschalten', 'Netz ausschalten', null, true), ...(art ? [knopf(() => (art === 1 ? z.ls : z.fi) ? art === 1 ? 'LS-Schalter: ein' : 'FI-Schalter: ein' : 'Wieder einschalten', () => { z.ls = z.fi = true; z.t = 0; }, false, () => art === 1 ? z.ls : z.fi)] : [])),
      ...(art ? [tasten(um(p, 'fehler', 'Fehler: Draht berührt Gehäuse', 'Fehler beheben', () => { z.t = 0; }))] : []), ...(art === 1 ? [wahl(p, 'Schutzleiter', 'pe', ['fehlt', 'angeschlossen'], () => { z.t = 0; })] : []),
      tasten(um(p, 'fass', art ? 'Gehäuse anfassen' : 'Außenleiter anfassen', 'Loslassen', () => { z.t = 0; }, true)), ...(art === 1 ? [] : [wahl(p, 'Zweite Hand', 'hand', ['frei', 'am Neutralleiter'], () => { z.t = 0; })]), wahl(p, 'Unter den Füßen', 'fuss', FUESSE.map(f => f.n), () => { z.t = 0; }),
      werte(['Mensch', () => z.IM ? wirkung(z.IM) : z.letzt ? 'kurzer Schreck, Strom ist aus' : 'kein Strom'])
    ],
    takt(z, dt, p) {
      const netz = z.an && z.ls && z.fi, unter = netz && (art ? z.fehler : true); z.kurz = art === 1 && unter && z.pe ? NETZ.U / NETZ.schleife : 0; z.IM = unter && z.fass ? (z.kurz ? .002 : koerperstrom(z.fuss, z.hand && art !== 1)) : 0; if (z.IM > .0005) z.letzt = 0;
      const delta = art === 2 ? (z.hand ? 0 : z.IM) : 0; if (z.kurz > NETZ.LS * 5 || delta >= NETZ.FI) { z.t += dt; if (z.t > .12) { if (art === 1) z.ls = false; else z.fi = false; z.letzt = z.IM; z.t = 0; GERAEUSCH.riegel(); p.melde(art === 1 ? 'Der Leitungsschutzschalter hat ausgelöst. Durch den Schutzleiter floss ein Kurzschlussstrom.' : 'Der FI-Schalter hat ausgelöst. Im echten Schalter dauert das höchstens 0,04 Sekunden.'); } }
    },
    zeile: z => { const I = z.IM * 1000, f = v => v >= 10 ? n(v, 0) : n(v, 1); return art === 0 ? [FUESSE[z.fuss].n, z.hand ? 'Neutralleiter' : 'frei', f(I), wirkung(z.IM)] : art === 1 ? [z.pe ? 'ja' : 'nein', z.fehler ? 'ja' : 'nein', !z.ls ? 'ausgelöst' : n(z.an ? .26 : 0, 2), z.ls ? f(I) : '0'] : [z.fass ? z.hand ? 'Gehäuse und N' : 'Gehäuse' : 'keine', n((z.an && z.fi ? 260 : 0) + I, 0), n((z.an && z.fi ? 260 : 0) + (z.hand ? I : 0), 0), z.fi ? 'ein' : 'ausgelöst']; },
    bau(A, p) {
      ausruesten(A); const ng = A.labor(-.36, -.14), ma = multimeter(A, 'mA', .46, -.17, -.15, true); A.leiste([-.24, -.4, .05]);
      A.gruppe(s => { stein(s, 'sfEcke', 0, 0); stein(s, 'sfGerade', 1, 0); stein(s, 'sfSchalter', 2, 0); stein(s, 'sfEcke', 3, 0, -flach); stein(s, 'sfQuelle', 0, 1); stein(s, 'sfLampe', 3, 1); stein(s, 'sfEcke', 3, 2, PI); stein(s, 'sfGerade', 2, 2); stein(s, 'sfGerade', 1, 2); stein(s, 'sfT', 0, 2, flach); stein(s, 'sfErde', 0, 3); stein(s, 'sfPunkt', 5.4, 2.2, PI); stein(s, 'sfErde', 5.4, 4.2); const [x, , z] = ort(2, 0); s.zyl('chrom', .003, .008, x - .012, .026, z, { n: 12 }).zyl('chrom', .003, .008, x + .012, .026, z, { n: 12 }); if (art) s.kasten('sfBlau', .05, .014, .05, ...[ort(4.1, 1)[0], .012, ort(4.1, 1)[2]]); });
      const fuss = FUESSE.map((f, i) => A.gruppe(s => { stein(s, i ? 'sfWiderstand' : 'sfGerade', 5.4, 3.2, i ? 0 : flach); if (i) { const [x, , z] = ort(5.4, 3.2); s.kasten('papier', .012, .0004, .02, x, .0226, z); } if (i === 2) { const [x, , z] = ort(5.4, 3.2); s.kasten('schwarz', .06, .003, .06, x, .0245, z); bild(s, 'sfMatte', .06, .06, x, .0262, z, -flach); } }));
      const hebel = A.gruppe(s => s.kasten('chrom', .03, .003, .005, .012, 0, 0), ort(2, 0)[0] - .012, .03, ort(2, 0)[2]), [lx, , lz] = ort(3, 1), topf = [ort(4.1, 1)[0], .019, ort(4.1, 1)[2]], glut = A.punkt(.026, '#ffe9b0', lx, .045, lz), schein = A.punkt(.16, '#ffc860', lx, .045, lz);
      A.gruppe(s => { s.zyl('messing', .006, .012, lx, .029, lz, { n: 18 }).dazu('glas', new THREE.SphereGeometry(.0085, 20, 14), lx, .043, lz); if (art) { s.zyl('edelstahl', .024, .026, topf[0], .033, topf[2], { n: 36, r2: .021 }).zyl('edelstahl', .021, .003, topf[0], .047, topf[2], { n: 36 }).zyl('chrom', .003, .008, topf[0], .052, topf[2], { n: 12 }); } });
      A.klick([.05, .04, .05], [ort(2, 0)[0], .03, ort(2, 0)[2]], 'Netz ein- oder ausschalten', () => { p.z.an = !p.z.an; });
      const mx = .38, mz = .05, M = A.gruppe(siMensch, mx, 0, mz); M.rotation.y = flach; const mp = (u, v) => [mx + v, .03, mz - u], brust = mp(.045, 0), fuesse = mp(-.06, .026), hand2 = mp(-.012, -.034); const herz = A.punkt(.05, '#ff3020', ...brust), herz2 = A.punkt(.2, '#ff4030', ...brust); A.klick([.1, .06, .16], [mx, .02, mz], art ? 'Gehäuse anfassen oder loslassen' : 'Leitung anfassen oder loslassen', () => { p.z.fass = !p.z.fass; });
      // Schutzschalter auf weißer Platte in der Zuleitung
      const PX = -.3, PZ = .12, schutz = art ? [1, 0].map(an => A.gruppe(s => { siBaustein(s, art === 1 ? 2 : 1, 0, 0, 0, an); for (const a of seiten) for (const b of seiten) s.zyl(a < 0 ? 'braun' : 'blau', .004, .004, a * .025, .0235, b * .032, { n: 14 }); }, PX, 0, PZ)) : null; if (schutz) A.klick([.08, .09, .08], [PX, .04, PZ], 'Schutzschalter wieder einschalten', () => { p.z.ls = p.z.fi = true; p.z.t = 0; });
      const qa = ort(0, 1), L = [qa[0], .026, qa[2] - .0085], N = [qa[0], .026, qa[2] + .0085];
      if (art) { A.kabel('braun', ng.ort('plus'), [[-.4, .02, .02]], [PX - .025, .03, PZ - .032]); A.kabel('blau', ng.ort('minus'), [[-.36, .02, .03]], [PX + .025, .03, PZ - .032]); if (art === 1) { A.kabel('braun', [PX - .025, .03, PZ + .032], [[PX + .0, .02, PZ + .1], [PX + .1, .02, PZ + .02]], L); A.kabel('blau', [PX + .025, .03, PZ + .032], [[PX + .06, .02, PZ + .08], [PX + .12, .02, PZ - .0]], N); } } else { A.kabel('braun', ng.ort('plus'), [[-.36, .02, .04], [-.24, .01, .06]], L); A.kabel('blau', ng.ort('minus'), [[-.34, .02, .08], [-.22, .01, .1]], N); }
      const [ex, , ez] = ort(0, 3), [e2x, , e2z] = ort(5.4, 4.2); A.kabel('sfGrgelb', [ex, .024, ez + .01], [[ex + .06, .004, ez + .05], [.06, .004, .2]], [e2x - .01, .024, e2z]);
      const c = [A.schnur('rot'), A.schnur('schwarz'), A.schnur('blau'), A.schnur('sfGrgelb'), A.schnur('braun', .0014)], [sx, , sz] = ort(5.4, 2.2), hin = art === 2 ? multimeter(A, 'A', -.06, -.24, 0, true) : null, rueck = art === 2 ? multimeter(A, 'A', .09, -.24, 0, true) : null; A.kabel('rot', ma.buchse(-1), [[.44, .06, -.02]], brust); 
      if (hin) { A.kabel('braun', [PX - .025, .03, PZ + .032], [[PX + .0, .02, PZ + .1], [PX + .09, .012, PZ + .03], [-.19, .01, -.07]], hin.buchse(1)); A.kabel('braun', hin.buchse(-1), [[-.1, .02, -.09]], L); A.kabel('blau', N, [[-.1, .03, -.02], [.0, .03, -.1]], rueck.buchse(1)); A.kabel('blau', rueck.buchse(-1), [[.05, .02, -.09], [-.1, .006, -.08], [-.2, .006, .02]], [PX + .025, .03, PZ + .032]); }
      const maein = ma.buchse(1), topfkopf = [topf[0], .058, topf[2]], ltest = [ort(3, 0)[0] + .004, .026, ort(3, 0)[2]];
      A.zeige = (z, dt) => {
        const netz = z.an && z.ls && z.fi; hebel.rotation.z = z.an ? 0 : .5; fuss.forEach((f, i) => { f.visible = i === z.fuss; }); glut.visible = schein.visible = netz; const st = klemm(z.IM / .23, 0, 1); herz.visible = herz2.visible = z.IM > .0005; herz.material.opacity = min(1, .45 + st); herz2.material.opacity = st * .7 * (1 + .3 * Math.sin(p.zeit * 9)); if (schutz) { const e = art === 1 ? z.ls : z.fi; schutz[0].visible = e; schutz[1].visible = !e; }
        c[0](z.fass ? art ? topfkopf : ltest : [.27, .02, -.02], [z.fass ? .22 : .3, z.fass ? .13 : .03, -.05], [.38, .1, -.05], maein); c[1](fuesse, [mx - .02, .03, .15], [sx, .026, sz]); if (c[2].da(!!z.hand && art !== 1)) c[2](hand2, [.3, .06, .1], [.16, .05, .06], [ort(3, 2)[0], .024, ort(3, 2)[2]]); if (c[3].da(art === 1 && !!z.pe)) c[3](topfkopf, [topf[0] + .04, .06, .02], [topf[0] - .02, .012, .13], [ex + .01, .024, ez]); if (c[4].da(!!art && z.fehler)) c[4]([lx, .034, lz - .004], [lx + .025, .06, lz - .01], [topf[0] - .018, .047, topf[2]]);
        const I = z.IM * 1000; ma(I >= 10 ? n(I, 0) : n(I, 1)); ng.zeige(z.an, z.an ? 10 : 0, netz ? z.kurz ? 3 : .26 : 0); if (hin) { hin(n(netz ? .26 + z.IM : 0, 3)); rueck(n(netz ? .26 + (z.hand ? z.IM : 0) : 0, 3)); }
      };
    }
  };
  return V;
};
const M = 'Im Modell liegen nur 10 V an. Dafür sind alle Widerstände 23-mal kleiner als in Wirklichkeit. So zeigen die Multimeter dieselben Ströme wie am Stromnetz mit 230 V. Der menschliche Körper hat in Wirklichkeit ungefähr 1000 Ω. ';
export const SICHERHEITSVERSUCHE = {
  sicherschuhe: sicher(0, M + 'Trockene Schuhe haben 47 kΩ. Sie sind kein verlässlicher Schutz, denn nasse Schuhe leiten viel besser.'),
  sicherschutzleiter: sicher(1, M + 'Der Leitungsschutzschalter ist ein B 16: Er trennt sofort, wenn mehr als das Fünffache von 16 A fließt. 230 mA durch einen Menschen sind für ihn viel zu wenig.'),
  sicherfi: sicher(2, M + 'Der Schalter löst ab 30 mA Unterschied aus. Beide Zahlen stehen auf seinem Typenschild. Drücke zu Hause zweimal im Jahr die Prüftaste.'),
};
export class Sicherheitsplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'sicherheitsplatz', 'Elektrische Sicherheit mit dem Modellmenschen', SICHER, [11.73, 2.45], .3, 'A313'); }
  get versuche() { return SICHERHEITSVERSUCHE; }
}
