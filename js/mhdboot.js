// MHD-Boot: Bastelprojekt in der Plastikwanne, die auf dem Schrank in A314 steht. Unter dem Rumpf liegen zwei Metallplatten und ein
// starker Magnet. Fließt Strom durch das Salzwasser dazwischen, drückt die Lorentzkraft das Wasser nach hinten. Tinte macht die
// Strömung sichtbar. Aufgabe und Rechnungen: wasserauftraege.js
import * as THREE from 'three';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien } from './material.js';
import { seiten, reihe, tief, quer, schrift, strich, flaeche, bild, ring } from './nachbau.js';
import { klemm, zahl, front } from './versuchsaufbau.js';
import { buehne, F as BUNT } from './buehne.js';
import { wanne, WANNE } from './wasserwurf.js';
import { MHD, KANAL, BATTERIE, bootstrom, bootkraft, strahltempo, stroemung } from './wasserauftraege.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, sin, cos, sqrt, random, round } = Math, HOCH = KANAL.stand, RUMPF = { l: .19, b: .078, h: .034 }, WEIT = WANNE[0] / 2 - RUMPF.l / 2 - .012, NULL = -.4, ZM = -.015;
const TINTE = 2200, TROPFEN = 170, BLASEN = 70;
neueMaterialien({
  bootrumpf: { color: '#2b5a94', roughness: .35 }, bootweiss: { color: '#eef1ee', roughness: .4 }, bootplatte: { color: '#9aa2a8', roughness: .3, metalness: .75 }, bootmagnet: { color: '#d9dde0', roughness: .18, metalness: .9 }, bootsalz: { color: '#f7f8f6', roughness: .85 }, bootinte: { color: '#1f3f9e', roughness: .25 },
  bootwasser: { color: '#6fb4cf', roughness: .04, metalness: .05, transparent: true, opacity: .42, depthWrite: false },
  bootblock: front(300, 560, '#23272e', [['9 V', 150, 190, 120, '#fdc300', 700], ['+', 75, 420, 110, '#e94362', 700], ['−', 225, 420, 110, '#ffffff', 700]], null, { roughness: .5 }), bootetikett: front(400, 220, '#f7f5ea', [['Kochsalz', 200, 80, 66, '#1d3f73', 700], ['NaCl', 200, 160, 50, '#1d3f73', 600]], null, {}), tintetikett: front(300, 200, '#f7f5ea', [['Tinte', 150, 100, 76, '#1f3f9e', 700]], null, {}),
  bootskala: flaeche(3200, 130, '#f6f4ea', (g, b, h) => { for (const i of reihe(81)) { const x = i * 40, lang = i % 10 ? i % 5 ? 30 : 48 : 62; g.fillStyle = '#20262c'; g.fillRect(klemm(x - 2, 0, b - 4), 0, 4, lang); if (i % 10 === 0) schrift(g, String(i), klemm(x, 26, b - 74), 96, 54, '#20262c', 700); } schrift(g, 'cm', b - 26, 96, 40, '#20262c', 600); }, { roughness: .8 }),
});
const umriss = k => { const S = new THREE.Shape(), l = RUMPF.l / 2, b = RUMPF.b / 2 * k; S.moveTo(-l, -b * .86); S.lineTo(l * .25, -b); S.quadraticCurveTo(l * .8, -b * .72, l, 0); S.quadraticCurveTo(l * .8, b * .72, l * .25, b); S.lineTo(-l, b * .86); S.closePath(); return S; };
const schicht = (s, m, k, h, y) => s.dazu(m, new THREE.ExtrudeGeometry(umriss(k), { depth: h, bevelEnabled: true, bevelSize: .0016, bevelThickness: .0016, bevelSegments: 2, curveSegments: 14 }).rotateX(-PI / 2), 0, y, 0);
// Boot: Wasserlinie bei y = 0, Bug nach +x
function boot(s) {
  schicht(s, 'bootrumpf', .94, .016, -.0115); schicht(s, 'bootweiss', 1, .010, .008);
  for (const v of seiten) s.kasten('bootplatte', KANAL.l, KANAL.h + .006, .0014, 0, -.0125 - KANAL.h / 2, v * (KANAL.b / 2 + .0007)).kasten('bootplatte', .006, .03, .0014, -.018, -.001, v * (KANAL.b / 2 + .0007));
  s.kasten('bootweiss', .03, .0045, .03, -.066, .0215, 0).zyl('chrom', .0009, .05, .062, .042, 0, { n: 10 });
}
const block = (s, x, z) => { s.kasten('schwarz', .0485, .0175, .0265, x, .0285, z); bild(s, 'bootblock', .0265, .0485, x, .0375, z, -PI / 2, 0, PI / 2); for (const v of seiten) s.zyl('chrom', .003, .0035, x + .0258, .0285, z + v * .006, { ...quer, n: 12 }); };
const glasdose = (s, m, etikett, x, z, r, h, voll) => { s.zyl('klarweiss', r, h, x, h / 2, z, { n: 30 }).zyl(m, r * .95, h * voll, x, h * voll / 2 + .002, z, { n: 30 }).zyl('schwarz', r * .86, .014, x, h + .007, z, { n: 30 }); s.dazu(etikett, new THREE.CylinderGeometry(r + .0006, r + .0006, h * .46, 24, 1, true, -.75, 1.5), x, h * .46, z); };

const strom = z => z.an ? bootstrom(z.salz, z.bat) : 0, kraft = z => bootkraft(strom(z), z.mag === 2 ? 0 : 1) * (z.pol ? -1 : 1) * (z.mag === 1 ? -1 : 1); // vorzeichenbehaftet: + schiebt zum Bug
const frisch = z => { z.tinte.length = 0; z.neu++; };
const versuch = {
  blatt: 'mhdboot', gesperrt: z => !z.an,
  wissen: 'Zwischen den Platten wandern Natrium-Ionen zum Minuspol und Chlorid-Ionen zum Pluspol. Im Magnetfeld wirkt auf beide Sorten die Lorentzkraft in dieselbe Richtung, denn Ladung und Bewegungsrichtung sind beide umgekehrt. Die Ionen nehmen das Wasser mit, und nach dem Wechselwirkungsprinzip wird das Boot in die andere Richtung geschoben. Am Pluspol entsteht etwas Chlor: Fenster öffnen und nur kurz einschalten. Die Platten sind aus Edelstahl, Kupfer würde sich auflösen. Schiffe mit diesem Antrieb gab es wirklich, die japanische Yamato 1 fuhr 1992 damit etwa 15 km/h. Das Modell rechnet mit 0,2 Tesla im Kanal.',
  start: { salz: 35, bat: 1, pol: 0, mag: 0, an: false, fest: 0, zeig: 0, pfeile: 0, x: -WEIT, v: 0, u: 0, vorn: 0, hebt: 0, uhr: 0, laeuft: false, tinte: [], blasen: [], neu: 0 },
  blick: z => z.zeig ? [0, .19, .02, .62, .42, 0, .18] : [0, .07, ZM + .02, 1.16, .6, 0, .8], details: [z => z.zeig ? [0, .19, .02, .3, .22, 0, .12] : [klemm(z.x - .05, -.26, .26), HOCH, ZM, .42, .27, 0, 1.05], [0, .08, ZM, .98, .5, 0, 1.45]], blicke: ['Aufbau', 'Boot', 'von oben'], nahgrenze: .05,
  felder: (p, z) => [
    tasten(um(p, 'an', 'Batterie anschließen', 'Batterie trennen', an => { Ton.riegel(); if (an) z.zeig = 0; }, true), knopf('Tinte eintropfen', () => tropfe(p, z), false, () => !!z.zeig), knopf('Boot zurück an den Start', () => { Object.assign(z, { an: false, x: kraft({ ...z, an: true }) < 0 ? WEIT : -WEIT, v: 0, u: 0, vorn: 0, uhr: 0, laeuft: false }); Ton.plopp(.3); })),
    { ...wahl(p, 'Boot', 'zeig', ['im Wasser', 'Unterseite zeigen'], v => { if (v) z.an = false; p.app.geraeteplatz.passe(true); }) }, { ...wahl(p, 'Pfeile', 'pfeile', ['aus', 'Strom, Feld, Kraft']) },
    regler(p, 'Salzgehalt', 'salz', 0, 100, 5, 'g/l'), wahl(p, 'Batterie', 'bat', BATTERIE.map(b => b[0])), wahl(p, 'Pluspol an der', 'pol', ['rechten Platte', 'linken Platte']), wahl(p, 'Magnet', 'mag', ['Nordpol unten', 'Südpol unten', 'kein Magnet']),
    wahl(p, 'Das Boot', 'fest', ['fährt frei', 'hängt am Kraftmesser'], v => { Object.assign(z, { v: 0, x: v ? 0 : z.x }); Ton.plopp(.3); }),
    tasten(knopf(() => z.laeuft ? 'Uhr stoppen' : z.uhr ? 'Uhr auf null' : 'Uhr starten', () => { if (z.laeuft) z.laeuft = false; else if (z.uhr) z.uhr = 0; else z.laeuft = true; }), knopf('Wasser wechseln', () => { frisch(z); Ton.plopp(.5); }, false, () => !z.tinte.length)),
    werte(['Salz in der Wanne', () => zahl(z.salz * WANNE[0] * WANNE[2] * HOCH) + ' kg'.replace('kg', 'g')], ['Stromstärke', () => zahl(strom(z), 2) + ' A'], ['Kraftmesser', () => z.fest ? zahl(abs(kraft(z)) * 1000, 1) + ' mN' : 'nicht eingehängt'], ['Stoppuhr', () => zahl(z.uhr, 1) + ' s']),
  ],
  zeile: z => [z.salz, BATTERIE[z.bat][1].toFixed(1).replace('.', ','), zahl(strom(z), 2), z.fest ? zahl(abs(kraft(z)) * 1000, 1) : '-'],
  takt(z, dt, p) {
    dt = min(dt, .05); const F = kraft(z), r = F < 0 ? -1 : 1; if (z.laeuft) z.uhr += dt;
    if (z.fest) { z.x += (0 - z.x) * min(1, 4 * dt); z.v = 0; } else { z.v += (F - KANAL.k * abs(z.v) * z.v - .004 * z.v) / KANAL.m * dt; z.x += z.v * dt; if (abs(z.x) > WEIT) { z.x = klemm(z.x, -WEIT, WEIT); if (abs(z.v) > .02) Ton.plopp(.25); z.v *= -.12; } }
    const u = F ? r * strahltempo(abs(F), z.v * r) : 0; z.u += (u - z.u) * (1 - Math.exp(-dt / .7)); z.vorn = abs(z.u) > .004 ? min(1.2, z.vorn + abs(z.u) * .45 * dt) : 0;
    // Tinte: schwimmt mit der Strömung und verteilt sich langsam
    const jet = z.u < 0 ? 1 : -1, um2 = abs(z.u), L = WANNE[0] / 2 - .01, T = WANNE[2] / 2 - .01, xb = z.x;
    for (const q of z.tinte) {
      q.t += dt; let [a, b] = um2 > .002 && !z.zeig ? stroemung((q.x - xb) * jet - KANAL.l / 2, q.z, um2, z.vorn) : [0, 0]; const rand = min(1, (L - q.x * (a * jet > 0 ? 1 : -1)) / .09); if (rand < 1) { b += (q.z < 0 ? -1 : 1) * abs(a) * .5 * (1 - rand); a *= max(0, rand); }
      const s = sqrt(2 * (1.1e-5 + .0016 * sqrt(a * a + b * b)) * dt); q.x = klemm(q.x + a * jet * dt + s * (random() - .5) * 3.4, -L, L); q.z = klemm(q.z + b * dt + s * (random() - .5) * 3.4, -T, T); q.y = max(q.tief, q.y - .035 * dt);
    }
    if (strom(z) > .02) for (const v of seiten) if (random() < strom(z) * dt * (v === (z.pol ? 1 : -1) ? 26 : 13)) { if (z.blasen.length >= BLASEN) z.blasen.shift(); z.blasen.push({ x: xb + (random() - .5) * KANAL.l * .8, y: HOCH - .03 + random() * .014, z: v * KANAL.b * .46, t: 0, g: .5 + .6 * random() }); }
    z.blasen = z.blasen.filter(q => { q.t += dt; const [a, b] = stroemung((q.x - xb) * jet - KANAL.l / 2, q.z, um2, z.vorn); q.x += a * jet * dt; q.z += b * dt; if (abs(q.x - xb) > KANAL.l / 2 + .03 || q.y < HOCH - .012) q.y = min(HOCH - .001, q.y + .03 * dt); return q.t < 3.2 && abs(q.x) < L; });
    z.hebt += (z.zeig - z.hebt) * min(1, 3.5 * dt); if (abs(z.zeig - z.hebt) < .003) z.hebt = z.zeig; z.wippt = (z.wippt || 0) + dt;
  },
  bau(A, p) {
    A.gruppe(s => { const M = s.basis; s.basis = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, ZM)); wanne(s); s.basis = M; bild(s, 'bootskala', .8, .0325, 0, WANNE[1] - .03, ZM + WANNE[2] / 2 + .0042, 0, 0, 0); glasdose(s, 'bootsalz', 'bootetikett', -.5, .1, .036, .1, .72); glasdose(s, 'bootinte', 'tintetikett', .5, .12, .02, .05, .8); });
    const G = A.gruppe(() => {}, 0, 0, ZM), W = A.gruppe(s => s.kasten('bootwasser', WANNE[0] - .013, HOCH - .006, WANNE[2] - .013, 0, .006 + (HOCH - .006) / 2, 0), 0, 0, 0, G); W.traverse(n => { if (n.isMesh) n.renderOrder = 3; });
    const B = A.gruppe(boot, 0, HOCH, 0, G), bloecke = [A.gruppe(s => block(s, .004, 0), 0, 0, 0, B), A.gruppe(s => { for (const v of seiten) block(s, .004, v * .0145); }, 0, 0, 0, B)];
    const magnet = ['rot', 'gruen'].map((m, i) => A.gruppe(s => { s.zyl('bootmagnet', .0125, .005, 0, -.0155, 0, { n: 40 }).zyl(m, .0108, .0006, 0, -.0182, 0, { n: 40 }); }, 0, 0, 0, B)); // Rot: Nordpol, Grün: Südpol
    const adern = [0, 1].map(k => A.gruppe(s => { for (const v of seiten) A.legen(s, (v > 0) === !k ? 'rot' : 'schwarz', [.0315, .0285, (v > 0) === !k ? .006 * v : .006 * v], [[.04, .04, v * .013], [.02, .046, v * .027], [-.01, .03, v * .0345]], [-.018, .019, v * .031], .0011); }, 0, 0, 0, B)), fahne = [0, 1].map(k => A.gruppe(s => s.kasten(k ? 'gruen' : 'rot', .022, .013, .0006, .051, .06, 0), 0, 0, 0, B)); fahne[1].visible = false;
    // Kraftmesser am Wannenrand, Faden zum Heck
    const km = A.gruppe(s => { s.kasten('alu', .012, .03, .03, -WANNE[0] / 2 - .002, WANNE[1] + .012, 0).zyl('acryl', .009, .15, -WANNE[0] / 2 + .09, WANNE[1] + .02, 0, { ...quer, n: 24 }).zyl('schwarz', .0095, .012, -WANNE[0] / 2 + .012, WANNE[1] + .02, 0, { ...quer, n: 24 }); }, 0, 0, 0, G), feder = A.gruppe(s => s.zyl('rot', .0078, .004, 0, 0, 0, { ...quer, n: 20 }), 0, WANNE[1] + .02, 0, km), faden = A.draht('#f2f2ee', .0006, G);
    const S = buehne(A.g, p.app); S.g.position.set(0, 0, ZM); const tinte = S.wolke(TINTE, .017, { farbe: '#13308f', weich: true, deckt: .3 }), blasen = S.wolke(BLASEN, .0019, { farbe: '#ffffff', deckt: .8 }), P = { I: S.pfeil(BUNT.gelb, .0016), B: S.pfeil(BUNT.cyan, .0016), W: S.pfeil(BUNT.rot, .002), S: S.pfeil(BUNT.gruen, .0022) }, t = { I: S.text('I', 0, 0, 0, .011, BUNT.gelb), B: S.text('B', 0, 0, 0, .011, BUNT.cyan), W: S.text('F auf das Wasser', 0, 0, 0, .009, '#ff8da1'), S: S.text('F auf das Boot', 0, 0, 0, .009, '#7fe0b4') };
    A.klick([WANNE[0], .1, WANNE[2]], [0, .05, ZM], 'Tinte ins Wasser tropfen', () => tropfe(p, p.z), () => !p.z.zeig); A.klick([.07, .1, .07], [.5, .04, .12], 'Tinte ins Wasser tropfen', () => tropfe(p, p.z), () => !p.z.zeig); A.klick([.2, .07, .09], [0, .03, 0], () => p.z.an ? 'Batterie trennen' : 'Batterie anschließen', () => { p.z.an = !p.z.an; p.z.zeig = 0; Ton.riegel(); }, null, B);
    const E = new THREE.Vector3(), ort = (x, y, z) => { E.set(x, y, z).applyEuler(B.rotation).add(B.position); return [E.x, E.y, E.z]; };
    A.zeige = z => {
      const h = z.hebt * z.hebt * (3 - 2 * z.hebt), w = (z.wippt || 0); B.position.set(z.x * (1 - h), HOCH + .17 * h + (h ? 0 : .0006 * sin(w * 2.3)), .05 * h); B.rotation.set(-1.1 * h + (h ? 0 : .008 * sin(w * 1.7)), 0, h ? 0 : -z.v * .12);
      bloecke[0].visible = z.bat !== 2; bloecke[1].visible = z.bat === 2; magnet[0].visible = z.mag === 0; magnet[1].visible = z.mag === 1; adern[0].visible = !z.pol; adern[1].visible = !!z.pol;
      km.visible = !!z.fest; const F = abs(kraft(z)); feder.position.x = -WANNE[0] / 2 + .04 + min(.11, F * 6); faden([-WANNE[0] / 2 + .165, WANNE[1] + .02, 0], ort(-RUMPF.l / 2, .012, 0), z.fest && !z.zeig);
      z.tinte.forEach((q, i) => tinte.setze(i, q.x, q.y, q.z, null, 1 + min(1.1, q.t * .03))); tinte.fertig(z.tinte.length); z.blasen.forEach((q, i) => blasen.setze(i, q.x, q.y, q.z, null, q.g)); blasen.fertig(z.blasen.length);
      const an = !!z.pfeile, I = strom(z) > .005 || z.zeig, pol = z.pol ? 1 : -1, mag = z.mag === 1 ? 1 : -1, f = z.mag === 2 || !I ? 0 : pol * mag, y = -.02; // Pfeile am Boot, auch wenn es angehoben ist
      P.I(an && I, ort(0, y, -pol * .034), ort(0, y, pol * .034)); t.I.an(an && I); t.I.ort(...ort(0, y, -pol * .046)); P.B(an && z.mag < 2, ort(.012, y - mag * -.03, 0), ort(.012, y + mag * .03, 0)); t.B.an(an && z.mag < 2); t.B.ort(...ort(.012, y + mag * .04, 0));
      P.W(an && f, ort(-f * .034, y, 0), ort(-f * .1, y, 0)); t.W.an(an && f); t.W.ort(...ort(-f * .112, y - .012, 0)); P.S(an && f, ort(f * .1, .012, 0), ort(f * .16, .012, 0)); t.S.an(an && f); t.S.ort(...ort(f * .165, .03, 0));
    };
  }
};
function tropfe(p, z) { // vor die Einlassöffnung des Kanals, sonst an eine zufällige Stelle neben dem Boot
  Ton.plopp(.45); const r = kraft({ ...z, an: true }) < 0 ? -1 : 1, x = klemm(z.x + r * (KANAL.l / 2 + .03 + .02 * random()), -WANNE[0] / 2 + .03, WANNE[0] / 2 - .03), q0 = (random() - .5) * .03;
  for (const i of reihe(TROPFEN)) { const a = random() * 2 * PI, q = .009 * sqrt(random()); if (z.tinte.length >= TINTE) z.tinte.shift(); z.tinte.push({ x: x + q * cos(a), z: q0 + q * sin(a), y: HOCH - .002, tief: HOCH - .006 - .034 * random(), t: i * 1e-3 }); } z.neu++; p.app.unruhe(4000);
}
export class Mhdplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'mhdplatz', 'MHD-Boot in der Wanne vom Schrank', MHD, [5.25, 4.35], .42, 'A314'); }
  get versuche() { return { mhdboot: versuch }; }
  // Die Wanne gibt es nur einmal: Steht sie hier, fehlt sie auf dem Schrank und beim Wasserstrahl
  stelleAuf(...w) { const q = this.app.wasserwurf; if (q?.t.draussen) { q.abbauen(); this.app.melde('Die Wanne kommt vom Wasserstrahl herüber, der Versuch dort ist abgebaut.', 4500); } const r = super.stelleAuf(...w); this.wannenwacht(); return r; }
  wannenwacht() { const q = this.app.wasserwurf; if (q?.oben) q.oben.visible = !(this.t.draussen || q.t.draussen); this.app.unruhe(900); }
  raeumeEin() { super.raeumeEin(); this.wannenwacht(); }
}
