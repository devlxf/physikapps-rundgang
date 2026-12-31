// Wasserwellenkanal: steht oben auf dem Hängeschrank in A315, daneben seine zwei
// Böcke. „Aufbauen“ holt ihn herunter und schraubt ihn darauf fest, dann steht er
// frei im Raum und lässt sich schieben wie ein Rolltisch. Er wird mit Wasser
// gefüllt und mit Fluorescein neongelb gefärbt; ein Motor taucht zwei Keile ein.
// Gerechnet wird in wellenphysik.js, das Bedienfeld steht in wellenplatz.js.
// Gerät: 3B Scientific 1000807, Maße nach dessen Anleitung.
import * as THREE from 'three';
import { Sammler, gruppe, gruppen } from './bau.js';
import { bodenkabel } from './bodenkabel.js';
import { mat, texturMat, neueMaterialien, leinwand, lichtBei } from './material.js';
import { WK, Wasser, bahnen, frequenzBei } from './wellenphysik.js';
import { moebel, neuesMoebel, setze, frei, schatten, beiFahrt, greife, schiebt } from './beweglich.js';
import { strahler } from './strahler.js';
import { raumBei } from './plan.js';

const PI = Math.PI, BODEN = .786, DT = 1 / 120, HOCH = new THREE.Vector3(0, 1, 0), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), sanft = t => t * t * (3 - 2 * t), naeher = (ist, soll, d) => Math.abs(soll - ist) <= d ? soll : ist + Math.sign(soll - ist) * d;
const zahl = (x, n) => x.toFixed(n).replace('.', ',');
const skala = um => leinwand(4096, 60, (g, b, h) => { g.fillStyle = 'rgba(250,250,246,.94)'; g.fillRect(0, 0, b, h); g.fillStyle = '#16181b'; g.font = '600 26px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 144; i++) { const x = (um ? 144 - i : i) / 144 * b, l = i % 10 ? i % 5 ? 14 : 22 : 30; g.fillRect(x - 1.5, 0, i % 5 ? 2 : 3.4, l); if (i % 10 === 0 && i > 0 && i < 144) g.fillText(i, x, 45); } });
neueMaterialien({
  kanalweiss: { color: '#e4e6e8', roughness: .4 }, kanalrot: { color: '#d62828', roughness: .32 }, kanaldunkel: { color: '#a51c1c', roughness: .4 }, vliesrahmen: { color: '#9c4a34', roughness: .5 }, vlies: { color: '#e6e9ec', roughness: 1, transparent: true, opacity: .9, side: THREE.DoubleSide }, absorber: { color: '#49617c', roughness: 1 },
  kanalglas: { color: '#dcecf0', roughness: .04, transparent: true, opacity: .13, depthWrite: false, spiegelstaerke: 1.1 }, kanalskala: { map: () => skala(false), roughness: .5, transparent: true }, kanalskala2: { map: () => skala(true), roughness: .5, transparent: true },
  schwimmer0: { color: '#ff6e40', roughness: .35 }, schwimmer1: { color: '#c93bea', roughness: .35 }, marke0: { color: '#e02a20', roughness: .4, emissive: '#e02a20', emissiveIntensity: .25 }, marke1: { color: '#1f6fe0', roughness: .4, emissive: '#1f6fe0', emissiveIntensity: .25 },
});
const KLAR = [.72, .87, .9], NEON = [.8, 1, .03];

// ---------------------------------------------------------------- Wasserkörper: Oberfläche, Seiten, heller Rand am Glas
class Wasserkoerper {
  constructor() {
    const D = .0702, S = .0031, B = [[bahnen.vorn, S, D], [bahnen.hinten, -D, -S], [bahnen.haupt, -D, D]]; this.B = B; let n = 0; for (const [l] of B) n += l.length * 8; n += 8;
    this.p = new Float32Array(n * 3); this.nr = new Float32Array(n * 3); this.f = new Float32Array(n * 4); const teile = { hinten: [], enden: [], oben: [], vorn: [], randV: [], randH: [] }; let o = 0;
    this.lage = B.map(([l]) => { const a = o, m = l.length; o += m * 8; const band = (z, u, v, um) => { for (let i = 0; i < m - 1; i++) { const p = a + u * m + i, q = a + v * m + i; um ? z.push(p, q, p + 1, p + 1, q, q + 1) : z.push(p, p + 1, q, p + 1, q + 1, q); } }; band(teile.oben, 0, 1, true); band(teile.hinten, 4, 5, true); band(teile.vorn, 2, 3, false); band(teile.randV, 2, 6, true); band(teile.randH, 4, 7, true); return a; }); // Reihen: oben vorn/hinten, Seite vorn oben/unten, Seite hinten oben/unten, Ränder
    this.end = o; teile.enden.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 4, o + 6, o + 5, o + 5, o + 6, o + 7); const { hinten: h, enden: e, oben: t, vorn: v, randV, randH } = teile;
    this.index = [[...h, ...e, ...t, ...v, ...randV], [...v, ...e, ...t, ...h, ...randH]].map(l => new THREE.BufferAttribute(new Uint16Array(l), 1));   // was zuletzt gezeichnet wird, liegt vorn: je nach Blickseite
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nr, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.f, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(this.index[0]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .1, 0), .9);
    this.netz = new THREE.Mesh(g); this.netz.renderOrder = 2;
  }
  stelle(M, eta, h, farbe) { // farbe(x): 0 = klar, 1 = neongelb
    const { p, nr, f } = this, setz = (i, x, y, z, a, b, c, k, hell, deck) => { p[3 * i] = x - .72; p[3 * i + 1] = y; p[3 * i + 2] = z; nr[3 * i] = a; nr[3 * i + 1] = b; nr[3 * i + 2] = c; for (let q = 0; q < 3; q++) f[4 * i + q] = (KLAR[q] + (NEON[q] - KLAR[q]) * k) * hell + (hell > 1 ? .12 : 0); f[4 * i + 3] = deck; };
    this.B.forEach(([l, z0, z1], b) => { const a = this.lage[b], m = l.length; for (let i = 0; i < m; i++) {
      const x = M.x[l[i]], y = h + eta[l[i]], s = (eta[l[Math.min(m - 1, i + 1)]] - eta[l[Math.max(0, i - 1)]]) / (M.x[l[Math.min(m - 1, i + 1)]] - M.x[l[Math.max(0, i - 1)]]) * 1.4, r = Math.hypot(s, 1), k = farbe(x), o = .3 + .58 * k, u = .16 + .66 * k;
      setz(a + i, x, y, z1, -s / r, 1 / r, 0, k, 1, o); setz(a + m + i, x, y, z0, -s / r, 1 / r, 0, k, 1, o); setz(a + 2 * m + i, x, y, z1, 0, 0, 1, k, 1, u); setz(a + 3 * m + i, x, 0, z1, 0, 0, 1, k, .8, u); setz(a + 4 * m + i, x, y, z0, 0, 0, -1, k, 1, u); setz(a + 5 * m + i, x, 0, z0, 0, 0, -1, k, .8, u); setz(a + 6 * m + i, x, y - .0028, z1 + .0003, 0, 0, 1, k, 1, u); setz(a + 7 * m + i, x, y - .0028, z0 - .0003, 0, 0, -1, k, 1, u);
    } });
    const e = this.end, H = bahnen.haupt, L = eta[H.at(-1)] + h, A = eta[bahnen.vorn[0]] + h; [[0, A, .07], [0, 0, .07], [0, A, -.07], [0, 0, -.07], [1.44, L, .07], [1.44, 0, .07], [1.44, L, -.07], [1.44, 0, -.07]].forEach(([x, y, z], i) => setz(e + i, x, y, z, i < 4 ? -1 : 1, 0, 0, farbe(x), 1, .16 + .66 * farbe(x)));
    for (const n of ['position', 'normal', 'color']) this.g.attributes[n].needsUpdate = true;
  }
}
const wassermat = {}; // je Raum ein eigenes: das Licht hängt am Raum. Fluorescein leuchtet umso heller, je mehr Licht darauf fällt
const wasserMat = raum => wassermat[raum] ||= (() => {
  const m = texturMat(null, raum, { color: '#ffffff', roughness: .07, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, emissive: '#a8ff0a', emissiveIntensity: .3, envMapIntensity: .32 }), alt = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = s => { alt(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= clamp( vColor.r - vColor.b, 0., 1. );'); }; m.customProgramCacheKey = () => key() + 'fluor'; return m;
})();

// ---------------------------------------------------------------- Teile
function baueKanal(raum) {
  const s = new Sammler(raum), g = new THREE.Group(), L = WK.laenge; s.ort(-.72, 0, 0);
  s.kasten('kanalweiss', 1.54, .03, .17, .7, -.021, 0).kasten('schwarz', .015, .034, .174, -.0775, -.021, 0).kasten('schwarz', .015, .034, .174, 1.4775, -.021, 0).kasten('hellgrau', 1.452, .006, .152, L / 2, -.003, 0); for (let x = .12; x < L; x += .24) for (const v of [-1, 1]) s.zyl('grau', .0045, .001, x, -.021, v * .0852, { rx: PI / 2, n: 12 });
  for (const v of [-1, 1]) s.kasten('kanalglas', 1.452, .236, .006, L / 2, .112, v * .073).kasten('glasrand', 1.452, .0016, .006, L / 2, .2308, v * .073); for (const x of [-.003, L + .003]) s.kasten('kanalglas', .006, .236, .14, x, .112, 0).kasten('glasrand', .006, .0016, .14, x, .2308, 0); s.kasten('kanalglas', .3, .228, .005, .15, .114, 0).kasten('glasrand', .3, .0014, .005, .15, .2288, 0);
  s.dazu('kanalskala', new THREE.PlaneGeometry(L, .021), L / 2, .2165, .0764).dazu('kanalskala2', new THREE.PlaneGeometry(L, .021), L / 2, .2165, -.0764, 0, PI, 0);
  // Ständer mit Lager und Motor
  s.kasten('kanaldunkel', .066, .012, .1, -.045, 0, 0).kasten('kanalrot', .03, .39, .036, -.037, .2, 0).kasten('kanalrot', .134, .02, .032, .015, .385, 0).kasten('kanalrot', .03, .02, .2, .062, .385, 0); for (const v of [-1, 1]) s.kasten('kanalrot', .024, .063, .01, .062, .3435, v * .094);
  s.zyl('metall', .004, .22, .062, .33, 0, { rx: PI / 2, n: 14 }).kasten('kanaldunkel', .048, .052, .036, .062, .33, -.118).zyl('kanalrot', .022, .09, .062, .33, -.181, { rx: PI / 2, n: 32 }).zyl('kanaldunkel', .0215, .004, .062, .33, -.228, { rx: PI / 2, n: 32 }); s.fertig(g);
  const teil = (baue, ziel = g) => { const q = new Sammler(raum), G = new THREE.Group(); baue(q); q.fertig(G); ziel.add(G); return G; }, teile = { g };
  // Keile an ihren Schubstangen, darüber die Exzenterscheiben
  const keil = new THREE.Shape([[WK.keilX0, 0], [WK.keilX0 + WK.keilL, WK.keilH], [WK.keilX0, WK.keilH]].map(p => new THREE.Vector2(...p)));
  teile.keile = [1, -1].map(v => { const z = v * WK.zTeil, k = teil(q => q.dazu('kanalrot', new THREE.ExtrudeGeometry(keil, { depth: WK.keilB, bevelEnabled: false }), -.72, 0, z - WK.keilB / 2).kasten('kanaldunkel', .016, .012, .008, WK.xWelle - .72, WK.keilH + .006, z + .012)), stab = teil(q => q.kasten('metall', .006, WK.stange, .003, 0, WK.stange / 2, 0)), rad = teil(q => { q.zyl('schwarz', .02, .014, 0, 0, 0, { rx: PI / 2, n: 32 }).zyl('metall', .003, .012, WK.exzenter, 0, .011, { rx: PI / 2, n: 12 }); for (const d of [-1, 1]) q.kasten('weiss', .016, .0026, .0006, .008, 0, d * .0073); }); rad.position.set(WK.xWelle - .72, WK.yWelle, z); return { k, stab, rad, z }; });
  // Vlies-Rahmen in den Teilkanälen, schräger Absorber am Ende
  teile.vlies = teil(q => { for (const v of [-1, 1]) { const z = v * WK.zTeil, x = WK.xVlies - .72, b = .063; q.kasten('vlies', .005, .225, b - .012, x, .12, z); for (const e of [-1, 1]) q.kasten('vliesrahmen', .012, .24, .006, x, .122, z + e * (b / 2 - .003)); for (const y of [.005, .239]) q.kasten('vliesrahmen', .012, .006, b, x, y, z); } });
  teile.ende = teil(q => { const f = new THREE.Shape([[.7, .222], [.35, .008], [.37, .002], [.72, .21]].map(p => new THREE.Vector2(...p))); q.dazu('absorber', new THREE.ExtrudeGeometry(f, { depth: .13, bevelEnabled: false }), 0, 0, -.065); for (const v of [-1, 1]) q.rohr('metall', [[.35, .011, v * .066], [.7, .225, v * .066]], .002, 6, false); });
  teile.schwimmer = [0, 1].map(i => teil(q => q.dazu('schwimmer' + i, new THREE.SphereGeometry(.011, 24, 16)).zyl('schwarz', .0012, .012, 0, .015, 0, { n: 6 })));
  teile.marken = [0, 1].map(i => { const G = teil(q => { const m = 'marke' + i; for (const v of [-1, 1]) q.kasten(m, .0016, .236, .0016, 0, .12, v * .0775).kasten(m, .009, .03, .003, 0, .252, v * .0775); q.kasten(m, .009, .006, .158, 0, .264, 0); }); return G; });
  teile.kabel = teil(q => q.rohr('schwarz', [[WK.xWelle - .72, .33, -.23], [WK.xWelle - .71, .28, -.26], [WK.xWelle - .7, .05, -.2], [-.6, -.06, -.13], [-.52, -.11, .02], [-.5, -.12, .14]], .003, 6)); g.traverse(n => { if (n.isMesh && /^(kanalglas|glasrand)/.test(n.name)) n.renderOrder = 3; }); return teile;
}
function baueBock(raum, steuern) { // Stahlrahmen mit Nutprofilen; die Füße klappen zum Verstauen ein
  const g = new THREE.Group(), s = new Sammler(raum), fuesse = []; for (const v of [-1, 1]) { s.kasten('hellgrau', .04, .7, .04, 0, .38, v * .34); for (const d of [-1, 1]) for (let i = 0; i < 13; i++) s.kasten('schwarz', .0012, .026, .007, d * .0203, .07 + i * .05, v * .34); const f = new Sammler(raum), F = new THREE.Group(); f.kasten('hellgrau', .34, .03, .04, 0, .017, 0); for (const d of [-1, 1]) f.zyl('schwarz', .014, .006, d * .15, .003, 0, { n: 16 }); f.fertig(F); F.userData.v = v; g.add(F); fuesse.push(F); }
  s.kasten('hellgrau', .042, .03, .72, 0, .735, 0).kasten('hellgrau', .03, .03, .64, 0, .2, 0); for (let i = -2; i <= 2; i++) s.zyl('schwarz', .011, .016, .028, .735, i * .15, { rz: PI / 2, n: 18 });
  let schirm = null; if (steuern) { // Netzgerät für den Motor, wird beim Aufbauen an den Bock gehängt
    const n = new Sammler(raum), G = new THREE.Group(); n.kasten('anthrazit', .2, .12, .07, 0, .655, .2).kasten('hellgrau', .03, .02, .06, 0, .72, .2); n.fertig(G); g.add(G); const c = document.createElement('canvas'); c.width = 512; c.height = 300; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; schirm = { c, t, n: new THREE.Mesh(new THREE.PlaneGeometry(.19, .111), new THREE.MeshBasicMaterial({ map: t })), text: '', G }; schirm.n.position.set(0, .655, .2355); G.add(schirm.n);
  } s.fertig(g); return { g, fuesse, schirm };
}

const klappe = (B, f) => { for (const F of B.fuesse) { F.rotation.y = (1 - f) * PI / 2; F.position.z = F.userData.v * (.34 - .17 * (1 - f)); } };

// ---------------------------------------------------------------- Der eine Wellenkanal
const HEIM = { raum: 'A315', kanal: [5.42, 2.156, 14.32, PI], boecke: [[5.81, 2.12, 14.5, PI / 2], [5.06, 2.12, 14.5, PI / 2]] }, BOCK_X = [-.48, .48];
class Kanal {
  steht = false; raum = HEIM.raum; h = 0; hSoll = 0; farbe = 0; farbig = false; vlies = 1; ende = 1; vliesSoll = 1; endeSoll = 1; U = 9.2; an = false; f = 0; w = 0; gegen = 0; gegenSoll = 0; zeit = 1; t = 0; schwimmer = 2; uhr = null; uhrAus = 0; marken = [.55, .85]; rest = 0; fahrt = null; spiel = null; eng = -1e9; reihen = []; haken = [];
  constructor(app) {
    this.app = app; this.K = baueKanal(this.raum); this.B = [baueBock(this.raum, true), baueBock(this.raum)]; this.stuecke = [this.K.g, this.B[0].g, this.B[1].g]; for (const g of this.stuecke) gruppe(app.welt, this.raum).add(g);
    this.fl = [.62, .8].map(x => ({ x, d: 0 })); const kiste = (ziel, b, h, t, x, y, z, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = a; ziel.add(m); return m; };
    // solange er oben liegt
    this.oben = { raeume: [HEIM.raum], reichweite: 3.4, kanal: this, text: () => performance.now() - this.eng < 2500 ? 'hier ist kein Platz für den Wellenkanal' : 'Wellenkanal herunterholen und aufbauen', tun: () => { if (!this.baueAuf(null, { danach: () => { if (app.steuerung.aktiv && app.steuerung.raum === this.raum) app.wellenplatz.oeffne(); } }) && !this.fahrt) this.eng = performance.now(); } }; kiste(gruppe(app.welt, HEIM.raum), 1.62, .5, .3, HEIM.kanal[0], 2.36, 14.35, this.oben);
    const T = this.T = neuesMoebel({ art: 'wellenkanal', raum: this.raum, x: 0, z: 0, dreh: 0, b: 1.62, t: .74 }, { name: 'Wellenkanal', hoch: 1.25, tempo: 1.1 }); moebel.splice(moebel.indexOf(T), 1); T.g.visible = false;
    T.flaechen = [{ rt: T, u: 0, v: 0, b: 1.55, t: .17, h0: .75, h1: 1.02 }, ...BOCK_X.map(u => ({ rt: T, u, v: 0, b: .34, t: .74, h0: 0, h1: .75 }))].map(k => ({ ...k, y0: k.h0, y1: k.h1 })); T.g.add(schatten(T)); gruppe(app.welt, this.raum).add(T.g);
    const a = o => ({ raeume: [], reichweite: 2.4, kanal: this, ...o }); T.aktion = a({ rollt: T, text: () => this.spiel ? 'Versuchsplatz öffnen' : 'Wellenkanal schieben', tun: () => this.spiel ? app.wellenplatz.oeffne() : greife(T) }); kiste(T.g, 1.6, .29, .2, 0, .89, 0, T.aktion); kiste(T.g, .16, .4, .4, -.72, 1.0, -.05, T.aktion); for (const u of BOCK_X) kiste(T.g, .1, .7, .7, u, .38, 0, T.aktion);
    this.knoepfe = [a({ text: () => 'Motorspannung verringern · ' + this.stand(), tun: () => this.stelleU(this.U - .2) }), a({ text: () => 'Motorspannung erhöhen · ' + this.stand(), tun: () => this.stelleU(this.U + .2) }), a({ text: () => 'Motor ' + (this.an ? 'ausschalten' : 'einschalten') + (this.h < .1 ? ' · es fehlt noch Wasser' : ''), tun: () => this.schalte() })]; this.knoepfe.forEach((k, i) => kiste(T.g, .06, .07, .05, BOCK_X[0] + (i - 1) * .063, .635, .235, k));
    this.kanne = this.baueKanne(); this.lege(HEIM.kanal, HEIM.boecke, 0); this.K.schwimmer.concat(this.K.marken, this.K.kabel).forEach(g => { g.visible = false; }); beiFahrt.push(t => { if (t === T && this.steht) this.folge(); }); this.zubehoer(); this.maleSchirm();
  }
  stand = () => `${zahl(this.U, 1)} V, ${zahl(frequenzBei(this.U), 2)} Hz`;
  get leer() { return this.h < .1; }
  baueKanne() { const s = new Sammler(this.raum), g = new THREE.Group(); s.zyl('acryl', .07, .2, 0, .1, 0, { r2: .076, offen: true, n: 32 }).zyl('acryl', .07, .003, 0, .002, 0, { n: 32 }).zyl('klarweiss', .068, .1, .0, .06, 0, { n: 32 }).rohr('acryl', [[-.075, .17, 0], [-.13, .16, 0], [-.13, .06, 0], [-.072, .04, 0]], .007, 8); s.fertig(g); g.visible = false; this.K.g.add(g); const w = this.strahl = new THREE.Mesh(new THREE.CylinderGeometry(.007, .004, 1, 12).translate(0, -.5, 0), mat('klarweiss', this.raum)); w.name = 'klarweiss'; w.visible = false; this.K.g.add(w); return g; }

  // ------------------------------------------------------------ Lage
  lege(k, b, f) { const setz = (g, [x, y, z, w]) => { g.position.set(x, y, z); g.quaternion.setFromAxisAngle(HOCH, w); }; setz(this.K.g, k); this.B.forEach((q, i) => { setz(q.g, b[i]); klappe(q, f); }); }
  lageBei(x, z, w) { const c = Math.cos(w), s = Math.sin(w); return [[x, BODEN, z, w], BOCK_X.map(u => [x + c * u, 0, z - s * u, w])]; }
  folge() { const T = this.T; if (T.raum !== this.raum) this.wechsle(T.raum); this.lege(...this.lageBei(T.x, T.z, T.w), 1); this.netzkabel(); for (const k of this.knoepfe) k.raeume.splice(0, 9, ...T.aktion.raeume); }
  wechsle(raum) { this.raum = raum; for (const g of this.stuecke) { gruppe(this.app.welt, raum).add(g); g.traverse(n => { if (n.isMesh && n.name) n.material = mat(n.name, raum); }); } if (this.W) this.W.netz.material = wasserMat(raum); }
  // Freier Platz in der Nähe der Person, möglichst mit Luft zum Herumgehen, Vorderseite zu ihr
  platz() {
    const luft = { ...this.T, b: 2.3, t: 1.8, stoss: [{ u: 0, v: 0, b: 2.3, t: 1.8, y0: 0, y1: 1.25 }] }, s = this.app.steuerung, w0 = Math.round(s.gier / (PI / 2)) * PI / 2; let best = null, fest = s.raum === 'A315' && [[5.95, 10.87], [3.7, 10.87], [5.05, 10.87]].find(([x, z]) => frei(this.T, x, z, 0) && (Math.abs(s.x - x) > 1.1 || Math.abs(s.z - z) > .62)); if (fest) return { x: fest[0], z: fest[1], w: 0 };
    for (const d of [1.5, 1.3, 1.75, 2.1, 2.5, 3, 3.6, 4.2]) for (let i = 0; i < 24; i++) for (const w of [w0, w0 + PI / 2]) { const a = s.gier + PI + i * PI / 12, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (raumBei(x, z) !== s.raum || !frei(this.T, x, z, w)) continue; const q = Math.min(i, 24 - i) * .16 + Math.abs(d - 1.5) + (w !== w0 ? .35 : 0) + (frei(luft, x, z, w) ? 0 : 1.6), c = Math.abs(Math.cos(w)) > .5; if (Math.max(Math.abs(s.x - x) - (c ? .81 : .37), Math.abs(s.z - z) - (c ? .37 : .81)) < .4) continue; if (!best || q < best.q) best = { q, x, z, w }; }
    return best;
  }
  baueAuf(ort = null, { sofort = false, danach } = {}) {
    if (this.steht || this.fahrt) return false; const o = ort || this.platz(); if (!o) return false; if (o.raum && o.raum !== this.raum) this.wechsle(o.raum); this.T.plan = { ...this.T.plan, raum: this.raum, x: o.x, z: o.z, dreh: o.w * 180 / PI }; this.oben.raeume.length = 0;
    const fertig = () => { this.steht = true; this.T.g.visible = true; this.T.egal = new Map(); if (!moebel.includes(this.T)) moebel.push(this.T); setze(this.T, o.x, o.z, o.w); this.zubehoer(); danach?.(); this.melde(); this.app.beiHand?.(); };
    if (sofort) { fertig(); return true; } this.fliege([HEIM.kanal, ...HEIM.boecke], ((k, b) => [k, ...b])(...this.lageBei(o.x, o.z, o.w)), 1, fertig); return true;
  }
  abbauen(sofort = false) {
    if (!this.steht || this.fahrt || (this.spiel && !sofort)) return false; if (schiebt === this.T) return false; this.app.wellenplatz?.schliesse(); this.steht = false; moebel.splice(moebel.indexOf(this.T), 1); this.T.g.visible = false; this.T.aktion.raeume.length = 0; for (const k of this.knoepfe) k.raeume.length = 0; const von = ((k, b) => [k, ...b])(...this.lageBei(this.T.x, this.T.z, this.T.w)); this.leere();
    const fertig = () => { if (this.raum !== HEIM.raum) this.wechsle(HEIM.raum); this.lege(HEIM.kanal, HEIM.boecke, 0); this.oben.raeume.push(HEIM.raum); this.zubehoer(); this.melde(); this.app.beiHand?.(); }; const anders = this.raum !== HEIM.raum; if (sofort || anders) fertig(); else this.fliege(von, [HEIM.kanal, ...HEIM.boecke], 0, fertig); return true;
  }
  merke() { return this.steht ? { raum: this.raum, x: this.T.x, z: this.T.z, w: this.T.w, voll: !this.leer, farbig: this.farbig, an: this.an, U: this.U } : null; }
  stelleHer(k) { if (!k || !this.baueAuf(k, { sofort: true })) return; this.U = k.U; if (k.voll) this.fuelle(true, true); if (k.farbig) this.faerbe(true); this.an = k.an; this.maleSchirm(); }
  leere() { this.an = false; this.f = 0; this.h = this.hSoll = 0; this.farbe = 0; this.farbig = false; this.zeit = 1; this.uhr = null; this.uhrAus = 0; this.wasser?.ruhe(); if (this.W) this.W.netz.visible = false; this.kanne.visible = this.strahl.visible = false; this.maleSchirm(); }
  netzkabel() { // vom Netzgerät am linken Bock hinunter und über den Boden zur Wandsteckdose
    const [x, , z, w] = [this.B[0].g.position.x, 0, this.B[0].g.position.z, this.T.w], c = Math.cos(w), s = Math.sin(w), W = (a, y, b) => [x + c * a + s * b, y, z - s * a + c * b]; this.leitung ??= bodenkabel(this.app);
    this.leitung(this.T.raum, this.steht ? [W(.07, .597, .19), W(.07, .56, .19), W(.08, .3, .2), W(.09, .04, .21), W(.12, .008, .28)] : null);
  }
  zubehoer() { this.netzkabel(); this.K.kabel.visible = this.B[0].schirm.G.visible = this.steht; this.K.marken.forEach(g => { g.visible = this.steht && !this.leer; }); this.bewege(0); }
  fliege(von, nach, auf, danach) { this.fahrt = { von, nach, auf, t: 0, danach }; this.app.unruhe(); }
  flug(dt) {
    const F = this.fahrt; F.t = Math.min(1, F.t + dt / 1.9); const zeiten = F.auf ? [[.35, 1], [0, .6], [.12, .72]] : [[0, .65], [.3, .9], [.4, 1]];
    this.stuecke.forEach((g, i) => { const [a, b] = zeiten[i], t = sanft(klemm((F.t - a) / (b - a), 0, 1)), [x, y, z, w] = F.von[i], [X, Y, Z, W] = F.nach[i], d = Math.atan2(Math.sin(W - w), Math.cos(W - w)), oben = sanft(klemm(F.auf ? t * 1.5 : 1 - (1 - t) * 1.5, 0, 1)), senk = sanft(klemm(F.auf ? t * 1.35 - .35 : t * 1.35, 0, 1)); g.position.set(x + (X - x) * oben, y + (Y - y) * senk + .12 * Math.sin(PI * t), z + (Z - z) * oben); g.quaternion.setFromAxisAngle(HOCH, w + d * t); if (i) klappe(this.B[i - 1], F.auf ? t : 1 - t); });
    if (F.t === 1) { this.fahrt = null; F.danach(); } return true;
  }

  // ------------------------------------------------------------ Bedienung
  melde() { for (const f of this.haken) f(); this.app.unruhe(); }
  bereite() { if (!this.wasser) { this.wasser = new Wasser(); this.W = new Wasserkoerper(); this.W.netz.material = wasserMat(this.raum); this.W.netz.visible = false; this.K.g.add(this.W.netz); } }
  fuelle(an = this.hSoll === 0, sofort = false) { if (!this.steht || (this.spiel && !sofort)) return; this.bereite(); this.hSoll = an ? WK.tiefe : 0; if (!an) this.an = false; if (sofort) { this.h = this.hSoll; this.wasser.setzeTiefe(Math.max(.02, this.h)); this.zubehoer(); } this.maleSchirm(); this.melde(); }
  faerbe(sofort = false) { if (!this.steht || this.leer || this.farbig) return; this.farbig = true; this.farbe = sofort ? 2 : 0; this.melde(); }
  stelleU(U) { if (this.spiel) return; this.U = Math.round(klemm(U, 0, WK.uMax) * 10) / 10; this.maleSchirm(); this.melde(); }
  schalte(an = !this.an) { if (an && this.leer) return; this.an = an; this.maleSchirm(); this.melde(); }
  setzeMarke(i, x) { this.marken[i] = klemm(Math.round(x * 200) / 200, .01, 1.43); this.bewege(0); this.melde(); }
  get abstand() { return Math.abs(this.marken[1] - this.marken[0]); }
  stoppuhr() { if (this.uhr === null) { this.uhr = this.t; this.uhrAus = null; } else if (this.uhrAus === null) this.uhrAus = this.t - this.uhr; else this.uhr = null; this.melde(); }
  get uhrzeit() { return this.uhr === null ? 0 : this.uhrAus ?? this.t - this.uhr; }
  maleSchirm() { const { c, t, text } = this.B[0].schirm, g = c.getContext('2d'), s = this.stand() + this.an + this.leer; if (s === text) return; this.B[0].schirm.text = s; g.fillStyle = '#2a2f36'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#170706'; g.fillRect(20, 20, 472, 104); g.fillStyle = this.steht ? '#ff5a3c' : '#3a1210'; g.font = '700 64px ui-monospace, Consolas, monospace'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText(zahl(this.U, 1) + ' V', 230, 74); g.fillText(zahl(this.an ? frequenzBei(this.U) : 0, 2) + ' Hz', 484, 74); g.textAlign = 'center'; for (const [x, z] of [[90, '−'], [256, '+']]) { g.fillStyle = '#d5d7d8'; g.beginPath(); g.roundRect(x - 60, 160, 120, 104, 10); g.fill(); g.fillStyle = '#22262a'; g.font = '700 78px Arial, Helvetica, sans-serif'; g.fillText(z, x, 212); } g.fillStyle = this.an ? '#2f9a58' : '#c0572f'; g.beginPath(); g.roundRect(362, 160, 120, 104, 10); g.fill(); g.fillStyle = '#fff'; g.font = '600 32px Arial, Helvetica, sans-serif'; g.fillText(this.an ? 'aus' : 'ein', 422, 212); t.needsUpdate = true; }

  // ------------------------------------------------------------ Takt
  schritt(dt) {
    if (this.fahrt) return this.flug(dt); if (!this.steht || !gruppen[this.raum].visible) return false; let b = false; const W = this.wasser;
    if (this.h !== this.hSoll) { const auf = this.hSoll > 0, war = this.leer; this.h = naeher(this.h, this.hSoll, dt * WK.tiefe / (auf ? 5.5 : 3)); W.setzeTiefe(Math.max(.02, this.h)); b = true; if (this.h === 0) { this.farbe = 0; this.farbig = false; W.ruhe(); this.schirmDunkel = false; } if (war !== this.leer) { this.zubehoer(); this.maleSchirm(); this.melde(); } if (this.h === this.hSoll) this.melde(); }
    if (this.farbig && this.farbe < 2) { this.farbe = Math.min(2, this.farbe + dt * .38); b = true; }
    for (const n of ['vlies', 'ende', 'gegen']) if (this[n] !== this[n + 'Soll']) { this[n] = naeher(this[n], this[n + 'Soll'], dt / .8); b = true; }
    if (W && this.zeit) { this.rest += Math.min(dt, .1) * this.zeit; const lebt = this.an || this.f > 0 || W.energie > 2e-9; for (; this.rest >= DT; this.rest -= DT) { this.t += DT; if (lebt) this.takt(); } if (lebt) b = true; else if (W.a.some(x => x)) { W.ruhe(); b = true; } if (this.uhr !== null && this.uhrAus === null) b = true; }
    if (b) this.bewege(dt); return b;
  }
  takt() {
    const W = this.wasser, soll = this.an ? frequenzBei(this.U) : 0; this.f += (soll - this.f) * (1 - Math.exp(-DT / .15)); if (!soll && this.f < 1e-3) this.f = 0; const w = this.w, g = this.gegen * PI; this.w = (w + 2 * PI * this.f * DT); const nass = this.h > .092; W.schritt(DT, nass && this.f ? W.volumen(this.w) - W.volumen(w) : 0, nass && this.f ? W.volumen(this.w - g) - W.volumen(w - g) : 0, this.ende ** 2, this.vlies ** 2); if (this.w > 2 * PI * 500) this.w -= 2 * PI * 500;
    for (const s of this.fl) s.d = klemm(s.d + (W.stromBei(s.x + s.d) - s.d / 3) * DT, -.05, .05);
  }
  bewege() { // Modell nach dem Zustand stellen
    const K = this.K, W = this.wasser; K.keile.forEach(({ k, stab, rad, z }, i) => { const w = this.w - i * this.gegen * PI, y = WK.exzenter * Math.sin(w), Y = WK.yWelle - WK.stange + y; k.position.y = Y - WK.gelenk - WK.keilH; rad.rotation.z = w; stab.position.set(WK.xWelle - .72, Y, z + .014); stab.rotation.z = -Math.asin(WK.exzenter * Math.cos(w) / WK.stange); });
    for (const [n, hub] of [['vlies', .13], ['ende', .3]]) { const g = K[n], v = this[n]; g.visible = v > .02; g.position.y = (1 - sanft(v)) * hub; } if (!this.steht && !this.fahrt) { K.ende.visible = false; K.vlies.position.set(.28, -.1, 0); K.vlies.rotation.z = -.2; } else { K.vlies.position.x = 0; K.vlies.rotation.z = 0; } const da = !!W && this.h > .002; if (this.W) this.W.netz.visible = da;
    if (da) { const eta = W.feld(), r = this.farbe * 1.05 - .1; for (const i of [0, 1]) { const s = this.fl[i], g = K.schwimmer[i]; g.visible = i < this.schwimmer && !this.leer; g.position.set(s.x + s.d - .72, this.h + W.hoeheBei(s.x + s.d), 0); } this.W.stelle(W.M, eta, this.h, x => klemm((r - Math.abs(x - .95)) * 5, 0, 1)); const c = this.K.g.worldToLocal(P.copy(this.app.kamera.position)); this.W.g.setIndex(this.W.index[c.z < 0 ? 1 : 0]); this.leuchte(); } else for (const g of K.schwimmer) g.visible = false;
    this.marken.forEach((x, i) => { K.marken[i].position.x = x - .72; });
    const giesst = this.hSoll > this.h; this.kanne.visible = this.strahl.visible = giesst; if (giesst) { this.kanne.position.set(.42, .42, 0); this.kanne.rotation.z = 1.95; this.strahl.position.set(.225, .36, 0); this.strahl.scale.y = .36 - this.h; }
  }
  leuchte() { const g = this.K.g.position, U = strahler[this.raum]; let l = lichtBei(this.raum, g.x, 1, g.z); if (U) for (const o of U.spOrt.value) if (o.w > 0) l += o.w / (.3 + (o.x - g.x) ** 2 + (o.y - .95) ** 2 + (o.z - g.z) ** 2) * .5; wasserMat(this.raum).emissiveIntensity = .08 + .62 * Math.min(2, l); }
}
const P = new THREE.Vector3();
export let kanal = null;
export function baueWellenkanal(app) { kanal = app.kanal = new Kanal(app); return kanal; }
export const kanalSchritt = dt => kanal?.schritt(dt) || false;
