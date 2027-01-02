// Gemeinsames der großen Versuchsaufbauten (fadenstrahl.js, hallwachs.js, eschke.js, millikan.js, coulomb.js).
// So ein Aufbau ist ein Lehrmittel, das am Stück auf einem Tisch entsteht: mit V an
// einem der zugehörigen Teile (im Schrank oder abgestellt) oder am Stammtisch. Was es
// nur einmal gibt, fehlt so lange im Schrank. Strom kommt aus einer Steckdosenleiste;
// in den Sälen fährt dafür das nächste Deckenterminal herunter, sonst verschwindet
// die Leitung unter der Tischplatte.
import * as THREE from 'three';
import { mat } from './material.js';
import { MODELLE } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { moebel } from './beweglich.js';
import { saele } from './terminals.js';
import { Sammler } from './bau.js';
import { flaeche, schrift, lichtfleck, tief, quer } from './nachbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const PI = Math.PI, HOCH = new THREE.Vector3(0, 1, 0);
export const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zahl = (x, n = 0) => x.toFixed(n).replace('.', ',').replace('-', '−'), weich = x => { x = klemm(x, 0, 1); return x * x * (3 - 2 * x); };
export const leuchten = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, ...o }), schein = o => leuchten({ blending: THREE.AdditiveBlending, ...o });

// ---------------------------------------------------------------- Bauteile
// Stecker in einer Buchse; w: 0 zeigt nach vorn, −1 nach links, 1 nach rechts, 2 nach hinten. Zurück kommen die ersten Punkte der Leitung
export function stecker(s, m, x, y, z, w = 0, r = .0046) {
  const dx = w === 2 ? 0 : w, dz = w === 2 ? -1 : w ? 0 : 1, lage = w && w !== 2 ? quer : tief; s.zyl(m, r, .026, x + dx * .013, y, z + dz * .013, { ...lage, n: 16 }).zyl(m, r * .72, .012, x + dx * .032, y, z + dz * .032, { ...lage, n: 12 }); return [[x + dx * .036, y, z + dz * .036], [x + dx * .056, y - .006, z + dz * .056]];
}
export function leitung(s, m, von, mitte, nach, r = .0021) { // liegt auf der Tischplatte auf, statt in ihr zu verschwinden
  const p = [...von, ...mitte, ...[...nach].reverse()].map(q => new THREE.Vector3(...q)), c = new THREE.CatmullRomCurve3(p, false, 'centripetal'), roh = c.getPoint.bind(c); c.getPoint = (t, o) => { const q = roh(t, o); q.y = Math.max(q.y, r + .0004); return q; }; return s.dazu(m, new THREE.TubeGeometry(c, p.length * 8, r, 8));
}
export const buchse = (s, m, x, y, z) => s.zyl(m, .0062, .005, x, y, z + .0025, { ...tief, n: 20 }).zyl('schwarz', .0026, .0054, x, y, z + .0027, { ...tief, n: 14 });
export const drehknopf = (s, x, y, z, r = .012, m = 'schwarz') => s.zyl('alu', r * 1.12, .003, x, y, z + .0015, { ...tief, n: 30 }).zyl(m, r, .014, x, y, z + .009, { ...tief, n: 30 }).kasten('papier', r * .14, r * .8, .0006, x, y + r * .5, z + .0162);
export function leiste(s, x, z, l = .3) { s.kasten('schwarz', l, .034, .046, x, .018, z).kasten('anthrazit', l - .012, .003, .038, x, .0362, z); for (const v of [-1, 0, 1]) s.zyl('schwarz', .021, .003, x + v * l * .28, .0366, z, { n: 26 }); s.zyl('ledrot', .004, .003, x + l * .45, .0375, z, { n: 12 }); }
export const netzstecker = (s, x, z) => { s.zyl('schwarz', .019, .026, x, .05, z, { r2: .015, n: 24 }); return [[x, .062, z], [x, .078, z - .006]]; }; // steckt von oben in der Leiste
// Text und Farben einer Frontplatte aus einer Liste [Text, x, y, Größe, Farbe, Dicke, Ausrichtung]
export const front = (b, h, grund, texte, zeichne, opts) => flaeche(b, h, grund, (g, B, H) => { zeichne?.(g, B, H); for (const t of texte) schrift(g, t[0], t[1], t[2], t[3], t[4] || '#23272b', t[5] || 600, t[6] || 'center'); }, { roughness: .45, ...opts });

// Bewegliche und leuchtende Teile eines Aufbaus: gruppe = eigene Gruppe aus Bauteilen, eben = einzelnes Netz ohne Griff, punkt = Lichtschein
export function werkbank(g, k, raum) {
  const eben = (geo, m, x = 0, y = 0, z = 0, ziel = g) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.raycast = () => {}; n.renderOrder = 3; ziel.add(n); return n; }; // erst nach dem Gerät zeichnen, sonst verdeckt es die Anzeige
  return { g, raum, eben,
    // Austauschbare, mit gruppe() gebaute Geometrie, z. B. auf der Rastersteckplatte.
    entferne(h) {
      h.removeFromParent();
      k.userData.netze=k.userData.netze.filter(n=>n.parent!==h);
      for(const n of h.children)n.geometry?.dispose(); // daran kann eine weitere Gruppe hängen, etwa der Ärmel am Arm: Die räumt sich selbst weg
    },
    gruppe(fn, x = 0, y = 0, z = 0, ziel = g) { const s = new Sammler(raum), h = new THREE.Group(); fn(s); s.fertig(h, n => mat(n + '~', raum)); h.position.set(x, y, z); ziel.add(h); k.userData.netze.push(...h.children); for (const n of h.children) { n.raycast = () => {}; n.userData.klar = n.material.opacity < 1; n.renderOrder = n.userData.klar ? 2 : 0; } return h; },
    punkt(r, farbe, x, y, z, ziel = g) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: lichtfleck(), color: farbe, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); m.scale.set(r, r, 1); m.position.set(x, y, z); m.raycast = () => {}; ziel.add(m); return m; } };
}

// Den Lehrer gibt es nur einmal: Wer ihn in einem Versuch braucht (Drehstuhl in A313, Kletterseil in A314, Winkelschleifer in A316, Fahrrad und Korbwurf in A314), holt ihn aus dem anderen
const MIT_FIGUR = ['prandtl', 'kletterseil', 'winkelschleifer', 'wassereimer', 'fahrrad', 'korbwurf', 'grossprojektion'];
export function holeFigur(app, ich) {
  app.begruessung?.beende(); for (const v of MIT_FIGUR.map(n => app[n])) if (v && v !== ich && v.t.draussen && (v !== app.grossprojektion || v.def?.figur)) { v.abbauen(); app.melde(`${v.kurz}: abgebaut, denn die Versuchsperson wird jetzt hier gebraucht.`, 5000); }
}
// ---------------------------------------------------------------- Einer nach dem anderen
// Kommt ein Versuch auf einen Tisch, auf dem schon einer steht, wird der alte zuerst abgebaut. Versuche auf anderen Tischen
// bleiben stehen. Was jemand selbst dort abgestellt hat, bleibt auch: Dann sucht sich der neue Versuch einen anderen Tisch.
const BEIWERK = ['koffer', 'fahrbahn', 'optikkasten1', 'optikkasten2'];
export function raeumeTisch(app, T, ich = null, bleibt = []) {
  const weg = []; for (const t of lehr.draussen()) if (t.ort?.rt === T && t !== ich && !bleibt.includes(t)) { const V = t.geraet; if (V?.t === t && V.abbauen) { V.abbauen(); weg.push(V.kurz || V.titel); } else if (BEIWERK.includes(t.modell)) lehr.legeZurueck(t); }
  if (weg.length) app.melde(`${weg.join(' und ')}: abgebaut, der neue Versuch kommt an dieselbe Stelle.`, 4500); return weg;
}
// ---------------------------------------------------------------- Der Aufbau als Lehrmittel
// Stromanschluss für etwas, das kein eigener Aufbau ist (Timer an der Rollenfahrbahn, versuch.js): t trägt es, innen ist die Gruppe,
// anker der Anfang des Kabels darin
// Steckdosen am Terminalkopf: links zwei schwarze, rechts oben die rote (terminals.js)
export const dosenplatz = (dose, z) => dose === 'rot' ? new THREE.Vector3(.111, .04, z) : new THREE.Vector3(-.045, dose, z);
export const netzkabel = (t, innen, anker) => Object.assign(Object.create(Aufbau.prototype), { t, innen, anker, steck: 0, anschluss: null, kabel: null });
export class Aufbau {
  // name, kurz: für Anzeige und Knopf; modell: Eintrag in MODELLE; mass: Platzbedarf; stamm: [Raum, x, z] des Tisches; teile, einzeln: Filter für den Katalog
  richteEin(app, { name, kurz, modell, mass, stamm, teile, einzeln, leiste }) {
    this.app = app; this.kurz = kurz; this.steck = 0; this.anker = leiste; const heim = this.heim = new THREE.Group(); app.welt.add(heim);
    const t = this.t = { n: name, form: 'Aufbau', u: [], modell, stufe: 0, platz: 0, draussen: false, fest: true, geraet: this, hoch: mass[1], mass: new THREE.Vector3(...mass), // hoch: Bewegte Teile zählen beim festen Modell nicht mit
      dazu: (k, raum) => { const [x, z] = t.mitte, g = this.innen = new THREE.Group(); g.position.set(-x, 0, -z); k.add(g); this.griffe = []; this.kabel = null; this.baueTeile(g, k, raum); } };
    if (leiste) t.kehrseite = (rt, g) => Aufbau.kehrseite?.(rt, g) || 0; // Rückseite zur Wandsteckdose
    t.bogen = { stand: true, s: { drin: heim }, teile: [t], laden: async () => {}, zeige: () => app.unruhe(300) }; this.einzeln = lehr.teile.filter(einzeln);
    const ich = this, knopf = wo => t.draussen && t.raum === wo() ? 'Zum ' + kurz : kurz + ' aufbauen', hier = () => app.steuerung.raum; for (const q of lehr.teile) if (teile(q)) q.geraet = { von: this, get raum() { return hier(); }, get knopf() { return knopf(hier); }, hole: () => q.draussen ? ich.baueAuf(q) : ich.vomSchrank(q) };
    const T = this.stamm = stamm && moebel.find(T => T.raum === stamm[0] && T.plan.x === stamm[1] && T.plan.z === stamm[2]); if (T) T.aktion.geraet = { get raum() { return hier(); }, get knopf() { return knopf(hier); }, hole: () => ich.baueAuf() };
    lehr.teile.push(t); (app.aufbauten ||= []).push(this);
  }
  get raum() { return this.t.raum; }
  get knopf() { return 'Experimentieren'; }
  get frei() { return !this.app.escape?.laeuft && !this.app.tour?.laeuft && !lehr.hand; }
  async vomSchrank(q) {
    this.amSchrank = true;
    let aufbau;
    try { aufbau = this.baueAuf(q); }
    finally { this.amSchrank = false; }
    const ok = await aufbau;
    if (this.t.raum === this.app.steuerung.raum) this.app.versuchsliste?.zumAufbau(this);
    return ok;
  }
  baueAuf(q = null) {
    const t = this.t, a = this.app, raum = a.steuerung.raum; if (!this.frei) return;
    if (t.draussen && t.ort === 'heim') lehr.gibGriffFrei(t);
    if (t.draussen) { if (t.raum === raum) { this.hole(); return; } this.abbauen(); lehr.gibGriffFrei(t); if (t.draussen) return; }
    if (q?.draussen) { lehr.legeZurueck(q); lehr.gibGriffFrei(q); } const T = this.amSchrank ? null : this.stamm?.raum === raum ? this.stamm : q?.ort?.rt; if (T) raeumeTisch(a, T, t); const suche = () => lehr.freierPlatz(t, T ? { x: T.x, z: T.z, rt: T } : null, this.amSchrank); let o = suche();
    if (!o) { o = this.macheTischFrei(suche); }
    if (!o) { a.melde(`Für den ${this.kurz} ist in ${raum} kein Tisch frei. Räume einen ab oder nimm ein Teil davon mit in einen anderen Raum, stelle es dort ab und drücke noch einmal V.`, 6500); return; }
    this.beginne(); return this.stelleAuf(o, .45, () => { this.verbinde(2.6); if (a.steuerung.aktiv && a.steuerung.raum === t.raum) a.geraeteplatz.oeffne(this); });
  }
  // Alle Tische voll: Der Tisch mit dem ältesten Versuch wird geräumt, zuerst einer, der schon beim Betreten da stand
  macheTischFrei(suche) {
    const M = this.t.stellmass || this.t.mass, raum = this.app.steuerung.raum, tische = new Map();
    for (const v of this.app.aufbauten) { const T = v.t.ort?.rt; if (v === this || v.ort || !v.steht || !v.t.draussen || v.t.raum !== raum || !T || T.plan.belegt || Math.max(T.b, T.t) < M.x || Math.min(T.b, T.t) < M.z) continue; tische.set(T, [...tische.get(T) || [], v]); }
    const alter = l => Math.max(...l.map(v => (v.vonAnfang ? 0 : 1e12) + (v.seit || 0)));
    for (const [, l] of [...tische].sort((a, b) => alter(a[1]) - alter(b[1]))) {
      for (const v of l) { v.abbauen(); lehr.gibGriffFrei(v.t); if (!v.t.draussen) v.pflege(0); }
      const o = suche(); if (o) { this.app.melde(`${l.map(v => v.kurz).join(' und ')}: abgebaut. In ${raum} waren alle Tische belegt.`, 5000); return o; }
    }
    return null;
  }
  stelleAuf(o, dauer = 0, danach = null) {
    // Ein Einzelstück kann nur an einem der Versuchsplätze stehen.
    const benoetigt = this.einzeln.filter(t => t.einzelstueck);
    if (benoetigt.length) for (const v of this.app.aufbauten) if (v !== this && v.steht) {
      const teil = benoetigt.find(t => v.einzeln.includes(t));
      if (teil) { v.abbauen(); this.app.melde(v.kurz + ' abgebaut. Hier wird „' + teil.n + '“ gebraucht.', 4500); }
    }
    this.heim.position.set(o.x, o.y + .16, o.z); this.heim.rotation.y = o.g; this.steht = true; this.seit = performance.now(); lehr.verwende(this.einzeln, true); return lehr.stelleHin(this.t, o, dauer, danach); }
  hole() { if (this.frei && this.t.raum) this.app.geraeteplatz.oeffne(this); }
  abbauen() { if (this.app.geraeteplatz.geraet === this) this.app.geraeteplatz.schliesse(); this.film = null; this.erhelle(); this.loese(1.6); if (this.t.draussen) lehr.legeZurueck(this.t); this.raeumeEin(); }
  raeumeEin() { if (!this.steht) return; this.steht = this.vonAnfang = false; // vonAnfang: stand schon beim Betreten da (grundzustand.js), zählt nicht beim Aufräumen
    const noch = [...this.app.aufbauten, ...this.app.rollplaetze || []].filter(v => v !== this && v.steht).flatMap(v => v.einzeln); lehr.verwende(this.einzeln.filter(t => !noch.includes(t)), false); }
  geoeffnet() { this.vonAnfang = false; lehr.gibGriffFrei(this.t); this.meldeGriffe(true); }
  geschlossen() { this.meldeGriffe(false); this.erhelle(); if (this.t.draussen) lehr.gibGriffZurueck(this.t); }
  meldeGriffe(an) { const G = this.app.griffe; for (const g of this.griffe) { const i = G.indexOf(g); if (an) { g.userData.aktion.raeume = [this.raum]; if (i < 0) G.push(g); } else if (i >= 0) G.splice(i, 1); } }
  griff(g, [b, h, t], [x, y, z], text, tun) { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = { raeume: [], reichweite: 9, geraet: this, text, tun }; g.add(m); this.griffe.push(m); return m; }
  // Griff, den man mit gedrückter Maustaste oder dem Finger zieht. entlang: Richtung im Versuch, dann zieh(Weg in m, Anfang); ohne entlang gilt
  // zieh([x, y], [dx, dy], Anfang) in der Ebene quer zur Blickrichtung des Versuchs. beginn() liefert den Anfang, lass() folgt beim Loslassen;
  // wenn(): nur dann ist der Griff da; tun: kurzer Klick ohne Ziehen
  ziehgriff(g, masse, ort, text, { entlang, beginn, zieh, lass, wenn }, tun = () => {}) {
    const m = this.griff(g, masse, ort, text, tun), A = m.userData.aktion; let wo = []; if (wenn) Object.defineProperty(A, 'raeume', { get: () => wenn() ? wo : [], set: v => { wo = v; } });
    A.fasse = strahl => {
      const P = m.getWorldPosition(new THREE.Vector3()), o = this.welt(0, 0, 0), dir = (...r) => this.welt(...r).sub(o).normalize(), R = entlang && dir(...typeof entlang === 'function' ? entlang() : entlang), E = R ? null : new THREE.Plane().setFromNormalAndCoplanarPoint(dir(0, 0, 1), P);
      const bei = s => { if (R) { const b = R.dot(s.direction), w = P.clone().sub(s.origin); return 1 - b * b < .03 ? null : (b * s.direction.dot(w) - R.dot(w)) / (1 - b * b); } const q = s.intersectPlane(E, new THREE.Vector3()); return q && this.innen.worldToLocal(q); };
      const a = bei(strahl); if (a === null) return null; const w = beginn?.(); return { zieh: s => { const b = bei(s); if (b === null) return; if (R) zieh(b - a, w); else zieh([b.x, b.y], [b.x - a.x, b.y - a.y], w); this.app.unruhe(500); }, lass: () => { lass?.(w); this.app.unruhe(900); } };
    }; return m;
  }
  welt(x, y, z) { return this.innen.localToWorld(new THREE.Vector3(x, y, z)); }
  verdunkle() {} erhelle() {} bereite() { this.beginne(); }

  // ------------------------------------------------------------ Strom aus dem Deckenterminal
  verbinde(eile = 0) { // nächstes Terminal der Reihe, höchstens zwei Meter entfernt
    const S=saele[this.t.raum]; if(!S||this.anschluss||!this.innen||this.ohneStrom)return;
    this.t.koerper.updateWorldMatrix(true,true);
    const p=this.welt(...this.anker);let best=null;
    for(const q of S.terminals) if(!q.t.lehrer){
      const d=Math.hypot(q.t.x-p.x,q.t.z-p.z);
      const dose=[-.04,.04,'rot'].find(y=>!q.dosen.has(y)&&q.stecker?.position.y!==y);
      if(dose!==undefined&&d<(this.reichweite??2.1)&&(!best||d<best.d))best={q,d,dose};
    }
    if(!best)return;
    const {q,dose}=best,A=q.antrieb;
    q.dosen.add(dose);
    // Mehrere Versuche können an demselben Terminal hängen. Erst der letzte
    // stellt den Zustand vor dem ersten Aufbau wieder her.
    A.versuche??=new Set();
    if(!A.versuche.size)A.vorher=A.soll;
    A.versuche.add(this);
    this.anschluss={S,q,dose,A};
    if(A.soll<1){A.soll=A.letztes=1;A.eile=eile;}
  }
  loese(eile=0) {
    if(!this.anschluss)return;
    const {A,q,dose}=this.anschluss;
    q.dosen.delete(dose);A.versuche.delete(this);this.anschluss=null;this.steck=0;
    if(!A.versuche.size&&A.vorher<1){A.soll=A.letztes=A.vorher;A.eile=eile;}
  }
  get strom() { return !this.anschluss || this.steck < 1 || this.anschluss.S.ein; }
  // Kein Strom am Terminal: Das Gerät geht aus und bleibt es, bis man es wieder einschaltet. auch: weitere Schalter außer an und auto
  stromAus(...auch) {
    if (this.strom || ![this.an, ...auch.map(k => this[k])].some(Boolean)) return false; this.an = false; for (const k of ['auto', ...auch]) if (this[k]) this[k] = false;
    this.app.melde('Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.', 4500); return true;
  }
  // Leitung von der Steckdosenleiste: hinter dem Tisch hinunter oder hinauf ans Terminal. steck: 0 liegt auf dem Tisch, 1 steckt.
  // Vierter Wert im Anker: wohin das Kabel den Anschluss verlässt. 0 gerade nach hinten (Buchse am Gerät), -1 oder 1 zur Seite
  // (Ende einer Leiste), [x, z] beliebig. Ohne ihn liegt der Anker in der Mitte einer Leiste, das Kabel rückt dann hinter die Buchsen.
  // ohneStrom: true, wenn der gewählte Versuch gerade kein Netzgerät hat, false, wenn doch (Elektronik- und Optikkasten)
  zieheKabel(dt) {
    if (this.ohneStrom) { this.amNetz = false; this.loese(1.6); if (this.kabel) { this.kabel.netz.visible = this.kabel.st.visible = false; this.kabel.key = ''; } return false; }
    if (this.ohneStrom === false && this.t.ort?.rt) { if (!this.anschluss) this.verbinde(1.6); if (this.kabel) this.kabel.netz.visible = true; }
    const o = this.t.ort, V = this.anschluss, g = this.innen; if (!o?.rt || !g) return false; const an = V && V.A.ist > .98; if (this.steck > 0 && (!an || this.weit)) this.steck = 0; else if (an && this.steck < 1) { const war = this.steck; this.steck = Math.min(1, war + dt / .55); if (this.steck === 1) Ton.riegel(); }
    const key = [o.x, o.y, o.z, o.g, this.steck, this.t.licht, !!V].join(); if (this.kabel?.key === key) return false; this.kabel?.netz.geometry.dispose(); if (!this.kabel) { const m = () => new THREE.Mesh(new THREE.BufferGeometry(), mat('schwarz~', this.t.licht)), netz = m(), st = m(); st.geometry = new THREE.CylinderGeometry(.013, .0185, .034, 20).translate(0, .017, 0); g.add(netz, st); netz.raycast = st.raycast = () => {}; this.kabel = { netz, st }; } const K = this.kabel; K.key = key; K.netz.material = K.st.material = mat('schwarz~', this.t.licht);
    let [x, y, z, ab] = this.anker; if (ab !== undefined && !Array.isArray(ab)) ab = ab ? [ab, 0] : [0, -1]; const k = o.rt.flaechen[0], E = Math.min(k.b, k.t) / 2 + this.t.mitte[1]; let p; this.weit = false; const W = !V && this.wanddose?.(x, y, z);
    if (V && this.steck > 0) { // Bogen vom Tisch zur reservierten Steckdose
      this.t.koerper.updateWorldMatrix(true, true); V.q.kopf.updateWorldMatrix(true, false); const D = g.worldToLocal(V.q.kopf.localToWorld(dosenplatz(V.dose, .06))), n = g.worldToLocal(V.q.kopf.localToWorld(dosenplatz(V.dose, 1.06))).sub(D).normalize(), e = weich(this.steck); if (!ab) x += Math.sign(D.x - x) * .08; const // hinter den Buchsen, auch bei der kurzen 18-cm-Leiste
        von = new THREE.Vector3(x, y + .1, z), S = von.lerp(D, e).addScaledVector(n, .09 * Math.sin(e * PI)); this.weit = Math.hypot(D.x - x, D.z - z) > 2.25;
      const F = n.clone().multiplyScalar(e).addScaledVector(HOCH, 1 - e).normalize(); K.st.position.copy(S); K.st.quaternion.setFromUnitVectors(HOCH, F); const a = S.clone().addScaledVector(F, .034), b = a.clone().addScaledVector(F, .05); b.y -= .02 * e; const hoehe = Math.max(0, S.y - y), c = b.clone().lerp(new THREE.Vector3(x, y, z), .35).addScaledVector(n, .04 * e); c.y = y + hoehe * .52; p = [a, b, c, ...ab ? [new THREE.Vector3(x + ab[0] * .075, y + Math.min(.12, hoehe * .2) + .02, z + ab[1] * .075), new THREE.Vector3(x + ab[0] * .042, y - .005, z + ab[1] * .042), new THREE.Vector3(x, y - .009, z)] : [new THREE.Vector3(x + .02, y + Math.min(.12, hoehe * .2) + .02, z - .012), new THREE.Vector3(x, y - .009, z - .017)]];
    } else if (W) p = W.weg; // Wandsteckdose in A313 und A315, siehe netzanschluss.js
    else p = [[x, y, z], [x + .012, y - .004, z - .02], [x + .02, .004, -E + .012], [x + .02, -.018, -E - .008], [x + .02, -.06, -E + .006], [x + .03, -.075, -E + .1]].map(q => new THREE.Vector3(...q));
    if (W) { K.st.position.copy(W.dose); K.st.quaternion.setFromUnitVectors(HOCH, W.n); } this.amNetz = !!W || !!(V && this.steck > 0);
    K.st.visible = !!W || !!(V && this.steck > 0); K.netz.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'centripetal'), W?.lang ? 160 : 48, .0036, 8); return true;
  }
  // Nach jedem Bild: Hat jemand den Aufbau weggeräumt? Dann wieder alles in die Schränke. Gibt null zurück, wenn nichts aufgebaut ist
  pflege(dt) {
    const t = this.t; if (!t.draussen || !t.koerper || !this.innen) { if (this.steht && !t.draussen) { this.film = null; this.erhelle(); this.loese(1.6); this.raeumeEin(); } return null; } return t.ort === 'heim' ? null : this.zieheKabel(dt);
  }
}
