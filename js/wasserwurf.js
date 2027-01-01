// Wurfparabel aus Wasser: Holzleiste mit vier hängenden Stäben, Schlauch und Düse aus Schrank
// A314-1 (Foto 121608), aufgebaut auf einem Rolltisch vorn in A314. Das Wasser kommt aus dem Hahn
// der Spüle, die Plastikwanne vom Schrank (Foto 121426) fängt es auf.
// Der Strahl startet entlang der Leiste. Nach der Zeit t ist er um g/2 · t² unter ihr; die Stäbe
// hängen in gleichen Abständen und sind 1 : 4 : 9 : 16 lang, deshalb passt genau ein Tempo zu allen
// vier Spitzen, und zwar bei jeder Neigung. Ohne Luftwiderstand.
import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { Sammler } from './bau.js';
import { schrift, strich, tief, quer, kugel, bild, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm, leuchten, leitung } from './versuchsaufbau.js';
import { macheFrei, schrankgriff } from './bodenplatz.js';
import { baueArt } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, hypot, max, min, sqrt, random } = Math, g0 = 9.81, grad = PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z), OBEN = V(0, 1, 0);
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wasserwurf.mjs benutzt)
export const ABSTAND = .24, L1 = .055, STAB = [1, 4, 9, 16].map(k => k * L1), VMAX = 3.4, DREH = [.3, 1.22], DUESE = .14, WANNE = [.86, .19, .4]; // Drehpunkt der Leiste; Düse und Stäbe zählen ab dort entlang der Leiste
export const passend = ABSTAND / sqrt(2 * L1 / g0);                                 // bei diesem Tempo trifft der Strahl alle Spitzen
export const anLeiste = (s, a) => [DREH[0] + s * cos(a), DREH[1] + s * sin(a)];
export const spitze = (n, a) => { const [x, y] = anLeiste(DUESE + (n + 1) * ABSTAND, a); return [x, y - STAB[n]]; };
export const strahlpunkt = (v, a, t) => { const [x, y] = anLeiste(DUESE + v * t, a); return [x, y - g0 / 2 * t * t]; };
export const daneben = (n, v, a) => { const s = spitze(n, a), t = (n + 1) * ABSTAND / v; return strahlpunkt(v, a, t)[1] - s[1]; }; // Höhe des Strahls über der Spitze n
// Wo endet der Strahl? X: Mitte der Wanne, h: Wasserstand darin
export function einschlag(x0, x, y, X, h) { const in1 = abs(x - X) < WANNE[0] / 2, in0 = abs(x0 - X) < WANNE[0] / 2; if (x < .4 && y < .752) return 'tisch'; if (in1 && !in0 && y < WANNE[1]) return 'wand'; if (in1) return y < h ? 'wanne' : ''; return y < .003 ? 'boden' : ''; }

// ---------------------------------------------------------------- Teile
const ORT = [4.7, 8.6], RINGE = 72, ECKEN = 8, AUF_DEM_SCHRANK = [3.65, 2.06, .28], TISCH = [.8, .56], WAND = [1.6, 1.72], ZL = -.022;
neueMaterialien({
  strahlwasser: { color: '#eaf6fc', emissive: '#6f9fb8', emissiveIntensity: .35, roughness: .06, transparent: true, opacity: .88 }, wannenwasser: { color: '#8fbcd0', roughness: .05, metalness: .1, transparent: true, opacity: .55 }, pfuetze: { color: '#5d4a2c', roughness: .04, metalness: .15, transparent: true, opacity: .5 },
  wasserschlauch: { color: '#e6dcc0', roughness: .2, transparent: true, opacity: .62 }, leistenholz: { color: '#cda775', roughness: .75 }, staborange: { color: '#ff6a2b', roughness: .5 }, stellwand: { color: '#17232c', roughness: .95 },
  stabmass: { map: () => leinwand(90, 3000, (g, b, h) => { g.fillStyle = '#f6e9b4'; g.fillRect(0, 0, b, h); g.fillStyle = '#1a1c1e'; for (let i = 0; i <= 200; i++) { const y = i * 15; g.fillRect(0, y - 1, i % 10 ? i % 2 ? 16 : 28 : 44, 2); if (i && i % 10 === 0) schrift(g, i / 2, 66, y, 34, '#1a1c1e', 700); } }), roughness: .6 },
});
export const wanne = (s, deckel = false) => { const [b, h, t] = WANNE; s.kasten('klarweiss', b, .006, t, 0, .003, 0); for (const v of seiten) s.kasten('klarweiss', b, h, .006, 0, h / 2, v * t / 2).kasten('klarweiss', .006, h, t, v * b / 2, h / 2, 0).kasten('klarweiss', b + .02, .008, .014, 0, h, v * (t / 2 + .005)).kasten('klarweiss', .014, .008, t + .02, v * (b / 2 + .005), h, 0); if (deckel) s.kasten('klarweiss', b + .03, .012, t + .03, 0, h + .01, 0); };
function stab(s, l) { s.zyl('leistenholz', .0041, l * .5, 0, -l * .25, 0, { n: 12 }).zyl('staborange', .0042, l * .5, 0, -l * .75, 0, { n: 12 }); }
const binder = (s, x, y, z, r = .0085) => s.dazu('weiss', new THREE.TorusGeometry(r, .0014, 6, 18), x, y, z, 0, PI / 2, 0).kasten('weiss', .004, .005, .006, x, y + r, z).kasten('weiss', .003, .014, .0012, x, y + r + .007, z + .003, .3);
function duese(s, z) { s.zyl('rot', .0072, .034, DUESE - .068, 0, z, { ...quer, n: 18 }).zyl('schwarz', .0082, .005, DUESE - .058, 0, z, { ...quer, n: 18 }).zyl('metall', .0048, .03, DUESE - .036, 0, z, { ...quer, n: 18 }).dazu('metall', new THREE.CylinderGeometry(.0024, .0048, .021, 18), DUESE - .0105, 0, z, 0, 0, -PI / 2); }
MODELLE.wasserleiste = { baue: s => { // zusammengelegt wie im Schrank: Stäbe an die Leiste geklappt, Schlauch aufgerollt
  const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(.34)); s.zyl('leistenholz', .006, 1.16, 0, .008, 0, { ...quer, n: 14 }); reihe(4).forEach(n => { const x = -.53 + DUESE + (n + 1) * ABSTAND, l = min(STAB[n], .9), w = [2.6, .5, .32, .16][n], B = s.basis; binder(s, x, .008, 0); s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(-w).setPosition(x, .006 + n * .002, .012)).multiply(new THREE.Matrix4().makeRotationZ(-PI / 2)); stab(s, l); s.basis = B; }); s.basis = A;
  for (const i of reihe(4)) s.dazu('wasserschlauch', new THREE.TorusGeometry(.105 + i * .008, .0052, 8, 44).scale(1.25, 1, 1), .06 + i * .02, .012 + i * .0085, .02 - i * .014, PI / 2 + .05, 0, i * .5); s.zyl('rot', .0072, .034, .12, .046, .12, { ...quer, n: 18 }); s.rohr('wasserschlauch', [[.137, .046, .12], [.2, .03, .1], [.21, .012, 0], [.15, .008, -.09]], .0052, 8);
}, schatten: [.14] };
MODELLE.wasserwurf = { baue: s => baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'), schatten: [.4] };

export class Wasserwurf extends Messplatz {
  titel = 'Wurfparabel aus Wasser';
  wissen = '<li><b>Stäbe messen</b> · Die Stäbe hängen in gleichen Abständen. Teile ihre Längen durch die des kürzesten.</li><li><b>Tempo suchen</b> · Bei genau einer Hahnstellung trifft der Strahl alle vier Spitzen.</li><li><b>Leiste neigen</b> · Ändere danach nur die Neigung und beobachte die Spitzen.</li><li><b>Tempo berechnen</b> · Aus der Länge eines Stabs folgt die Fallzeit. In dieser Zeit wäre das Wasser ohne Schwerkraft an der Leiste entlang bis zu diesem Stab gekommen.</li><li>Mit dem Raster kannst du die Bahn Punkt für Punkt ablesen, ein Kästchen ist 5 cm breit.</li><li>Die Luftreibung ist hier vernachlässigt. Bei so kurzen Strahlen macht sie wenig aus.</li>';
  constructor(app) {
    super(); this.richteEin(app, { name: 'Wasserwurf auf dem Rolltisch', kurz: 'Wasserwurf', modell: 'wasserwurf', mass: [TISCH[0], .76, TISCH[1]], teile: t => /^Wasserwurf-Leiste/.test(t.n), einzeln: t => /^Wasserwurf-Leiste/.test(t.n), leiste: [0, 0, 0] }); this.beginne();
    // Die Wanne steht sonst auf dem Schrank an der Rückwand
    const s = new Sammler('A314'), h = this.oben = new THREE.Group(); wanne(s, true); s.fertig(h, n => mat(n, 'A314')); h.position.set(...AUF_DEM_SCHRANK); for (const n of h.children) n.raycast = () => {}; app.welt.add(h); schrankgriff(this, [.92, .24, .46], [0, .12, 0], 'A314', 'Große Wanne: Wurfparabel aus Wasser und MHD-Boot', ['wasserleiste', 'mhdboot']); const W = this.obengriff.userData.aktion, zeig = () => app.versuchsliste.zeige({ ids: ['wasserwurf', 'mhdboot'], titel: 'Versuche mit der Wanne' }); W.tun = W.geraet.hole = zeig; W.geraet.knopf = 'Versuche mit der Wanne';
    this.felder = [
      { art: 'regler', name: 'Wasserhahn', min: 0, max: 100, stufe: .5, sprung: .5, lies: () => this.hahn, stelle: v => { if (!this.hahn && v) Ton.zischt(.8, .12); this.hahn = v; }, text: v => v ? zahl(v, 1) + ' %' : 'zu' },
      this.regler('Neigung der Leiste', 'neigung', 0, 45, 1, '°'),
      { art: 'regler', name: 'Wanne vom Tisch weg', min: 5, max: 135, stufe: 5, lies: () => this.weg, stelle: v => { this.weg = v; }, text: v => zahl(v) + ' cm' },
      tasten(knopf(() => this.hahn ? 'Hahn zudrehen' : 'Hahn aufdrehen', () => { if (this.hahn) { this.zuletzt = this.hahn; this.hahn = 0; } else { this.hahn = this.zuletzt; Ton.zischt(.8, .12); } }, true)),
      this.wahl('Hintergrund', 'grund', ['frei', 'dunkel', 'mit 5-cm-Raster']), this.wahl('Maßstab an Stab', 'mass_', ['keiner', '1', '2', '3', '4']),
      { art: 'bild', name: 'Blick auf den Maßstab an der Stabspitze', b: 340, h: 96, zeichne: (g, b, h) => this.lupe(g, b, h), wenn: () => this.mass_ > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }                      // braucht keinen Strom
  beginne() { Object.assign(this, { hahn: 0, zuletzt: 50, neigung: 0, weg: 70, grund: 1, mass_: 0, v: 0, a: 0, uhr: 0, spur: [], stand: .012, pfuetze: 0, ziel: '', wo: [0, 0], tropfen: [] }); }
  leer(an) { if (an) this.felder[3].liste[0].tun(); }
  get wanneX() { return TISCH[0] / 2 + WANNE[0] / 2 + this.weg / 100 - .02; }
  geheHin() { this.app.steuerung.setze(ORT[0] - .55, ORT[1] - 2, PI, .1); this.app.unruhe(1500); }
  tipp() {
    if (!this.hahn) return 'Drehe den Wasserhahn langsam auf.'; if (this.ziel && this.ziel !== 'wanne') return this.ziel === 'tisch' ? 'Das Wasser läuft auf den Tisch. Drehe weiter auf.' : 'Das Wasser geht daneben. Schiebe die Wanne unter den Strahl.';
    const d = reihe(4).map(n => daneben(n, max(.2, this.v), this.a)), gut = d.filter(x => abs(x) < .012).length; return gut === 4 ? this.neigung ? 'Auch schräg trifft der Strahl alle vier Spitzen. Warum ist die Neigung egal?' : 'Alle vier Spitzen getroffen! Stelle jetzt die Leiste schräg.' : d[3] < 0 ? 'Der Strahl läuft unter den Spitzen durch. Drehe den Hahn etwas weiter auf.' : 'Der Strahl läuft über die Spitzen hinweg. Drehe den Hahn etwas zu.';
  }
  baueAuf() {
    const a = this.app; if (!this.frei) return; if (this.t.draussen) { if (a.steuerung.raum === 'A314') this.hole(); else a.melde('Der Wasserwurf steht vorn in A314 am Waschbecken.'); return; }
    if (a.steuerung.raum !== 'A314') { a.melde('Der Wasserwurf braucht den Wasserhahn vorn in A314. Baue ihn dort auf.', 5000); return; }
    if (abs(a.steuerung.z - ORT[1]) < .9 && a.steuerung.x > 1.9 && a.steuerung.x < 5.6) this.geheHin();
    const ohne = [...this.einzeln, ...macheFrei(a, 'A314', ['wurf', 'wasserrakete', 'raketepult', 'seil', 'mhdplatz'], this).map(v => v.t)];
    if ([0, .4, .95, 1.5, 2.05].some(d => !lehr.freierBoden('A314', [[ORT[0] - d, ORT[1]]], .24, ohne))) { a.melde('Vorn zwischen Waschbecken und Tafel steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.', 6000); return; }
    this.beginne(); return this.stelleAuf({ raum: 'A314', x: ORT[0], y: .002, z: ORT[1], g: PI }, .45, () => { if (a.steuerung.aktiv && a.steuerung.raum === 'A314') this.hole(); });
  }
  stelleAuf(...w) { const r = super.stelleAuf(...w); this.oben.visible = false; this.app.unruhe(800); return r; }
  raeumeEin() { super.raeumeEin(); this.oben.visible = true; this.app.unruhe(800); }
  blick() { return { mitte: this.welt(.86, .93, 0), w: this.t.ort.g, a: -.1, b: .12, breite: 2.75, hoch: 2.1, von: .6, bis: 3.3 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, [px, py] = DREH;
    W.gruppe(s => { // Gestänge: Fußplatte, Stange, Doppelmuffe
      s.kasten('eisen', .13, .016, .22, px - .02, .76, ZL - .03).zyl('metall', .0065, .62, px, .768 + .31, ZL - .034, { n: 18 }).kasten('muffengrau', .026, .05, .03, px, py, ZL - .034).kasten('muffengrau', .022, .022, .028, px, py, ZL - .008).zyl('metall', .004, .034, px - .026, py + .012, ZL - .034, { ...quer, n: 12 }).kasten('metall', .003, .018, .008, px - .044, py + .012, ZL - .034);
      s.zyl('metall', .004, .03, px, py - .002, ZL + .018, { ...tief, n: 12 }).kasten('metall', .02, .007, .003, px, py - .002, ZL + .034);
    });
    // Schlauch: vom Hahn über die Arbeitsplatte, am Boden hinter der Wanne entlang und am Tischbein hoch
    W.gruppe(s => { s.zyl('rot', .0165, .03, 3.23, 1.062, -.875, { n: 22 }); leitung(s, 'wasserschlauch', [[3.23, 1.05, -.875], [3.22, 1.0, -.86]], [[3.08, .965, -.8], [2.75, .952, -.74], [2.44, .95, -.68], [2.33, .9, -.64], [2.29, .5, -.61], [2.24, .06, -.58], [2.05, .006, -.53], [1.3, .006, -.5], [.4, .006, -.5], [0, .02, -.46], [-.12, .3, -.36], [-.11, .72, -.33], [-.05, .79, -.29]], [[.12, .764, -.14], [.05, .762, -.2]], .0054); });
    T.anfang = [[.05, .762, -.2], [.12, .764, -.14]];
    T.leiste = W.gruppe(s => { s.zyl('leistenholz', .008, 1.16, .53, 0, ZL, { ...quer, n: 16 }); duese(s, 0); for (const x of [DUESE - .05, DUESE - .085]) s.dazu('weiss', new THREE.TorusGeometry(.011, .0013, 6, 20).scale(1, 1.55, 1), x, 0, ZL / 2, PI / 2, PI / 2, 0); for (const n of reihe(4)) binder(s, DUESE + (n + 1) * ABSTAND, 0, ZL + .004, .0125); }, px, py, 0);
    T.staebe = reihe(4).map(n => W.gruppe(s => stab(s, STAB[n]), 0, 0, ZL + .012));
    const S = mat('wasserschlauch~', raum); T.zufuhr = new THREE.Mesh(new THREE.BufferGeometry(), S); T.zufuhr.name = 'wasserschlauch'; T.zufuhr.raycast = () => {}; T.zufuhr.renderOrder = 2; g.add(T.zufuhr); k.userData.netze.push(T.zufuhr); T.neigung = null;
    // Wanne, Wasser darin, Ringe, Pfütze
    T.wanne = W.gruppe(s => wanne(s), 0, 0, 0); T.wasser = W.gruppe(s => s.kasten('wannenwasser', WANNE[0] - .012, 1, WANNE[2] - .012, 0, .5, 0), 0, .006, 0, T.wanne); T.ringe = reihe(3).map(() => { const r = W.eben(new THREE.RingGeometry(.9, 1, 40), leuchten({ color: '#ffffff', opacity: .3 }), 0, 0, 0); r.rotation.x = -PI / 2; r.visible = false; return r; });
    T.pfuetze = W.gruppe(s => { const f = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const w = i / 20 * PI, r = .3 * (1 + .16 * sin(3 * w + 1) + .08 * sin(5 * w)); f[i ? 'lineTo' : 'moveTo'](r * cos(w), r * .72 * sin(w)); } s.dazu('pfuetze', new THREE.ShapeGeometry(f), 0, 0, 0, -PI / 2, 0, 0); }, 0, .003, 0); T.pfuetze.visible = false;
    // Stellwand und Raster: Die Linien liegen in der Ebene des Strahls, damit man ohne Parallaxe abliest
    T.wand = W.gruppe(s => { const x = px + DUESE + .02 + WAND[0] / 2, z = -.29; s.kasten('stellwand', WAND[0], WAND[1], .012, x, .1 + WAND[1] / 2, z); for (const v of seiten) s.kasten('hellgrau', .025, WAND[1] + .11, .02, x + v * (WAND[0] / 2 - .1), (WAND[1] + .11) / 2, z - .016).kasten('hellgrau', .04, .02, .3, x + v * (WAND[0] / 2 - .1), .01, z - .02); });
    const xs = 1.5, hoch = .6, tiefe = .95; T.raster = W.eben(new THREE.PlaneGeometry(xs, hoch + tiefe), leuchten({ map: leinwand(1500, 1550, (c, b, h) => { c.clearRect(0, 0, b, h); for (let i = 0; i <= 30; i++) { c.fillStyle = i % 4 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.85)'; c.fillRect(i * 50 - 1, 0, i % 4 ? 2 : 3, h); if (i && i % 4 === 0) schrift(c, i * 5, i * 50 + 24, 618, 26, '#ffffff', 600); } for (let j = -12; j <= 19; j++) { c.fillStyle = j % 4 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.85)'; c.fillRect(0, 600 + j * 50 - 1, b, j % 4 ? 2 : 3); if (j && j % 4 === 0) schrift(c, abs(j) * 5, 26, 600 + j * 50 - 18, 26, '#ffffff', 600); } }) }), 0, 0, 0); T.raster.userData.versatz = [xs / 2, (hoch - tiefe) / 2];
    T.massstab = W.gruppe(s => { s.kasten('leistenholz', .03, 1, .003, .021, -.5, 0); bild(s, 'stabmass', .03, 1, .021, -.5, .0017); }, 0, 0, ZL + .008);
    // Strahl als Schlauch aus Ringen, deren Lage sich mit jedem Bild ändert; dazu Tropfen
    const G = T.netz = new THREE.BufferGeometry(), n = RINGE * ECKEN, ix = []; G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); for (let i = 0; i < RINGE - 1; i++) for (let j = 0; j < ECKEN; j++) { const a = i * ECKEN + j, b = i * ECKEN + (j + 1) % ECKEN; ix.push(a, a + ECKEN, b, b, a + ECKEN, b + ECKEN); } G.setIndex(ix);
    T.strahl = new THREE.Mesh(G, mat('strahlwasser~', raum)); T.strahl.name = 'strahlwasser'; T.strahl.frustumCulled = false; T.strahl.raycast = () => {}; T.strahl.renderOrder = 4; g.add(T.strahl); k.userData.netze.push(T.strahl); T.tropfen = reihe(16).map(i => { const h = W.gruppe(s => kugel(s, 'strahlwasser', .0028 + (i % 4) * .0007, 0, 0, 0, 8)); h.visible = false; return h; });
    this.griff(T.leiste, [1.2, .09, .09], [.5, 0, 0], () => this.neigung < 45 ? 'Leiste steiler stellen' : 'Leiste waagerecht stellen', () => { this.neigung = this.neigung < 45 ? min(45, this.neigung + 15) : 0; }); this.griff(g, [.14, .3, .2], [3.2, 1.1, -.95], () => this.hahn ? 'Hahn zudrehen' : 'Hahn aufdrehen', () => this.felder[3].liste[0].tun()); this.zeige(0);
  }
  zeige(dt) {
    const T = this.T; if (!T) return; const a = this.a, X = this.wanneX;
    if (T.neigung !== a) {
      T.neigung = a; T.leiste.rotation.z = a; T.staebe.forEach((s, n) => { const [x, y] = anLeiste(DUESE + (n + 1) * ABSTAND, a); s.position.x = x; s.position.y = y; }); const p = s => V(...anLeiste(s, a), 0), q = V(-sin(a), cos(a), 0);
      const c = new THREE.CatmullRomCurve3([...T.anfang.map(p => V(...p)), V(.2, .9, -.1), V(DREH[0] - .11, DREH[1] - .1 + .1 * sin(-a), -.03), p(-.05).addScaledVector(q, -.012), p(DUESE - .11), p(DUESE - .08)], false, 'centripetal'); T.zufuhr.geometry.dispose(); T.zufuhr.geometry = new THREE.TubeGeometry(c, 60, .0054, 8); const [dx, dy] = anLeiste(DUESE, a), [vx, vy] = T.raster.userData.versatz; T.raster.position.set(dx + vx, dy + vy, 0);
    }
    T.wand.visible = this.grund > 0; T.raster.visible = this.grund === 2; const m = this.mass_; T.massstab.visible = m > 0; if (m) { const [x, y] = anLeiste(DUESE + m * ABSTAND, a); T.massstab.position.x = x; T.massstab.position.y = y; }
    T.wanne.position.x = X; T.wasser.scale.y = this.stand; T.pfuetze.visible = this.pfuetze > .02; if (T.pfuetze.visible) { const r = sqrt(this.pfuetze); T.pfuetze.scale.set(r, 1, r); }
    // Strahl: Jeder Ring gehört zu Wasser, das vor der Zeit t aus der Düse kam
    const P = T.netz.attributes.position.array, N = T.netz.attributes.normal.array, U = T.netz.attributes.uv.array, bei = t => { const z = this.uhr - t; for (let i = this.spur.length - 1; i > 0; i--) { const q = this.spur[i], p = this.spur[i - 1]; if (p.z <= z) { const k = klemm((z - p.z) / max(1e-6, q.z - p.z), 0, 1); return q.v > .05 && p.v > .05 ? [p.v + (q.v - p.v) * k, p.a + (q.a - p.a) * k] : [p.v, p.a]; } } return [0, a]; };
    const T1 = 1.05; let x0 = -9, ende = 0, ziel = '', wo = null, letzte = null; for (let t = .004; t < T1; t += .006) { const [v, w] = bei(t); if (v <= .05) { letzte = null; continue; } const [x, y] = strahlpunkt(v, w, t), e = letzte ? einschlag(x0, x, y, X, this.stand + .006) : ''; x0 = x; letzte = 1; if (e) { ziel = e; ende = t; wo = [x, y]; break; } } if (!ende) ende = T1; this.ziel = ziel; if (wo) this.wo = wo;
    let p0 = null, sichtbar = false; for (let i = 0; i < RINGE; i++) {
      const t = ende * i / (RINGE - 1), [v, w] = bei(t), [x, y] = strahlpunkt(max(v, .001), w, t), vx = v * cos(w), vy = v * sin(w) - g0 * t, l = hypot(vx, vy) || 1, nx = -vy / l, ny = vx / l, k = klemm((t - .16) / .4, 0, 1), z = this.uhr - t, r = v > .05 ? .0031 * (1 + k * (.35 + .5 * sin(z * 190) + .25 * sin(z * 317 + 1))) : 0; if (r) sichtbar = true;
      for (let j = 0; j < ECKEN; j++) { const f = j / ECKEN * 2 * PI, c = cos(f), s = sin(f), o = (i * ECKEN + j) * 3; P[o] = x + r * c * nx; P[o + 1] = y + r * c * ny; P[o + 2] = r * s; N[o] = c * nx; N[o + 1] = c * ny; N[o + 2] = s; U[o / 3 * 2] = j / ECKEN; U[o / 3 * 2 + 1] = i / RINGE; }
    } T.netz.attributes.position.needsUpdate = T.netz.attributes.normal.needsUpdate = true; T.strahl.visible = sichtbar; if (!T.uvda) { T.netz.attributes.uv.needsUpdate = true; T.uvda = true; }
    // Spritzer und Ringe an der Auftreffstelle
    T.tropfen.forEach((h, i) => { let q = this.tropfen[i]; if ((!q || q.t > q.T) && ziel && dt && random() < .5) { const h0 = max(this.wo[1], ziel === 'wanne' ? this.stand + .008 : .004); q = this.tropfen[i] = { t: 0, T: .16 + .14 * random(), x: this.wo[0], y: h0, vx: (random() - .35) * .55, vy: .5 + .7 * random(), vz: (random() - .5) * .5 }; } if (!q || q.t > q.T) { h.visible = false; return; } q.t += dt; const y = q.y + q.vy * q.t - g0 / 2 * q.t * q.t; h.visible = y > 0; h.position.set(q.x + q.vx * q.t, y, q.vz * q.t); });
    T.ringe.forEach((r, i) => { const f = (this.uhr * 1.6 + i / 3) % 1; r.visible = ziel === 'wanne'; if (r.visible) { r.position.set(this.wo[0], this.stand + .008, 0); r.scale.setScalar(.01 + .13 * f); r.material.opacity = .32 * (1 - f); } }); if (ziel && ziel !== 'wanne') T.pfuetze.position.x = klemm(this.wo[0], .75, 9);
  }
  geschlossen() { super.geschlossen(); this.app.unruhe(); }
  aktualisiere(dt) {
    this.uhr += dt; const soll = this.hahn / 100 * VMAX, wa = this.neigung * grad; this.v += (soll - this.v) * min(1, dt * 7); if (abs(soll - this.v) < .002) this.v = soll; if (!soll && this.v < .06) this.v = 0; const da = wa - this.a; this.a = abs(da) < 1e-4 ? wa : this.a + klemm(da, -.7 * dt, .7 * dt);
    this.spur.push({ z: this.uhr, v: this.v, a: this.a }); while (this.spur.length > 2 && this.spur[1].z < this.uhr - 1.2) this.spur.shift();
    const fluss = this.ziel ? this.v * 1.26e-5 * dt : 0; if (this.ziel === 'wanne') this.stand = min(.15, this.stand + fluss / (WANNE[0] * WANNE[2])); this.pfuetze = klemm(this.pfuetze + (this.ziel && this.ziel !== 'wanne' ? .22 : -.07) * dt, 0, 1.6); // Pfützen wischt jemand auf
    const laeuft = this.hahn > 0 || this.v > 0 || this.spur.some(q => q.v > 0) || da !== 0 || this.pfuetze > 0 || this.tropfen.some(q => q && q.t <= q.T); this.zeige(dt); return laeuft;
  }
  lupe(g, b, h) { // Ausschnitt des Maßstabs an der Stabspitze, liegend gezeichnet
    const l = STAB[this.mass_ - 1] * 100, X = c => b / 2 + (c - l) * 36; g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); g.fillStyle = '#ff6a2b'; g.fillRect(0, 16, X(l), 13); g.fillStyle = '#c4521f'; g.fillRect(0, 26, X(l), 3); g.fillStyle = '#f6e9b4'; g.fillRect(max(0, X(0)), 34, b, 46); g.fillStyle = '#1a1c1e';
    for (let mm = max(0, Math.ceil((l - 5) * 10)); mm <= (l + 5) * 10; mm++) { const x = X(mm / 10); g.fillRect(x - .5, 34, mm % 10 ? .8 : 1.4, mm % 10 ? mm % 5 ? 8 : 13 : 19); if (mm % 10 === 0) schrift(g, mm / 10, x, 66, 14, '#1a1c1e', 700); } schrift(g, 'Spitze', min(b - 30, X(l) + 30), 22, 12, '#ffb48f', 600);
  }
}
