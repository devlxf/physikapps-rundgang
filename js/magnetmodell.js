// Kubisches Magnetmodell Leybold 560 61: 117 kleine Magnetnadeln zwischen zwei Acrylplatten, dazu die großen Helmholtz-Spulen.
// Die Nadeln wirken wirklich aufeinander: nadelschritt() in schrankauftraege3.js rechnet die Kräfte zwischen allen Polen.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { mat } from './material.js';
import { helmholtz, HELMHOLTZ } from './modelle.js';
import { zahl as n, klemm, leuchten } from './versuchsaufbau.js';
import { regler, wahl, um, achsen } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { quelle, umpolkabel } from './echtgeraete.js';
import { GERAEUSCH } from './ton.js';
import { gehaeuse, spitze, PD, NY } from './nadelmodell.js';
import { NADELN, FELDJE, nadelschritt, magnetisierung } from './schrankauftraege3.js';

const { PI, sin, cos, abs, min, max, round, hypot, atan2, random } = Math;
// ================================================================ Versuch
const CX = -.08, CZ = .02, TY = HELMHOLTZ.y - .012, FARBEN = ['#ffb347', '#5fc3ff', '#8be27a', '#ff8fb4'].map(f => new THREE.Color(f)), BETA = [PI / 4, 0], hw = z => PI / 2 + BETA[z.lage], FAHRT = [3, -3, 3];
const M = z => magnetisierung(z.t, hw(z));
export const magnetmodell = {
  strom: true, blick: [CX + .08, .19, 0, 1.12, .6, .12, .6], details: [[CX, TY, CZ, .27, .235, 0, 1.5], [CX, TY, CZ, .34, .28, .3, .75]], blicke: ['Aufbau', 'Von oben', 'Schräg'],
  wissen: 'Jede Nadel steht für die Magnetisierung eines kleinen Stücks Eisen. In einem echten Bezirk sind es Billionen Atome, und er ist nur Bruchteile eines Millimeters groß. Springt ein ganzer Bezirk um, hört man das bei echtem Eisen mit Spule, Verstärker und Lautsprecher als Knacken. Das nennt man Barkhauseneffekt. Das Erdmagnetfeld ist in unserem Modell schon ausgeglichen. Starke Dauermagnete dürfen nie in die Nähe, sonst werden die Nadeln umgepolt.',
  start: { lage: 0, I: 0, an: true, t: Array.from({ length: 117 }, (_, i) => (i * 2.399 + sin(i * 12.9) * 3) % (2 * PI)), w: Array(117).fill(0), wirr: 0, uhr: 0, P: [], fahrt: 0, farbe: false, ruhig: 0, bezug: null, klapp: 0 },
  felder: (p, z) => {
    const wach = () => { z.ruhig = 0; p.app.unruhe(3000); };
    return [
      wahl(p, 'Kante des Modells zum Feld', 'lage', ['um 45° gedreht', 'parallel'], () => { z.P = []; z.fahrt = 0; wach(); }), { ...regler(p, 'Spulenstrom', 'I', -3, 3, .05, 'A', 2, () => { z.fahrt = 0; z.bezug = null; wach(); }) },
      tasten(knopf(() => z.wirr ? 'Magnet kreist …' : 'Durcheinanderbringen', () => { z.wirr = 2.2; z.I = 0; z.P = []; z.fahrt = 0; wach(); }, true, () => z.wirr > 0), knopf(() => z.fahrt ? 'Anhalten' : 'Kurve durchfahren', () => { z.fahrt = z.fahrt ? 0 : 1; z.bezug = null; wach(); })), tasten(um(p, 'farbe', 'Bezirke färben', 'Farben ausblenden', wach), knopf('Kurve löschen', () => { z.P = []; })),
      werte(['Magnetisierung', () => n(100 * M(z)) + ' % der Sättigung'], ['Beim letzten Schritt umgeklappt', () => n(z.klapp) + (z.klapp === 1 ? ' Nadel' : ' Nadeln')]),
      anzeige('Magnetisierung und Spulenstrom', 200, g => { const D = achsen(g, 200, [-3, 3, 6, 0, 'I / A'], [-100, 100, 4, 0, 'M / Mₛ in %']); g.fillStyle = '#6d86a3'; g.fillRect(D.X(0), 24, 1.4, 150); g.fillRect(40, D.Y(0), 284, 1.4); let Z = []; for (const q of z.P) { if (!q) { if (Z.length > 1) D.zug(Z); Z = []; } else Z.push(q); } if (Z.length > 1) D.zug(Z); D.punkt(z.I, 100 * M(z)); })
    ];
  },
  zeile: z => [z.lage ? 'parallel' : '45°', n(z.I, 2), n(100 * M(z)), n(z.klapp)],
  takt(z, dt, p) {
    if (z.fahrt) { const ziel = FAHRT[z.fahrt - 1], d = ziel - z.I; z.I += klemm(d, -.32 * dt, .32 * dt); if (abs(d) < .005) { z.I = ziel; z.fahrt = z.fahrt < 3 ? z.fahrt + 1 : 0; } z.ruhig = 0; }
    z.uhr += dt; if (z.wirr) { z.wirr = max(0, z.wirr - dt); z.ruhig = 0; }
    if (z.ruhig > .4) return; const N = max(1, Math.ceil(min(dt, .05) * 600)), h = min(dt, .05) / N; let lebt = false; z.bezug ||= [...z.t];
    // Schwacher Magnet kreist über der Platte: zieht die Nadeln zu sich hin oder stößt sie ab
    const a = z.uhr * 7.4, mx = .055 * sin(a) * cos(z.uhr * 2.3), mz = .055 * cos(a * .83), staerke = z.wirr > .15 ? 26 : 0, lokal = staerke ? i => { const [x, y] = NADELN[i], u = mx - x, v = mz - y, r = hypot(u, v, .012), k = staerke * .012 ** 2 / (r * r * r) * (sin(z.uhr * 11) > 0 ? 1 : -1); return [k * u, k * v]; } : null;
    for (let i = 0; i < N; i++) lebt = nadelschritt(z.t, z.w, (z.an ? z.I : 0) * FELDJE, hw(z), h, lokal) || lebt; z.ruhig = lebt ? 0 : z.ruhig + dt; if (lebt || z.wirr) p.app.unruhe(300);
    if (z.wirr) { z.bezug = null; z.klapp = 0; return; } let k = 0; for (let i = 0; i < 117; i++) if (cos(z.t[i] - z.bezug[i]) < .2) k++; if (k > z.klapp + 2 && !p.app.stumm) GERAEUSCH.klick?.(); z.klapp = k; if (z.fahrt && z.uhr % 1.2 < dt) z.bezug = null;
    const m = 100 * M(z), q = z.P[z.P.length - 1]; if (!q || abs(q[0] - z.I) > .03 || abs(q[1] - m) > 1.5) { z.P.push([z.I, m]); if (z.P.length > 1400) z.P.shift(); }
  },
  bau(A, p) {
    ausruesten(A); A.gruppe(s => { helmholtz(s, HELMHOLTZ.y); s.zyl('mmHolz', .06, .012, 0, .046, 0, { n: 48 }).kasten('mmHolz', .11, .01, .12, 0, .035, 0).zyl('mmHolz', .014, TY - .066, 0, (TY - .066) / 2 + .05, 0, { n: 28 }).zyl('mmHolz', .05, .01, 0, TY - .015, 0, { n: 48 }); A.legen(s, 'schwarz', [.012, .016, .144], [[.05, .012, .17], [.12, .01, .08], [.1, .01, -.1], [.04, .012, -.17]], [-.012, .016, -.144], .0017); }, CX, 0, CZ);
    const Q = quelle(A, .4, -.08, 'helmholtz', -.3); A.leiste([...Q.hinten, .02]); const pol = umpolkabel(A, [['rot', [[.33, .012, .1], [.18, .008, .0], [CX + .1, .012, -.18]], [CX + .012, .016, CZ - .144]], ['blau', [[.3, .012, .12], [.16, .008, .24], [CX + .04, .012, .23]], [CX - .012, .016, CZ + .144]]], [Q.buchse(0, 1), Q.buchse(0, -1)], .0019);
    const T = A.gruppe(s => { s.kasten('mmBrett', .17, .004, .17, 0, -.006, 0).kasten('mmBrett', .152, .003, .152, 0, -.0022, 0); const alt = s.basis.clone(); gehaeuse(s); s.basis.copy(alt); }, CX, TY, CZ);
    const netz = (geo, m, y) => { const q = new THREE.InstancedMesh(geo, m, 117); q.raycast = () => {}; q.frustumCulled = false; q.position.y = y; T.add(q); return q; }, raum = A.W.raum, N1 = netz(spitze(1), mat('mmNord', raum), NY), N2 = netz(spitze(-1), mat('mmSued', raum), NY), F = netz(new THREE.PlaneGeometry(.0128, .0128).rotateX(-PI / 2), leuchten({ color: '#ffffff', opacity: .62 }), PD + .0004);
    const m4 = new THREE.Matrix4(), f = new THREE.Color(); NADELN.forEach(([x, z], i) => { F.setMatrixAt(i, m4.makeTranslation(x, 0, z)); F.setColorAt(i, FARBEN[0]); }); F.renderOrder = 1;
    // Schwacher Magnet auf Fuß, kreist beim Durcheinanderbringen über der Platte
    const hand = A.gruppe(s => s.kasten('mfRotmagnet', .02, .006, .008, .01, 0, 0).kasten('mfGruen', .02, .006, .008, -.01, 0, 0).zyl('chrom', .0022, .07, 0, .038, 0, { n: 14 })), pfeil = A.gruppe(s => { s.kasten('gelb', .003, .003, .06, 0, 0, 0).zyl('gelb', .008, .02, 0, 0, .038, { rx: PI / 2, r2: 1e-4, n: 24 }); }, CX + .118, TY + .004, CZ);
    A.klick([.17, .03, .17], [CX, TY + .01, CZ], 'Nadeln durcheinanderbringen', () => { p.z.wirr = 2.2; p.z.I = 0; p.z.P = []; p.z.fahrt = 0; p.z.ruhig = 0; p.app.unruhe(3000); }, () => !p.z.wirr);
    A.zeige = z => {
      T.rotation.y = BETA[z.lage]; for (let i = 0; i < 117; i++) { const [x, y] = NADELN[i]; m4.makeRotationY(-z.t[i]).setPosition(x, 0, y); N1.setMatrixAt(i, m4); N2.setMatrixAt(i, m4); if (z.farbe) { const v = z.t[i] / (PI / 2), k = round(v), q = 1 - min(1, abs(v - k) * 1.7); F.setColorAt(i, f.copy(FARBEN[((k % 4) + 4) % 4]).multiplyScalar(.45 + .55 * q)); } }
      N1.instanceMatrix.needsUpdate = N2.instanceMatrix.needsUpdate = true; F.visible = z.farbe; if (z.farbe) F.instanceColor.needsUpdate = true; Q.zeige[0](z.an ? n(z.I, 2) : ''); pol(z.I);
      hand.visible = z.wirr > .15; const a = z.uhr * 7.4; hand.position.set(CX + .055 * sin(a) * cos(z.uhr * 2.3), TY + .035, CZ + .055 * cos(a * .83)); hand.rotation.y = z.uhr * 11; const I = z.an ? z.I : 0; pfeil.visible = abs(I) > .01; pfeil.scale.setScalar(.45 + .75 * abs(I) / 3); pfeil.rotation.y = I < 0 ? PI : 0;
    };
  }
};
