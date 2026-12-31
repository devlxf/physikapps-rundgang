// Plattenkondensator ausmessen und Leistungskondensator entladen: Geräte aus Schrank 2 und 3 in A313.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, drehteil, seiten } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { funkenregen } from './funkenregen.js';
import { zahl as n, klemm, weich, front, leitung } from './versuchsaufbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { kondplatte, plattenfuss } from './oberschrankgeraete.js';
import { GERAEUSCH } from './ton.js';
import { NEVAVERSUCHE } from './nevaversuche.js';
import { Sammlungsplatz, regler, wahl } from './sammlungsplatz.js';
import { ausruesten, blitz } from './schrankplatz.js';
import { KAPAZ, PLATTEN, STOFFE, LEISTUNG, messladung, kondenergie } from './schrankauftraege.js';

const { PI, cos, sin, exp, min, max, round, sqrt } = Math;
neueMaterialien({
  kvMm: front(2000, 100, '#f7e9bd', [], g => { g.fillStyle = '#2b2118'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; for (let i = 0; i <= 200; i++) { const x = 20 + i * 9.8; g.fillRect(x, 0, 2.4, i % 10 ? i % 5 ? 22 : 34 : 46); if (i % 10 === 0) g.fillText(i, x + (i ? 0 : 8), 86); } }),
  kvFeile: { map: () => leinwand(1024, 128, (g, b, h) => { g.fillStyle = '#74706a'; g.fillRect(0, 0, b, h); g.lineWidth = 1.6; for (const [w, f] of [[70, 'rgba(28,26,24,.55)'], [-46, 'rgba(214,208,198,.32)']]) { g.strokeStyle = f; for (let x = -140; x < b + 140; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, h); g.stroke(); } } }), roughness: .42, metalness: .55 },
  kvWarn: front(300, 200, '#f7c600', [['LEBENSGEFAHR', 150, 168, 32, '#17181a', 800]], g => { g.fillStyle = '#17181a'; g.beginPath(); g.moveTo(165, 14); g.lineTo(112, 84); g.lineTo(146, 82); g.lineTo(126, 136); g.lineTo(190, 62); g.lineTo(154, 66); g.fill(); }),
});
// Alle drei Messversuche benutzen denselben Aufbau. frei: welche Größen sich verstellen lassen
const HOECHST = 250;
const messplatz = (frei, start, zeile, wissen) => {
  const V = {
    strom: true, blick: [0, .16, 0, 1.24, .56, -.08, .24], details: [[-.03, .17, .02, .46, .36, -.35, .2], [.36, .2, 0, .36, .36, 0, .05]], blicke: ['Aufbau', 'Platten', 'Messgerät'], wissen,
    start: { U: 200, d: 2, a: 0, s: 0, lad: 0, Q: 0, Qmess: 0, zeig: 0, weg: 0, bereich: 1, ...start },
    felder: (p, z) => [
      tasten(knopf('Aufladen', () => { z.lad = 1; z.weg = 0; z.Q = messladung(z.U, PLATTEN.A * PLATTEN.teil[z.a], z.d, STOFFE[z.s]); }, true), knopf('Über den Messverstärker entladen', () => { if (!z.Q) return p.melde('Lade den Kondensator zuerst auf.'); z.lad = 2; z.Qmess = z.Q; z.Q = 0; }, true)),
      regler(p, 'Spannung', 'U', 0, HOECHST, 10, 'V', 0, () => { if (z.lad === 1) z.Q = messladung(z.U, PLATTEN.A * PLATTEN.teil[z.a], z.d, STOFFE[z.s]); }),
      ...(frei.d ? [{ ...regler(p, 'Plattenabstand', 'd', frei.d[0], frei.d[1], frei.d[2] || 1, 'mm'), stelle: v => { z.d = max(v, STOFFE[z.s].d); z.lad = z.Q = 0; } }] : []),
      ...(frei.a ? [wahl(p, 'Plattenfläche', 'a', ['ganz', 'halb', 'viertel'], () => { z.lad = z.Q = 0; })] : []),
      ...(frei.s ? [wahl(p, 'Zwischen den Platten', 's', STOFFE.map(s => s.n), () => { z.lad = z.Q = 0; if (z.d < STOFFE[z.s].d) { z.d = STOFFE[z.s].d; p.melde('Der Abstand steht jetzt auf ' + z.d + ' mm. Miss auch ohne Scheibe noch einmal bei diesem Abstand.'); } })] : []),
      wahl(p, 'Messbereich', 'bereich', ['10⁻⁸ As', '10⁻⁷ As', '10⁻⁶ As']), werte(['Kondensator', () => z.lad === 1 ? 'geladen mit ' + z.U + ' V' : 'entladen'])
    ],
    takt(z, dt) { z.zeig += (z.Qmess - z.zeig) * min(1, dt * 4); z.weg += klemm((z.lad === 2 ? 1 : 0) - z.weg, -dt * 3, dt * 3); },
    zeile,
    bau(A, p) {
      ausruesten(A); const lx = -.1, y = .175, zp = .03, nx = -.45, vx = .19, dx = .43;
      const netz = A.geraet('vsRoehrennetz', nx, -.1), mess = A.geraet('vsMessrot', vx, -.12), demo = A.geraet('vsDemoMV', dx, -.1, -.12), skala = demo.skala([16, 19, 203, 166], ['0', '2', '4', '6', '8', '10'], '', { teil: 5, px: 17, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 48 }), knopfU = netz.zeiger(103, 60, 7.5), wahlB = mess.zeiger(70, 66, 7.5); A.leiste([nx, -.23, .05], [vx, -.25, .05]);
      A.gruppe(s => { s.kasten('spGrauguss', .3, .012, .05, lx + .05, .006, zp); s.kasten('kbKoffer', .23, .008, .026, lx + .11, .016, zp + .09); bild(s, 'kvMm', .22, .024, lx + .11, .0205, zp + .09, -PI / 2); });
      const fuss = (s, a) => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(a * .036, -y + .012, 0)); plattenfuss(s, y - .012); s.basis = B; }, satz = a => PLATTEN.teil.map(f => A.gruppe(s => { const B = s.basis; if (a > 0) s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(PI)); kondplatte(s, .13 * sqrt(f)); s.basis = B; }, lx, y, zp));
      A.gruppe(s => fuss(s, -1), lx, y, zp); const fr = A.gruppe(s => fuss(s, 1), lx, y, zp), L = satz(-1), R = satz(1), marke = A.gruppe(s => s.kasten('rot', .0012, .012, .03, 0, .02, .083), lx, 0, zp);
      if (frei.d) for (const r of R) A.zieh([.05, .27, .27], [0, 0, 0], 'Plattenabstand ändern', { entlang: [1, 0, 0], beginn: () => p.z.d, zieh: (d, v) => { p.z.d = round(klemm(v + d * 1000, max(frei.d[0], STOFFE[p.z.s].d), frei.d[1])); p.z.lad = p.z.Q = 0; } }, r);
      const stoffe = STOFFE.map((q, i) => !i ? null : A.gruppe(s => { if (q.wand) { const w = .003; for (const a of seiten) s.kasten('esKlar', w, .27, .27, a * (.015 - w / 2), 0, 0).kasten('esKlar', .024, .27, w, 0, 0, a * .1335); s.kasten('esKlar', .03, w, .27, 0, -.1335, 0); if (q.voll > 1) s.kasten('esWasser', .024, .245, .264, 0, -.01, 0); } else s.kasten(q.m, q.d / 1000 - .0003, .27, .27, 0, 0, 0); })); if (!frei.s) stoffe.forEach(q => { if (q) q.visible = false; });
      const plus = A.schnur('rot'), minus = A.schnur('blau'); A.kabel('rot', mess.ort(118, 105), [[vx + .1, .05, .06], [dx - .06, .02, .07]], demo.ort(113, 319)); A.kabel('blau', mess.ort(118, 118), [[vx + .07, .02, .08], [dx - .04, .01, .09]], demo.ort(130, 319)); A.kabel('blau', mess.ort(32, 120), [[vx - .06, .006, .12], [nx + .12, .005, .17]], netz.ort(93, 106)); A.klick([.1, .1, .1], [lx - .06, y, zp + .02], 'Kabel umstecken: laden oder messen', () => { const z = p.z; if (z.lad === 1) { z.lad = 2; z.Qmess = z.Q; z.Q = 0; } else { z.lad = 1; z.Q = messladung(z.U, PLATTEN.A * PLATTEN.teil[z.a], z.d, STOFFE[z.s]); } });
      let weg = 0;
      A.zeige = (z, dt) => {
        const x = lx + z.d / 1000; fr.position.x = x; marke.position.x = x; R.forEach((q, i) => { q.visible = i === z.a; q.position.x = x; }); L.forEach((q, i) => { q.visible = i === z.a; });
        weg += klemm((z.s ? 0 : 1) - weg, -dt * 2, dt * 2); if (!dt) weg = z.s ? 0 : 1; if (frei.s) stoffe.forEach((q, i) => { if (!q) return; const da = i === z.s, B = STOFFE[i].d / 1000; q.position.set(da ? lx + B / 2 + .0002 : -.26 - i * .01, da ? y + .3 * weich(weg) : .137, da ? zp : -.24 + i * .004); q.visible = da; });
        const w = weich(z.weg), a = netz.ort(113, 106), b = mess.ort(25, 97), pl = [lx - .05, y, zp + .018]; plus(w > .5 ? b : a, w > .5 ? [vx - .1, .04, .1] : [nx + .06, .03, .08], [lx - .11, .04, .14], pl); minus(netz.ort(93, 106), [nx + .03, .01, .13], [x + .02, .006, .16], [x + .05, y, zp + .018]);
        knopfU(1.92 - z.U / 300 * 3.84); wahlB([.6, 0, -.6][z.bereich]); const v = z.zeig / [1e-8, 1e-7, 1e-6][z.bereich]; skala(min(1.04, v));
      };
    }
  };
  return V;
};
const nC = z => z.lad === 2 ? n(z.Qmess * 1e9, 1) : 'lädt';
const eps0 = messplatz({ d: [1, 10] }, {}, z => [z.U, z.d, nC(z)], 'Durchmesser der Platten: 26 cm. Leitungen und Randfeld bringen im Modell 3 pF zusätzlich. Der Zeiger bleibt nach der Messung stehen, bis die nächste Ladung kommt.');
const gesetz = messplatz({ d: [1, 10], a: true }, { U: 200, d: 2 }, z => [round(PLATTEN.A * PLATTEN.teil[z.a] * 1e4), z.d, z.U, nC(z)], 'Die ganze Platte hat 531 cm² Fläche. Die Zusatzkapazität von Leitungen und Rand beträgt im Modell 3 pF. Bei kleinen Platten und großem Abstand macht sie sich bemerkbar.');
const epsr = messplatz({ d: [4, 30], s: true }, { U: 250, d: 5, s: 1 }, z => [STOFFE[z.s].n, z.d, z.U, nC(z)], 'Plexiglas 5 mm, Glas 4 mm, Hartpapier 4 mm, Styropor 2 cm. Der Behälter ist außen 3 cm dick, seine Wände bestehen aus 3 mm Plexiglas. Bleibt neben der Scheibe Luft, ist der gemessene Wert zu klein.');
// ---------------------------------------------------------------- Schnellentladung, aufgebaut wie im Video 030: Netzgerät links, Voltmeter hinten, Kondensator rechts
const KX = .27, KZ = .05, NEIG = .67;                                         // Kondensator; Neigung der Feile, die auf beiden Anschlüssen liegt
// Große Werkstattfeile mit Holzgriff. Nullpunkt: die Stelle, die den mittleren Anschluss berührt
const feile = s => {
  s.kasten('kvFeile', .262, .0065, .027, .073, .0033, 0).kasten('chrom', .03, .005, .014, .219, .0033, 0).kasten('schwarz', .034, .0045, .008, .246, .0033, 0).zyl('chrom', .0098, .014, .264, .0033, 0, { rz: PI / 2, n: 24 });
  drehteil(s, 'esHolz', [[.0088, 0], [.0112, .006], [.0136, .03], [.0128, .06], [.0146, .09], [.0112, .107], [0, .111]], .27, .0033, 0, 0, 0, -PI / 2, 30);
};
// Weg der Feile: [Anteil, x, y, z, Drehung, Neigung]
const WEG = [[0, -.05, .0125, .29, .16, -.02], [.45, KX + .1, .39, .16, .1, .5], [.8, KX + .014, .232, KZ, 0, NEIG + .06], [1, KX, .2055, KZ, 0, NEIG]];
const weg = q => { let i = 1; while (i < WEG.length - 1 && q > WEG[i][0]) i++; const a = WEG[i - 1], b = WEG[i], u = weich(klemm((q - a[0]) / (b[0] - a[0]), 0, 1)); return a.map((v, k) => v + (b[k] - v) * u); };
const schnell = {
  strom: true, blick: [.045, .215, 0, 1.26, .74, -.06, .2], details: [[KX, .2, KZ, .5, .36, -.1, .2], [-.07, .18, -.16, .42, .3, 0, .06]], blicke: ['Aufbau', 'Kondensator', 'Voltmeter'],
  wissen: 'Der Siemens-Kondensator hat 60 µF und verträgt 3000 V. Schon 10 J können tödlich sein. Der echte Versuch gehört allein in die Hand der Lehrkraft: mit Schutzscheibe, Abstand, Gehörschutz und einem gut isolierten Griff. Die Funken sind glühende Metallspritzer von der Feile und den Anschlüssen. Danach bleiben beide Anschlüsse verbunden, weil sich der Kondensator sonst teilweise von selbst wieder auflädt. Das Laden läuft im Modell schneller als in Wirklichkeit. Beim statischen Voltmeter wächst die Kraft mit dem Quadrat der Spannung, deshalb drängt sich die Skala am Anfang.',
  start: { U: 1000, uc: 0, zwei: false, lade: false, stab: 0, schlag: 0, licht: 0, letzte: 0, El: 0, knall: 0 },
  felder: (p, z) => [
    tasten(knopf(() => z.lade ? 'Netzgerät abtrennen' : 'Aufladen', () => { if (z.stab) return p.melde('Nimm zuerst die Feile weg.'); z.lade = !z.lade; }, true), knopf('Mit der Feile kurzschließen', () => { if (z.lade) return p.melde('Trenne erst das Netzgerät ab.'); z.schlag = 1; }, true)),
    regler(p, 'Spannung', 'U', 0, 3000, 100, 'V'), tasten(knopf(() => z.zwei ? 'Zweiten Kondensator entfernen' : 'Zweiten Kondensator dazuschalten', () => { if (z.uc > 20) return p.melde('Entlade zuerst den Kondensator.'); z.zwei = !z.zwei; }), knopf('Feile weglegen', () => { z.schlag = 0; })),
    werte(['Kapazität', () => (z.zwei ? 120 : 60) + ' µF'], ['Vor dem letzten Knall', () => z.letzte ? n(z.letzte) + ' V' : '–'])
  ],
  takt(z, dt) {
    const C = LEISTUNG.C * (z.zwei ? 2 : 1); if (z.lade) z.uc += (z.U - z.uc) * (1 - exp(-dt / (LEISTUNG.R * C))); else z.uc *= exp(-dt / 900);
    z.stab += klemm((z.schlag ? 1 : 0) - z.stab, -dt * .9, dt * .9); if (z.schlag && z.stab > .97 && z.uc > 0) { if (z.uc > 60) { const E = kondenergie(C, z.uc); z.letzte = round(z.uc / 10) * 10; z.El = E; z.licht = min(1, .25 + E / 160); z.knall++; GERAEUSCH.knall(min(1.6, .12 + sqrt(E) / 9)); } z.uc = 0; } z.licht = max(0, z.licht - dt * 5);
  },
  zeile: z => [z.zwei ? 120 : 60, z.letzte || n(z.uc), '', ''],
  bau(A, p) {
    ausruesten(A); const NW = .22, netz = A.geraet('vsHvDigital', -.42, .01, NW), kv = A.kilovolt(-.07, -.15, .06), dreh = netz.zeiger(121, 26, 9), led = netz.ziffern(73, 26.5, 44, 22); A.leiste([-.445, -.12, .05]);
    const kap = [0, 1].map(i => A.gruppe(s => { s.ort(0, 0, 0, -8); MODELLE.siemens.baue(s); s.ort(0, 0, 0); }, KX + i * .16, 0, KZ - i * .07));
    // Klemmen mit schwarzen Griffhüllen: rechts am mittleren Anschluss, zwei links am Gehäuserand
    A.gruppe(s => { s.kasten('chrom', .022, .005, .007, .016, .1935, .002).zyl('schwarz', .0052, .04, .047, .1935, .002, { rz: PI / 2, n: 18 }).zyl('schwarz', .0032, .02, .076, .193, .002, { rz: PI / 2, n: 14 }); for (const [w, d] of [[.75, .012], [1.15, -.01]]) lage(s, [-.044, .163, d], [0, 0, w], q => q.kasten('chrom', .024, .005, .007, -.006, 0, 0).zyl('schwarz', .0052, .036, -.034, 0, 0, { rz: PI / 2, n: 18 }).zyl('schwarz', .0032, .018, -.06, 0, 0, { rz: PI / 2, n: 14 })); }, KX, 0, KZ);
    const ende = (w, d) => [KX - .044 - .069 * cos(w), .163 - .069 * sin(w), KZ + d], PLUS = [KX + .086, .193, KZ + .002], MINUS = [ende(.75, .012), ende(1.15, -.01)];
    A.gruppe(s => { s.kasten('esKlar', .44, .34, .004, .31, .18, .2); for (const a of seiten) s.kasten('spGrauguss', .05, .014, .1, .31 + a * .185, .007, .2); bild(s, 'kvWarn', .09, .06, .152, .07, .2025); });
    const lose = A.gruppe(s => s.zyl('schwarz', .0052, .04, 0, 0, -.002, { rx: PI / 2, n: 18 }).zyl('schwarz', .0033, .018, 0, 0, .026, { rx: PI / 2, n: 14 }).zyl('chrom', .002, .016, 0, 0, -.029, { rx: PI / 2, n: 12 })), st = A.gruppe(feile), F = blitz(A, '#eaf2ff'), regen = funkenregen(A.g, p.app.kamera), M = [KX - .03, .182, KZ], hell = A.punkt(1.9, '#dfeaff', ...M), warm = A.punkt(.7, '#ffb765', ...M), kern = A.punkt(.3, '#ffffff', ...M), leit = ['rot', 'blau', 'rot', 'blau'].map(f => A.schnur(f, .0023)); st.rotation.order = 'YZX';
    A.klick([.42, .07, .08], [.16, .004, 0], 'Kondensator mit der Feile kurzschließen', () => { const z = p.z; if (z.lade) p.melde('Trenne erst das Netzgerät ab.'); else z.schlag = z.schlag ? 0 : 1; }, null, st); let alt = p.z.knall, glut = 0;
    const zweite = A.gruppe(s => { leitung(s, 'rot', [[KX, .189, KZ - .004]], [[KX + .06, .235, KZ - .06]], [[KX + .16, .197, KZ - .07]], .0023); leitung(s, 'blau', [[KX - .03, .166, KZ - .012]], [[KX + .04, .2, KZ - .1]], [[KX + .128, .167, KZ - .075]], .0023); });
    A.zeige = (z, dt) => {
      kap[1].visible = zweite.visible = !!z.zwei; const [, x, y, t, w, a] = weg(z.stab); st.position.set(x, y, t); st.rotation.set(0, w, a); kv.zeige(z.uc / 1000); lose.position.set(...(z.lade ? netz.ort(90, 115, .031) : [-.365, .0056, .172])); lose.rotation.y = z.lade ? NW : .45; dreh(2.44 - z.U / 5000 * 4.89); led(z.lade ? n(z.U / 1000, 2) : ' ');
      const an = z.lade; leit[0](netz.ort(125, 115), [-.27, .008, .15], [.05, .006, .12], [KX - .05, .006, KZ + .1], [KX + .13, .05, KZ + .03], PLUS); leit[1](...(an ? [netz.ort(90, 115, .058), [-.34, .008, .23]] : [[-.352, .0055, .2], [-.335, .005, .235]]), [-.12, .006, .24], [.06, .02, .12], MINUS[0]);
      leit[2](kv.kopf, [-.05, .37, -.1], [.03, .1, -.02], [.14, .008, -.06], [KX + .1, .02, -.05], [KX + .13, .13, KZ - .02], PLUS); leit[3]([-.159, .285, -.145], [-.185, .33, -.13], [-.235, .12, -.08], [-.12, .008, .03], [.09, .01, .03], MINUS[1]);
      if (z.knall !== alt) { if (z.knall > alt) { F.los(M, [M[0] + .02, M[1] + .024, M[2] + .004]); regen.los(M, min(1, z.El / 220)); glut = 1; } alt = z.knall; } F.takt(dt); if (regen.schritt(dt)) A.unruhig = true; glut = max(0, glut - dt * 2.2);
      hell.visible = kern.visible = z.licht > 0; hell.material.opacity = min(1, z.licht * 1.1); kern.material.opacity = z.licht; warm.visible = glut > 0; warm.material.opacity = glut * glut * .55 * min(1, .2 + z.El / 200);
    };
  }
};
export const KAPAZITAETSVERSUCHE = { epsilonnull: eps0, kondensatorgesetz: gesetz, epsilonr: epsr, schnellentladung: schnell, ...NEVAVERSUCHE };
export class Kapazitaetsplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'kapazitaetsplatz', 'Kondensatoren ausmessen und entladen', KAPAZ, [11.73, 2.45], .4, 'A313'); }
  get versuche() { return KAPAZITAETSVERSUCHE; }
}
