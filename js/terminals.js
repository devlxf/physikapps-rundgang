// Deckenterminals in A314 und A316 (Fotos 121438, 121525, 120015): klappen
// auf Knopfdruck herunter. Das Bedienfeld hängt über dem Waschbecken neben dem
// Pult (Fotos 121511, 120022).
// Strom: Ein Notaus – am Terminal, am Bedienfeld oder neben der Tür – schaltet
// alle Steckdosen des Saals ab. Danach erst entriegeln, dann am Bedienfeld
// wieder einschalten. Die Bananenbuchsen aller Terminals hängen parallel am
// Lehrerterminal und führen, was das Netzgerät auf dem Pult dort einspeist.
import * as THREE from 'three';
import { schulbild } from './schulbild.js';
import { TERMINALS, TERMINALSEITEN, MOEBEL, RAEUME } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { mat, leinwand, texturMat } from './material.js';
import { Antrieb } from './licht.js';
import { pulte, biegsam } from './pult.js';

const PI = Math.PI, ACHSE = 2.365, ARM = .66, B = .6, H = .19, T = .12; // Kopf: Breite, Höhe, Tiefe
export const saele = {}, sperren = [], beiNotaus = [];    // sperren: heruntergefahrene Köpfe, an denen man nicht vorbeikommt
// A313 hat keine Terminals, nur den Not-Aus an der Wand. Er schaltet keine Steckdosen, löst aber den Escape-Room aus
const sammlung = { raum: 'A313', ein: true, notaus: [], offen: false, pruefe() { sammlung.offen = true; } };
export const alleNotaus = raum => (raum === 'A313' ? sammlung : saele[raum])?.notaus || [];
const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');
const schrift = (g, t, x, y, px, f = '#e8e8e4', dick = 600) => { g.fillStyle = f; g.font = `${dick} ${px}px Arial, Helvetica, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
const kreis = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// ---------------------------------------------------------------- Kopf
const rand = (n = 16) => { const o = [], u = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, y = H / 2 - .052 * t * t; o.push([t * B / 2, y]); u.push([-t * B / 2, -y]); } return [...o, ...u].map(p => new THREE.Vector2(...p)); };
const kopfG = new THREE.ExtrudeGeometry(new THREE.Shape(rand()), { depth: T - .02, bevelEnabled: true, bevelThickness: .01, bevelSize: .008, bevelOffset: -.008, bevelSegments: 2 }).translate(0, 0, -(T - .02) / 2);
const frontG = (() => { const g = new THREE.ShapeGeometry(new THREE.Shape(rand().map(p => p.multiplyScalar(.968)))), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / B + .5, p.getY(i) / H + .5); return g; })();
const FELD = .078, MODUL = .033, REIHE = .04;  // Mitte der schwarzen Felder, darin zwei mal zwei Einsätze
let frontbild; const front = () => frontbild ||= leinwand(1200, 380, (g, b, h) => {
  const X = x => (x / B + .5) * b, Y = y => (.5 - y / H) * h, m = 2000, v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#c3c5c4'); v.addColorStop(1, '#a5a7a6'); g.fillStyle = v; g.fillRect(0, 0, b, h);
  const schuko = (x, y, f, ring) => { kreis(g, X(x), Y(y), 43, ring); const k = g.createRadialGradient(X(x), Y(y) - 8, 6, X(x), Y(y), 40); k.addColorStop(0, f[0]); k.addColorStop(1, f[1]); kreis(g, X(x), Y(y), 38, k); for (const d of [-15, 15]) kreis(g, X(x) + d, Y(y), 5, '#000'); g.fillStyle = '#a9a9a4'; for (const d of [-37, 27]) g.fillRect(X(x) - 5, Y(y) + d, 10, 10); };
  const bananen = (x, y) => { for (const d of [-20, 20]) { kreis(g, X(x) + d, Y(y) - 14, 14, '#8b8f93'); kreis(g, X(x) + d, Y(y) - 14, 10, '#1a1b1d'); kreis(g, X(x) + d, Y(y) - 14, 5, '#000'); } kreis(g, X(x), Y(y) + 20, 13, '#2f9a48'); g.fillStyle = '#e6d02c'; g.beginPath(); g.arc(X(x), Y(y) + 20, 13, -.6, 1.6); g.fill(); kreis(g, X(x), Y(y) + 20, 7, '#111'); };
  for (const s of [-1, 1]) {
    g.fillStyle = '#17181a'; g.beginPath(); g.roundRect(X(s * FELD) - 137, Y(0) - 166, 274, 332, 12); g.fill(); g.fillStyle = '#2b2d30'; for (const x of [-1, 1]) for (const y of [-1, 1]) { g.beginPath(); g.roundRect(X(s * FELD + x * MODUL) - 58, Y(y * REIHE) - 58, 116, 116, 7); g.fill(); }
  }
  g.fillStyle = '#f2c51d'; g.fillRect(X(-FELD - MODUL) - 56, Y(REIHE) - 56, 112, 112); schrift(g, 'NOT-AUS', X(-FELD - MODUL), Y(REIHE) + 48, 15, '#222', 800);
  schuko(-FELD + MODUL, REIHE, ['#0c0d0e', '#303336'], '#3d4044'); schuko(-FELD + MODUL, -REIHE, ['#0c0d0e', '#303336'], '#3d4044'); schuko(FELD + MODUL, REIHE, ['#5d0e0c', '#a52019'], '#7a1712'); bananen(-FELD - MODUL, -REIHE); bananen(FELD + MODUL, -REIHE);
  for (const d of [-26, 26]) { g.fillStyle = '#cfd1cf'; g.fillRect(X(FELD - MODUL) - 40, Y(REIHE) + d - 18, 80, 36); g.fillStyle = '#0a0b0c'; g.fillRect(X(FELD - MODUL) - 26, Y(REIHE) + d - 12, 52, 24); g.fillRect(X(FELD - MODUL) - 13, Y(REIHE) + d + 10, 26, 8); }
  g.fillStyle = '#4a63a8'; g.fillRect(X(FELD - MODUL) - 40, Y(-REIHE) - 40, 80, 26); g.fillStyle = '#c9cbca'; g.fillRect(X(FELD - MODUL) - 40, Y(-REIHE), 34, 16); g.fillRect(X(FELD - MODUL) + 6, Y(-REIHE), 34, 16); for (const [d, f] of [[-26, '#5bbf6a'], [0, '#5a9bd8'], [26, '#d86a8a']]) kreis(g, X(FELD - MODUL) + d, Y(-REIHE) + 36, 9, f);
  for (const [x, t] of [[-FELD - MODUL, 'Kleinspannung'], [-FELD + MODUL, '230 V'], [FELD - MODUL, 'Daten'], [FELD + MODUL, 'Kleinspannung']]) schrift(g, t, X(x), Y(0) + 155, 15);
  schrift(g, 'EDV', X(FELD + MODUL), Y(0) + 1, 14); schrift(g, 'Netz', X(FELD - MODUL), Y(0) + 1, 14); schrift(g, '230 V', X(-FELD + MODUL), Y(0) + 1, 14);
});
const scheinbild = () => scheinbild.t ||= leinwand(128, 128, g => { const k = g.createRadialGradient(64, 64, 2, 64, 64, 64); k.addColorStop(0, 'rgba(255,236,200,1)'); k.addColorStop(.18, 'rgba(255,205,130,.55)'); k.addColorStop(.5, 'rgba(255,170,80,.14)'); k.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
const griffkasten = (ziel, b, h, t, x, y, z, aktion) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = aktion; ziel.add(m); return m; };
const einzelteile = (ziel, raum, baue) => { const s = new Sammler(raum), g = new THREE.Group(); baue(s); s.fertig(g); ziel.add(g); return g; };
// Glühlicht: Material des Glaskolbens und Lichtschein davor
class Glut {
  constructor(ziel, x, y, z, gross) { this.m = new THREE.SpriteMaterial({ map: scheinbild(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }); this.s = new THREE.Sprite(this.m); this.s.position.set(x, y, z); this.gross = gross; ziel.add(this.s); this.setze(0); }
  setze(h) { this.s.visible = h > .003; this.m.opacity = Math.min(1, h * 1.2); const k = this.gross * (.35 + .65 * Math.min(1.5, h)); this.s.scale.set(k, k, 1); this.kolben?.color.setRGB(.16 + h * 1.4, .13 + h * .95, .1 + h * .5); }
}

// ---------------------------------------------------------------- Not-Aus-Taster
function notaus(S, ziel, x, y, z, ort, raeume, r = .019) {
  const n = { ort, an: false, setze(an) { n.an = an; pilz.position.z = z - (an ? .009 : 0); pilz.rotation.z = an ? 0 : .5; if (an) S.ein = false; S.pruefe(); } }, pilz = einzelteile(ziel, S.raum, s => s.zyl('orange', r, .012, 0, 0, .02, { rx: PI / 2, n: 24, r2: r * .9 }).zyl('rot', r * .6, .018, 0, 0, .008, { rx: PI / 2, n: 18 })); pilz.position.set(x, y, z); S.notaus.push(n);
  n.griff = griffkasten(ziel, .066, .066, .05, x, y, z + .01, { raeume, reichweite: 2.4, text: () => n.an ? 'Notaus entriegeln' : 'Notaus drücken', tun: () => { n.setze(!n.an); if (n.an) for (const f of beiNotaus) f(S.raum, n); } });
}

// ---------------------------------------------------------------- Terminal
function terminal(S, t, welt) {
  const g = new THREE.Group(), arm = new THREE.Group(), kopf = new THREE.Group(), raum = S.raum; g.position.set(t.x, ACHSE, t.z); g.rotation.y = t.vorn > 0 ? 0 : PI; g.add(arm); arm.add(kopf); kopf.position.y = -ARM; gruppe(welt, raum).add(g);
  const s = new Sammler(raum); s.zyl('geraet', .026, ARM - .06, 0, -(ARM - .06) / 2, 0, { n: 18 }).dazu('geraet', kopfG, 0, -ARM, 0).kasten('schwarz', .09, .05, .1, 0, .02, 0);
  for (const v of [-1, 1]) s.zyl('weiss', .03, .012, v * .222, -ARM, T / 2 + .004, { rx: PI / 2, n: 24 }).zyl('weiss', .014, .05, v * .222, -ARM + .004, T / 2 + .03, { rx: PI / 2, n: 16 }).zyl('gelb', .026, .013, v * .226, -ARM + .016, T / 2 + .06, { rx: PI / 2 - .5, rz: v * .3, n: 24 }).rohr('messing', [[v * .222, -ARM, T / 2 + .045], [v * .236, -ARM - .05, T / 2 + .055]], .008, 8, false).zyl('messing', .011, .012, v * .229, -ARM - .025, T / 2 + .05, { n: 14 });
  s.fertig(arm); const f = new THREE.Mesh(frontG, texturMat(front(), raum, { roughness: .42 })); f.position.z = T / 2 + .0006; kopf.add(f);
  const r = [], q = { t, g, arm, kopf, raeume: r, led: null, birne: null, stecker: null, dosen: new Set() }; const z = T / 2;
  q.led = new THREE.Mesh(new THREE.CircleGeometry(.0042, 14), mat('ledgruen', raum)); q.led.position.set(-FELD, .076, z + .0014); kopf.add(q.led);
  notaus(S, kopf, -FELD - MODUL, REIHE, z, t.lehrer ? 'am Lehrerterminal' : 'an einem Terminal ' + (t.gruppe === 'Fensterseite' ? 'der Fensterseite' : 'der Türseite'), r);
  // Eine belegte Dose bleibt für die Dauer des Versuchs reserviert.
  const steck = y => { if(q.dosen.has(y)) return; if (q.stecker) { q.stecker.removeFromParent(); q.stecker = null; } else { const p = q.stecker = einzelteile(kopf, raum, s => s.zyl('weiss', .021, .03, 0, 0, .014, { rx: PI / 2, n: 24 })); p.position.set(-FELD + MODUL, y, z); const m = new THREE.MeshBasicMaterial({ toneMapped: false }), k = new THREE.Mesh(new THREE.SphereGeometry(.02, 18, 12, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2), m); k.position.z = .029; p.add(k); p.glut = new Glut(p, 0, 0, .055, .34); p.glut.kolben = m; } S.pruefe(); };
  for (const y of [REIHE, -REIHE]) griffkasten(kopf, .06, .066, .04, -FELD + MODUL, y, z, { raeume: r, reichweite: 2.4, text: () => q.dosen.has(y) ? 'Steckdose · Versuchsaufbau' : q.stecker ? 'Prüflampe abziehen' + (S.ein ? '' : ' · Steckdose ohne Strom') : 'Prüflampe in die Steckdose stecken', tun: () => steck(y) });
  // Bananenbuchsen: am Lehrerterminal speist das Netzgerät ein, an den anderen lässt sich eine Lampe anschließen
  const lampe = () => {
    if (q.birne) { q.birne.removeFromParent(); q.birne = null; } else {
      const x = -FELD - MODUL, y = -REIHE + .007, p = q.birne = einzelteile(kopf, raum, s => { for (const [v, m] of [[-1, 'rot'], [1, 'blau']]) s.zyl(m, .0055, .035, x + v * .01, y, z + .016, { rx: PI / 2, n: 12 }).rohr(m, [[x + v * .01, y, z + .032], [x + v * .013, y - .03, z + .05], [x + v * .02, y - .1, z + .04], [x + v * .014, y - .155, z + .035]], .0022, 6); s.zyl('schwarz', .02, .016, x, y - .165, z + .035, { n: 24 }).zyl('messing', .0065, .014, x, y - .18, z + .035, { n: 14 }); });
      const m = new THREE.MeshBasicMaterial({ toneMapped: false }), k = new THREE.Mesh(new THREE.SphereGeometry(.012, 18, 14), m); k.scale.y = 1.15; k.position.set(x, y - .197, z + .035); p.add(k); p.glut = new Glut(p, x, y - .197, z + .055, .5); p.glut.kolben = m; p.hell = 0; p.kaputt = false;
    } S.pruefe();
  };
  for (const v of [-1, 1]) griffkasten(kopf, .06, .066, .04, v * FELD + (v < 0 ? -MODUL : MODUL), -REIHE, z, { raeume: r, reichweite: 2.4, tun: () => t.lehrer ? S.netzgeraet.schliesseAn() : lampe(),
    text: () => t.lehrer ? (S.netzgeraet.an ? 'Netzgerät abklemmen' : 'Netzgerät an die Bananenbuchsen anschließen') : q.birne ? (q.birne.kaputt ? 'durchgebrannte Lampe entfernen' : 'Lampe entfernen') + ' · ' + S.spannungstext() : 'Lampe 12 V anschließen · ' + S.spannungstext() });
  if(!t.lehrer){
    const a=q.antrieb=new Antrieb('Terminal',5);
    a.stelle=()=>q.stelle(a.ist);
    // Die Taste liegt in der freien Mitte. Die Anschlüsse und der Notaus
    // bleiben separat erreichbar, auch wenn man von vorne darauf schaut.
    const taste=einzelteile(kopf,raum,s=>s.kasten('anthrazit',.068,.046,.006,0,0,z+.004)
      .kasten('weiss',.024,.005,.002,-.009,0,z+.008,0,0,.62)
      .kasten('weiss',.024,.005,.002,.009,0,z+.008,0,0,-.62));
    q.hub=griffkasten(kopf,.176,.175,.157,0,0,0,{raeume:[raum],reichweite:2.25,
      text:()=>a.text(),tun:()=>{a.eile=0;a.druecke();}});
    q.pfeil=taste;
  }
  q.stelle = a => { const e = a * a * (3 - 2 * a); arm.rotation.x = -PI / 2 * (1 - e); r.length = 0; if (a > .97) r.push(raum); q.unten = a > .8; if(q.pfeil)q.pfeil.rotation.z=a>.5?0:PI; };
  q.stelle(t.lehrer ? 1 : 0); q.g = g; return q;
}

// ---------------------------------------------------------------- Bedienfeld über dem Waschbecken
function bedienfeld(S, welt) {
  const m = MOEBEL.find(m => m.art === 'medien' && m.raum === S.raum), g = new THREE.Group(), P = .088, n = 11, L = n * P, X = i => (i - (n - 1) / 2) * P, O = .031, Z = .0665; g.position.set(m.x, 1.245, m.z); g.rotation.y = m.dreh * PI / 180 + PI; gruppe(welt, S.raum).add(g);
  const bild = leinwand(n * 176, 280, (c, b, h) => {
    c.fillStyle = '#c9cbcb'; c.fillRect(0, 0, b, h); const m = i => i * 176 + 88, o = 78, u = 200, knopf = (x, y) => { kreis(c, x, y, 30, '#5a5d61'); kreis(c, x, y, 25, '#a7aaac'); kreis(c, x, y, 21, '#bfc1c2'); }, schloss = (x, y) => { kreis(c, x, y, 27, '#8e9194'); kreis(c, x, y, 19, '#d5d7d8'); c.fillStyle = '#222'; c.fillRect(x - 3, y - 12, 6, 24); }, wippe = (x, y) => { c.fillStyle = '#6b6e72'; c.beginPath(); c.roundRect(x - 42, y - 24, 84, 48, 23); c.fill(); c.save(); c.beginPath(); c.roundRect(x - 36, y - 19, 72, 38, 18); c.clip(); c.fillStyle = '#b3352b'; c.fillRect(x - 36, y - 19, 36, 38); c.fillStyle = '#2f8f55'; c.fillRect(x, y - 19, 36, 38); c.restore(); kreis(c, x, y, 7, '#f4f4f0'); };
    for (let i = 0; i < n; i++) { c.fillStyle = '#161719'; c.beginPath(); c.roundRect(m(i) - 80, 14, 160, 252, 10); c.fill(); c.strokeStyle = '#33363a'; c.lineWidth = 3; c.strokeRect(m(i) - 74, 21, 148, 116); c.strokeRect(m(i) - 74, 143, 148, 116); }
    const T = (t, i, y) => schrift(c, t, m(i), y, 19); schloss(m(0), o - 8); T('Haupt', 0, 124); schloss(m(1), o - 8); T('Steckdosen', 1, 124); T('ein', 1, 246); T('Notaus', 2, 124); c.fillStyle = '#f2c51d'; c.fillRect(m(3) - 68, 149, 136, 104); schrift(c, 'NOT-AUS', m(3), 242, 17, '#222', 800); knopf(m(3), o - 8); schloss(m(4), o - 8); T('Klein-', 4, 124); T('spannung', 4, 246);
    knopf(m(5), o - 8); knopf(m(6), o - 8); knopf(m(6), u - 8); for (const [i, y, t] of [[7, o, 'links'], [8, o, 'rechts'], [7, u, 'alle']]) { wippe(m(i), y - 10); T(t, i, y + 46); } knopf(m(9), o - 8);
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(L, .14), texturMat(bild, S.raum, { roughness: .4 })); f.position.z = Z - .0055; g.add(f);
  const licht = (i, y) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .006, 20).rotateX(PI / 2), mat('ledgruen', S.raum)); l.position.set(X(i), y, Z - .003); g.add(l); return l; }; S.lampen = { ein: licht(1, -O + .004), klein: licht(4, -O + .004), notaus: licht(2, O + .004) };
  notaus(S, g, X(3), -O + .006, Z - .008, 'am Bedienfeld', [S.raum], .017);
  const feld = (i, y, text, tun, h = .06) => griffkasten(g, .08, h, .04, X(i), y, Z - .01, { raeume: [S.raum], reichweite: 2.2, text, tun });
  feld(1, 0, () => { const n = S.notaus.find(n => n.an); return S.ein ? 'Steckdosen aller Terminals ausschalten' : n ? `Steckdosen gesperrt: zuerst den Notaus ${n.ort} entriegeln` : 'Steckdosen aller Terminals einschalten'; }, () => { if (S.ein) S.ein = false; else if (!S.notaus.some(n => n.an)) S.ein = true; S.pruefe(); }, .125);
  const gruppentaste=(i,y,name,l)=>{
    const ziel=()=>l.some(a=>a.laeuft)?-1:l.some(a=>a.soll<1)?1:0;
    feld(i,y,()=>name+[' anhalten',' hochfahren',' herunterfahren'][ziel()+1],()=>{
      const z=ziel();
      for(const a of l){a.eile=0;if(z<0)a.soll=a.ist;else a.soll=a.letztes=z;}
    });
  };
  for(const [seite,i] of [['links',7],['rechts',8]]){
    const ort=TERMINALSEITEN[S.raum][seite];
    gruppentaste(i,O,'Terminals '+seite+' ('+ort+')',S.terminals.filter(q=>q.antrieb&&q.t.gruppe===ort).map(q=>q.antrieb));
  }
  gruppentaste(7,-O,'Alle Terminals',S.antriebe);
}

// ---------------------------------------------------------------- Pult: Netzgerät und Bildschirm
const STUFEN = [0, 2, 4, 6, 8, 10, 12, 15, 18, 21, 24];
function pultgeraete(S) {
  const m = MOEBEL.find(m => m.art === 'pult' && m.raum === S.raum), g = new THREE.Group(), y = .77, P = pulte[S.raum], V = m.dreh ? -1 : 1; P.oben.add(g); // V: In A316 steht alles seitenverkehrt auf dem Pult
  // Die Gruppe // fährt mit dem Pult hoch und herunter; +z zeigt zur Tafel, dort sitzt die Lehrkraft
  // Bildschirm am Lehrerterminal
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(.53, .305), new THREE.MeshBasicMaterial({ map: schulbild, toneMapped: false })); schirm.position.set(V * -.3, y + .302, .0675); schirm.rotation.x = .08; schirm.rotation.order = 'YXZ'; schirm.visible = false; g.add(schirm); S.schirm = { m: schirm, an: true };
  griffkasten(g, .56, .34, .05, V * -.3, y + .3, .05, { raeume: [S.raum], reichweite: 2, text: () => 'Bildschirm ' + (S.schirm.an ? 'ausschalten' : 'einschalten') + (S.ein ? '' : ' · ohne Strom'), tun: () => { S.schirm.an = !S.schirm.an; S.pruefe(); } });
  // Labornetzgerät: Anzeige für Spannung und Strom, Tasten − und +, Ausgang ein/aus
  const n = S.netzgeraet = { an: false, ausgang: false, stufe: 0, strom: 0 }, gk = new THREE.Group(); gk.position.set(V * -.73, y, .02); gk.visible = false; g.add(gk);
  const c = document.createElement('canvas'); c.width = 512; c.height = 448; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const s = new Sammler(S.raum); s.kasten('anthrazit', .16, .14, .2, 0, .078, 0).kasten('schwarz', .164, .144, .012, 0, .078, .097); for (const a of [-1, 1]) for (const b of [-1, 1]) s.zyl('schwarz', .009, .008, a * .06, .004, b * .08, { n: 12 });
  s.zyl('schwarz', .0055, .03, -.026, .026, .118, { rx: PI / 2, n: 14 }).zyl('blau', .0065, .022, -.026, .026, .13, { rx: PI / 2, n: 14 }).zyl('rot', .0065, .022, .026, .026, .13, { rx: PI / 2, n: 14 }).zyl('schwarz', .0055, .03, .026, .026, .118, { rx: PI / 2, n: 14 }).fertig(gk);
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(.15, .131), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), grund = new THREE.Mesh(new THREE.PlaneGeometry(.15, .131), texturMat(tex, S.raum, { roughness: .5 })); tafel.position.set(0, .079, .1034); grund.position.copy(tafel.position); tafel.visible = false; gk.add(grund); // Anzeige leuchtet nur in den Ziffern: siehe male()
  const ziffern = new THREE.CanvasTexture(document.createElement('canvas')); ziffern.image.width = 512; ziffern.image.height = 120; ziffern.colorSpace = THREE.SRGBColorSpace; const zf = new THREE.Mesh(new THREE.PlaneGeometry(.15, .0352), new THREE.MeshBasicMaterial({ map: ziffern, toneMapped: false })); zf.position.set(0, .1225, .1038); gk.add(zf);
  n.male = () => { const q = ziffern.image.getContext('2d'), U = STUFEN[n.stufe]; q.fillStyle = '#170706'; q.fillRect(0, 0, 512, 120); if (S.ein) { q.font = '700 78px ui-monospace, Consolas, monospace'; q.textBaseline = 'middle'; q.textAlign = 'right'; q.fillStyle = '#ff5a3c'; q.fillText(zahl(U), 200, 64); q.fillText(zahl(n.strom, 2), 462, 64); q.font = '600 34px Arial, Helvetica, sans-serif'; q.textAlign = 'left'; q.fillText('V', 206, 78); q.fillText('A', 468, 78); if (n.ausgang) kreis(q, 24, 24, 9, '#4dff7a'); } ziffern.needsUpdate = true; };
  { const q = c.getContext('2d'); q.fillStyle = '#2a2f36'; q.fillRect(0, 0, 512, 448); schrift(q, 'Labornetzgerät 0–24 V', 256, 152, 26); for (const [x, t] of [[88, '−'], [256, '+']]) { q.fillStyle = '#d5d7d8'; q.beginPath(); q.roundRect(x - 60, 182, 120, 92, 10); q.fill(); schrift(q, t, x, 230, 72, '#22262a', 700); } q.fillStyle = '#c0572f'; q.beginPath(); q.roundRect(364, 182, 120, 92, 10); q.fill(); schrift(q, 'ein/aus', 424, 230, 28); schrift(q, 'Spannung', 172, 296, 22, '#b9c0c6'); schrift(q, 'Ausgang', 424, 296, 22, '#b9c0c6'); schrift(q, '−', 120, 360, 40); schrift(q, '+', 392, 360, 40); tex.needsUpdate = true; }
  // Kabel zu den Bananenbuchsen des Lehrerterminals (linkes Feld, von der Lehrkraft aus gesehen)
  const te = S.terminals.find(t => t.t.lehrer), kx = te.t.x - m.x, kz = (te.t.z - m.z) * (m.dreh ? -1 : 1), bx = kx - FELD - MODUL, W = p => p.map(([x, ...q]) => [V * x, ...q]), by = ACHSE - ARM - REIHE + .007, bz = kz + T / 2, k = new Sammler(S.raum);
  for (const [v, f] of V < 0 ? [[1, 'blau'], [-1, 'rot']] : [[-1, 'blau'], [1, 'rot']]) k.zyl(f, .0055, .035, V * (bx + v * .01), by, bz + .016, { rx: PI / 2, n: 12 }).rohr(f, W([[bx + v * .01, by, bz + .033], [bx + v * .012, by - .05, bz + .08], [bx - .1 + v * .02, by - .35, bz + .14], ...(bx < -.3 ? [[-.73 + .2 + v * .012, y + .2, .1]] : [[bx - .1 + v * .012, y + .3, -.12], [bx - .22, y + .006, -.29 + v * .008], [-.36, y + .006, -.3 + v * .008], [-.52 + v * .008, y + .006, -.16]]), // hängt das Terminal weiter rechts, läuft das Kabel hinter dem Bildschirm
      [-.73 + .155 + v * .006, y + .02, .1 - v * .008], [-.73 + .11, y + .005, .165 - v * .008], [-.73 + v * .026 + .02, y + .008, .19 - v * .012], [-.73 + v * .026, y + .022, .172 - v * .006], [-.73 + v * .026, y + .026, .14]]), .0028, 6);
  const kabel = new THREE.Group(); k.fertig(kabel); kabel.visible = false; P.T.g.add(kabel); biegsam(P, kabel, 1.65, 1); const ort = [];
  const feld = (x, b, text, tun) => griffkasten(gk, b, .05, .03, x, .062, .11, { raeume: ort, reichweite: 2, text, tun });
  const U = () => zahl(STUFEN[n.stufe], 0) + ' V'; feld(-.05, .048, () => n.stufe ? 'Spannung verringern · ' + U() : 'Spannung steht auf 0 V', () => { n.stufe = Math.max(0, n.stufe - 1); S.pruefe(); }); feld(0, .048, () => n.stufe < STUFEN.length - 1 ? 'Spannung erhöhen · ' + U() : 'höchste Spannung · ' + U(), () => { n.stufe = Math.min(STUFEN.length - 1, n.stufe + 1); S.pruefe(); }); feld(.05, .048, () => 'Ausgang ' + (n.ausgang ? 'ausschalten' : 'einschalten') + ' · ' + U(), () => { n.ausgang = !n.ausgang; S.pruefe(); });
  n.schliesseAn = () => { n.an = !n.an; gk.visible = kabel.visible = n.an; ort.length = 0; if (n.an) { ort.push(S.raum); n.stufe = 0; n.ausgang = true; } S.pruefe(); }; n.male();
}

// ---------------------------------------------------------------- Aufbau, Stromkreis, Takt
export function baueTerminals(welt) {
  for (const raum of new Set(TERMINALS.map(t => t.raum))) {
    const S = saele[raum] = { raum, ein: true, notaus: [], terminals: [] };
    // Spannung an den Bananenbuchsen
    Object.defineProperty(S, 'U', { get: () => S.ein && S.netzgeraet?.an && S.netzgeraet.ausgang ? STUFEN[S.netzgeraet.stufe] : 0 }); S.spannungstext = () => S.U ? `es liegen ${zahl(S.U, 0)} V an` : 'keine Spannung';
    S.pruefe = () => { // nach jedem Schaltvorgang: Leuchten und Verbraucher nachziehen
      const gesperrt = S.notaus.some(n => n.an), l = (m, an, f = 'ledgruen') => { m.material = mat(an ? f : 'ledaus', raum); }; for (const t of S.terminals) l(t.led, S.ein); l(S.lampen.ein, S.ein); l(S.lampen.klein, S.U > 0); l(S.lampen.notaus, gesperrt, 'ledrot');
      for (const t of S.terminals) if (t.stecker) t.stecker.glut.setze(S.ein ? .8 : 0); S.schirm.m.visible = S.schirm.an && S.ein; S.offen = true;
    };
    for (const t of TERMINALS) if (t.raum === raum) S.terminals.push(terminal(S, t, welt));
    S.antriebe=S.terminals.map(q=>q.antrieb).filter(Boolean);
    bedienfeld(S, welt); pultgeraete(S);
    // Notaus neben der Tür (Fotos 121426, 115959)
    { const r = RAEUME[raum], g = new THREE.Group(); raum === 'A314' ? g.position.set(r.x1, 1.5, 9.5) : g.position.set(7.08, 1.56, r.z0); g.rotation.y = raum === 'A314' ? -PI / 2 : 0; gruppe(welt, raum).add(g); einzelteile(g, raum, s => s.kasten('gelb', .075, .075, .03, 0, 0, .015)); notaus(S, g, 0, 0, .03, 'neben der Tür', [raum], .02); }
    sperren.push((x, z) => S.terminals.some(t => t.unten && !t.t.lehrer && Math.abs(x - t.t.x) < B / 2 + .14 && Math.abs(z - t.t.z) < .2)); S.pruefe();
  }
  // Not-Aus in A313 zwischen Tafel und Tür (Foto 122009)
  const g = new THREE.Group(); g.position.set(13.5, 1.56, RAEUME.A313.z1); g.rotation.y = PI; gruppe(welt, 'A313').add(g); einzelteile(g, 'A313', s => s.kasten('gelb', .08, .08, .03, 0, 0, .015)); notaus(sammlung, g, 0, 0, .03, 'neben der Tafel', ['A313'], .02);
}
export function terminalSchritt(dt) {
  let bewegt = sammlung.offen; sammlung.offen = false;
  for (const raum in saele) {
    const S = saele[raum]; for (const a of S.antriebe) if (a.schritt(dt)) bewegt = true; if (!S.offen) continue; bewegt = true; let ruhig = true, I = 0; const U = S.U;
    for (const t of S.terminals) if (t.birne) { // Glühfaden: wird träge heller; ab 16 V brennt er durch
      const b = t.birne, soll = b.kaputt ? 0 : (U / 12) ** 2.6; b.hell += (soll - b.hell) * Math.min(1, dt * 9); if (Math.abs(soll - b.hell) > .004) ruhig = false; else b.hell = soll; if (!b.kaputt && b.hell > 1.95) { b.kaputt = true; b.hell = 3; ruhig = false; } b.glut.setze(b.hell); if (!b.kaputt && U) I += .5 * (U / 12) ** .58;
    }
    if (Math.abs(I - S.netzgeraet.strom) > .001) { S.netzgeraet.strom = I; ruhig = false; } S.netzgeraet.male(); if (ruhig) S.offen = false;
  }
  return bewegt;
}
