// Vakuumpumpe mit Glasglocke auf dem Rolltisch am Eingang von A313 (Fotos 121955,
// 121931, 121959): zweistufige Drehschieberpumpe, Teller mit Rezipient, dazu
// Auftriebswaage, Klingel und Schaumkuss für unter die Glocke.
//
// vakuumtisch() baut, was stillsteht. Die Klasse Vakuum bewegt Zeiger, Waage und
// Klöppel und rechnet den Druck: Die Pumpe senkt ihn exponentiell bis auf etwa
// 0,5 hPa, durch den geöffneten Hahn strömt die Luft in gut zwei Sekunden zurück.
// Achsen des Tisches: +x nach Norden, +z zur Fensterseite; Y = Tischfläche.
import * as THREE from 'three';
import { Sammler } from './bau.js';
import { neueMaterialien } from './material.js';
import { moebel, beiFahrt } from './beweglich.js';
import { kugel, ring, drehteil, rund, bild, schrift, strich, flaeche, tief, quer, seiten, reihe } from './nachbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import * as lehr from './lehrmittel.js';
import { D, anzeige, diptron, messleitung, halbkugel } from './druck.js';
import { haltekraft } from './schwingung.js';
import * as F from './fallroehren.js';

const PI = Math.PI, { sin, cos } = Math, Y = .752, klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zahl = (x, n = 0) => x.toFixed(n).replace('.', ',');
const P0 = 1013, REST = .5, TAU = 2.7, TAU_AUF = .55; // hPa, Sekunden
const B = { x: .0, z: -.04, teller: .1 };                 // Mitte und Höhe des Tellers
const A = { y: .083, z: .11 }, UHR = [-.396, .285, .062]; // Motorachse; Mitte des Manometers
const TUELLE = [-.396, .196, .026], HAHN = [-.168, .062, -.132]; // hier stecken die Schläuche

neueMaterialien({
  pumpenblau: { color: '#24479c', roughness: .38 }, pumpenalu: { color: '#c3c8cd', roughness: .36, metalness: .55 }, pumpenfuge: { color: '#5b6066', roughness: .6, metalness: .3 }, tellerschwarz: { color: '#24262a', roughness: .42 }, gummischlauch: { color: '#b32821', roughness: .62 }, oel: { color: '#b9791c', roughness: .15 },
  rezipient: { color: '#c3d0d1', roughness: .02, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 3.4, glasrand: .92 }, styropor: { color: '#f7f7f4', roughness: .85 }, schoko: { color: '#3a2014', roughness: .3 }, waffel: { color: '#cf9d5b', roughness: .8 },
  luefter: flaeche(256, 256, '#b7bcc1', (g, b) => { const m = b / 2; g.fillStyle = '#17191c'; g.beginPath(); g.arc(m, m, 9, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { g.save(); g.translate(m, m); g.rotate(i * PI / 3); for (let j = 0; j < 5; j++) { const h = 14 + j * 9; g.beginPath(); g.roundRect(26 + j * 15, -h / 2 - 4, 8, h + 8, 4); g.fill(); } g.restore(); } }, { roughness: .4, metalness: .4 }),
  pumpenschild: flaeche(256, 192, '#d9dcdd', (g, b, h) => { schrift(g, 'VAKUUMPUMPE', b / 2, 30, 26, '#1c2b55', 800); g.fillStyle = '#1c2b55'; g.fillRect(16, 48, b - 32, 3); ['zweistufig', '230 V ~  50 Hz', '250 W   51 l/min', 'Enddruck 0,3 Pa'].forEach((t, i) => schrift(g, t, 18, 72 + i * 30, 20, '#26282c', 600, 'left')); }, { roughness: .5 }),
  manometer0: flaeche(256, 256, '#f6f5f0', (g, b) => { const m = b / 2; g.strokeStyle = '#17181b'; for (let i = 0; i <= 50; i++) { const w = winkel(i / 50), k = i % 5 ? 100 : 90; g.lineWidth = i % 5 ? 2 : 4; strich(g, m + sin(w) * k, m - cos(w) * k, m + sin(w) * 112, m - cos(w) * 112); } for (let i = 0; i <= 5; i++) { const w = winkel(i / 5); schrift(g, i ? '−' + zahl(i / 5, 1) : '0', m + sin(w) * 72, m - cos(w) * 72, 23, '#17181b', 700); } schrift(g, 'bar', m, m + 44, 26, '#17181b', 700); }, { roughness: .4 }),
});
// Skala über drei Viertel des Kreises: 0 bar rechts unten, −1 bar links unten
function winkel(t) { return (.75 - 1.5 * t) * PI; }

// ---------------------------------------------------------------- Was stillsteht
export function pumpe(s) {
  const y = Y + A.y, z = A.z, x0 = -.665, x1 = -.45; // Motor von x0 bis x1
  s.kasten('pumpenblau', .225, .006, .135, -.42, Y + .013, z); for (const v of seiten) s.kasten('pumpenblau', .225, .016, .005, -.42, Y + .02, z + v * .066); for (const a of seiten) for (const b of seiten) s.zyl('schwarz', .009, .01, -.42 + a * .095, Y + .005, z + b * .05, { r2: .011, n: 16 });
  // Motor: gerippter Mantel, runde Lüfterkappe
  s.zyl('pumpenfuge', .054, x1 - x0 - .05, (x0 + .05 + x1) / 2, y, z, { ...quer, n: 40 }); for (const i of reihe(36)) { const a = i * PI / 18; if (Math.abs(a - PI / 2) > .5) s.kasten('pumpenalu', x1 - x0 - .055, .0085, .0032, (x0 + .05 + x1) / 2, y + sin(a) * .057, z + cos(a) * .057, -a + PI / 2, 0, 0); }
  drehteil(s, 'pumpenalu', [[.0001, 0], [.045, .0006], [.056, .004], [.0625, .012], [.0645, .024], [.0645, .056], [.061, .058], [.0001, .058]], x0, y, z, 0, 0, -PI / 2, 52); s.dazu('luefter', new THREE.CircleGeometry(.0535, 44), x0 - .0008, y, z, 0, -PI / 2, 0); s.zyl('pumpenalu', .0645, .012, x1 - .004, y, z, { ...quer, n: 52 });
  bild(s, 'pumpenschild', .062, .046, -.535, y + .006, z + .0628); s.kasten('pumpenalu', .066, .05, .003, -.535, y + .006, z + .0608);
  // Klemmenkasten mit Schalter, Tragegriff
  const k = y + .083; s.kasten('pumpenblau', .125, .05, .078, -.525, k, z).kasten('pumpenblau', .129, .006, .082, -.525, k + .026, z).kasten('papier', .03, .0006, .045, -.565, k + .0295, z).kasten('gelb', .012, .0008, .03, -.555, k + .0296, z); for (const v of seiten) s.zyl('metall', .004, .002, -.525 + v * .05, k + .03, z + .03, { n: 12 }); s.kasten('schwarz', .026, .02, .004, -.478, k, z + .0405).kasten('rot', .02, .014, .006, -.478, k, z + .043, .18).zyl('schwarz', .009, .02, -.594, k - .008, z - .02, { ...quer, n: 16 });
  s.zyl('metall', .005, .07, -.452, k + .05, z - .02, { n: 12 }).dazu('pumpenblau', new THREE.CapsuleGeometry(.0135, .1, 8, 20), -.505, k + .09, z - .02, 0, 0, PI / 2 + .08); for (const i of reihe(6)) ring(s, 'pumpenblau', .0135, .0016, -.545 + i * .016, k + .0932 - i * .0013, z - .02, 0, PI / 2);
  // Zwischenflansch und Ölgehäuse mit Rippen und Schauglas
  s.kasten('pumpenblau', .02, .165, .128, -.438, Y + .1, z); for (const i of reihe(7)) for (const v of seiten) s.kasten('pumpenblau', .023, .005, .006, -.438, Y + .035 + i * .021, z + v * .066);
  const f = new THREE.Shape([[-.428, .024], [-.302, .024], [-.284, .046], [-.284, .124], [-.306, .152], [-.428, .152]].map(p => new THREE.Vector2(...p))); s.dazu('pumpenalu', new THREE.ExtrudeGeometry(f, { depth: .112, bevelThickness: .005, bevelSize: .004, bevelSegments: 3 }), 0, Y, z - .056);
  for (const v of seiten) for (const i of reihe(5)) s.kasten('pumpenfuge', .118 - (i === 4 ? .012 : 0), .0036, .0012, -.362, Y + .042 + i * .023, z + v * .0612); s.zyl('schwarz', .0165, .006, -.2785, Y + .085, z, { ...quer, n: 30 }).zyl('oel', .0125, .0064, -.2782, Y + .085, z, { ...quer, n: 26 }); for (const [dy, dz] of [[.052, -.035], [.122, -.035]]) s.zyl('metall', .0055, .008, -.279, Y + dy, z + dz, { ...quer, n: 6 });
  // Auspuffilter
  s.zyl('metall', .0365, .006, -.352, Y + .156, z + .004, { n: 40 }).zyl('schwarz', .0345, .062, -.352, Y + .189, z + .004, { n: 40 }); drehteil(s, 'schwarz', [[.0345, 0], [.034, .005], [.029, .009], [.014, .0095], [.013, .015], [.0001, .0155]], -.352, Y + .22, z + .004, 0, 0, 0, 40); for (const i of reihe(20)) s.kasten('schwarz', .002, .05, .003, -.352 + cos(i * PI / 10) * .0348, Y + .19, z + .004 + sin(i * PI / 10) * .0348, 0, -i * PI / 10);
  // Messingarmatur mit rotem Gasballasthahn, Manometer
  const [ux, uy, uz] = UHR; s.zyl('messing', .0085, .05, ux, Y + .176, uz, { n: 6 }).zyl('messing', .007, .05, ux, Y + .222, uz, { n: 18 }).zyl('messing', .0105, .012, ux, Y + .204, uz, { n: 6 }).zyl('messing', .0065, .04, ux, Y + .196, uz - .02, { ...tief, n: 18 }); for (const i of reihe(3)) s.zyl('messing', .0078, .005, ux, Y + .196, uz - .026 - i * .006, { rx: -PI / 2, r2: .006, n: 18 });
  s.zyl('messing', .0055, .03, ux + .02, Y + .204, uz, { ...quer, n: 14 }).kasten('rot', .012, .036, .006, ux - .012, Y + .172, uz + .012, 0, 0, .15); s.zyl('schwarz', .0335, .024, ux, Y + uy, uz + .002, { rx: PI / 2 - .12, n: 44 }); ring(s, 'schwarz', .0318, .0028, ux, Y + uy + .0015, uz + .0142, -.12); s.dazu('manometer0', new THREE.CircleGeometry(.031, 44), ux, Y + uy + .0015, uz + .0145, -.12);
}
export function teller(s) {
  const { x, z } = B, y = Y + B.teller; s.zyl('weiss', .1265, .006, x, y - .009, z, { n: 72 }).zyl('tellerschwarz', .1255, .006, x, y - .003, z, { n: 72 }); ring(s, 'tellerschwarz', .125, .0026, x, y - .003, z, PI / 2);
  for (const i of reihe(3)) { const a = i * 2 * PI / 3 + PI / 2; s.zyl('weiss', .0062, .072, x + cos(a) * .088, Y + .053, z + sin(a) * .088, { n: 18 }).zyl('schwarz', .0082, .018, x + cos(a) * .088, Y + .009, z + sin(a) * .088, { r2: .0075, n: 18 }); }
  // Saugstutzen in der Mitte, zwei Durchführungen, darunter der Absperrhahn am Rohr
  s.zyl('metall', .0085, .003, x, y + .0015, z, { n: 6 }).zyl('metall', .0055, .012, x, y + .006, z, { n: 20 }).zyl('schwarz', .0022, .0128, x, y + .0062, z, { n: 12 }); for (const [v, m] of [[-1, 'schwarz'], [1, 'rot']]) s.zyl(m, .0045, .004, x + .03, y + .002, z - .03 + v * .008, { n: 14 });
  const [hx, hy, hz] = HAHN; s.rohr('metall', [[x, y - .012, z], [x, Y + hy + .01, z], [x - .02, Y + hy, z - .012], [hx + .03, Y + hy, hz + .017]], .005, 10); const w = Math.atan2(-(z - hz), x - hx); s.zyl('metall', .0085, .05, hx + .018, Y + hy, hz + .011, { rz: PI / 2, ry: w, n: 18 }).zyl('metall', .0065, .034, hx + .018, Y + hy + .012, hz + .011, { n: 14 }).zyl('metall', .0062, .026, hx - .008, Y + hy, hz - .005, { rz: PI / 2, ry: w, n: 16 });
  // Glocke mit geschliffenem Rand und Knauf
  const p = [[.103, .0005], [.103, .005], [.0885, .0075], [.0865, .014], [.086, .06], [.0855, .1], [.083, .13], [.074, .153], [.056, .17], [.033, .18], [.014, .185], [.0105, .191], [.0105, .196]]; drehteil(s, 'rezipient', p, x, y, z, 0, 0, 0, 72); drehteil(s, 'rezipient', rund([[.0105, .194], [.017, .199], [.0215, .211], [.019, .224], [.009, .2315], [.0001, .2325]], 20), x, y, z, 0, 0, 0, 40); ring(s, 'rezipient', .0103, .0028, x, y + .195, z, PI / 2); s.zyl('schwarz', .1035, .0012, x, y + .0006, z, { n: 64, offen: true });
}

const h = l => l.map(([x, y, z]) => [x, Y+y, z]);
export function vakuumtisch(s) { pumpe(s); teller(s); diptron(s,Y); netzkabel(s); }
// Was zum Rolltisch gehört und auch ohne Pumpe bleibt: Aluschiene und Steckdosenleiste
export function pumpenrolltisch(s) {
  s.kasten('alu', 1.6, .036, .022, 0, .7355, .386).kasten('grau', 1.6, .004, .001, 0, .744, .3976).kasten('grau', 1.6, .003, .001, 0, .727, .3976).kasten('alu', 1.6, .003, .034, 0, .754, .38); leiste(s);
}
function netzkabel(s) {
  s.rohr('schwarz', h([[-.6, .155, .09], [-.63, .13, .05], [-.64, .03, .012], [-.68, .006, -.08], [-.7, .006, -.2], [-.69, .006, -.34], [-.68, -.01, -.384], [-.66, -.15, -.395], [-.6, -.3, -.37], [-.5, -.395, -.29], [-.42, -.385, -.22]]), .0042, 8, 8).zyl('schwarz', .0185, .034, -.4, .381, -.19, { n: 20 });
}
function leiste(s) {
  const u = .326; s.kasten('weiss', .3, .034, .052, -.3, u + .02, -.2, 0, .1); for (const i of reihe(4)) s.zyl('hellgrau', .0195, .002, -.4 + i * .064, u + .038, -.19 - i * .0064, { n: 24 });
}
const PAAR=[.333,.063,.218];
function schlauch(s,paar,frei=null){
  const g=.0125;
  const ende=frei?frei.slice(1):paar
    ? [[-.305,g,-.257],[-.066,g,-.219],[.128,g,-.192],[.177,g,-.097],[.187,g,.012],[.237,.018,.072],[.303,.047,.093],[.303,.063,.141]]
    : [[-.34,.016,-.24],[-.25,.044,-.17],[HAHN[0]-.012,HAHN[1],HAHN[2]-.008]];
  s.rohr('gummischlauch',h([TUELLE,[-.4,.19,-.022],[-.425,.11,-.06],[-.49,.03,-.12],[-.57,g,-.2],[-.6,g,-.27],[-.54,g,-.32],[-.44,g,-.305],...ende]),g,16,9);
}

// ---------------------------------------------------------------- Unter der Glocke; Ursprung: Mitte des Tellers
const STAND = .092; // Drehpunkt der Waage über dem Teller
const INHALT = {
  leer: () => ({}),
  waage(teil) {
    const g = teil(s => { const f = new THREE.Shape([[-.043, 0], [.043, 0], [.031, .026], [-.031, .026]].map(p => new THREE.Vector2(...p))); s.dazu('weiss', new THREE.ExtrudeGeometry(f, { depth: .044, bevelThickness: .001, bevelSize: .001, bevelSegments: 1 }), 0, .001, -.022).zyl('metall', .0022, .07, 0, .06, 0, { n: 12 }).kasten('schwarz', .009, .01, .009, 0, STAND, 0).zyl('metall', .0012, .016, 0, STAND, .002, { ...tief, n: 8 }); });
    const balken = teil(s => { s.zyl('metall', .0011, .094, -.004, 0, .0065, { ...quer, n: 10 }).zyl('metall', .0038, .012, -.03, 0, .0065, { ...quer, n: 18 }).zyl('schwarz', .0016, .0016, -.03, .004, .0065, { n: 8 }); }, g); balken.position.y = STAND; const faden = teil(s => { s.zyl('metall', .0004, .008, 0, -.004, 0, { n: 5 }); kugel(s, 'styropor', .0185, 0, -.0255, 0, 36); }, balken); faden.position.set(.041, 0, .0065);
    return { g, balken, faden, w: 0, v: 0 };
  },
  klingel(teil) {
    const g = teil(s => { s.kasten('acryl', .098, .003, .046, 0, .03, 0); for (const v of seiten) s.kasten('acryl', .003, .03, .046, v * .0475, .015, 0); s.kasten('hellgrau', .006, .012, .024, .004, .038, 0).zyl('kupfer', .0075, .02, -.008, .0405, 0, { ...quer, n: 26 }); for (const v of seiten) s.zyl('schwarz', .009, .0016, -.008 + v * .0108, .0405, 0, { ...quer, n: 24 }); drehteil(s, 'messing', rund([[.0001, .0105], [.009, .0098], [.0145, .006], [.0165, 0]], 14), .032, .035, -.004, 0, 0, 0, 36); s.zyl('metall', .0017, .014, .032, .038, -.004, { n: 8 }); for (const z of [-.014, 0, .014]) s.zyl('schwarz', .0042, .012, -.037, .0375, z, { n: 14 }); for (const [m, z] of [['rot', 1], ['schwarz', -1]]) s.rohr(m, [[-.037, .044, z * .014], [-.03, .075, z * .02], [.0, .088, z * .012 - .01], [.025, .05, -.034], [.03, .006, -.03 + z * .008]], .0014, 6); });
    const kloeppel = teil(s => { s.kasten('metall', .03, .0008, .005, .015, 0, 0); kugel(s, 'metall', .0032, .031, .001, 0, 14); }, g); kloeppel.position.set(-.004, .0505, .012); return { g, kloeppel, takt: 0 };
  },
  schaumkuss(teil) {
    const g = teil(s => s.zyl('waffel', .0255, .004, 0, .002, 0, { n: 36 })), haube = teil(s => drehteil(s, 'schoko', rund([[.0245, 0], [.0262, .008], [.0258, .02], [.021, .033], [.011, .0415], [.0001, .0435]], 30), 0, 0, 0, 0, 0, 0, 44), g); haube.position.y = .004; return { g, haube, alt: 1 };
  },
};
const ART = Object.keys(INHALT), NAME = ['nichts', 'Waage', 'Klingel', 'Schaumkuss'];

class Vakuum {
  titel = 'Vakuumpumpe'; knopf = 'Experimentieren'; p = P0; an = false; auf = true; dreht = 0; inhalt = 0; lautet = false; zeiger = 0;
  rohr=false; dran=true; pr=P0; dreh=0; soll=0; lupe=0; paar=false; getrennt=false; zug=150; spalt=0; ergebnis='';
  verbunden=false; messen=false; absolut=false; einheit=0; detail=false;
  constructor(app,T) {
    this.app=app;this.T=T;
    const g=this.g=new THREE.Group();T.g.add(g);this.teil(vakuumtisch,g); // alles in einer Gruppe, damit es in den Schrank kann (wegstellen.js)
    this.schlaeuche=[null,true,F.schlauchende,F.schlauchlose].map(p=>this.teil(s=>schlauch(s,p===true,Array.isArray(p)?p:null),g));
    this.kabel=[false,true].map(an=>this.teil(s=>messleitung(s,Y,an),g));
    this.zeige=anzeige(g,Y);
    this.paarteile=seiten.map(v=>{
      const k=this.teil(s=>halbkugel(s,v<0),g);
      k.rotation.z=-v*PI/2;
      k.position.set(PAAR[0],Y+PAAR[1],PAAR[2]);
      return k;
    });
    // Fallröhren: Gestell mit beiden Röhren, darin je drei Körper; u: zurückgelegter Weg vom oberen Ende
    this.stativ=this.teil(s=>F.stativ(s,Y),g);this.gestell=this.teil(F.gestell,g);this.gestell.position.set(F.R.x,Y+F.R.y,F.R.z);
    this.rohrhahn=this.teil(F.hahn,this.gestell);this.rohrhahn.position.set(-F.R.seit+.019,-F.R.halb-.044,0);
    this.faller=seiten.flatMap(v=>F.TEILE.map((b,i)=>({k:this.teil(b,this.gestell),seite:v,i,vt:F.KOERPER[i][1]*(1+.03*v),u:F.FALLWEG,v:0,t:0,unten:true})));
    this.nadel = this.teil(s => s.kasten('schwarz', .0016, .03, .0008, 0, .0095, 0).zyl('schwarz', .0028, .0012, 0, 0, .0002, { ...tief, n: 16 }), g); this.nadel.position.set(UHR[0], Y + UHR[1] + .0016, UHR[2] + .0156); this.nadel.rotation.order = 'XYZ'; this.nadel.rotation.x = -.12;
    this.griffHahn = this.teil(s => s.kasten('schwarz', .034, .006, .009, 0, .003, 0).zyl('schwarz', .0065, .008, 0, .003, 0, { n: 16 }), g); this.griffHahn.position.set(HAHN[0] + .018, Y + HAHN[1] + .028, HAHN[2] + .011);
    this.drin = ART.map(n => { const G = new THREE.Group(); G.position.set(B.x, Y + B.teller, B.z); G.visible = false; g.add(G); const o = INHALT[n]((f, ziel = G) => this.teil(f, ziel)); o.G = G; if (n !== 'schaumkuss') G.scale.setScalar(1.18); return o; });
    this.aktionen=[];
    const kiste=(b,h,t,x,y,z,o,aktiv)=>{
      const k=new THREE.Mesh(new THREE.BoxGeometry(b,h,t));
      k.visible=false;k.position.set(x,Y+y,z);
      k.userData.aktion={raeume:[T.raum],reichweite:2.4,geraet:this,u:['vakuum'],...o};
      if(aktiv){
        const test=k.raycast.bind(k);
        k.raycast=(r,z)=>{if(aktiv())test(r,z);};
      }
      this.aktionen.push(k.userData.aktion);g.add(k);
    };
    kiste(.42, .27, .17, -.47, .14, .1, { text: () => `Vakuumpumpe ${this.an ? 'ausschalten' : 'einschalten'} · Manometer ${this.manometer()}`, tun: () => this.schalte() });
    kiste(.09, .08, .09, HAHN[0] + .01, HAHN[1] + .01, HAHN[2], { text: () => this.auf ? 'Hahn schließen' : 'Hahn öffnen und belüften', tun: () => this.auf ? this.schliesse() : this.belueften() });
    kiste(.22,.27,.22,B.x+.01,.22,B.z+.01,{
      text:()=>this.paar||this.rohr?'Schlauch zur Glocke wechseln':this.fest()?'Die Glocke sitzt fest':'Mit der Vakuumglocke experimentieren',
      tun:()=>{
        if(!app.geraeteplatz.offen)app.geraeteplatz.oeffne(this);
        else if(this.paar||this.rohr)this.wechsle(0);
        else if(this.fest())app.melde('Der Luftdruck hält die Glocke auf dem Teller.');
        else this.stelle((this.inhalt+1)%ART.length);
      }
    });
    kiste(.353,.14,.29,D,.07,-.147,{
      u:['diptron'],text:()=>this.messen?'Diptron 3 ausschalten':'Diptron 3 einschalten',tun:()=>this.messgeraet()
    });
    const front=(i,text,tun)=>kiste(.023,.021,.022,D+.066+i*.024,.048,.004,
      {u:['diptron'],text:()=>text,tun:()=>{tun();this.richte();app.unruhe();}},()=>this.messen);
    front(0,'UNIT · Einheit wechseln',()=>this.einheit=(this.einheit+1)%3);
    front(1,'RANGE · Druckaufnehmer wechseln',()=>this.absolut=!this.absolut);
    front(2,'Diptron 3 ausschalten',()=>this.messgeraet());
    kiste(.16,.047,.222,.677,.022,-.127,{
      u:['diptron'],text:()=>'Messleitung anschließen',tun:()=>this.verbinde()
    },()=>!this.verbunden);
    kiste(.36,.14,.16,PAAR[0]+.049,.07,PAAR[2],{
      text:()=>!app.geraeteplatz.offen?'Mit den Halbkugeln experimentieren':this.getrennt?'Halbkugeln zusammensetzen':'An den Halbkugeln ziehen',
      tun:()=>app.geraeteplatz.offen?this.ziehe():app.geraeteplatz.oeffne(this)
    },()=>this.paar);
    kiste(.16,1.2,.08,F.R.x,F.R.y,F.R.z,{u:['fallroehren'],
      text:()=>!app.geraeteplatz.offen?'Mit den Fallröhren experimentieren':this.dran?'Blaue Röhre abklemmen':'Röhren umdrehen',
      tun:()=>!app.geraeteplatz.offen?app.geraeteplatz.oeffne(this):this.dran?this.klemmeAb():this.wende()
    },()=>this.rohr);
    beiFahrt.push(t => { if (t === T) for (const k of this.aktionen) k.raeume.splice(0, 9, ...(this.da === false ? [] : T.aktion.raeume)); });
    this.felder=[
      {art:'wahl',name:'Roter Schlauch',werte:['Glocke','Halbkugeln','Fallröhren'],lies:()=>this.station,
        stelle:i=>this.wechsle(i),fest:i=>i!==this.station && !this.frei()},
      { art: 'knoepfe', liste: [{ haupt: true, fest:()=>this.getrennt, titel: 'Pumpe (P)', text: () => this.an ? 'Pumpe ausschalten' : 'Pumpe einschalten', tun: () => this.schalte() }, { titel: 'Hahn (H)', text: () => this.auf ? 'Hahn schließen' : 'Belüften', tun: () => this.auf ? this.schliesse() : this.belueften() }] },
      { art: 'wahl', wenn:()=>!this.station, name: 'Unter der Glocke', werte: NAME, lies: () => this.inhalt, stelle: i => this.stelle(i), fest: i => this.fest() && i !== this.inhalt },
      { art: 'knoepfe', wenn: () => ART[this.inhalt] === 'klingel', liste: [{ text: () => this.lautet ? 'Klingel ausschalten' : 'Klingel einschalten', tun: () => { this.lautet = !this.lautet; app.unruhe(); } }] },
      {art:'regler',wenn:()=>this.paar,name:'Zugkraft',min:0,max:850,stufe:5,lies:()=>this.zug,
        stelle:v=>{this.ergebnis='';this.zug=v;},text:v=>v+' N',fest:()=>!this.paar || this.getrennt},
      {art:'knoepfe',wenn:()=>this.paar,liste:[{text:()=>this.getrennt?'Zusammensetzen':'Ziehen',tun:()=>this.ziehe(),haupt:true}]},
      {art:'knoepfe',wenn:()=>this.rohr,liste:[{haupt:true,fest:()=>this.dran||this.dreht_,text:()=>'Röhren umdrehen',tun:()=>this.wende()},{fest:()=>this.dreht_||!this.dran&&this.soll%2===1,text:()=>this.dran?'Blaue Röhre abklemmen':'Schlauch anstecken',tun:()=>this.dran?this.klemmeAb():this.klemmeAn()}]},
      {art:'wahl',wenn:()=>this.rohr,name:'Zeit',werte:['normal','10-mal langsamer'],lies:()=>this.lupe,stelle:i=>{this.lupe=i;}},
      {art:'werte',liste:[['Manometer',()=>this.manometer()],['Diptron 3',()=>this.messen?this.wert():'aus']]},
      {art:'knoepfe',liste:[
        {text:()=>this.verbunden?'Messleitung lösen':'Messleitung anschließen',tun:()=>this.verbinde()},
        {text:()=>this.messen?'Diptron aus':'Diptron ein',tun:()=>this.messgeraet()}]},
      {art:'wahl',wenn:()=>this.messen,name:'Druckaufnehmer · RANGE',werte:['Relativ','Absolut'],lies:()=>+this.absolut,stelle:i=>{this.absolut=!!i;this.richte();}},
      {art:'wahl',wenn:()=>this.messen,name:'Einheit · UNIT',werte:['bar','mbar','kPa'],lies:()=>this.einheit,stelle:i=>{this.einheit=i;this.richte();}},
      {art:'knoepfe',liste:[{text:()=>this.detail?'Gesamtaufbau':'Diptron ansehen',tun:()=>{this.detail=!this.detail;app.geraeteplatz.passe();}}]}
    ];
    this.tasten = { KeyP: () => this.schalte(), KeyH: () => this.auf ? this.schliesse() : this.belueften() }; this.richte();
  }
  teil(baue, ziel) { const s = new Sammler(this.T.raum), g = new THREE.Group(); baue(s); s.fertig(g); ziel.add(g); return g; }
  get raum() { return this.T.raum; }
  // Die Magdeburger Halbkugeln liegen im Schrank. Wer eine in die Hand nimmt, kann sie gleich anschließen
  kenneHaelften(){
    this.haelften=lehr.teile.filter(t=>/^magde(griff|ventil)$/.test(t.modell));
    for(const t of this.haelften)t.geraet={knopf:'An die Pumpe anschließen',hole:()=>{
      if(this.app.steuerung.raum!==this.raum)return this.app.melde('Der Pumpentisch steht in '+this.raum+'.');
      this.wechsle(true);this.app.geraeteplatz.oeffne(this);
    }};
  }
  blick(){
    const m=this.detail?[D,Y+.07,-.01]:[-.034,Y+.127,.01];
    if(this.rohr&&!this.detail)return {mitte:this.T.g.localToWorld(new THREE.Vector3(...(this.dran?[.12,Y+.6,.12]:[F.R.x,Y+F.R.y,F.R.z]))),w:this.T.w,a:.06,b:.08,breite:this.dran?1.35:.4,hoch:this.dran?1.4:1.22,von:.6};
    return {mitte:this.T.g.localToWorld(new THREE.Vector3(...m)),w:this.T.w,a:.06,b:.5,breite:this.detail?.51:1.55,hoch:this.detail?.32:.78,von:.27};
  }
  raeumeAuf(){
    this.schalte(false);this.auf=true;this.p=P0;this.zeiger=this.dreht=0;
    this.messen=this.verbunden=this.getrennt=this.detail=this.absolut=false;
    this.paar=this.rohr=false;this.ergebnis='';this.einheit=this.spalt=this.lupe=0;this.legeRohr();
    lehr.verwende(this.haelften,false);
    this.stelle(0);this.richte();
  }
  wissen = '<li><b>Fallröhren:</b> In der blauen Röhre fallen Scheibe, Papier und Feder ohne Luft nebeneinander her. In der anderen bremst die Luft das Papier und die Feder. Alle Körper fallen gleich, solange nur die Gewichtskraft wirkt.</li><li>Der Diptron 3 ist hier mit zwei Druckaufnehmern modelliert. Der Relativdruck bezieht sich auf die Raumluft bei 1013 mbar. Unter −1 bar zeigt das Modell eine Bereichsüberschreitung. Wechsle dann auf Absolutdruck.</li><li>Wie viel Zug hält der Druckunterschied an den Magdeburger Halbkugeln aus? Rechne mit 10 cm Innendurchmesser und der Kreisfläche der Öffnung.</li><li><b>Auftriebswaage:</b> In Luft halten sich Styroporkugel und Gegengewicht die Waage. Beim Abpumpen sinkt die Kugel. Sie ist also schwerer als das Gegengewicht, nur trägt die Luft sie stärker, weil sie mehr davon verdrängt.</li><li><b>Klingel:</b> Beim Abpumpen wird sie leiser, obwohl der Klöppel weiter schlägt. Schall braucht einen Stoff, der ihn weiterträgt; Licht nicht.</li><li><b>Schaumkuss:</b> Die eingeschlossene Luft dehnt sich aus, wenn der Druck außen fehlt. Beim Belüften schrumpft er stärker, als er vorher war, denn ein Teil der Luft ist entwichen.</li><li><b>Druck:</b> Das Manometer zeigt, wie viel kleiner der Druck innen ist als außen. Außen sind es 1,013 bar. Wie groß ist er unter der Glocke?</li><li><b>Kraft:</b> F = Δp·A. Die Glocke hat 17 cm Innendurchmesser. Mit welcher Kraft drückt die Luft sie auf den Teller, und welche Masse hätte dieselbe Gewichtskraft?</li><li><b>Druck und Zeit:</b> die Pumpe einschalten und das Manometer alle 2 Sekunden ablesen. Um welchen Bruchteil sinkt der Druck unter der Glocke jedes Mal?</li>';
  frei(){return !this.an && this.p===P0;}
  wert(){
    if(!this.verbunden)return '– – –';
    const p=this.absolut?this.p:this.p-P0;
    if(p< -1000)return 'Bereich < −1 bar';
    return zahl(p*[.001,1,.1][this.einheit],[4,1,2][this.einheit]).replace('-','−')+[' bar',' mbar',' kPa'][this.einheit];
  }
  messgeraet(){this.messen=!this.messen;Ton.lampe();this.richte();this.app.unruhe();}
  verbinde(){this.verbunden=!this.verbunden;Ton.rad();this.richte();this.app.unruhe();}
  get station(){return this.rohr?2:+this.paar;}
  get art(){return this.rohr?1:0;}                                      // für das Tafelbild
  wechsle(ziel){
    if(this.da===false)this.stelleHin(true);ziel=+ziel;const paar=ziel===1;if(this.station===ziel)return;
    if(!this.frei())return this.app.melde('Vor dem Umstecken die Pumpe ausschalten und vollständig belüften.');
    this.paar=this.rohr=false;this.stelle(0);this.getrennt=false;this.ergebnis='';this.spalt=0;this.paar=paar;this.rohr=ziel===2;this.legeRohr();
    lehr.verwende(this.haelften,paar,true);
    this.richte();Ton.rad();this.app.beiHand?.();if(this.app.geraeteplatz.geraet===this)this.app.geraeteplatz.passe(true);this.app.unruhe();
  }
  // ------------------------------------------------------------ Fallröhren
  legeRohr(){this.dran=true;this.pr=P0;this.dreh=this.soll=0;for(const q of this.faller){q.u=F.FALLWEG;q.v=q.t=0;q.unten=true;}}
  get dreht_(){return this.dreh!==this.soll||this.faller.some(q=>!q.unten);}
  klemmeAb(){if(!this.dran||this.dreht_)return;this.pr=this.p;this.dran=false;Ton.rad();Ton.plopp(.3);this.richte();this.app.geraeteplatz.passe(true);this.app.unruhe();}
  klemmeAn(){if(this.dran||this.dreht_||this.soll%2)return;if(this.an)return this.app.melde('Schalte vor dem Anstecken die Pumpe aus.');this.dran=true;this.auf=false;this.p=this.pr;Ton.plopp(.3);this.richte();this.app.geraeteplatz.passe(true);this.app.unruhe();}
  wende(){if(this.dreht_)return;if(this.dran)return this.app.melde('Schließe zuerst den Hahn der Röhre und zieh den Schlauch ab.');this.soll++;for(const q of this.faller){q.u=q.v=q.t=0;q.unten=false;}Ton.rutscht();this.app.unruhe(3000);}
  fallschritt(dt){
    if(!this.dreht_)return false;
    if(this.dreh<this.soll){this.dreh=Math.min(this.soll,this.dreh+dt/.42);return true;}
    let rest=dt/(this.lupe?10:1);while(rest>0){const h=Math.min(rest,.001);rest-=h;for(const q of this.faller)if(!q.unten){F.falle(q,(q.seite<0?this.pr:P0)/P0,h);if(q.u>=F.FALLWEG){q.unten=true;if(!q.i&&this.nah(9))Ton.plopp(.5);}}}
    return true;
  }
  ziehe(){
    if(this.getrennt){this.getrennt=false;this.ergebnis='';}
    else if(this.zug>haltekraft(this.p,P0)){
      this.belueften();this.p=P0;this.getrennt=true;this.ergebnis='';Ton.plopp(.5);
    }else this.ergebnis='Die Halbkugeln halten bei '+this.zug+' N zusammen.';
    this.app.unruhe(800);
  }
  manometer() { return zahl((this.p - P0) / 1000, 2).replace('-', '−').replace('−0,00', '0,00') + ' bar'; } // mehr zeigt das Gerät nicht: Druck und Kraft soll man selbst ausrechnen
  fest = () => this.p < P0 - 25;
  nah(d) { const s = this.app.steuerung; return s.raum === this.T.raum && Math.hypot(s.x - this.T.x, s.z - this.T.z) < d; }
  tipp() {
    const n = ART[this.inhalt], leer = this.p < 12;
    if(this.messen && !this.verbunden)return 'Schließe die Messleitung des Diptron 3 an die Pumpe an.';
    if(this.messen && !this.absolut && this.p<P0-1000)return 'Der relative Messbereich ist überschritten. Wähle Absolutdruck.';
    if(this.auf && this.p!==P0)return 'Luft strömt ein. Sobald der Druck ausgeglichen ist, kannst du den Schlauch umstecken.';
    if(this.rohr){
      if(this.dreht_)return this.lupe?'Vergleiche links und rechts: Wer kommt zuerst unten an?':'Zu schnell? Schalte die Zeitlupe ein.';
      if(this.dran)return this.p<12?'Die blaue Röhre ist fast leer. Klemme sie ab, damit du sie umdrehen kannst.':this.an?'Die Pumpe saugt die Luft aus der blauen Röhre.':'In beiden Röhren liegen eine Metallscheibe, ein Stück Papier und eine Feder. Pumpe die blaue Röhre leer oder klemme sie mit Luft ab.';
      return this.pr<30?this.soll?'In der blauen Röhre fallen alle drei fast gleich. Was bremst sie in der anderen?':'Drehe die Röhren um. Was fällt links, was fällt rechts zuerst?':'In beiden Röhren ist noch Luft. '+(this.soll%2?'Drehe noch einmal, dann kannst du den Schlauch anstecken und abpumpen.':'Drehe um oder pumpe die blaue Röhre leer.');
    }
    if(this.paar){
      if(this.getrennt)return 'Die Halbkugeln haben sich getrennt. Luft ist eingeströmt. Setze sie für den nächsten Durchgang wieder zusammen.';
      if(this.ergebnis)return this.ergebnis+' Wie verändert sich das beim Belüften?';
      return 'Pumpe Luft ab. Schalte die Pumpe aus und versuche, die Halbkugeln auseinanderzuziehen. Der Innendurchmesser beträgt 10 cm.';
    }
    if (this.an && this.auf) return 'Der Hahn ist offen: Die Pumpe saugt nur Luft aus dem Raum an. Schließe ihn.';
    if (this.fest() && !this.an) return leer ? 'Der Hahn ist zu, das Vakuum hält. Belüfte langsam und schau noch einmal hin.' : 'Schalte die Pumpe wieder ein oder belüfte, um die Glocke abheben zu können.';
    if (n === 'leer') return this.an ? 'Die Pumpe läuft. Achte auf das Manometer.' : 'Stelle etwas unter die Glocke und schalte dann die Pumpe ein.';
    if (n === 'waage') return leer ? 'Die Kugel ist abgesunken, obwohl nichts dazugekommen ist. Was hat sie vorher getragen?' : this.an ? 'Beobachte den Balken der Waage.' : 'Der Balken steht waagrecht. Bleibt er das auch ohne Luft?';
    if (n === 'klingel') return !this.lautet ? 'Schalte die Klingel ein und danach die Pumpe.' : leer ? 'Der Klöppel schlägt, aber man hört fast nichts mehr.' : 'Höre genau hin, während der Druck sinkt.';
    return leer ? 'Und nun belüften: Wie groß ist er danach?' : this.an ? 'Der Schaumkuss wächst. Warum?' : this.drin[3].alt < 1 ? 'Er ist eingefallen. Stelle etwas anderes und dann einen neuen Schaumkuss unter die Glocke.' : 'Was passiert mit den vielen kleinen Luftblasen im Schaum?';
  }

  // ------------------------------------------------------------ Bedienung
  schalte(an = !this.an) {
    if(an===this.an || (an && this.getrennt))return;
    this.an=an;this.ergebnis='';Ton.lampe();if(an)this.schliesse();this.app.unruhe();
  }
  belueften() { if (this.auf) return; if (this.an) this.schalte(false); this.auf = true;this.ergebnis=''; if (this.fest() && this.nah(6)) Ton.zischt?.(1.6, .5 * (P0 - this.p) / P0); this.app.unruhe(); }
  schliesse() { if (!this.auf) return; this.auf = false; Ton.rad(); this.app.unruhe(); }
  stelle(i) { if (this.station || this.fest() || i === this.inhalt) return; this.inhalt = i; this.lautet = ART[i] === 'klingel' && this.lautet; this.drin[3].alt = 1; Ton.plopp(.3); this.richte(); this.app.unruhe(); }
  richte() { // alles, was vom Druck abhängt
    this.schlaeuche.forEach((g,i)=>g.visible=i===(this.rohr?this.dran?2:3:+this.paar));
    this.stativ.visible=this.gestell.visible=this.rohr;
    if(this.rohr){
      const d=this.dreh,m=d%1,w=(Math.floor(d)+m*m*(3-2*m))*PI,um=this.soll%2;this.gestell.rotation.z=w;this.rohrhahn.rotation.x=this.dran?0:PI/2;
      for(const q of this.faller){const o=um?-1:1,H=F.R.halb-.028,luft=q.seite<0?this.pr/P0:1,e=q.i===2?F.LANG:.002,[vx,vz]=F.VERSATZ[q.i],s=q.unten?0:sin(q.t*11+q.i)*luft;
        q.k.position.set(q.seite*F.R.seit+o*vx+(q.i?s*.0025:0),o*(H-q.u*(2*H-.002)-(1-q.u)*e),vz);q.k.rotation.set(q.i===1?s*.7:0,q.i===2?s*1.6:0,(um?PI:0)+(q.i?s*.22:0));}
    }
    this.kabel.forEach((g,i)=>g.visible=i===+this.verbunden);
    this.paarteile.forEach((g,i)=>{g.visible=this.paar;g.position.x=PAAR[0]+this.spalt*i;});
    this.zeige(this.messen?this.wert():'');
    this.drin.forEach((o, i) => { o.G.visible = i === this.inhalt; }); this.nadel.rotation.z = -winkel(klemm(this.zeiger, 0, 1)); this.griffHahn.rotation.y = .56 + (this.auf ? 0 : PI / 2);
    const W = this.drin[1]; W.balken.rotation.z = W.w; W.faden.rotation.z = -W.w; const S = this.drin[3], f = this.p / P0, k = S.alt * (1 + 1.05 * (1 - f) ** 1.5); S.haube.scale.set(1 + (k - 1) * .62, k * (S.alt < 1 ? .86 : 1), 1 + (k - 1) * .62);
  }
  schritt(dt) {
    let bewegt = false; const alt = this.p; this.dreht += ((this.an ? 1 : 0) - this.dreht) * Math.min(1, dt * (this.an ? 5 : 2.5));
    if(this.rohr){if(this.fallschritt(dt))bewegt=true;if(this.dran)this.pr=this.p;}
    const ziel=this.getrennt?.103:0;
    if(this.spalt!==ziel){
      this.spalt+=klemm(ziel-this.spalt,-.4*dt,.4*dt);bewegt=true;
    }
    if (this.auf) this.p += (P0 - this.p) * (1 - Math.exp(-dt / TAU_AUF)); else if (this.an && this.dreht > .3) this.p += (REST - this.p) * (1 - Math.exp(-dt * this.dreht / TAU)); if (P0 - this.p < .4) this.p = P0; if (this.p !== alt) bewegt = true;
    const z = (P0 - this.p) / 1000 + (this.an ? .004 * Math.random() : 0); if (Math.abs(z - this.zeiger) > 1e-5) { this.zeiger += (z - this.zeiger) * Math.min(1, dt * 9); bewegt = true; }
    const n = ART[this.inhalt], W = this.drin[1]; if (n === 'waage') { const soll = -.44 * (1 - this.p / P0); W.v += ((soll - W.w) * 26 - W.v * 2.1) * Math.min(dt, .05); W.w += W.v * Math.min(dt, .05); if (Math.abs(W.v) > 1e-4 || Math.abs(soll - W.w) > 1e-4) bewegt = true; } else { W.w = -.44 * (1 - this.p / P0); W.v = 0; }
    if (n === 'schaumkuss' && this.p < 60) this.drin[3].zuletzt = true; if (n !== 'schaumkuss') this.drin[3].zuletzt = false; if (this.drin[3].zuletzt && this.auf && this.p > 300) { this.drin[3].alt = 1 - .3 * klemm((this.p - 300) / 700, 0, 1); if (this.p === P0) this.drin[3].zuletzt = false; }
    if (n === 'klingel' && this.lautet) { const K = this.drin[2]; K.takt += dt; K.kloeppel.rotation.x = .12 * sin(K.takt * 62); K.kloeppel.rotation.y = -.1 + .16 * sin(K.takt * 62); bewegt = true; if (K.takt - (K.schlag || 0) > .1) { K.schlag = K.takt; if (this.nah(9)) { const s = this.app.steuerung, d = Math.hypot(s.x - this.T.x, s.z - this.T.z); Ton.glocke?.((.004 + .2 * (this.p / P0) ** .9) / (1 + .25 * d * d)); } } }
    if (this.dreht > .02) { bewegt = true; const s = this.app.steuerung, d = Math.hypot(s.x - this.T.x, s.z - this.T.z), laut = s.raum === this.T.raum ? (.1 + .05 * this.p / P0) * this.dreht / (1 + .3 * d * d) : 0; summen(laut, 24 + 25 * this.dreht, 'pumpe'); this.brummt = laut > 0; } else if (this.brummt) { summen(0, 0, 'pumpe'); this.brummt = false; }
    if (bewegt) this.richte(); return bewegt && this.nah(14);
  }
}
let vakuum = null;
export function baueVakuum(app) { const T = moebel.find(t => t.plan.belegt === 'vakuum'); if (T) app.vakuum = vakuum = new Vakuum(app, T); }
export const vakuumSchritt = dt => vakuum?.schritt(dt) || false;
