// Elektrostatik mit den Geräten aus Schrank 3 in A313: Tischtennisbälle, Glockenspiel, Influenz und Feldlinien (Fotos im Ordner 026).
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { INFLUENZ, kugel, ring, seiten, reihe, quer } from './nachbau.js';
import { zahl as n, klemm, weich, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { hv25, HV25 } from './laborgeraete.js';
import { kondplatte, plattenfuss } from './oberschrankgeraete.js';
import { BALL, ball } from './elektroteile.js';
import { GERAEUSCH } from './ton.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { PIEZOVERSUCHE } from './piezoversuch.js';
import { REIBVERSUCHE } from './reibversuche.js';
import { ZUBEHOERVERSUCHE, zubehoer } from './wimshurstzubehoer.js';
import { messkette } from './echtgeraete.js';
import { ausruesten, dreifuss, tonnenfuss, muffe, querstange, laengsstange, querlineal, blitz } from './schrankplatz.js';
import { LADUNG, BALLM, HALBKUGEL, ELEKTRODEN, GLOCKEN, G, KC, kugelladung, pendelschritt, efeld, glockentakt } from './schrankauftraege.js';

const { PI, sin, cos, sqrt, exp, min, max, abs, hypot, atan2, round, random } = Math, flach = PI / 2;
neueMaterialien({
  lvGlocke: { color: '#d9a441', roughness: .25, metalness: .75 }, lvOel: { color: '#e6d9a0', transparent: true, opacity: .4, roughness: .05 },
  lvLicht: { color: '#f7f6ee', emissive: '#8f8d80', roughness: .4 },
});
// Hochspannungsquelle hinten links, mit Anzeige
const quelle = (A, x = -.44, z = -.04) => { A.gruppe(s => hv25(s, x, z)); const lcd = A.screen(x + HV25.anzeige[0], HV25.anzeige[1], z + .0035, .046, .018, true); A.leiste([x + .03, z - .25, .05]); const b = p => [x + p[0], p[1], z + .012]; return { zeige: (an, U) => lcd(an ? n(U, 1) : '0,0'), plus: b(HV25.plus), minus: b(HV25.minus) }; };
// ---------------------------------------------------------------- Zwei Tischtennisbälle
const AUF = .79;                                        // Höhe der Fadenaufhängung
const paar = {
  strom: true, blick: [0, .4, 0, 1.2, .92, -.12, .1], details: [[0, .16, .04, .46, .26, 0, .06]], blicke: ['Aufbau', 'Bälle und Lineal'],
  wissen: 'Jeder Ball wiegt mit Grafitschicht 2,8 g und hat 2 cm Radius. Die Bälle hängen an 60 cm langen, dünnen Metalldrähten. Über sie fließt die Ladung auf die Bälle. In diesem Modell sitzt die Ladung wie bei einer Punktladung in der Mitte. In Wirklichkeit verschieben sich die Ladungen auf den Bällen etwas, wenn sie sich nahe kommen.',
  start: { U: 10, a: 10, pol: 0, an: false, verb: true, q1: 0, q2: 0, r: .1, v: 0, funk: 0 },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Spannung ein', 'Spannung aus', null, true), knopf(() => z.verb ? 'Quelle abtrennen' : 'Quelle anschließen', () => { z.verb = !z.verb; }), knopf('Bälle erden', () => { z.q1 = z.q2 = 0; })),
    regler(p, 'Spannung', 'U', 0, 25, 1, 'kV'), wahl(p, 'Ladung der Bälle', 'pol', ['gleichnamig', 'ungleichnamig']), regler(p, 'Abstand der Drähte oben', 'a', 4, 20, 1, 'cm'),
    werte(['Quelle', () => z.an ? n(z.U) + ' kV' : 'aus'], ['Anschluss', () => z.verb ? 'verbunden' : 'getrennt'])
  ],
  takt(z, dt, p) {
    for (let t = 0; t < dt; t += .002) {
      const h = min(.002, dt - t), U = z.an ? z.U : 0, k = z.verb ? 1 - exp(-h / .12) : 1 - exp(-h / 120), z1 = z.verb ? kugelladung(U) : 0, z2 = z.verb ? kugelladung(z.pol ? -U : U) : 0; z.q1 += (z1 - z.q1) * k; z.q2 += (z2 - z.q2) * k;
      const r = max(z.r, .034), F = KC * z.q1 * z.q2 / (r * r); z.v += (2 * F / BALLM.m - G / BALLM.L * (z.r - z.a / 100) - 1.1 * z.v) * h; z.r += z.v * h;
      if (z.r < 2 * BALL) { z.r = 2 * BALL; if (z.v < 0) { if (abs(z.q1 - z.q2) > 4e-9 && z.v < -.02) { z.funk = .12; GERAEUSCH.funke(0, .25); } z.v *= -.45; const q = (z.q1 + z.q2) / 2; z.q1 = z.q2 = q; } }
    }
    z.funk = max(0, z.funk - dt);
  },
  zeile: z => [z.pol ? 'verschieden' : 'gleich', z.an && z.verb ? n(z.U) : z.verb ? '0' : 'getrennt', z.a, n(z.r * 100, 1)],
  bau(A, p) {
    ausruesten(A); const hv = quelle(A, -.47, -.1), zp = .02;
    A.gruppe(s => { dreifuss(s, -.3, -.16, .86, .5); dreifuss(s, .36, -.16, .86, 2.6); for (const x of [-.3, .36]) muffe(s, x, .82, -.16); laengsstange(s, -.3, .82, -.17, zp + .01); laengsstange(s, .36, .82, -.17, zp + .01); querstange(s, -.32, .38, .82, zp, 'spWeiss', .006); querlineal(s, .03, .075, -.02, .5); for (const x of [-.2, .26]) tonnenfuss(s, x, -.045, .05); });
    const haken = seiten.map(() => A.gruppe(s => { s.kasten('schwarz', .016, .02, .02, 0, 0, 0).zyl('chrom', .0014, .022, 0, -.016, 0, { n: 8 }).zyl('rot', .0045, .03, 0, .022, 0, { n: 14 }); }, 0, .82, zp)), baelle = seiten.map(() => A.gruppe(s => ball(s, 0, 0, 0))), faeden = seiten.map(() => A.draht('#b9763f', .0006)), leit = [A.schnur('rot'), A.schnur('rot'), A.schnur('blau')], F = blitz(A);
    for (const [i, a] of seiten.entries()) A.zieh([.06, .08, .06], [0, 0, 0], 'Aufhängung verschieben', { entlang: [1, 0, 0], beginn: () => p.z.a, zieh: (d, v) => { p.z.a = round(klemm(v + a * d * 200, 4, 20)); } }, haken[i]);
    let alt = 0;
    A.zeige = (z, dt) => {
      seiten.forEach((a, i) => { const X = .03 + a * z.a / 200, x = .03 + a * z.r / 2, y = AUF - sqrt(max(.01, BALLM.L ** 2 - (x - X) ** 2)); haken[i].position.x = X; baelle[i].position.set(x, y, zp); faeden[i]([X, AUF, zp], [x, y + BALL, zp]); });
      const l = [.03 - z.a / 200, .852, zp], r = [.03 + z.a / 200, .852, zp], e = z.verb;
      leit[0](hv.plus, [-.41, .02, .1], ...(e ? [[-.35, .5, .1], l] : [[-.36, .01, .14], [-.3, .02, .16]])); if (leit[1].da(!z.pol && e)) leit[1](l, [.03, .9, zp + .02], r); if (leit[2].da(!!z.pol)) leit[2](hv.minus, [-.5, .01, .12], [.1, .004, .2], ...(e ? [[.42, .3, .1], r] : [[.36, .02, .2]]));
      hv.zeige(z.an, z.U); if (z.funk && !alt) F.los([.03 - .02, .2, zp], [.03 + .02, .2, zp]); alt = z.funk; F.takt(dt);
    };
  }
};
// ---------------------------------------------------------------- Ball als Pendel im Kondensator
const pendel = {
  strom: true, blick: [.09, .4, 0, 1.36, .92, -.12, .09], details: [[.0, .19, .05, .5, .34, -.1, .12]], blicke: ['Aufbau', 'Platten'],
  wissen: 'Der Faden ist 1 m lang und isoliert. Berührt der Ball eine Platte, nimmt er bei 20 kV und 10 cm Abstand ungefähr 15 nC auf. Der angezeigte Strom ist über mehrere Sekunden gemittelt. Der Messverstärker macht aus dem winzigen Strom eine Spannung bis 10 V. Sein Drehknopf steht je nach Stromstärke auf 10⁻⁸, 10⁻⁷ oder 10⁻⁶ Ampere je Volt. Bei jedem Stoß geht ein Teil der Bewegungsenergie verloren.',
  start: { U: 20, d: 10, an: false, x: 0, v: 0, q: 0, I: 0, n: 0, uhr: -1, erg: 0, klack: 0 },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Spannung ein', 'Spannung aus', null, true), knopf('Ball anstoßen', () => { z.v += .55; }), knopf(() => z.uhr >= 0 ? 'Zählt …' : '10 s zählen', () => { z.uhr = 0; z.n = 0; }, false, () => z.uhr >= 0)),
    regler(p, 'Spannung', 'U', 0, 25, 1, 'kV'), { ...regler(p, 'Plattenabstand', 'd', 6, 20, 1, 'cm'), stelle: v => { z.d = v; z.x = klemm(z.x, -v / 200 + BALL, v / 200 - BALL); } },
    werte(['Stoppuhr', () => z.uhr >= 0 ? n(z.uhr, 1) + ' s' : '10,0 s'], ['Berührungen', () => z.uhr >= 0 ? z.n : z.erg], ['Strom', () => n(z.I, 0) + ' nA'])
  ],
  takt(z, dt) {
    for (let t = 0; t < dt; t += .001) { const h = min(.001, dt - t), q = abs(z.q), s = pendelschritt(z, z.an ? z.U : 0, z.d / 100, h); if (s) { if (abs(z.v) > .03) { z.klack = 1; if (z.uhr >= 0) z.n++; } z.I += (q + abs(z.q)) * 1e9 / 4; } }
    z.I *= exp(-dt / 4); if (z.klack) { GERAEUSCH.tick(.5); z.klack = 0; } if (z.uhr >= 0) { z.uhr += dt; if (z.uhr >= 10) { z.uhr = -1; z.erg = z.n; } }
  },
  zeile: z => [z.an ? z.U : 0, z.d, z.uhr >= 0 ? 'läuft' : z.erg, n(z.I, 0)], gesperrt: z => z.uhr >= 0,
  bau(A, p) {
    ausruesten(A); const hv = quelle(A, -.47, -.12), cy = .19, zp = .02; A.leiste([-.44, -.37, .05], [.42, -.1]);
    A.gruppe(s => { dreifuss(s, .24, -.18, 1.28, 2.4); muffe(s, .24, 1.23, -.18); querstange(s, -.012, .27, 1.23, -.18); laengsstange(s, 0, 1.23, -.19, zp + .012, 'spWeiss', .005); querlineal(s, 0, .02, .19, .5); });
    const P = seiten.map(a => { const g = A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(a < 0 ? 0 : PI)); kondplatte(s, .13); s.basis = B; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(a * .036, -cy, 0)); plattenfuss(s, cy); s.basis = B; }, 0, cy, zp); A.zieh([.05, .28, .26], [0, 0, 0], 'Plattenabstand ändern', { entlang: [1, 0, 0], beginn: () => p.z.d, zieh: (d, v) => { p.z.d = round(klemm(v + a * d * 200, 6, 20)); } }, g); return g; });
    const b = A.gruppe(s => ball(s, 0, 0, 0)), faden = A.draht('#e9e4d2', .0006), nano = messkette(A, [.37, .0, -.2], [.6, .03, -.35], ['0', '2', '4', '6', '8', '10'], 'V', 2.1), leit = [A.schnur('rot'), A.schnur('blau'), A.schnur('blau')];
    A.klick([.06, .06, .06], [0, 0, 0], 'Ball anstoßen', () => { p.z.v += .55; }, null, b);
    A.zeige = z => {
      P[0].position.x = -z.d / 200; P[1].position.x = z.d / 200; const y = 1.225 - sqrt(max(.1, 1.035 ** 2 - z.x ** 2)); b.position.set(z.x, y, zp); faden([0, 1.225, zp], [z.x, y + BALL, zp]);
      hv.zeige(z.an, z.U); { const b = z.I < 95 ? 0 : z.I < 950 ? 1 : 2; nano(z.I / [100, 1000, 1e4][b]); nano.bereich([2.1, 1.85, 1.6][b]); } leit[0](hv.plus, [-.36, .02, .04], [-z.d / 200 - .06, cy, zp]); leit[1]([z.d / 200 + .06, cy, zp], [.24, .02, .1], nano.ein); leit[2](nano.masse, [.34, .005, .17], [.1, .004, .26], [-.4, .004, .16], hv.minus);
    };
  }
};
// ---------------------------------------------------------------- Wimshurst-Maschine mit Glockenspiel
const GL = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const ERDE = v => [v * .078, .014, -v * .05]; // Buchsen auf der Grundplatte
const glocken = {
  blick: [-.02, .19, 0, 1.3, .58, -.03, .2], details: [[.1, .17, .02, .36, .32, -.15, .25], [-.36, .2, .02, .42, .4, .05, .12]], blicke: ['Aufbau', 'Glockenspiel', 'Maschine'],
  wissen: 'Leidener Flaschen, Kabel und Glocken haben hier zusammen 220 pF. Jeder Klöppel trägt pro Weg ungefähr 16 nC. Unter 3 kV reicht die Kraft nicht mehr, um ihn von der Glocke wegzuziehen.',
  start: { dreh: 0, w: 0, U: 0, ph: 0, uhr: -1, n: 0, erg: 0 },
  felder: (p, z) => [
    zubehoer(p), regler(p, 'Kurbel', 'dreh', 0, 2.5, .1, 'U/s', 1), tasten(knopf(() => z.dreh ? 'Kurbel anhalten' : 'Kurbeln', () => { z.dreh = z.dreh ? 0 : 1; }, true), knopf('Mit dem Bügel entladen', () => { if (z.U > .5) GERAEUSCH.funke(0, .6); z.U = 0; }), knopf(() => z.uhr >= 0 ? 'Zählt …' : 'Schläge 5 s zählen', () => { z.uhr = 0; z.n = 0; }, false, () => z.uhr >= 0)),
    werte(['Stoppuhr', () => z.uhr >= 0 ? n(z.uhr, 1) + ' s' : '5,0 s'], ['Schläge', () => z.uhr >= 0 ? z.n : z.erg])
  ],
  takt(z, dt) {
    z.w += z.dreh * 2 * PI * dt; z.U += (2.6e-6 * z.dreh * dt / GLOCKEN.C) / 1000 * (1 - z.U / 9); z.U *= exp(-dt / 40); if (z.U > GLOCKEN.Umax) { z.U = 1.5; GERAEUSCH.funke(0, .7); z.funk = 1; }
    const f = glockentakt(z.U), alt = Math.floor(z.ph); z.ph += f * dt; if (f && Math.floor(z.ph) > alt) { GERAEUSCH.glocke(.05 + .01 * random()); if (z.uhr >= 0) z.n += 4; z.U -= 4 * GLOCKEN.q / GLOCKEN.C / 1000 * .5; }
    if (z.uhr >= 0) { z.uhr += dt; if (z.uhr >= 5) { z.uhr = -1; z.erg = z.n; } }
  },
  zeile: z => [n(z.dreh, 1), n(z.U, 1), z.uhr >= 0 ? 'läuft' : z.erg], gesperrt: z => z.uhr >= 0,
  bau(A, p) {
    ausruesten(A); const X = -.36, Z = -.02, gx = .1, gz = .02, R = .075;
    A.teil('influenz', X, 0, Z, 0, 1); const sch = seiten.map(v => A.gruppe(s => INFLUENZ.scheibe(s, v), X, INFLUENZ.y, Z)), rad = A.gruppe(INFLUENZ.kurbel, X, .075, Z), kv = A.kilovolt(.42, -.06, -.25);
    A.zieh([.12, .14, .08], [0, 0, -.1], 'Kurbel schneller oder langsamer drehen', { entlang: [1, 0, 0], beginn: () => p.z.dreh, zieh: (d, v) => { p.z.dreh = round(klemm(v + d * 10, 0, 2.5) * 10) / 10; } }, rad, () => { p.z.dreh = p.z.dreh ? 0 : 1; });
    A.gruppe(s => {
      const glocke = (x, z, y, m = 'lvGlocke') => s.dazu(m, new THREE.LatheGeometry(new THREE.SplineCurve([[.001, .034], [.008, .0337], [.0145, .0305], [.018, .024], [.0195, .015], [.0225, .006], [.028, 0], [.0265, .0003], [.02, .008], [.017, .02], [.01, .03]].map(q => new THREE.Vector2(...q))).getPoints(44), 36), x, y, z);
      s.zyl('spGrauguss', .11, .012, 0, .006, 0, { n: 48 }).zyl('chrom', .004, .16, 0, .09, 0, { n: 14 }); glocke(0, 0, .15); for (const [a, b] of GL) { s.zyl('acryl', .005, .15, a * R, .085, b * R, { n: 16 }); glocke(a * R, b * R, .15); }
      for (const q of [0, flach]) s.zyl('chrom', .0022, .09, 0, .188, 0, { rz: flach, ry: 0, n: 8 }).zyl('acryl', .0022, .1, 0, .3, 0, q ? { rx: flach, n: 8 } : { rz: flach, n: 8 }); s.zyl('acryl', .003, .12, 0, .245, 0, { n: 10 }); ring(s, 'chrom', R, .0016, 0, .155, 0, flach);
      for (const v of seiten) { const q = e => [v * e * Math.SQRT1_2, .155, -v * e * Math.SQRT1_2]; s.zyl('chrom', .0022, .02, ...q(R + .008), { rz: flach, ry: PI / 4, n: 10 }).zyl('rot', .0045, .022, ...q(R + .026), { rz: flach, ry: PI / 4, n: 16 }); s.zyl('chrom', .006, .004, ...ERDE(v), { n: 18 }).zyl('blau', .0045, .02, v * .078, .026, -v * .05, { n: 16 }); } // zwei Buchsen am Ring der äußeren Glocken, zwei auf der Grundplatte
    }, gx, 0, gz);
    const kl = GL.map(() => A.gruppe(s => kugel(s, 'chrom', .0065, 0, 0, 0, 18))), fd = GL.map(() => A.draht('#e9e4d2', .0005)), F = blitz(A);
    // Rot vom rechten Pol zum Ring und weiter zum Kopf des Voltmeters, Blau vom linken Pol vorn über den Tisch zur Grundplatte und hinten herum zum Gehäuse des Voltmeters
    const d = (R + .037) * Math.SQRT1_2, [kx, ky, kz] = kv.kopf; A.gruppe(s => s.zyl('rot', .0048, .02, kx, ky + .016, kz, { n: 16 }).zyl('blau', .0045, .02, .334, .291, -.082, { n: 16 }));
    A.kabel('rot', [X + .155, .245, Z + .035], [[X + .195, .2, .05], [-.085, .125, .125], [gx - d - .035, .135, gz + d + .032]], [gx - d, .155, gz + d]); A.kabel('rot', [gx + d, .155, gz - d], [[gx + d + .02, .165, gz - d - .016], [.235, .26, -.085], [.31, .37, -.075]], [kx, ky + .027, kz]);
    A.kabel('blau', [X - .155, .245, Z + .035], [[X - .205, .17, .05], [X - .185, .01, .125], [X - .03, .006, .18], [-.08, .006, .175], [-.01, .03, .1]], [gx - .078, .036, gz + .05]); A.kabel('blau', [gx + .078, .036, gz - .05], [[.184, .044, -.038], [.2, .03, -.065], [.226, .004, -.104], [.258, .02, -.128], [.274, .12, -.124], [.28, .25, -.106], [.303, .318, -.09]], [.334, .302, -.082]);
    A.zeige = (z, dt) => {
      sch[0].rotation.z = -z.w * 1.6; sch[1].rotation.z = z.w * 1.6; rad.rotation.z = z.w; kv.zeige(z.U); const f = glockentakt(z.U), t = z.ph % 1, u = f ? (Math.floor(z.ph) % 2 ? 1 - t : t) : .5;
      GL.forEach(([a, b], i) => { const r = .0345 + (R - .069) * u + (f ? 0 : .0008 * sin(p.zeit * 3 + i)), x = gx + a * r, zz = gz + b * r; kl[i].position.set(x, .158, zz); fd[i]([gx + a * R / 2, .3, gz + b * R / 2], [x, .163, zz]); });
      if (z.funk) { z.funk = 0; F.los([X - .018, INFLUENZ.funke[1], Z + .048], [X + .018, INFLUENZ.funke[1], Z + .048]); } F.takt(dt);
    };
  }
};
// ---------------------------------------------------------------- Influenz: große Kugel zwischen zwei Halbkugeln
const RH = .07, zeichen = z => { const Qk = z.Qk, zu = z.auf < .02; return { innen: zu ? -Qk : 0, aussen: zu ? z.Qh + Qk : z.Qh }; };
const infl = {
  blatt: 'halbkugeln',
  strom: true, blick: [.08, .19, 0, 1.36, .62, -.05, .22], details: [[0, .21, .06, .46, .3, 0, .1]], blicke: ['Aufbau', 'Kugel und Halbkugeln'],
  wissen: 'Die Kugel hat 4,8 cm Radius und trägt bei 10 kV ungefähr 53 nC. Beim Messen wird die Ladung ganz in den Becher übertragen und danach im Modell wieder zurückgegeben. Rote Punkte stehen für fehlende, blaue für zusätzliche Elektronen.',
  start: { U: 10, Qk: 0, Qh: 0, auf: 1, ziel: 1, mess: 0, zeig: true, tat: 'Anfang', lade: 0 },
  felder: (p, z) => [
    regler(p, 'Spannung zum Aufladen', 'U', 2, 20, 1, 'kV'),
    tasten(knopf('Kugel aufladen', () => { if (z.auf < .5) return p.melde('Öffne zuerst die Halbkugeln, damit das Ladekabel an die Kugel kommt.'); z.Qk = 4 * PI * 8.854e-12 * HALBKUGEL.r * z.U * 1e12; z.lade = 1; z.tat = 'aufgeladen'; }, true), knopf(() => z.ziel ? 'Halbkugeln schließen' : 'Halbkugeln öffnen', () => { z.ziel = z.ziel ? 0 : 1; z.tat = z.ziel ? 'geöffnet' : 'geschlossen'; }, true)),
    tasten(knopf('Halbkugeln außen erden', () => { z.Qh = z.auf < .02 ? -z.Qk : 0; z.tat = 'geerdet'; }), knopf('Kugel innen anstoßen', () => { if (z.auf > .02) return p.melde('Das geht nur, solange die Halbkugeln geschlossen sind.'); z.Qh += z.Qk; z.Qk = 0; z.tat = 'berührt'; })),
    wahl(p, 'Ladung messen an', 'mess', ['Kugel', 'links', 'rechts']), tasten(um(p, 'zeig', 'Ladungen zeigen', 'Ladungen verbergen'), knopf('Alles entladen', () => { z.Qk = z.Qh = 0; z.tat = 'entladen'; }))
  ],
  lies: z => z.mess ? (z.auf < .02 ? z.Qh + z.Qk : z.Qh) / 2 : z.auf < .02 ? null : z.Qk,
  takt(z, dt) { z.auf += klemm(z.ziel - z.auf, -dt * 1.1, dt * 1.1); z.lade = max(0, z.lade - dt * 1.2); },
  zeile: z => [z.tat, z.auf < .02 ? 'verdeckt' : n(z.Qk, 0), n((z.auf < .02 ? z.Qh + z.Qk : z.Qh) / 2, 0), n((z.auf < .02 ? z.Qh + z.Qk : z.Qh) / 2, 0)],
  bau(A, p) {
    ausruesten(A); const hv = quelle(A, -.47, -.12), y = .21; A.gruppe(s => { kugel(s, 'esGold', HALBKUGEL.r, 0, y, 0, 48); s.zyl('acryl', .0055, y - HALBKUGEL.r - .02, 0, (y - HALBKUGEL.r + .02) / 2, 0, { n: 18 }); tonnenfuss(s, 0, 0); s.kasten('spGrauguss', .56, .01, .05, 0, .005, 0); });
    const H = seiten.map(a => { const g = A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationZ(-a * flach)); s.dazu('esGold', new THREE.SphereGeometry(RH, 52, 22, 0, 2 * PI, .09, flach - .09), 0, 0, 0).dazu('messing', new THREE.SphereGeometry(RH - .0015, 52, 22, 0, 2 * PI, .09, flach - .09).scale(-1, 1, 1), 0, 0, 0); ring(s, 'esGold', RH - .0006, .0014, 0, 0, 0, flach); s.basis = B; s.zyl('acryl', .0055, .09, a * (RH + .043), 0, 0, { ...quer, n: 16 }).zyl('chrom', .008, .012, a * (RH + .004), 0, 0, { ...quer, n: 18 }).zyl('chrom', .0055, y - .02, a * (RH + .092), -y / 2, 0, { n: 14 }).kasten('spGrauguss', .05, .02, .062, a * (RH + .092), -y + .018, 0); muffe(s, a * (RH + .092), 0, 0); }, 0, y, 0); A.klick([.1, .16, .16], [a * .06, 0, 0], 'Halbkugeln schließen oder öffnen', () => { p.z.ziel = p.z.ziel ? 0 : 1; }, null, g); return g; });
    A.teil('faradaybecher', .36, 0, .14); const mess = messkette(A, [.33, -.13, -.05], [.56, -.09, -.25], ['−120', '−60', '0', '60', '120'], 'nC', .6); A.kabel('blau', [.38, .034, .19], [[.33, .004, .14]], mess.masse, .0018);
    const loeffel = A.gruppe(s => { s.zyl('acryl', .0035, .16, .09, 0, 0, { ...quer, n: 12 }).zyl('chrom', .013, .002, 0, 0, 0, { ...quer, n: 24 }); }), stab = A.gruppe(s => { s.zyl('rot', .006, .12, 0, .06, 0, { n: 16 }).zyl('chrom', .002, .03, 0, -.012, 0, { n: 10 }); }), leit = A.schnur('rot');
    A.kabel('blau', hv.minus, [[-.52, .01, .06], [-.4, .004, .2]], [-.24, .012, .02]);
    const kr = reihe(14).map(i => { const h = 1 - 2 * (i + .5) / 14, w = i * 2.4, q = sqrt(1 - h * h); return [h, q * cos(w), q * sin(w)]; }), PK = kr.map(() => A.punkt(.016, '#ff5040', 0, 0, 0)), PI_ = kr.map(() => A.punkt(.014, '#4aa0ff', 0, 0, 0)), PA = kr.map(() => A.punkt(.016, '#ff5040', 0, 0, 0)), farbe = Q => Q > 0 ? '#ff4a38' : '#3d8dff';
    A.zeige = z => {
      const o = weich(z.auf) * .115 + .001; H[0].position.x = -o; H[1].position.x = o; const q = zeichen(z), max_ = 60;
      const setze = (P, Q, r, geteilt) => P.forEach((s, i) => { const [a, b, c] = kr[i]; s.visible = z.zeig && i < Math.ceil(min(1, abs(Q) / max_) * 14 - .01) && abs(Q) > .4; s.material.color.set(farbe(Q)); s.position.set(a * r + (geteilt ? Math.sign(a) * o : 0), y + b * r, c * r); });
      setze(PK, z.Qk, HALBKUGEL.r + .002, false); setze(PI_, q.innen, RH - .006, true); setze(PA, q.aussen, RH + .003, true); hv.zeige(true, z.U); const l = infl.lies(z); mess(.5 + (l || 0) / 240);
      const t = z.lade > 0 ? sin(PI * z.lade) : 0, sx = -.2 + .2 * t, sy = .05 + (y + .055) * t; stab.position.set(sx, sy, .16 - .16 * t); leit(hv.plus, [-.4, .02, .08], [sx, sy + .13, .16 - .16 * t]); loeffel.position.set(...(z.mess ? [(z.mess * 2 - 3) * (o + RH + .002), y + .02, .03] : [HALBKUGEL.r + .002, y, .0])); loeffel.rotation.y = z.mess === 1 ? PI - .4 : -.3; loeffel.visible = z.mess > 0 || z.auf > .4;
    };
  }
};
// ---------------------------------------------------------------- Grießkörner in Öl
const NK = 2400, SB = .19, ST = .14;
const linien = {
  strom: true, blick: [.02, .05, 0, .8, .44, -.05, .55], details: [[.04, .03, 0, .24, .17, 0, 1.5, .02]], blicke: ['Aufbau', 'Von oben'],
  wissen: 'Im elektrischen Feld werden die Grießkörner zu kleinen Dipolen und drehen sich in Feldrichtung. Das Bild ist ein Schnitt durch das Feld. Umgepolte Elektroden geben dasselbe Bild, denn die Körner zeigen nur die Richtung der Linie, nicht Plus und Minus.',
  start: { art: 0, U: 6, an: false, ruehr: 1, see: '' },
  felder: (p, z) => [
    wahl(p, 'Elektroden', 'art', ELEKTRODEN.map(e => e.n), () => { z.an = false; z.ruehr = 1; }), regler(p, 'Spannung', 'U', 1, 10, 1, 'kV'), tasten(um(p, 'an', 'Spannung ein', 'Spannung aus', null, true), knopf('Umrühren', () => { z.an = false; z.ruehr = 1; }))
  ],
  zeile: z => [ELEKTRODEN[z.art].n, z.an ? z.U : 0, ''],
  bau(A, p) {
    ausruesten(A); const hv = quelle(A, -.4, -.06), cx = .06, Y = .035;
    A.gruppe(s => { s.kasten('spWeiss', .26, .026, .2, 0, .013, 0).kasten('lvLicht', .23, .001, .175, 0, .0266, 0).kasten('esKlar', SB, .002, ST, 0, .029, 0); for (const a of seiten) s.kasten('esKlar', .003, .016, ST, a * SB / 2, .036, 0).kasten('esKlar', SB, .016, .003, 0, .036, a * ST / 2); s.kasten('lvOel', SB - .004, .006, ST - .004, 0, .033, 0); }, cx, 0, 0);
    const E = ELEKTRODEN.map((e, i) => A.gruppe(s => { const m = 'esElektrode'; if (i === 0) for (const a of seiten) s.kasten(m, .004, .008, .092, a * .034, 0, 0); else if (i < 3) for (const a of seiten) s.zyl(m, .006, .008, a * .03, 0, 0, { n: 26 }); else if (i === 3) { s.zyl(m, .0022, .008, -.035, 0, 0, { n: 14 }).kasten(m, .004, .008, .092, .036, 0, 0); } else { ring(s, m, .025, .0022, 0, 0, 0, flach); for (const a of seiten) s.kasten(m, .004, .008, .11, a * .074, 0, 0); } }, cx, Y, 0));
    const an = [[.036, .036], [.036, .036], [.036, .036], [.036, .038], [.076, .076]], leit = [A.schnur('rot', .0014), A.schnur('blau', .0014)]; A.gruppe(s => { s.zyl('esKlar', .026, .09, 0, .046, 0, { n: 30 }).zyl('esBernstein', .0245, .06, 0, .032, 0, { n: 30 }).zyl('schwarz', .012, .02, 0, .1, 0, { n: 24 }); }, .3, 0, -.05);
    const geo = new THREE.BoxGeometry(.0019, .0004, .00042), netz = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#4a3520' }), NK); netz.raycast = () => {}; netz.renderOrder = 3; netz.position.set(cx, Y + .0035, 0); netz.frustumCulled = false; A.g.add(netz);
    const zu = (i, k) => { const q = sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); }, P = reihe(NK).map(i => [(zu(i, 1) - .5) * (SB - .008), (zu(i, 2) - .5) * (ST - .008), zu(i, 3) * PI, 0, 0]), O = new THREE.Object3D();
    const setze = () => { P.forEach(([x, zz, w, , , weg], i) => { O.position.set(x, 0, zz); O.rotation.set(0, w, 0); O.scale.setScalar(weg ? 1e-5 : 1); O.updateMatrix(); netz.setMatrixAt(i, O.matrix); }); netz.instanceMatrix.needsUpdate = true; }; let art = -1;
    A.zeige = (z, dt) => {
      if (z.art !== art) { art = z.art; E.forEach((e, i) => { e.visible = i === art; }); P.forEach(q => { const f = efeld(art, q[0], -q[1]); q[3] = atan2(f[1], f[0]); q[4] = hypot(...f); }); z.ruehr = 1; const [l, r] = an[art]; leit[0](hv.plus, [-.26, .02, .12], [cx - .14, .05, .11], [cx - l, Y + .005, .045 * (art === 0 || art === 4 ? 1 : 0)]); leit[1](hv.minus, [-.36, .01, .16], [0, .004, .2], [cx + .15, .04, .12], [cx + r, Y + .005, .045 * (art === 1 || art === 2 ? 0 : 1)]); }
      if (z.ruehr) { z.ruehr = 0; const k = random() * 9; P.forEach((q, i) => { q[2] = zu(i, 5 + k) * PI; }); setze(); }
      if (z.an && dt) { const s = z.U / 6; P.forEach((q, i) => { if (!q[4]) return; const d = ((q[3] - q[2]) % PI + PI * 1.5) % PI - flach; q[2] += d * min(1, dt * min(3, q[4] * s * s / 260) * (.4 + zu(i, 4))); }); setze(); }
      hv.zeige(z.an, z.U);
    };
  }
};
export const LADUNGSVERSUCHE = { ballpaar: paar, ballpendel: pendel, glockenspiel: glocken, influenz: infl, efeldlinien: linien, ...REIBVERSUCHE, ...ZUBEHOERVERSUCHE, ...PIEZOVERSUCHE };
export class Ladungsplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'ladungsplatz', 'Elektrostatik mit den Geräten aus Schrank 3', LADUNG, [11.73, 2.45], .4, 'A313'); }
  get versuche() { return LADUNGSVERSUCHE; }
}
