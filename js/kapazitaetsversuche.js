// Plattenkondensator ausmessen und Leistungskondensator entladen: Geräte aus Schrank 2 und 3 in A313.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, drehteil, seiten } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { funkenregen } from './funkenregen.js';
import { blende, bildort, ruettle, schwaden, druckwelle, truemmer } from './wucht.js';
import { zahl as n, klemm, weich, front, leitung } from './versuchsaufbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { kondplatte, plattenfuss } from './oberschrankgeraete.js';
import { GERAEUSCH } from './ton.js';
import { NEVAVERSUCHE } from './nevaversuche.js';
import { Sammlungsplatz, achsen, regler, wahl } from './sammlungsplatz.js';
import { ausruesten, blitz } from './schrankplatz.js';
import { KAPAZ, PLATTEN, STOFFE, LEISTUNG, lade, ladestrom, messladung, kondenergie } from './schrankauftraege.js';

const { PI, cos, sin, exp, min, max, round, sqrt } = Math;
neueMaterialien({
  kvMm: front(2000, 100, '#f7e9bd', [], g => { g.fillStyle = '#2b2118'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; for (let i = 0; i <= 200; i++) { const x = 20 + i * 9.8; g.fillRect(x, 0, 2.4, i % 10 ? i % 5 ? 22 : 34 : 46); if (i % 10 === 0) g.fillText(i, x + (i ? 0 : 8), 86); } }),
  kvFeile: { map: () => leinwand(1024, 128, (g, b, h) => { g.fillStyle = '#74706a'; g.fillRect(0, 0, b, h); g.lineWidth = 1.6; for (const [w, f] of [[70, 'rgba(28,26,24,.55)'], [-46, 'rgba(214,208,198,.32)']]) { g.strokeStyle = f; for (let x = -140; x < b + 140; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, h); g.stroke(); } } }), roughness: .42, metalness: .55 },
  kvRiss: { color: '#8d9196', roughness: .3, metalness: .9, side: THREE.DoubleSide }, kvFolie: { color: '#c9ccd0', roughness: .3, metalness: .85, side: THREE.DoubleSide }, kvKohle: { color: '#1b1613', roughness: .95, side: THREE.DoubleSide },
  kvOel: { color: '#140b04', roughness: .4, metalness: 0, transparent: true, opacity: .9 },
  kvRuss: { map: () => leinwand(256, 256, g => { for (let i = 0; i < 240; i++) { const w = i * 2.4, r = 110 * sqrt((i % 60) / 60), x = 128 + r * cos(w), y = 128 + r * sin(w), R = 14 + 20 * ((i * 7) % 11) / 11, v = g.createRadialGradient(x, y, 0, x, y, R); v.addColorStop(0, 'rgba(18,14,12,' + (.2 * (1 - r / 130)).toFixed(3) + ')'); v.addColorStop(1, 'rgba(18,14,12,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); } }), transparent: true, depthWrite: false },
  kvSprung: { map: () => leinwand(512, 400, g => { g.strokeStyle = 'rgba(235,246,255,.9)'; let z = 11; const zf = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 17; i++) { let w = i / 17 * 6.28 + .2 * zf(), x = 236, y = 196; g.lineWidth = 1 + 2 * zf(); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { const l = 18 + 34 * zf(); w += (zf() - .5) * .55; x += l * cos(w); y += l * sin(w); g.lineTo(x, y); } g.stroke(); } for (const R of [26, 54, 92]) { g.lineWidth = 1.2; g.beginPath(); for (let a = 0; a < 6.4; a += .42) { const q = R * (.85 + .3 * zf()); g.lineTo(236 + q * cos(a), 196 + q * sin(a)); } g.stroke(); } }), transparent: true, depthWrite: false },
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
// Durchschlag beim Überladen: 4400 V sind angenommen, ab 3300 V wölbt und rührt sich der Becher
const DURCH = 4400, WOELB = 3300;
// Aufgerissener Becher: Der Mantel steht unten noch, oben ist er in Lappen nach außen gebogen
function zerrissen(s) {
  const r0 = .054, N = 11; s.zyl('alublank', r0, .004, 0, .002, 0, { n: 48 }); let z = 7; const zufall = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const a0 = 2 * PI * i / N, a1 = 2 * PI * (i + 1) / N, hoch = .085 + .065 * zufall(), biege = .035 + .07 * zufall(), dreh = (zufall() - .5) * .3, ort = [], nr = [], n = 12;
    for (let j = 0; j <= n; j++) { const v = j / n, y = .004 + hoch * v - biege * .55 * max(0, v - .45) ** 2, R = r0 + biege * max(0, v - .4) ** 1.7 * 1.9, eng = v > .55 ? 1 - (v - .55) * (1.2 + .6 * zufall()) : 1, m = (a0 + a1) / 2 + dreh * max(0, v - .4); for (const u of [-1, 0, 1]) { const w = m + u * (a1 - a0) / 2 * eng; ort.push(R * sin(w), y + (u && v === 1 ? -.008 * zufall() : 0), R * cos(w)); } if (j) for (const k of [0, 1]) { const q = j * 3 + k; nr.push(q - 3, q - 2, q + 1, q - 3, q + 1, q); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ort, 3)); g.setIndex(nr); g.computeVertexNormals(); s.dazu('kvRiss', g, 0, 0, 0); }
  for (let i = 0; i < 7; i++) s.zyl(i % 2 ? 'kvKohle' : 'kvFolie', .008 + i * .0062, .05 + .035 * zufall(), (zufall() - .5) * .006, .036, (zufall() - .5) * .006, { n: 28, rx: (zufall() - .5) * .12, rz: (zufall() - .5) * .12, offen: true });
}
// Große Werkstattfeile mit Holzgriff. Nullpunkt: die Stelle, die den mittleren Anschluss berührt
const feile = s => {
  s.kasten('kvFeile', .262, .0065, .027, .073, .0033, 0).kasten('chrom', .03, .005, .014, .219, .0033, 0).kasten('schwarz', .034, .0045, .008, .246, .0033, 0).zyl('chrom', .0098, .014, .264, .0033, 0, { rz: PI / 2, n: 24 });
  drehteil(s, 'esHolz', [[.0088, 0], [.0112, .006], [.0136, .03], [.0128, .06], [.0146, .09], [.0112, .107], [0, .111]], .27, .0033, 0, 0, 0, -PI / 2, 30);
};
// Weg der Feile: [Anteil, x, y, z, Drehung, Neigung]
const WEG = [[0, -.05, .0125, .29, .16, -.02], [.45, KX + .1, .39, .16, .1, .5], [.8, KX + .014, .232, KZ, 0, NEIG + .06], [1, KX, .2055, KZ, 0, NEIG]];
const weg = q => { let i = 1; while (i < WEG.length - 1 && q > WEG[i][0]) i++; const a = WEG[i - 1], b = WEG[i], u = weich(klemm((q - a[0]) / (b[0] - a[0]), 0, 1)); return a.map((v, k) => v + (b[k] - v) * u); };
// Warndreieck mit Explosion
function gefahr(g, b, h) { const X = b / 2; g.clearRect(0, 0, b, h); g.fillStyle = '#FDC300'; g.strokeStyle = '#17181a'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X, 5); g.lineTo(X + 41, h - 5); g.lineTo(X - 41, h - 5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#17181a'; g.beginPath(); for (let i = 0; i < 18; i++) { const w = i * PI / 9 - .2, r = i % 2 ? 7 : 17; g.lineTo(X + r * cos(w), 50 + r * sin(w) * .95); } g.fill(); g.fillStyle = '#FDC300'; g.beginPath(); g.arc(X, 50, 4, 0, 7); g.fill(); }
// Spannung über der Zeit seit dem Einschalten
function ladekurve(g, h, z) {
  const T = z.lt, t = [30, 60, 90, 120, 180, 240, 360, 480, 720, 1200, 2400].find(v => v >= T) || 4800, u = [500, 1000, 2000, 3000, 4000, 5000].find(v => v >= max(z.U, z.uc)) || 5000, X = achsen(g, h, [0, t, 6, 0, 't in s'], [0, u, 5, 0, 'U in V']);
  X.linie(() => z.U, '#56b7e0', 0, t, 2); X.zug(z.kurve, '#ffd069'); const l = z.kurve.at(-1); if (l) X.punkt(z.lade ? z.lt : l[0], z.lade ? z.uc : l[1]);
}
const schnell = {
  strom: true, blick: [.045, .215, 0, 1.26, .74, -.06, .2], details: [[KX, .2, KZ, .5, .36, -.1, .2], [-.07, .18, -.16, .42, .3, 0, .06]], blicke: ['Aufbau', 'Kondensator', 'Voltmeter'],
  wissen: 'Überladen: Oberhalb der aufgedruckten 3000 V wird das elektrische Feld in der hauchdünnen Isolierung zu stark. Schlägt sie durch, entlädt sich die ganze Energie im Inneren. Öl und Papier verdampfen schlagartig, der Becher platzt. Der Durchschlag bei 4400 V ist angenommen, echte Kondensatoren können schon vorher versagen. Der Siemens-Kondensator hat 60 µF und verträgt 3000 V. Schon 10 J können tödlich sein. Der echte Versuch gehört allein in die Hand der Lehrkraft: mit Schutzscheibe, Abstand, Gehörschutz und einem gut isolierten Griff. Die Funken sind glühende Metallspritzer von der Feile und den Anschlüssen. Danach bleiben beide Anschlüsse verbunden, weil sich der Kondensator sonst teilweise von selbst wieder auflädt. Das Netzgerät begrenzt den Strom, damit niemand und nichts überlastet wird. Im Modell sind es höchstens 2 mA, dazu kommt ein Innenwiderstand von 300 kΩ. Beides ist angenommen. Zuerst fließt der volle Strom, und die Spannung steigt gleichmäßig und schnell. Je näher sie der eingestellten Spannung kommt, desto weniger Strom fließt, und die Kurve wird flach. In Wirklichkeit dauert das bei 1000 V über eine Minute. Im Modell läuft das Laden zehnmal schneller, auf Wunsch auch in echter Zeit. Beim statischen Voltmeter wächst die Kraft mit dem Quadrat der Spannung, deshalb drängt sich die Skala am Anfang.',
  start: { U: 1000, uc: 0, zwei: false, lade: false, echt: 0, kurve: [], lt: 0, ueber: 0, kaputt: 0, prall: 0, stab: 0, schlag: 0, licht: 0, letzte: 0, El: 0, knall: 0 },
  felder: (p, z) => [
    { ...tasten(knopf(() => z.lade ? 'Netzgerät abtrennen' : 'Aufladen', () => { if (z.stab) return p.melde('Nimm zuerst die Feile weg.'); z.lade = !z.lade; if (z.lade && z.uc < 20) { z.kurve = [[0, z.uc]]; z.lt = 0; } }, true), knopf('Mit der Feile kurzschließen', () => { if (z.lade) return p.melde('Trenne erst das Netzgerät ab.'); z.schlag = 1; }, true)), wenn: () => !z.kaputt },
    { ...regler(p, 'Spannung', 'U', 0, 3000, 100, 'V'), wenn: () => !z.kaputt && z.ueber < 2 }, { ...regler(p, 'Spannung (erlaubt sind 3000 V)', 'U', 0, 5000, 100, 'V'), wenn: () => !z.kaputt && z.ueber === 2 },
    { ...tasten(knopf(() => z.zwei ? 'Zweiten Kondensator entfernen' : 'Zweiten Kondensator dazuschalten', () => { if (z.uc > 20) return p.melde('Entlade zuerst den Kondensator.'); if (z.ueber === 2) return p.melde('Zum Überladen bleibt nur ein Kondensator am Netzgerät.'); z.zwei = !z.zwei; }), knopf('Feile weglegen', () => { z.schlag = 0; })), wenn: () => !z.kaputt },
    { art: 'bild', name: 'Ladekurve', b: 340, h: 170, wenn: () => !z.kaputt && z.kurve.length > 1, zeichne: (g, b, h) => ladekurve(g, h, z) },
    { ...wahl(p, 'Ladezeit', 'echt', ['zehnmal schneller', 'wie in echt']), wenn: () => !z.kaputt },
    { ...tasten(knopf(() => z.ueber === 2 ? 'Wieder höchstens 3000 V' : 'Überladen: mehr als 3000 V', () => { if (z.ueber === 2) { z.ueber = 0; z.U = min(z.U, 3000); return; } if (z.zwei) return p.melde('Nimm zuerst den zweiten Kondensator weg.'); z.ueber = 1; })), wenn: () => !z.kaputt && z.ueber !== 1 },
    { art: 'hinweis', b: 96, h: 76, zeichne: gefahr, wenn: () => z.ueber === 1 && !z.kaputt, titel: () => 'ACHTUNG: Der Kondensator kann explodieren!', text: () => 'Er ist für höchstens 3000 V gebaut. Darüber schlägt die Isolierung durch, das Öl verdampft schlagartig und der Metallbecher zerplatzt. In Wirklichkeit fliegen Splitter und brennendes Öl durch den Raum. Das ist lebensgefährlich. Nur hier in der Simulation, niemals am echten Gerät!', knopf: { text: () => 'Verstanden, nur in der Simulation', tun: () => { z.ueber = 2; } } },
    { ...tasten(knopf('Lieber nicht', () => { z.ueber = 0; })), wenn: () => z.ueber === 1 && !z.kaputt },
    { ...tasten(knopf('Aufräumen und neuen Kondensator hinstellen', () => { Object.assign(z, { kaputt: 0, ueber: 0, U: 1000, uc: 0, prall: 0, lade: false, schlag: 0, kurve: [], lt: 0 }); }, true)), wenn: () => !!z.kaputt },
    werte(['Kapazität', () => z.kaputt ? 'zerstört' : (z.zwei ? 120 : 60) + ' µF'], ['Vor dem letzten Knall', () => z.letzte ? n(z.letzte) + ' V' : '–'])
  ],
  takt(z, dt) {
    if (z.kaputt) { z.uc = 0; z.lade = false; z.schlag = 0; } const nah = klemm((z.uc - WOELB) / (DURCH - WOELB), 0, 1); z.prall = z.kaputt ? 0 : max(nah, z.prall - dt * .1);
    if (nah > 0 && Math.random() < dt * (1 + 9 * nah)) { GERAEUSCH.knistern(.1 + .5 * nah); z.puff = 1; }
    if (!z.kaputt && z.uc > DURCH) { z.El = kondenergie(LEISTUNG.C, z.uc); z.letzte = round(z.uc / 10) * 10; z.kaputt = 1; z.boom = (z.boom || 0) + 1; z.licht = 1; z.uc = 0; z.lade = false; z.schlag = 0; GERAEUSCH.krach(1.6); }
    const C = LEISTUNG.C * (z.zwei ? 2 : 1); if (z.lade) { const s = dt * (z.echt ? 1 : LEISTUNG.raff); z.uc = z.U >= z.uc ? lade(z.uc, z.U, C, s) : z.uc * exp(-s / 900); z.lt += s; const l = z.kurve.at(-1); if (!l || z.lt - l[0] > .7 || z.uc - l[1] > 25) { z.kurve.push([z.lt, z.uc]); if (z.kurve.length > 420) z.kurve = z.kurve.filter((_, i) => i % 2 === 0); } } else z.uc *= exp(-dt / 900);
    z.stab += klemm((z.schlag ? 1 : 0) - z.stab, -dt * .9, dt * .9); if (z.schlag && z.stab > .97 && z.uc > 0) { if (z.uc > 60) { const E = kondenergie(C, z.uc); z.letzte = round(z.uc / 10) * 10; z.El = E; z.licht = min(1, .3 + E / 120); z.knall++; if (E > 25) GERAEUSCH.krach(min(1.5, .2 + sqrt(E) / 11)); else GERAEUSCH.knall(min(1.6, .12 + sqrt(E) / 9)); } z.uc = 0; } z.licht = max(0, z.licht - dt * 3.4);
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
    // Größer als der Funke selbst: Lichtschein im ganzen Saal, Druckwelle, Metalldampf und Rauch
    const app = p.app, schein = A.punkt(6, '#e8f0ff', ...M), strahlen = A.punkt(.9, '#ffffff', ...M), rauch = schwaden(A.g, 64), feuer = schwaden(A.g, 46, true), welle = druckwelle(A.g), tisch = (x, z) => Math.abs(x) < .66 && Math.abs(z) < .34 ? 0 : -.75, teile = truemmer(tisch); strahlen.visible = schein.visible = false; let altBoom = p.z.boom || 0, qualm = 0;
    const wo = () => bildort(A.g.localToWorld(new THREE.Vector3(...M)), app.kamera), offenHier = () => app.geraeteplatz.geraet === p;
    const wrack = A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationZ(.05)); zerrissen(s); s.basis = B; s.zyl('kvOel', .1, .0006, .03, .0052, .03, { n: 40 }).zyl('kvOel', .05, .0006, -.09, .0052, .07, { n: 30 }).zyl('kvOel', .026, .0006, .13, .0052, -.05, { n: 24 }); }, KX, 0, KZ), russ = A.eben(new THREE.PlaneGeometry(.62, .56).rotateX(-PI / 2), 'kvRuss', KX, .0046, KZ), sprung = A.eben(new THREE.PlaneGeometry(.42, .32), 'kvSprung', .31, .18, .2032);
    const deckel = A.gruppe(s => { s.zyl('alublank', .052, .004, 0, 0, 0, { n: 40 }).zyl('isolatorweiss', .007, .03, 0, .014, 0).zyl('metall', .005, .026, 0, .036, 0).zyl('metall', .009, .006, 0, .028, 0, { n: 6 }).zyl('metall', .004, .021, -.032, .011, 0); }), fetzen = Array.from({ length: 16 }, (_, i) => A.gruppe(s => { const l = .03 + .05 * Math.random(), geo = new THREE.PlaneGeometry(l, .012 + .03 * Math.random(), 6, 1), o = geo.attributes.position; for (let k = 0; k < o.count; k++) o.setZ(k, .006 * sin(o.getX(k) / l * 7 + i)); geo.rotateX(-PI / 2); geo.computeVertexNormals(); s.dazu(['kvFolie', 'kvKohle', 'kvRiss'][i % 3], geo, 0, 0, 0); })); for (const q of [wrack, russ, sprung, deckel, ...fetzen]) q.visible = false;
    const zerlege = () => {
      regen.los([KX, .14, KZ], 1); welle.los([KX, .12, KZ], 2.6); feuer.los([KX, .15, KZ], { zahl: 40, tempo: 2.6, auf: 1.6, dauer: .75, r: .1, wachse: 3.4, farbe: ['#fff3c4', '#ffc24a', '#ff7a1e', '#ff4a12'], deckt: .95, streu: .05 }); rauch.los([KX, .16, KZ], { zahl: 30, tempo: 1.3, auf: .9, dauer: 5.5, r: .15, wachse: 3.6, farbe: ['#2f2c2a', '#47423e', '#6a645e'], deckt: .62, streu: .08, steigt: .3 }); qualm = 9; ruettle(1);
      teile.wirf(deckel, [KX, .2, KZ], [-.28, 6.1, -.1], [7, 1, 5], { dicke: .003, prall: .35, luft: .1 }); fetzen.forEach(q => { const w = Math.random() * 2 * PI, v = .6 + 2.6 * Math.random(); teile.wirf(q, [KX, .14, KZ], [v * cos(w), 1 + 3.4 * Math.random(), v * sin(w)], [9 * Math.random() - 4, 9 * Math.random() - 4, 9 * Math.random() - 4], { dicke: .003 + .003 * Math.random(), prall: .1, luft: 1.6 }); });
    };
    const zweite = A.gruppe(s => { leitung(s, 'rot', [[KX, .189, KZ - .004]], [[KX + .06, .235, KZ - .06]], [[KX + .16, .197, KZ - .07]], .0023); leitung(s, 'blau', [[KX - .03, .166, KZ - .012]], [[KX + .04, .2, KZ - .1]], [[KX + .128, .167, KZ - .075]], .0023); });
    A.zeige = (z, dt) => {
      // Mit der Überspannung bläht sich der Becher auf
      kap[0].visible = !z.kaputt; const zitter = z.prall > .2 ? z.prall * .0012 * (Math.random() - .5) : 0; kap[0].scale.set(1 + .09 * z.prall, 1 + .025 * z.prall, 1 + .09 * z.prall); kap[0].position.x = KX + zitter;
      wrack.visible = russ.visible = sprung.visible = !!z.kaputt; if (!z.kaputt && deckel.visible) teile.weg();
      if ((z.boom || 0) !== altBoom) { if ((z.boom || 0) > altBoom) { zerlege(); if (offenHier()) blende(1, ...wo(), '255,240,214'); } altBoom = z.boom || 0; }
      if (z.puff) { z.puff = 0; rauch.los([KX, .2, KZ], { zahl: 1, tempo: .05, auf: .14, dauer: 1.8, r: .02, farbe: '#b9bdc0', deckt: .4 }); }
      if (qualm > 0) { qualm -= dt; A.unruhig = true; if (Math.random() < dt * 9) rauch.los([KX, .09, KZ], { tempo: .06, auf: .25, dauer: 3.4, r: .05, wachse: 4, farbe: ['#4a4541', '#77716b'], deckt: .45 * min(1, qualm / 4), steigt: .2 }); if (Math.random() < dt * 14) feuer.los([KX + (Math.random() - .5) * .05, .07, KZ], { tempo: .05, auf: .4, dauer: .5, r: .035, wachse: .6, farbe: ['#ffb13a', '#ff6a1a'], deckt: .8 * min(1, qualm / 4) }); }
      for (const q of [rauch.schritt(dt), feuer.schritt(dt), welle.schritt(dt), teile.schritt(dt, (v, m) => GERAEUSCH.aufprall(min(.5, v * .08), m === deckel ? 1500 : 2600))]) if (q) A.unruhig = true;
      kap[1].visible = zweite.visible = !!z.zwei; const [, x, y, t, w, a] = weg(z.stab); st.position.set(x, y, t); st.rotation.set(0, w, a); kv.zeige(z.uc / 1000); lose.position.set(...(z.lade ? netz.ort(90, 115, .031) : [-.365, .0056, .172])); lose.rotation.y = z.lade ? NW : .45; dreh(2.44 - z.U / 5000 * 4.89); led(z.lade ? n((z.uc + ladestrom(z.U, z.uc) * 2e3) / 1000, 2) : ' '); // das Netzgerät zeigt, was wirklich anliegt
      const an = z.lade; leit[0](netz.ort(125, 115), [-.27, .008, .15], [.05, .006, .12], [KX - .05, .006, KZ + .1], [KX + .13, .05, KZ + .03], PLUS); leit[1](...(an ? [netz.ort(90, 115, .058), [-.34, .008, .23]] : [[-.352, .0055, .2], [-.335, .005, .235]]), [-.12, .006, .24], [.06, .02, .12], MINUS[0]);
      leit[2](kv.kopf, [-.05, .37, -.1], [.03, .1, -.02], [.14, .008, -.06], [KX + .1, .02, -.05], [KX + .13, .13, KZ - .02], PLUS); leit[3]([-.159, .285, -.145], [-.185, .33, -.13], [-.235, .12, -.08], [-.12, .008, .03], [.09, .01, .03], MINUS[1]);
      if (z.knall !== alt) { if (z.knall > alt) { F.los(M, [M[0] + .02, M[1] + .024, M[2] + .004]); const k = min(1, z.El / 200); regen.los(M, min(1, .25 + k)); glut = 1; welle.los(M, .5 + 1.5 * k); feuer.los(M, { zahl: round(6 + 16 * k), tempo: 1.1, auf: .5, dauer: .22, r: .05, wachse: 2.2, farbe: ['#ffffff', '#d7e6ff', '#ffe0a0'], deckt: .9 * (.3 + .7 * k) }); rauch.los(M, { zahl: round(4 + 12 * k), tempo: .5, auf: .4, dauer: 2.6, r: .05, wachse: 3.5, farbe: ['#c9ced2', '#a7acb0'], deckt: .15 + .3 * k }); ruettle(.12 + .6 * k); if (offenHier()) blende(.25 + .75 * k, ...wo()); } alt = z.knall; } F.takt(dt); if (regen.schritt(dt)) A.unruhig = true; glut = max(0, glut - dt * 2.2);
      schein.visible = strahlen.visible = hell.visible = kern.visible = z.licht > 0; schein.material.opacity = .9 * z.licht ** 2; strahlen.material.opacity = min(1, 1.6 * z.licht); strahlen.scale.setScalar(.5 + 1.1 * z.licht); hell.material.opacity = min(1, z.licht * 1.1); kern.material.opacity = z.licht; warm.visible = glut > 0; warm.material.opacity = glut * glut * .55 * min(1, .2 + z.El / 200);
    };
  }
};
export const KAPAZITAETSVERSUCHE = { epsilonnull: eps0, kondensatorgesetz: gesetz, epsilonr: epsr, schnellentladung: schnell, ...NEVAVERSUCHE };
export class Kapazitaetsplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'kapazitaetsplatz', 'Kondensatoren ausmessen und entladen', KAPAZ, [11.73, 2.45], .4, 'A313'); }
  get versuche() { return KAPAZITAETSVERSUCHE; }
}
