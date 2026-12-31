// Diamagnetische Levitation aus Schrank A313-4: vier Magnetwürfel im Schachbrettmuster, darüber schwebt ein dünnes Plättchen aus pyrolytischem Graphit.
// Schwebehöhe und Kräfte stehen in schrankauftraege3.js. Vom Bausatz gibt es kein eigenes Foto, er folgt der üblichen Bauform.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { reihe, seiten, bild } from './nachbau.js';
import { zahl as n, klemm, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { rundkasten } from './moebel.js';
import { regler, wahl } from './sammlungsplatz.js';
import { GRAPHIT as GP, schwebehoehe } from './schrankauftraege3.js';

const { PI, sin, cos, abs, min, max, exp, hypot, round } = Math, flach = PI / 2;
neueMaterialien({
  grMagnet: { color: '#c9ced3', roughness: .16, metalness: .8 }, grKante: { color: '#8f979d', roughness: .25, metalness: .7 }, grStahl: { color: '#5b6167', roughness: .4, metalness: .6 }, grHolz: { color: '#b98a52', roughness: .65 },
  grGraphit: { color: '#3b3f44', roughness: .3, metalness: .45 }, grSchicht: { color: '#1d1f22', roughness: .75 }, grAlu: { color: '#e3e7ea', roughness: .25, metalness: .55 }, grEisen: { color: '#84898e', roughness: .45, metalness: .6 }, grZange: { color: '#17191c', roughness: .4 },
  grSchild: front(520, 110, '#f4f1e6', [['Diamagnetismus', 260, 58, 54, '#23272b']]), grPapier: { color: '#fdfdf8', roughness: .9 }
});
const A0 = GP.a, OBEN = .012 + .002 + A0; // Holzbrett, Stahlblech, Würfel
const wuerfel = s => { for (const i of seiten) for (const j of seiten) s.dazu('grMagnet', rundkasten(A0 - .0002, A0, A0 - .0002, .0007, 2), i * A0 / 2, .014 + A0 / 2, j * A0 / 2); };
const punkte = (s, gleich) => { for (const i of seiten) for (const j of seiten) s.zyl(gleich || i * j > 0 ? 'rot' : 'gruen', .0018, .0002, i * A0 / 2, OBEN + .0001, j * A0 / 2, { n: 24 }); };
const brett = s => { s.dazu('grHolz', rundkasten(.075, .012, .06, .003), 0, .006, 0).kasten('grStahl', .032, .002, .032, 0, .013, 0); bild(s, 'grSchild', .034, .0072, 0, .006, .0302); };
const platte = (s, m, d) => { s.kasten(m, GP.b, d, GP.b, 0, d / 2, 0, 0, PI / 4); if (m === 'grGraphit') for (const q of [.3, .65]) s.kasten('grSchicht', GP.b + .0001, d * .06, GP.b + .0001, 0, d * q, 0, 0, PI / 4); };
const zange = s => { for (const v of seiten) s.kasten('grZange', .1, .0016, .006, 0, .003 + v * .0016, 0, 0, 0, v * .03); s.kasten('grZange', .012, .006, .008, .052, .003, 0); };
MODELLE.mfGraphit = { baue: s => { brett(s); wuerfel(s); punkte(s, false); s.ort(0, OBEN + .0008, 0); platte(s, 'grGraphit', .0006); s.ort(0, 0, .042, 5); zange(s); s.ort(0, 0, 0); }, blick: 1.1, schatten: [.4] };
// Ein Zeitschritt: y Höhe über den Würfeln, x Auslenkung zur Seite. ab: abgerutscht
export function graphitschritt(z, h) {
  if (z.ab) { z.y = max(-A0, z.y + (z.vy -= 9.81 * h) * h); z.x += z.vx * h * (z.y > -A0 ? 1 : 0); return; }
  const boden = z.blatt * GP.blatt, H = z.stoff ? -1 : schwebehoehe(z.d / 1000), hub = z.stoff === 2 ? -300 : z.stoff ? 0 : 9.81 * exp(-2 * GP.k * (z.y - H));
  z.vy += (hub - 9.81 - 7 * z.vy) * h; z.y += z.vy * h; if (z.y < boden) { z.y = boden; z.vy = abs(z.vy) > .03 ? -.25 * z.vy : 0; }
  if (z.stoff || z.y <= boden + 2e-6 && z.vy <= 0 && z.blatt) { z.vx = 0; return; }
  const w2 = (2 * PI * GP.f) ** 2; z.vx += ((z.gleich ? w2 * (z.x + 2e-4) : -w2 * z.x) - 1.5 * z.vx) * h; z.x += z.vx * h; if (abs(z.x) > .0145) { z.ab = 1; z.vx = Math.sign(z.x) * .12; }
}
const neu = z => { Object.assign(z, { y: .004, vy: 0, x: 0, vx: 0, ab: 0 }); };
const lage = z => z.ab ? 'abgerutscht' : z.stoff === 2 ? 'haftet am Magneten' : z.y <= z.blatt * GP.blatt + 3e-6 ? z.blatt ? 'liegt auf dem Papier' : 'liegt auf dem Magneten' : 'schwebt frei';
const FARBE = ['#4a5057', '#dfe4e7', '#8b9196'];
export const graphitschwebe = {
  nahgrenze: .008, blick: [.03, .02, .012, .2, .12, -.35, .4], details: [[0, OBEN + .001, 0, .046, .026, -.35, .07, .03], [0, OBEN, 0, .06, .045, 0, 1.25, .04]], blicke: ['Aufbau', 'Seite', 'Von oben'],
  wissen: 'Ein Magnetfeld ruft in jedem Stoff winzige Kreisströme hervor, die dem Feld entgegenwirken. Bei pyrolytischem Graphit ist diese diamagnetische Wirkung besonders stark. Der rote Punkt zeigt einen Nordpol oben, der grüne einen Südpol. Das Modell rechnet mit Würfeln von 12 mm Kantenlänge und einem Papier von 0,1 mm Dicke.',
  start: { stoff: 0, d: .5, gleich: 0, blatt: 0, y: .004, vy: 0, x: 0, vx: 0, ab: 0, w: 0 },
  felder: (p, z) => [
    wahl(p, 'Plättchen aus', 'stoff', ['Graphit', 'Aluminium', 'Eisen'], () => neu(z)), regler(p, 'Dicke des Plättchens', 'd', .3, 1, .1, 'mm', 1, () => neu(z)),
    wahl(p, 'Magnete', 'gleich', ['Schachbrett', 'alle gleich'], () => { z.blatt = 0; neu(z); }), { ...regler(p, 'Papier darunter', 'blatt', 0, 12, 1, ''), text: v => v ? v + (v > 1 ? ' Blätter' : ' Blatt') : 'keins' },
    tasten(knopf('Anstupsen', () => { if (!z.ab) z.vx = z.stoff ? 0 : .08; }, true), knopf('Neu auflegen', () => neu(z))),
    werte(['Plättchen', () => lage(z)]), anzeige('Lupe: Blick von der Seite', 160, g => lupe(g, z))
  ],
  takt(z, dt) { for (let t = 0; t < dt; t += 5e-4) graphitschritt(z, min(5e-4, dt - t)); },
  zeile: z => [['Graphit', 'Aluminium', 'Eisen'][z.stoff], n(z.d, 1), z.blatt, lage(z)],
  bau(A, p) {
    A.gruppe(s => { brett(s); wuerfel(s); }); const P = [false, true].map(g => A.gruppe(s => punkte(s, g))), Z = A.gruppe(zange, .1, 0, .05); Z.rotation.y = .5;
    const S = ['grGraphit', 'grAlu', 'grEisen'].map(m => A.gruppe(s => platte(s, m, .001))), blatt = A.gruppe(s => s.kasten('grPapier', .07, .0001, .034, .016, .00005, 0), 0, OBEN + .0002, 0);
    A.klick([.03, .02, .03], [0, OBEN + .003, 0], 'Plättchen anstupsen', () => { const z = p.z; if (!z.ab && !z.stoff) z.vx = .08; }); A.klick([.11, .02, .03], [.1, .008, .05], 'Plättchen neu auflegen', () => neu(p.z));
    A.zeige = (z, dt) => {
      P.forEach((g, i) => { g.visible = i === +!!z.gleich; }); blatt.visible = z.blatt > 0; blatt.scale.y = max(1, z.blatt);
      z.w += (dt || 0) * z.vx * 6; z.w *= 1 - min(1, (dt || 0) * .8); S.forEach((g, i) => { g.visible = i === z.stoff; g.scale.y = z.d; g.position.set(z.x + (z.ab ? Math.sign(z.x) * .006 : 0), OBEN + .0002 + z.y, 0); g.rotation.set(0, z.w, z.ab && z.y > -A0 ? -Math.sign(z.x) * .5 : 0); });
    };
  }
};
// Seitenansicht, 1 mm = 36 Bildpunkte, mit Millimeterskala
function lupe(g, z) {
  const b = 340, h = 160, M = 36, y0 = 128, Y = v => y0 - v * 1000 * M, X = v => 196 + v * 1000 * 11; g.fillStyle = '#101e30'; g.fillRect(0, 0, b, h);
  g.fillStyle = '#aeb6bd'; g.fillRect(64, y0, 132, 32); g.fillRect(197, y0, 132, 32); g.font = 'bold 17px Arial'; g.textAlign = 'center'; g.fillStyle = '#c1272d'; g.fillText('N', 130, y0 + 22); g.fillStyle = z.gleich ? '#c1272d' : '#1b7f3b'; g.fillText(z.gleich ? 'N' : 'S', 263, y0 + 22);
  g.fillStyle = '#fdfdf8'; for (let i = 0; i < z.blatt; i++) g.fillRect(100, Y((i + 1) * GP.blatt) + .5, 229, GP.blatt * 1000 * M - 1);
  if (!z.ab) { g.fillStyle = FARBE[z.stoff]; g.fillRect(X(z.x) - 66, Y(z.y + z.d / 1000), 132, z.d * M); g.strokeStyle = '#0a0d11'; g.strokeRect(X(z.x) - 66, Y(z.y + z.d / 1000), 132, z.d * M); }
  g.fillStyle = '#ccdae7'; g.font = '11px Arial'; g.textAlign = 'right'; for (let i = 0; i <= 30; i++) { const l = i % 10 ? i % 5 ? 6 : 10 : 16; g.fillRect(46, y0 - i * M / 10 - .5, l, 1); if (!(i % 10)) g.fillText(i / 10, 40, y0 - i * M / 10 + 4); } g.textAlign = 'left'; g.fillText('mm', 8, 14); if (z.ab) g.fillText('Das Plättchen liegt neben den Magneten.', 80, 60);
}
