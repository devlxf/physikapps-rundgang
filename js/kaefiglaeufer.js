// Käfigläufer aus Schrank A313-4 (gelbe Platte auf Foto 122134): Der Käfig steht auf einer Spitze. Um ihn dreht sich ein
// Hufeisenmagnet auf dem Experimentiermotor (Netzgerät PS-2403D) oder das Feld von drei Spulen am Stelltrafo. Zwei der Spulen
// hängen über den Kondensator 40 µF, so entsteht aus einer einzigen Wechselspannung ein Drehfeld. Rechnung: schrankauftraege3.js.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, leuchten } from './versuchsaufbau.js';
import { regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { doppelnetz, stelltrafo, steckpunkt } from './echtgeraete.js';
import { MO, motorgehaeuse, motorfutter, motorbuchse, motorstrom } from './drehmotor.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { MODELLE } from './modelle.js';
import { rundkasten } from './moebel.js';
import { stativ } from './tongeraete.js';
import { stelle } from './laborgeraete.js';
import { spulePhywe } from './magnetkerne.js';
import { KR, KH, STAEBE, band, spitze, kaefig, schwarzmagnet } from './kaefigteile.js';
import { LAEUFER, laeuferschritt, spulenfeldstaerke, LUFT } from './schrankauftraege3.js';

const { PI, sin, cos, abs, min, max, round, sign } = Math;
const alubecher = s => { band(s, 'klAlu', KR + .001, .0012, 0, KH); s.zyl('klAlu', KR + .001, .0012, 0, KH - .0006, 0, { n: 56 }).zyl('messing', .0035, .004, 0, KH - .0035, 0, { n: 22 }); s.kasten('rot', .004, .03, .0006, 0, KH / 2, KR + .0012); };
const magnetnadel = s => { for (const [a, m] of [[1, 'rot'], [-1, 'klMagnet']]) { const f = new THREE.Shape(); f.moveTo(0, -.006); f.lineTo(a * .024, 0); f.lineTo(0, .006); f.closePath(); s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: .0022, bevelEnabled: false }).rotateX(-PI / 2), 0, KH - .008, 0); } s.zyl('messing', .0035, .006, 0, KH - .0052, 0, { n: 22 }); };
// ================================================================ Versuch
// AY: Oberkante des Spannfutters. Y0, Y1: Höhe, auf der die Spitze steht, beim Magneten und zwischen den Spulen
const CX = -.1, CZ = .03, AY = .2, Y0 = .21, Y1 = .012, ABST = .092, NETZ50 = 50, LUPE = 1 / 50;
const drehfeld = z => z.feldart ? z.an && z.U > 0 : true, k2 = z => z.feldart ? spulenfeldstaerke(z.U) : 1, feldhz = z => drehfeld(z) ? z.fist * z.sinn : 0, schlupf = z => { const f = feldhz(z), l = z.mittel; return abs(f) < .05 ? 0 : 100 * (1 - l / f); };
export const kaefiglaeufer = {
  strom: true, blick: z => z.feldart ? [CX + .1, .07, .02, 1.0, .46, -.18, .46] : [CX + .12, .17, .02, 1.02, .5, -.2, .3], details: [z => [CX, z.feldart ? .05 : .26, CZ, .27, .24, -.3, .42], z => [CX, z.feldart ? .06 : .26, CZ, z.feldart ? .36 : .26, .3, 0, 1.45]], blicke: ['Aufbau', 'Läufer', 'Von oben'],
  wissen: 'Im Drehstrommotor liegen drei Gruppen von Spulen an drei Leitungen, deren Spannungen nacheinander ihren höchsten Wert erreichen. Uns genügt eine einzige Wechselspannung: Der Kondensator verschiebt den Strom der beiden seitlichen Spulen gegen den Strom der hinteren. So laufen auch die Motoren in Kühlschränken und Pumpen am Wechselstrom an. Unser kleiner Käfig hat keinen Eisenkern und deshalb viel mehr Schlupf als ein richtiger Motor.',
  start: { feldart: 0, art: 0, f: 1, fist: 0, U: 20, an: true, sinn: 1, last: 0, phi: 0, om: 0, feld: 0, mittel: 0, zeigen: false, lupe: false, pz: 0, fz: 0 },
  felder: (p, z) => [
    wahl(p, 'Drehfeld', 'feldart', ['Magnet am Motor', 'drei Spulen'], () => { z.om = 0; z.fist = z.feldart ? NETZ50 : 0; z.mittel = 0; p.app.geraeteplatz.passe(true); }), wahl(p, 'Läufer', 'art', LAEUFER.map(l => l.n), () => { z.om = 0; z.mittel = 0; }),
    { ...regler(p, 'Umdrehungen des Magneten', 'f', 0, 5, .1, 'Hz', 1), wenn: () => !z.feldart }, { ...regler(p, 'Wechselspannung am Stelltrafo', 'U', 0, 25, 1, 'V'), wenn: () => !!z.feldart }, regler(p, 'Bremse am Läufer', 'last', 0, 30, 2, 'µN m'),
    tasten({ ...um(p, 'an', 'Stelltrafo ein', 'Stelltrafo aus', null, true), gesperrt: () => !z.feldart }, knopf(() => z.feldart ? 'Seitliche Spulen umpolen' : 'Drehsinn umkehren', () => { z.sinn *= -1; if (!z.feldart) z.fist = 0; })), tasten({ ...um(p, 'lupe', 'Zeitlupe 1 : 50', 'Echtzeit'), gesperrt: () => !z.feldart }, um(p, 'zeigen', 'Feld und Ströme zeigen', 'Feld und Ströme ausblenden', () => { if (z.zeigen && z.feldart) z.lupe = true; })),
    werte(['Feld', () => n(abs(feldhz(z)), 2) + ' Hz'], ['Läufer', () => n(abs(z.mittel), 2) + ' Hz'], ['Schlupf', () => abs(feldhz(z)) < .05 ? '0 %' : n(klemm(schlupf(z), -200, 200)) + ' %'])
  ],
  zeile: z => [LAEUFER[z.art].n, n(abs(feldhz(z)), 2), n(abs(z.mittel), 2), abs(feldhz(z)) < .05 ? '0' : n(klemm(schlupf(z), -200, 200))],
  takt(z, dt, p) {
    const t = min(dt, .1), N = max(1, Math.ceil(t * (z.feldart ? 2000 : 400))), h = t / N, phi = z.phi, feld = z.feld;
    for (let i = 0; i < N; i++) { z.fist = z.feldart ? NETZ50 : z.fist + klemm(z.f - z.fist, -1.6 * h, 1.6 * h); const w = 2 * PI * feldhz(z); z.feld += w * h; laeuferschritt(z, z.art, drehfeld(z) ? w : 0, drehfeld(z) ? k2(z) : 0, z.last * 1e-6 + LUFT * z.om * z.om, h); }
    const q = z.feldart && z.lupe ? LUPE : 1; z.pz += (z.phi - phi) * q; z.fz += (z.feld - feld) * q; z.mittel += (z.om / (2 * PI) - z.mittel) * min(1, dt * 1.8); if (z.f || z.feldart || abs(z.om) > .01) p.app.unruhe(300);
  },
  bau(A, p) {
    ausruesten(A);
    const M0 = A.gruppe(() => {}), M1 = A.gruppe(() => {}), in0 = { ...A, gruppe: (f, x, y, z, ziel = M0) => A.gruppe(f, x, y, z, ziel) }, in1 = { ...A, gruppe: (f, x, y, z, ziel = M1) => A.gruppe(f, x, y, z, ziel) };
    in1.teil = (name, x = 0, y = 0, z = 0, w = 0, stufe = 0) => { const g = in1.gruppe(s => MODELLE[name].baue(s, stufe), x, y, z); g.rotation.y = w; return g; }; ausruesten(in1); // Teile, die zu einer der beiden Anordnungen gehören
    // Experimentiermotor mit Getriebe, steht aufrecht am Stativ. Im Futter sitzt der Drehteller mit dem Magneten
    A.gruppe(s => { s.dazu('dunkelholz', rundkasten(.085, AY + MO.boden, .085, .002), CX, (AY + MO.boden) / 2, CZ); lage(s, [CX, AY, CZ], [0, 0, 0], motorgehaeuse); stelle(s, CX, CZ - .1, 0, q => stativ(q, .165, .006)); stelle(s, CX, 0, 0, q => doppelmuffe(q, 0, AY + MO.rohr, CZ - .1)); }, 0, 0, 0, M0);
    const teller = A.gruppe(s => { motorfutter(s); s.zyl('chrom', .004, .014, 0, .002, 0, { n: 18 }).zyl('mfBraunplatte', .05, .005, 0, Y0 - AY - .0025, 0, { n: 56 }); const alt = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, Y0 - AY, 0)); schwarzmagnet(s); spitze(s, KH + .02); s.basis.copy(alt); }, CX, AY, CZ, M0);
    const N0 = doppelnetz(in0, .33, .02, -.25), N1 = stelltrafo(in1, .36, -.09, -.3); A.leiste([...N0.hinten, .04]);
    const kabel = (M, farbe, von, weg, nach, r = .0019) => { const g = A.kabel(farbe, von, weg, nach, r); M.attach(g); return g; };
    for (const [m, a, pol] of [['rot', 1, 'plus'], ['blau', -1, 'minus']]) { const q = motorbuchse(pol); kabel(M0, m, N0.buchse(0, a), [[.2, .006, .16 + a * .008], [CX - .02, .005, .19 + a * .008], [CX - .12, .006, .1 + a * .01]], steckpunkt([CX + q[0], AY + q[1], CZ + q[2]], [-1, 0, 0])); }
    // Hintere Spule (600 Windungen) direkt am Stelltrafo, die beiden seitlichen in Reihe über den Kondensator
    const W = [PI / 2, 0, PI], glanz = [];
    W.forEach(w => { const g = A.gruppe(s => { spulePhywe(s, 'mfWdg600'); s.kasten('mfEisen', .03, .03, .115, 0, .037, -.0045).kasten('mfDunkeleisen', .0302, .0302, .001, 0, .037, .0535); }, CX + cos(w) * ABST, 0, CZ - sin(w) * ABST, M1); g.rotation.y = w + PI / 2; const m = new THREE.Mesh(new THREE.PlaneGeometry(.026, .026), leuchten({ color: '#ff5b50', opacity: 0 })); m.raycast = () => {}; m.position.set(CX + cos(w) * (ABST - .0635), .037, CZ - sin(w) * (ABST - .0635)); m.rotation.y = w - PI / 2; M1.add(m); glanz.push(m); });
    A.gruppe(s => { s.zyl('klMagnet', .022, .005, 0, .0025, 0, { n: 40 }); spitze(s, Y1 - .005 + KH + .0005); }, CX, 0, CZ, M1);
    const KX = .13, KZ = .15, KW = -.25; { const g = A.gruppe(s => MODELLE.lcblock.baue(s), KX, 0, KZ, M1); g.rotation.y = KW; } const kb = a => { const x = a * .029, z = -.015, c = cos(KW), q = sin(KW); return steckpunkt([KX + x * c + z * q, .0515, KZ - x * q + z * c], [0, 1, 0]); };
    const oben = (w, a) => { const x = a * .021, v = w + PI / 2; return steckpunkt([CX + cos(w) * ABST + x * cos(v), .1104, CZ - sin(w) * ABST - x * sin(v)], [0, 1, 0]); }; // Buchse auf der Spule
    kabel(M1, 'rot', N1.buchse(1), [[.26, .05, .08], [.18, .1, -.02], [CX + .06, .15, CZ - .1]], oben(W[0], -1)); kabel(M1, 'blau', N1.buchse(-1), [[.24, .03, .07], [.1, .008, -.14], [CX - .04, .06, CZ - .18], [CX - .05, .16, CZ - .13]], oben(W[0], 1));
    kabel(M1, 'rot', N1.buchse(1).auf(), [[.28, .04, .14], [.2, .1, .16]], kb(1)); kabel(M1, 'schwarz', kb(-1), [[KX - .06, .13, KZ - .02], [CX + ABST + .02, .15, CZ + .05]], oben(W[1], -1));
    const reihe2 = seiten.map(v => { const g = A.gruppe(() => {}, 0, 0, 0, M1); // zwei Arten, die seitlichen Spulen zu stecken
      g.attach(A.kabel('schwarz', oben(W[1], 1), [[CX + .05, .17, CZ - .045 * v], [CX - .05, .17, CZ - .045 * v]], oben(W[2], v), .0019)); g.attach(A.kabel('blau', oben(W[2], -v), [[CX - ABST - .08, .1, CZ + .05], [CX - .12, .006, CZ + .14], [CX + .06, .005, CZ + .19], [.2, .005, .21], [.27, .02, .15]], N1.buchse(-1).auf(), .0019)); return g; });
    // Läufer, Bremse und Hilfspfeile. Die Bremse kommt schräg von vorn, weil seitlich die Spulen stehen
    const LF = [s => kaefig(s), s => kaefig(s, true), alubecher, magnetnadel].map(f => A.gruppe(f)), BR = A.gruppe(() => {}, CX, 0, CZ); BR.rotation.y = -PI / 4; const B = A.gruppe(s => { s.kasten('spGrauguss', .016, .018, .016, .12, 0, 0).zyl('chrom', .0026, .094, .076, 0, 0, { ...quer, n: 12 }).kasten('klFilz', .008, .012, .014, .031, 0, 0); }, 0, 0, 0, BR);
    const fuesse = [.34, .14].map(h => A.gruppe(s => { s.kasten('spGrauguss', .05, .012, .04, .12, .006, 0).zyl('chrom', .0032, h, .12, h / 2, 0, { n: 14 }); }, 0, 0, 0, BR));
    const strom = reihe(STAEBE).map(i => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0024, .0024, KH * .8, 12), leuchten({ color: '#ff5b50', opacity: 0 })); m.raycast = () => {}; m.position.set(KR * .985 * cos(i * 2 * PI / STAEBE), KH / 2, KR * .985 * sin(i * 2 * PI / STAEBE)); LF[0].add(m); return m; });
    // Dreht sich der Käfig sehr schnell, verschwimmen die Stäbe zu einem Schleier
    const hauch = A.eben(new THREE.CylinderGeometry(KR, KR, KH - .013, 48, 1, true), leuchten({ color: '#dfe5e8', opacity: 0, side: THREE.DoubleSide }));
    const pf = new THREE.Group(), pm = leuchten({ color: '#ffd069', opacity: .9 }); pf.add(new THREE.Mesh(new THREE.BoxGeometry(.05, .002, .005), pm), new THREE.Mesh(new THREE.ConeGeometry(.008, .018, 20).rotateZ(-PI / 2).translate(.032, 0, 0), pm)); pf.children.forEach(m => { m.raycast = () => {}; }); A.g.add(pf);
    const text = () => p.z.last ? 'Bremse lösen' : 'Läufer abbremsen', los = () => { p.z.last = p.z.last ? 0 : 14; }; A.klick([.05, .05, .05], [CX + .05, .28, CZ + .05], text, los, () => !p.z.feldart); A.klick([.05, .05, .05], [CX + .05, .075, CZ + .05], text, los, () => !!p.z.feldart);
    A.zeige = z => {
      M0.visible = !z.feldart; M1.visible = !!z.feldart; const u = z.fist / MO.jeVolt; N0(z.feldart ? null : [u, u ? motorstrom(u) : 0]); N1.zeige(z.an ? z.U : 0); reihe2.forEach((g, i) => { g.visible = i === (z.sinn > 0 ? 1 : 0); }); const y = z.feldart ? Y1 - .004 : Y0 + .0205;
      teller.rotation.y = z.feldart ? 0 : z.fz; const v = abs(z.om) * (z.feldart && z.lupe ? LUPE : 1), wisch = klemm((v - 25) / 60, 0, 1) * (z.art < 2 ? 1 : 0); LF.forEach((g, i) => { g.visible = i === z.art; g.position.set(CX, y, CZ); g.rotation.y = z.pz; }); hauch.visible = wisch > .01; hauch.material.opacity = .4 * wisch; hauch.position.set(CX, y + KH / 2, CZ);
      B.position.set(z.last ? 0 : .012, y + KH - .003 - (z.art === 3 ? .004 : 0), 0); fuesse.forEach((g, i) => { g.visible = i === z.feldart; g.position.x = z.last ? 0 : .012; });
      // Feld: Magnet dreht gleichmäßig, das Feld der Spulen wird dabei länger und kürzer, weil die seitlichen schwächer sind
      const a = z.feldart && z.an && z.U > 0, fx = cos(z.fz) * (z.feldart ? .55 : 1), fz = -sin(z.fz), lang = z.feldart ? Math.hypot(fx, fz) : 1, w0 = z.feldart ? Math.atan2(-fz, fx) : z.fz, d = 2 * PI * feldhz(z) - z.om; glanz.forEach((m, i) => { const c = (i === 0 ? -fz : i === 1 ? fx : -fx) * (a ? 1 : 0); m.material.color.set(c > 0 ? '#4bd38a' : '#ff5b50'); m.material.opacity = z.zeigen && z.lupe ? abs(c) * .95 : 0; });
      pf.visible = z.zeigen && (!z.feldart || a && z.lupe); pf.position.set(CX, y + KH + .012, CZ); pf.rotation.y = w0; pf.scale.set(.35 + .65 * lang, 1, 1); const q = klemm(abs(d) / 9, 0, 1) * (a || !z.feldart ? 1 : 0); strom.forEach((m, i) => { const w = z.pz - i * 2 * PI / STAEBE - w0, c = cos(w) * sign(d); m.material.color.set(c > 0 ? '#ff5b50' : '#58a6ff'); m.material.opacity = z.zeigen && z.art === 0 && (!z.feldart || z.lupe) ? abs(c) * (.25 + .7 * q) * (q > .01 ? 1 : 0) : 0; });
    };
  }
};
