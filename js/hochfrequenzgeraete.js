// A316-6: Mikrowellengeräte von PHYWE und Hochfrequenzgeräte von LEYBOLD nach den Fotos 120414 und 120422.
// Nullpunkt unten in der Mitte, +z zur Glastür. Die Hornantennen öffnen sich nach +x, ihre Achse liegt .165 über dem Tisch.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien, leinwand } from './material.js';
import { rundkasten } from './moebel.js';
import { ring, drehteil, bild, seiten, reihe, tief, quer, schrift, strich } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { buchse } from './versuchsaufbau.js';

const { PI, sin, cos } = Math, flach = PI / 2;
const M = (id, baue, blick = .5) => MODELLE[id] = { baue, blick, schatten: [.4] };
const zufall = (n = 7) => () => (n = n * 16807 % 2147483647) / 2147483647;
// Hammerschlaglack: helle und dunkle Tupfen auf der Grundfarbe
const hammerschlag = (g, b, h, n, d, staerke = .16) => { const z = zufall(11); for (let i = 0; i < n; i++) { g.fillStyle = z() < .5 ? `rgba(255,255,255,${z() * staerke})` : `rgba(0,0,0,${z() * staerke})`; g.beginPath(); g.ellipse(z() * b, z() * h, d * (.5 + z()), d * (.4 + z() * .6), z() * 3, 0, 7); g.fill(); } };
const flaeche = (b, h, f, male, o = {}) => ({ map: () => leinwand(b, h, g => { if (f) { g.fillStyle = f; g.fillRect(0, 0, b, h); } else g.clearRect(0, 0, b, h); male(g, b, h); }), roughness: .5, ...o });
const kreis = (g, x, y, r, a = 0, e = 2 * PI) => { g.beginPath(); g.arc(x, y, r, a, e); g.stroke(); };
const linie = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const erde = (g, x, y, k = 1) => { linie(g, [x, y - 18 * k], [x, y]); linie(g, [x - 13 * k, y], [x + 13 * k, y]); };
const schwellbogen = (g, x, y, r, a, e, dick) => { g.beginPath(); g.arc(x, y, r, a, e); for (let i = 20; i >= 0; i--) { const t = i / 20, w = a + (e - a) * t; g.lineTo(x + cos(w) * (r - 2 - dick * t), y + sin(w) * (r - 2 - dick * t)); } g.closePath(); g.fill(); };
const kondensator = (g, x, y, b = 26) => { g.save(); g.lineWidth = 7; linie(g, [x - b, y - 7], [x + b, y - 7]); linie(g, [x - b, y + 7], [x + b, y + 7]); g.restore(); };
const triode = (g, x, y, v) => { // Kolben, Anode, Gitter, Kathode
  g.lineWidth = 3; kreis(g, x, y, 76); g.lineWidth = 8; linie(g, [x - 32, y - 38], [x + 32, y - 38]); g.lineWidth = 5; g.setLineDash([15, 9]); linie(g, [x - 56, y], [x + 56, y]); g.setLineDash([]); g.lineWidth = 6; g.beginPath(); g.arc(x, y + 60, 34, PI * 1.12, PI * 1.88); g.stroke(); g.lineWidth = 4; linie(g, [x + v * 32, y + 48], [x + v * 32, y + 104]);
};

neueMaterialien({
  hfGehaeuse: { color: '#b0ad9e', roughness: .5, metalness: .12 }, hfWeiss: { color: '#f3f0e4', roughness: .3 }, hfKnopf: { color: '#141416', roughness: .18 }, hfSchraube: { color: '#c9cac7', roughness: .3, metalness: .7 }, hfTasterot: { color: '#8d2f2f', roughness: .3 },
  hfLochblech: flaeche(256, 256, null, (g, b, h) => { g.fillStyle = 'rgba(38,36,30,.82)'; for (let j = 0; j < 13; j++) for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(14 + i * 20.5 + (j % 2) * 10, 12 + j * 19.5, 7, 3.6, 0, 0, 7); g.fill(); } }, { transparent: true, depthWrite: false }),
  hfNetzfront: flaeche(900, 900, '#c4c2b4', (g, b, h) => {
    g.strokeStyle = g.fillStyle = '#4c5966'; g.lineWidth = 5; kreis(g, 604, 88, 24); linie(g, [604, 58], [604, 108], [628, 108]); schrift(g, 'LEYBOLD', 756, 92, 46, '#4c5966', 800);
    const d = '#3b3d3f'; schrift(g, 'I', 178, 128, 26, d, 600); schrift(g, '0', 178, 268, 28, d, 500);
    g.fillStyle = d; for (const x of [272, 640]) schwellbogen(g, x, 420, 88, PI * 1.08, PI * 1.72, 26);
    g.strokeStyle = d; g.lineWidth = 3; linie(g, [272, 470], [272, 545], [236, 545], [236, 584]); linie(g, [640, 470], [640, 545], [692, 545], [692, 584]);
    schrift(g, '20 – 0 V', 236, 610, 38, d, 500); schrift(g, '0 – 300 V', 692, 610, 38, d, 500);
    for (const x of [236, 692]) { linie(g, [x - 62, 672], [x - 62, 650], [x - 30, 650]); linie(g, [x + 62, 672], [x + 62, 650], [x + 30, 650]); schrift(g, '−', x - 62, 806, 40, d, 600); schrift(g, '+', x + 62, 806, 40, d, 600); }
    schrift(g, '~ 6,3 V', 460, 838, 28, d, 500);
  }, { roughness: .42 }),
  hfGeneratorfront: flaeche(1000, 1060, '#c6c4b2', g => {
    const d = '#3a3c40'; g.strokeStyle = g.fillStyle = d; g.lineWidth = 5; kreis(g, 596, 72, 26); linie(g, [588, 54], [588, 86], [598, 86]); linie(g, [606, 54], [606, 88]); schrift(g, 'LEYBOLD-HERAEUS', 806, 74, 33, d, 800);
    // Schwingkreis: Spule mit fünf Windungen, dicke Rückleitung zum Drehkondensator hinter dem Knopf
    g.lineWidth = 10; g.beginPath(); g.moveTo(318, 420); g.lineTo(318, 210); g.quadraticCurveTo(322, 146, 372, 146); g.stroke(); g.beginPath(); for (let i = 0; i <= 200; i++) { const t = i / 200, a = -PI / 2 + t * 4 * 2 * PI, x = 372 + t * 264 + 30 * cos(a), y = 186 + 40 * sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.beginPath(); g.moveTo(636, 146); g.quadraticCurveTo(690, 146, 692, 210); g.lineTo(692, 420); g.stroke();
    linie(g, [318, 420], [452, 420]); linie(g, [692, 420], [560, 420]); g.lineWidth = 9; linie(g, [452, 372], [452, 468]); linie(g, [470, 372], [470, 468]);
    g.lineWidth = 3; schrift(g, '+', 412, 88, 34, d, 500); linie(g, [432, 88], [505, 88], [505, 146]); kreis(g, 505, 88, 4);
    // Auskopplung zu den beiden weißen Isolatorbuchsen, Überkreuzkopplung auf die Gitter
    for (const [x, v] of [[198, 1], [812, -1]]) { linie(g, [x, 230], [x, 313]); kondensator(g, x, 320, 28); g.lineWidth = 4; linie(g, [x, 327], [x, 582]); linie(g, [x, 420], [x + v * 120, 420]); kreis(g, x, 420, 3); triode(g, x, 620, v); }
    g.lineWidth = 3; linie(g, [318, 420], [355, 420]); linie(g, [692, 392], [505, 250], [372, 400], [372, 505]); linie(g, [318, 392], [505, 250], [638, 400], [638, 505]); for (const x of [372, 638]) { kondensator(g, x, 512, 25); g.lineWidth = 3; linie(g, [x, 519], [x, 620]); } linie(g, [254, 620], [372, 620], [372, 660], [420, 660]); linie(g, [756, 620], [638, 620], [638, 660], [590, 660]); g.strokeRect(420, 647, 60, 26); g.strokeRect(530, 647, 60, 26); linie(g, [480, 660], [530, 660]); linie(g, [505, 660], [505, 740]);
    linie(g, [230, 724], [230, 740], [780, 740], [780, 724]); for (const x of [198, 812]) { g.lineWidth = 6; g.beginPath(); g.arc(x, 846, 42, PI, 2 * PI); g.stroke(); g.lineWidth = 3; linie(g, [x - 42, 846], [x - 42, 880]); linie(g, [x + 42, 846], [x + 42, 880]); }
    linie(g, [505, 740], [505, 880]); schrift(g, '~ 6,3 V', 198, 1012, 32, d, 500); schrift(g, '−   300 V   +', 640, 1012, 32, d, 500); schrift(g, '587 40', 900, 1012, 26, d, 500);
  }, { roughness: .42 }),
  mwNetzfront: flaeche(1000, 930, '#cbccc7', g => {
    const d = '#232526'; schrift(g, 'Mikrowellen-Netzgerät', 62, 84, 36, d, 700, 'left'); schrift(g, 'PHYWE', 852, 82, 42, d, 900); schrift(g, 'Modulation', 270, 226, 32, d, 700); schrift(g, 'Modulation', 796, 226, 32, d, 700); schrift(g, 'Klystron', 806, 704, 32, d, 700);
    g.strokeStyle = g.fillStyle = d; g.lineWidth = 4; linie(g, [186, 262], [208, 262], [208, 286], [236, 286], [236, 262], [262, 262]); g.beginPath(); for (let i = 0; i <= 40; i++) { const x = 286 + i * 1.7, y = 274 - 14 * sin(i / 40 * 2 * PI); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); linie(g, [212, 384], [212, 400], [328, 400], [328, 384]); schrift(g, 'ext.', 190, 432, 26, d, 600); schrift(g, 'int.', 350, 432, 26, d, 600); linie(g, [250, 432], [292, 432]);
    schwellbogen(g, 800, 320, 74, PI * 1.02, PI * 1.98, 20); schrift(g, 'max. 4 V', 250, 814, 24, d, 600); schrift(g, 'Netz', 430, 742, 26, d, 600); g.lineWidth = 3; linie(g, [560, 836], [560, 852]); linie(g, [544, 852], [576, 852]);
  }, { roughness: .5 }),
  mwGehaeuse: { color: '#34373a', roughness: .5 }, mwGrau: { color: '#b9bbb8', roughness: .55 }, mwTaste: { color: '#edeadb', roughness: .4 }, mwLampe: { color: '#b3231f', roughness: .25 },
  mwHammer: flaeche(256, 256, '#9a9ca0', (g, b, h) => hammerschlag(g, b, h, 2600, 3.2, .2), { roughness: .42, metalness: .3 }), mwSand: flaeche(256, 256, '#a8a8a5', (g, b, h) => hammerschlag(g, b, h, 5200, 1.7, .22), { roughness: .55, metalness: .22, side: THREE.DoubleSide }), mwFuss: flaeche(256, 256, '#a3a7ab', (g, b, h) => hammerschlag(g, b, h, 1100, 5, .08), { roughness: .32, metalness: .45 }),
  mwRost: { color: '#a2542f', roughness: .7 }, mwKabelweiss: { color: '#ebe6d8', roughness: .55 }, mwGelb: { color: '#d8ae45', roughness: .5 },
  mwNummer: flaeche(300, 90, null, g => schrift(g, '72 N-11', 150, 46, 62, '#8e3f28', 500), { transparent: true, depthWrite: false }),
  mwMessfront: flaeche(1310, 870, '#5277a6', (g, b, h) => {
    hammerschlag(g, b, h, 9000, 3.4, .13); const w = '#eef0ec'; g.strokeStyle = g.fillStyle = w;
    g.lineWidth = 6; linie(g, [600, 34], [612, 27], [708, 27], [720, 34], [720, 66], [708, 73], [612, 73], [600, 66], [600, 34]); schrift(g, 'PHYWE', 660, 51, 37, w, 900);
    schrift(g, 'Eingang', 272, 106, 28, w, 600); schrift(g, 'Ausgang', 1120, 96, 28, w, 600); schrift(g, '5 kΩ', 1242, 214, 28, w, 600); schrift(g, 'NF-Verst.', 1186, 336, 28, w, 600); schrift(g, '4 Ω', 1236, 446, 30, w, 600); schrift(g, 'Verstärkung', 392, 584, 28, w, 600);
    g.lineWidth = 6; linie(g, [420, 200], [505, 200]); g.lineWidth = 7; linie(g, [505, 118], [505, 282], [640, 200], [505, 118]); linie(g, [640, 200], [725, 200]); linie(g, [725, 118], [725, 282], [860, 200], [725, 118]); linie(g, [860, 200], [980, 200]); g.lineWidth = 5; erde(g, 1186, 304); erde(g, 1184, 526); erde(g, 1180, 770); linie(g, [1172, 780], [1188, 780]); linie(g, [1176, 789], [1184, 789]);
    g.lineWidth = 4; for (let i = 0; i <= 18; i++) { const a = -2.32 + i * .254, r = i % 2 ? 96 : 104; linie(g, [357 + sin(a) * 84, 461 - cos(a) * 84], [357 + sin(a) * r, 461 - cos(a) * r]); if (!(i % 2)) schrift(g, i === 18 ? '1' : '0.' + (1 + i / 2), 357 + sin(a) * 128, 461 - cos(a) * 124, 22, w, 600); }
    ['10¹', '10²', '10³', '10⁴'].forEach((t, i) => schrift(g, t, 272 + i * 73, 648, 28, w, 600));
    schrift(g, 'Übersteuerung', 958, 500, 28, w, 600); schrift(g, 'Mess-   NF-   Tiefen- Höhen-', 966, 612, 26, w, 600); schrift(g, 'Verstärker    Anhebung', 960, 636, 26, w, 600);
    g.beginPath(); g.arc(668, 696, 9, 0, 7); g.fill(); g.lineWidth = 4; g.strokeRect(136, 588, 12, 128); g.setLineDash([9, 7]); linie(g, [142, 588], [142, 700]); g.setLineDash([]); linie(g, [104, 712], [104, 786], [140, 786]); erde(g, 152, 822); schrift(g, 'U Fotozelle', 142, 846, 25, w, 600);
  }, { roughness: .42, metalness: .1 }),
  mwPappe: { color: '#cdbb95', roughness: .85 }, mwTelefunken: flaeche(256, 256, '#cbb78f', g => { g.save(); g.translate(128, 128); g.rotate(PI / 4); g.strokeStyle = '#2d2a24'; g.lineWidth = 10; g.strokeRect(-72, -72, 144, 144); g.restore(); schrift(g, 'TELE', 128, 100, 40, '#2d2a24', 800); schrift(g, 'FUNKEN', 128, 142, 36, '#2d2a24', 800); }, { roughness: .85 }),
  mwStyropor: flaeche(512, 128, '#f3eee0', (g, b, h) => hammerschlag(g, b, h, 900, 6, .03), { roughness: .95 }),
});
const eckschraube = (s, x, y, z, w = .6) => { s.zyl('hfSchraube', .0036, .002, x, y, z + .001, { ...tief, n: 18 }); for (const d of [0, flach]) s.kasten('schwarz', .0042, .0008, .0004, x, y, z + .0021, 0, 0, w + d); };
// Schwarzer Zeigerknopf mit schräg abgesetztem Griffsteg und weißer Marke
const zeigerknopf = (s, x, y, z, w = 0, r = .0115) => lage(s, [x, y, z], [0, 0, w], q => { drehteil(q, 'hfKnopf', [[0, 0], [r, 0], [r, .006], [r * .93, .008], [r * .9, .015], [0, .0155]], 0, 0, 0, flach, 0, 0, 34); q.dazu('hfKnopf', rundkasten(r * .95, r * 1.75, .008, .002, 5), 0, 0, .0185).kasten('papier', .0011, r * .75, .0005, 0, r * .45, .0228); });
const gehaeuse = (s, b, h, t, front, y = .009) => { // Blechkasten mit runden Kanten, Frontplatte, Ecksschrauben und Lochblech an den Seiten
  s.dazu('hfGehaeuse', rundkasten(b, h, t, .006), 0, y + h / 2, 0); bild(s, front, b - .007, h - .007, 0, y + h / 2, t / 2 + .0006);
  for (const v of seiten) { for (const u of seiten) { eckschraube(s, v * (b / 2 - .0105), y + h / 2 + u * (h / 2 - .0105), t / 2 + .0006, v + u); s.zyl('schwarz', .008, y, v * (b / 2 - .02), y / 2, u * (t / 2 - .02), { n: 18 }); } s.dazu('hfLochblech', new THREE.PlaneGeometry(t * .62, h * .36), v * (b / 2 + .0005), y + h * .68, 0, 0, v * flach, 0); }
};
M('hfnetz', s => {
  const b = .166, h = .166, t = .178, y = .009, z = t / 2; gehaeuse(s, b, h, t, 'hfNetzfront'); const X = u => (u / 900 - .5) * (b - .007), Y = v => y + h / 2 + (.5 - v / 900) * (h - .007);
  ring(s, 'hfSchraube', .0062, .0013, X(178), Y(196), z + .0012); s.zyl('schwarz', .0052, .004, X(178), Y(196), z + .0022, { ...tief, n: 20 }).zyl('schwarz', .0021, .013, X(178), Y(190), z + .008, { rx: flach + .5, n: 12 });
  s.dazu('anthrazit', rundkasten(.0128, .0128, .004, .0012, 3), X(290), Y(188), z + .001).dazu('hfTasterot', rundkasten(.0104, .0104, .004, .001, 3), X(290), Y(188), z + .003);
  zeigerknopf(s, X(272), Y(420), z, .75); zeigerknopf(s, X(640), Y(420), z, .75);
  for (const x of [-.0465, -.0255, .026, .047]) { ring(s, 'schwarz', .0052, .0011, x, .047, z + .0014); buchse(s, 'schwarz', x, .047, z); }
  for (const x of [-.0062, .0097]) { ring(s, 'schwarz', .0048, .001, x, .0337, z + .0014); buchse(s, 'schwarz', x, .0337, z); } // Heizspannung 6,3 V~
  s.rohr('schwarz', [[-.03, .06, -z], [-.03, .062, -z - .012], [-.05, .03, -z - .016], [-.09, .008, -z + .01], [-.1, .005, .02]], .0032, 26, 9);
});
M('hfquelle', s => {
  const b = .17, h = .18, t = .20, y = .009, z = t / 2; gehaeuse(s, b, h, t, 'hfGeneratorfront'); const X = u => (u / 1000 - .5) * (b - .007), Y = v => y + h / 2 + (.5 - v / 1060) * (h - .007);
  for (const u of [198, 812]) lage(s, [X(u), Y(190), z], [0, 0, 0], q => { drehteil(q, 'hfWeiss', [[.003, .001], [.0108, 0], [.0112, .003], [.0098, .0045], [.0098, .007], [.0082, .0085], [.0052, .0085], [.003, .006], [.003, -.004]], 0, 0, 0, flach, 0, 0, 40); q.zyl('messing', .0031, .004, 0, 0, .0005, { ...tief, n: 16 }).zyl('schwarz', .0021, .0002, 0, 0, .0027, { ...tief, n: 14 }); }); // Isolatorbuchsen
  zeigerknopf(s, X(506), Y(420), z, -.55, .0135);
  for (const [u, m] of [[156, 'schwarz'], [240, 'schwarz'], [505, 'schwarz'], [770, 'schwarz'], [854, 'rot']]) buchse(s, m, X(u), Y(915), z);
});
M('mwquelle6', s => {
  const b = .215, h = .2, t = .16, y = .008, z = t / 2, X = u => (u / 1000 - .5) * (b - .006), Y = v => y + h / 2 + (.5 - v / 930) * (h - .006);
  s.dazu('mwGehaeuse', rundkasten(b, h, t - .006, .005), 0, y + h / 2, -.005).dazu('mwGrau', rundkasten(b - .001, h - .001, .008, .003), 0, y + h / 2, z - .0042); bild(s, 'mwNetzfront', b - .006, h - .006, 0, y + h / 2, z + .0003);
  for (const v of seiten) for (const u of seiten) s.kasten('schwarz', .024, y, .016, v * .08, y / 2, u * .055); for (const i of reihe(19)) s.kasten('schwarz', .003, .001, .1, (i - 9) * .0088, y + h, -.005);
  for (const [i, u] of [212, 328].entries()) { ring(s, 'anthrazit', .0112, .0007, X(u), Y(336), z + .0005); s.zyl('mwGrau', .0098, i ? .005 : .0085, X(u), Y(336), z + (i ? .0025 : .004), { ...tief, n: 30 }); }
  s.zyl('mwGrau', .0135, .012, X(800), Y(320), z + .006, { ...tief, n: 36, r2: .0125 }).zyl('hfSchraube', .0105, .001, X(800), Y(320), z + .0122, { ...tief, n: 30 }).kasten('schwarz', .0012, .009, .0006, X(800) - .004, Y(320) + .005, z + .0128, 0, 0, .65);
  for (const v of [770, 842]) { s.zyl('schwarz', .0068, .003, X(162), Y(v), z + .0014, { ...tief, n: 24 }).zyl('anthrazit', .0024, .0032, X(162), Y(v), z + .0015, { ...tief, n: 12 }); } // ext. Modulation
  s.zyl('schwarz', .0034, .002, X(560), Y(800), z + .001, { ...tief, n: 16 }).dazu('schwarz', rundkasten(.021, .013, .005, .002, 4), X(430), Y(800), z + .0015).kasten('labgruen', .0085, .0085, .002, X(430) - .0045, Y(800), z + .0046, 0, .12, 0).kasten('anthrazit', .0085, .0085, .002, X(430) + .0045, Y(800), z + .0043, 0, .12, 0); // Netzschalter
  ring(s, 'schwarz', .0118, .0022, X(812), Y(776), z + .002); s.zyl('anthrazit', .0112, .002, X(812), Y(776), z + .001, { ...tief, n: 34 }); for (const i of reihe(5)) { const a = -.6 + i * 1.05; s.zyl('schwarz', .0014, .001, X(812) + sin(a) * .0066, Y(776) + cos(a) * .0066, z + .0022, { ...tief, n: 10 }); }
});
M('mvgeraet', s => {
  const b = .325, h = .215, t = .172, y = .014, z = t / 2 + .002, X = u => (u / 1310 - .5) * .304, Y = v => y + h / 2 + (.5 - v / 870) * .199;
  s.dazu('mwHammer', rundkasten(b, h, t, .013), 0, y + h / 2, 0).kasten('schwarz', .308, .203, .001, 0, y + h / 2, z - .002); bild(s, 'mwMessfront', .304, .199, 0, y + h / 2, z - .0012);
  for (const v of seiten) for (const u of seiten) { eckschraube(s, v * .144, y + h / 2 + u * .0915, z - .0012, v * .7 + u); s.zyl('schwarz', .011, y + .003, v * .135, y / 2, u * .062, { n: 22, r2: .0125 }); }
  s.rohr('schwarz', [[-.05, y + h - .002, 0], [-.046, y + h + .007, 0], [0, y + h + .009, 0], [.046, y + h + .007, 0], [.05, y + h - .002, 0]], .0045, 22, 10);
  const bnc = (x, yy, r = .0068) => { s.zyl('hfSchraube', r * 1.25, .002, x, yy, z + .0005, { ...tief, n: 26 }).zyl('chrom', r, .012, x, yy, z + .006, { ...tief, n: 26 }).zyl('schwarz', r * .7, .0124, x, yy, z + .006, { ...tief, n: 20 }).zyl('messing', .0012, .0126, x, yy, z + .006, { ...tief, n: 8 }); }; bnc(X(340), Y(186), .0062); bnc(X(1040), Y(196), .0078); bnc(X(1168), Y(200), .0062);
  for (const [u, v] of [[1180, 412], [1180, 488], [1175, 732]]) buchse(s, 'schwarz', X(u), Y(v), z - .001);
  s.zyl('schwarz', .0175, .006, X(357), Y(461), z + .003, { ...tief, n: 12 }).zyl('schwarz', .0145, .014, X(357), Y(461), z + .01, { ...tief, n: 40, r2: .0135 }).zyl('anthrazit', .0055, .0144, X(357), Y(461), z + .01, { ...tief, n: 20 }).kasten('papier', .001, .007, .0005, X(357) - .0085, Y(461) + .0085, z + .0066, 0, 0, .75);
  for (const [n, u0, d] of [[4, 272, 73], [4, 852, 72]]) for (const i of reihe(n)) { s.kasten('schwarz', .0158, .0105, .003, X(u0 + i * d), Y(692), z + .0004); s.dazu('mwTaste', rundkasten(.0152, .0096, i === (u0 < 300 ? 1 : 0) ? .005 : .0085, .001, 3), X(u0 + i * d), Y(692), z + .003); }
  s.kasten('mwTaste', .0182, .0182, .002, X(668), Y(606), z).kasten('mwLampe', .0158, .0158, .003, X(668), Y(606), z + .0006); ring(s, 'chrom', .0055, .0016, X(668), Y(752), z + .001); s.zyl('chrom', .0022, .016, X(668), Y(742), z + .008, { rx: flach - .5, n: 14 });
  s.zyl('mwLampe', .0028, .003, X(958), Y(546), z, { ...tief, n: 16 }); s.dazu('mwTaste', rundkasten(.007, .021, .01, .002, 4), X(146), Y(752), z + .004).zyl('mwKabelweiss', .003, .008, X(146), Y(752) - .012, z + .006, { n: 12 }); // Stecker der Fotozelle
});

// Glockenfuß aus Hammerschlag mit Flügelschraube, darauf der verchromte Stiel
function glockenfuss(s, h) {
  drehteil(s, 'mwFuss', [[0, .002], [.0335, .002], [.035, .005], [.0345, .012], [.0305, .034], [.027, .05], [.0235, .056], [.0205, .058], [.0085, .058], [.0075, .055]], 0, 0, 0, 0, 0, 0, 48);
  s.zyl('chrom', .0048, h - .02, 0, (h + .02) / 2, 0, { n: 22 }).zyl('metall', .0025, .02, 0, .042, .034, { ...tief, n: 12 }).zyl('schwarz', .0045, .008, 0, .042, .044, { ...tief, n: 16 }).dazu('schwarz', rundkasten(.007, .022, .008, .002, 4), 0, .042, .051);
}
// Pyramide aus vier Blechen: vom Hohlleiter (halbe Höhe a0, halbe Tiefe b0) bei x0 bis zur Öffnung (a1, b1) bei x1
function trichter(s, x0, x1, a0, b0, a1, b1, d = .0012) {
  for (const v of seiten) for (const deck of [true, false]) { const g = new THREE.BoxGeometry(1, 1, 1, 6), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getX(j) + .5, a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t; p.setXYZ(j, x0 + (x1 - x0) * t, deck ? v * a + p.getY(j) * d : p.getY(j) * 2 * a, deck ? p.getZ(j) * 2 * b : v * b + p.getZ(j) * d); } g.computeVertexNormals(); s.dazu('mwSand', g, 0, .165, 0); }
}
const stielkopf = s => s.zyl('mwSand', .0068, .016, 0, .143, 0, { n: 24 }).zyl('mwRost', .0072, .004, 0, .1515, 0, { n: 6 });
export function empfangshorn(s) { // Richtempfänger: Horn, langer Hohlleiter, Detektor in der Achse
  glockenfuss(s, .15); stielkopf(s); trichter(s, .036, .118, .0115, .0135, .034, .042); s.dazu('mwSand', rundkasten(.13, .023, .027, .001), -.029, .165, 0).kasten('mwSand', .004, .026, .031, .036, .165, 0);
  for (const v of seiten) bild(s, 'mwNummer', .058, .0175, -.02, .165, v * .0137, 0, v < 0 ? PI : 0); s.zyl('chrom', .0066, .02, -.102, .165, 0, { ...quer, n: 24 }).zyl('chrom', .0076, .006, -.117, .165, 0, { ...quer, n: 24 }).zyl('chrom', .0062, .022, -.13, .165, 0, { ...quer, n: 24 }).zyl('schwarz', .0035, .0222, -.1302, .165, 0, { ...quer, n: 14 });
}
export function sendehorn(s, kabel = false) { // Sender: auf dem Hohlleiter sitzt das Reflexklystron, die weiße Zuleitung kommt von hinten
  glockenfuss(s, .15); stielkopf(s); trichter(s, .036, .118, .0095, .0135, .034, .042);
  s.dazu('mwSand', rundkasten(.078, .0115, .03, .001), -.003, .1595, 0).dazu('mwSand', rundkasten(.064, .019, .034, .0015), -.014, .1735, 0).kasten('mwSand', .004, .022, .031, .036, .165, 0); for (const v of seiten) bild(s, 'mwNummer', .05, .015, -.016, .1735, v * .0173, 0, v < 0 ? PI : 0);
  s.zyl('schwarz', .0175, .007, -.014, .186, 0, { n: 36 }); for (const v of seiten) for (const u of seiten) s.zyl('hfSchraube', .002, .003, -.014 + v * .021, .184, u * .012, { n: 12 });
  drehteil(s, 'alu', [[0, 0], [.0165, 0], [.0165, .005], [.0148, .0065], [.0142, .03], [.0156, .031], [.0156, .034], [.0138, .036], [.0132, .046], [.0112, .049], [0, .049]], -.014, .1895, 0, 0, 0, 0, 44); for (const y of [.197, .2015]) ring(s, 'metall', .015, .0008, -.014, y, 0, flach);
  s.zyl('schwarz', .0104, .019, -.014, .2475, 0, { n: 32 }).zyl('schwarz', .0112, .003, -.014, .2415, 0, { n: 32 });
  for (const v of seiten) s.kasten('metall', .0025, .034, .008, -.014 + v * .0178, .213, 0).zyl('hfSchraube', .0022, .004, -.014 + v * .0196, .226, 0, { ...quer, n: 12 });
  s.zyl('metall', .003, .012, -.036, .226, .002, { ...quer, n: 14 }).zyl('schwarz', .0076, .011, -.043, .226, .002, { ...quer, n: 14 }).zyl('schwarz', .0064, .004, -.0505, .226, .002, { ...quer, n: 22 }); // Abstimmknopf
  s.rohr('mwGelb', [[-.008, .243, .009], [-.004, .234, .0165], [-.0045, .21, .0172], [-.002, .192, .018], [.002, .184, .016]], .0011, 18, 7);
  s.zyl('hfSchraube', .0062, .006, -.049, .1735, 0, { ...quer, n: 6 }).zyl('chrom', .0068, .014, -.058, .1735, 0, { ...quer, n: 24 });
  if (kabel) { s.rohr('mwKabelweiss', [[-.064, .1735, 0], [-.088, .17, .01], [-.106, .13, .022], [-.098, .094, .034], [-.062, .08, .045], [-.02, .097, .052], [.02, .088, .054], [.058, .073, .05], [.083, .084, .044], [.078, .118, .05], [.1, .148, .058], [.078, .156, .066], [.058, .142, .062], [.04, .112, .058], [-.004, .092, .062], [-.03, .05, .068], [-.05, .022, .07], [-.074, .008, .072]], .0036, 90, 10); s.zyl('schwarz', .0098, .024, -.085, .0105, .074, { rx: 0, rz: flach, ry: .35, n: 24 }).zyl('chrom', .0052, .034, -.112, .0095, .083, { rz: flach, ry: .35, n: 20 }); }
}
export function empfangsdipol(s) { // kleine Antenne am abgeschirmten Kabel in einer Muffe
  glockenfuss(s, .176); s.dazu('metall', rundkasten(.02, .022, .02, .002), 0, .165, 0).zyl('schwarz', .005, .012, 0, .165, .016, { ...tief, n: 16 }).zyl('chrom', .0056, .086, -.028, .165, 0, { ...quer, n: 22 }).zyl('hfWeiss', .0045, .006, .017, .165, 0, { ...quer, n: 18 }).zyl('messing', .0009, .0145, .0208, .165, 0, { n: 8 }).zyl('schwarz', .0052, .012, -.076, .165, 0, { ...quer, n: 18 });
}
M('mwhorn', empfangshorn); M('mwsender', s => sendehorn(s, true));
// Steckplatte mit neun schwarzen Metallstäben, helle Kappen oben (Foto 120422, links)
M('mwstaebe', s => {
  s.dazu('mwGrau', rundkasten(.062, .052, .058, .003), 0, .026, 0).kasten('schwarz', .014, .02, .02, .018, .044, -.032).zyl('chrom', .0055, .09, 0, .078, 0, { n: 22 }).dazu('mwGrau', rundkasten(.165, .016, .11, .002), 0, .118, 0);
  for (const [x, z] of [[-.058, .03], [-.028, .026], [-.004, .022], [.014, .024], [.034, .026], [-.016, -.012], [.002, -.016], [.022, -.014], [.058, -.01]]) s.zyl('schwarz', .0021, .118, x, .184, z, { n: 12 }).zyl('hfWeiss', .0023, .011, x, .2475, z, { n: 12 });
});
// Drei Lagen Styropor mit den Proben, darauf Pappe und die geschwärzte Platte
M('mwkiste', s => {
  for (const i of reihe(3)) s.dazu('mwStyropor', rundkasten(.4 - i * .004, .0435, .25, .004), i * .002 - .002, .022 + i * .0442, (i % 2) * .003);
  s.kasten('mwPappe', .24, .002, .2, -.075, .1335, .012, 0, .12, 0).kasten('schwarz', .15, .003, .2, .115, .134, .004, 0, -.06, 0); s.rohr('hfSchraube', [[.17, .137, .05], [.196, .139, .056], [.2, .139, .04]], .0016, 10, 7);
});
M('mwdrahtliegt', s => { // Drahtgitter im Holzrahmen, flach abgelegt, darauf ein aufgerolltes Koaxkabel
  for (const v of seiten) s.kasten('leiste', .222, .014, .022, 0, .007, v * .1).kasten('leiste', .022, .014, .18, v * .1, .007, 0); for (const i of reihe(27)) s.zyl('chrom', .0007, .186, (i - 13) * .0068, .008, 0, { ...tief, n: 6 });
  for (const i of reihe(3)) ring(s, 'schwarz', .066 + i * .0035, .0022, .01 + i * .003, .0165 + i * .002, .004, flach, 0, 0); s.zyl('chrom', .0045, .02, .008, .02, .072, { rz: flach, n: 16 }).zyl('chrom', .0045, .018, .07, .019, -.034, { ...tief, n: 16 });
});
M('mwkarton', s => { s.kasten('mwPappe', .056, .052, .14, 0, .026, 0); bild(s, 'mwTelefunken', .05, .05, 0, .026, .0703); s.kasten('mwPappe', .058, .0015, .05, 0, .053, .046, -.06, 0, 0); });
