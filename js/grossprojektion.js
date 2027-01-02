// Großsimulationen als 3D-Projektion in der Saalmitte von A314. Ein Projektor am Boden des Mittelgangs wirft ein Bild in die Luft, um das
// man herumgehen kann. Jede Simulation ist ein Eintrag { dunkel, sterne, start, felder(p, z), bau(A, p), takt(z, dt, p), blicke, tipp(z, p), wissen }
// in einem der Module gross….js. Sie werden erst geladen, wenn jemand sie auswählt. z ist der Zustand, A die Bühne (buehne.js),
// A.zeige(z, dt) stellt ihn dar. takt gibt false zurück, wenn sich gerade nichts bewegt.
// Weitere Einträge: raeumtAuf: beim Schließen abbauen · blick(z, p) statt blicke · frei: ohne Projektor und Lichtkegel · taste(code, an, z, p) · ton: Farbe des Schimmers · still(p): beim Verlassen
// Wo eine Simulation steht, sagt ORTE in grossauftraege.js. Mit leer: true sinken Tische, Stühle und Versuche so lange in den Boden (saalleer.js).
// Anfassen: p.fass(Gruppe, [b, h, t], [x, y, z], Text, { ebene, beginn, zieh, lass, wenn }, tun) legt einen Griff an (siehe unten).
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { knopf, tasten } from './messgeraete.js';
import { reihe } from './nachbau.js';
import { Bodenplatz } from './bodenplatz.js';
import { buehne } from './buehne.js';
import { werkbank, holeFigur } from './versuchsaufbau.js';
import { verdunkle } from './licht.js';
import { versuchZu } from './versuchsliste.js';
import { KAPITEL, ORTE, ORT } from './grossauftraege.js';
import { leere } from './saalleer.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, cos, sin } = Math;
const LADE = { bahn: () => import('./grossbahn.js'), weltraum: () => import('./grossweltraum.js'), optik: () => import('./grossoptik.js'), motor: () => import('./grossmotoren.js'), kraftwerk: () => import('./grosskraftwerke.js'), elektrik: () => import('./grosselektrik.js'), energie: () => import('./grossenergie.js'), resonanz: () => import('./grossresonanz.js'), rakete: () => import('./grossraketen.js'), pendel: () => import('./grosspendel.js'), stoss: () => import('./grossstoss.js'), wasser: () => import('./grosswasser.js'), meer: () => import('./grossmeer.js'), schall: () => import('./grossschall.js'), erde: () => import('./grosserde.js'), jahr: () => import('./grossjahr.js'), ohr: () => import('./grossohr.js'), hafen: () => import('./grosshafen.js'), winter: () => import('./grosswinter.js'), leiter: () => import('./grossleiter.js'), bogen: () => import('./grossbogen.js'), kugel: () => import('./grosskugel.js'), sand: () => import('./grosssand.js'), fluss: () => import('./grossfluss.js'), teilchen: () => import('./grossteilchen.js'), kreis: () => import('./grosskreis.js'), filter: () => import('./grossfilter.js'), strahl: () => import('./grossstrahl.js'), kreislauf: () => import('./grosskreislauf.js'), funk: () => import('./grossfunk.js'), strom: () => import('./grossstrom.js'), dampf: () => import('./grossdampf.js'), modern: () => import('./grossmodern.js'), stuhl: () => import('./grossstuhl.js'), zug: () => import('./grosszug.js') };
const MODUL = Object.fromEntries(Object.values(KAPITEL).flatMap(([, m, l]) => l.map(id => [id, m]))), name = id => versuchZu(id)?.titel || id;
neueMaterialien({ gpring: { color: '#0d2c3a', emissive: '#56B7E0', emissiveIntensity: 1.1, roughness: .4 }, gpglas: { color: '#0a1830', roughness: .12, metalness: .3 } });
MODELLE.grossprojektor = { baue: s => { s.zyl('schwarz', .42, .03, 0, .015, 0, { n: 72 }).zyl('gpring', .405, .006, 0, .032, 0, { n: 72 }).zyl('schwarz', .385, .01, 0, .033, 0, { n: 72 }).zyl('gpglas', .15, .05, 0, .05, 0, { r2: .12, n: 48 }).zyl('gpring', .124, .004, 0, .076, 0, { n: 48 }).zyl('gpglas', .115, .008, 0, .078, 0, { n: 48 }); for (const i of reihe(6)) { const w = i * PI / 3; s.zyl('gpglas', .03, .02, .27 * cos(w), .046, .27 * sin(w), { r2: .022, n: 24 }).zyl('gpring', .018, .004, .27 * cos(w), .057, .27 * sin(w), { n: 20 }); } }, schatten: [.02] };

// Platz im Saal: Mit leer braucht niemand etwas wegzuräumen
const NACHBARN = ['laborwagen', 'cavendish', 'riesenpendel', 'kletterseil', 'seil', 'wurf', 'wasserwurf', 'energiependel', 'kugelwurf', 'affenschuss', 'gummipfeil', 'wassereimer', 'galilei', 'wasserrakete', 'raketepult'];
const plaetze = {}, ortVon = id => { const k = ORT[id] || 'mitte', O = ORTE[k]; return plaetze[k] ||= { ...O, stellen: O.stellen || (O.leer ? [] : [[O.x, O.z]]), radius: .3, nachbarn: O.leer ? [] : O.nachbarn || NACHBARN, nur: `Diese 3D-Projektion gehört nach ${O.raum}.`, voll: `In der Mitte von ${O.raum} steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.` }; };
const HOCH = 1.5, SCHIMMER = .03, E = new THREE.Plane(), N3 = new THREE.Vector3(), Q3 = new THREE.Vector3();

export class Grossprojektion extends Bodenplatz {
  ort = ortVon('kepler');
  constructor(app) { super(); this.id = 'kepler'; this.def = null; this.z = {}; this.nah = 0; this.richteEin(app, { name: '3D-Projektor für Großsimulationen', kurz: '3D-Projektion', modell: 'grossprojektor', mass: [.84, .1, .84], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.u = []; }
  get v() { return { id: this.id }; }
  get titel() { return name(this.id); }
  get wissen() { return this.def?.wissen || ''; }
  get offen() { return this.app.geraeteplatz.geraet === this; }
  melde(t, ms = 4200) { this.app.melde(t, ms); }
  beginne() { this.nah = 0; }
  geheHin() { const [x, z, w, n = -.04] = this.ort.hin; this.app.steuerung.setze(x, z, w, n); this.app.unruhe(1500); }
  // Steht die nächste Simulation woanders? Dann zieht der Projektor um, das Abbauen räumt vorher alles wieder ein
  // und wartet, bis der Projektor wieder im Schrank ist. Vorher ließe er sich nicht neu aufstellen
  async ziehUm(id) { const O = ortVon(id); if (O === this.ort) return false; if (this.t.draussen) this.abbauen(); this.ort = O; for (let i = 0; i < 60 && (this.t.draussen || this.t.koerper); i++) await new Promise(r => setTimeout(r, 30)); this.griffe ||= []; this.raeume(); this.def = null; /* sonst stünde am neuen Ort kurz noch einmal der alte Versuch */ return true; }
  // Ein anderer Versuch will in diesen Saal: Tische und Stühle müssen zurück
  gibRaumFrei(v) { if (this.t.draussen && (this.ort.leer || v?.ort && this.def?.imWeg?.(v.ort))) this.abbauen(); }
  // Raum, in dem die Kamera gerade ist: Die Gartenbahn fährt durch alle Räume, man selbst bleibt stehen
  get kameraraum() { return this.def?.raum?.() || null; }
  // Eine Simulation auf die Bühne holen. werte überschreiben den Anfangszustand
  async stelle(id, werte = {}) {
    if (ortVon(id) !== this.ort) { this.app.versuchsliste.starte(id); return; }
    const neu = id !== this.id || !this.def; this.id = id; this.nah = 0; if (neu) { this.griffe ||= []; this.raeume(); this.def = null; } this.app.geraeteplatz.neu?.(true);
    if (neu) { let M; try { M = await LADE[MODUL[id]](); } catch (e) { console.error(e); this.melde('Die Simulation ließ sich nicht laden. Prüfe die Internetverbindung.'); return; } if (this.id !== id) return; this.def = M.SIM[id]; if (this.def.figur) holeFigur(this.app, this); }
    this.wunsch = werte; this.zurueck(); this.baue(); if (this.def.dunkel && !this.hell && this.raum === this.ort.raum) this.verdunkle(); else if (!this.def.dunkel) this.erhelle(); this.app.geraeteplatz.neu?.(true); this.app.unruhe(2500);
  }
  zurueck() { this.z = { ...structuredClone(this.def.start || {}), ...this.wunsch }; this.app.unruhe(1500); }
  // Teile aus dem normalen Baukasten (Figur, Möbel) auf die Bühne stellen; sie hängen am Licht im Raum und werden beim Wechsel entfernt
  werk() { const W = werkbank(this.B.g, this.k, this.ort.raum), alt = W.gruppe; W.gruppe = (...w) => { const h = alt(...w); this.fremd.push([W, h]); return h; }; return W; }
  raeume() { for (const [W, h] of this.fremd || []) W.entferne(h); this.fremd = []; this.meldeGriffe(false); this.griffe = []; this.def?.weg?.(this); this.B?.weg(); this.B = null; }
  baue() { this.raeume(); if (!this.S || !this.def) return; this.S.visible = true; /* geschlossen() blendet sie aus, beim Wechsel zum nächsten Versuch muss sie wieder da sein */ const A = this.B = buehne(this.S, this.app); if (this.def.sterne) A.sterne(this.def.sterne === true ? 900 : this.def.sterne); this.def.bau(A, this); A.zeige?.(this.z, 0); const frei = !!this.def.frei; this.kegel.visible = !frei; for (const n of this.t.koerper?.children || []) if (n !== this.innen && n.isMesh) n.visible = !frei && n !== this.t.griff; if (this.def.dunkel && !frei) this.schimmer(A); if (this.offen) this.meldeGriffe(true); }
  // Farbiger Schein auf dem Boden rund um den Projektor und Staub, der darin schwebt
  schimmer(A) {
    const c = new THREE.Color(this.def.glut || '#3f7fe0'), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: c } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;void main(){float r=length(u);if(r>1.)discard;float k=pow(1.-r,2.2);gl_FragColor=vec4(c*k*.55+c.zxy*pow(1.-r,5.)*.18,1.);}' });
    const n = A.netz(new THREE.PlaneGeometry(7.4, 7.4).rotateX(-PI / 2), m, 0, -HOCH + .012, 0); n.renderOrder = 0;
    const W = A.wolke(150, .009, { additiv: true }), P = Array.from({ length: 150 }, () => [(Math.random() - .5) * 6.6, -1.35 + 2.7 * Math.random(), (Math.random() - .5) * 6.6, Math.random() * 7]), F1 = c.clone().lerp(new THREE.Color('#ffffff'), .45); let t = 0; this.staub = d => { t += d; P.forEach((q, i) => W.setze(i, q[0] + .16 * sin(t * .11 + q[3]), q[1] + .12 * sin(t * .17 + 2 * q[3]), q[2] + .16 * cos(t * .13 + q[3]), F1, .35 + .65 * Math.abs(sin(t * .35 + q[3])))); W.fertig(); }; this.staub(0);
  }
  get felder() {
    const D = this.def, wahl = { art: 'liste', name: 'Simulation', gruppen: Object.values(KAPITEL).map(([t, , l]) => [t.replace('3D-Projektion · ', ''), l.map(id => [id, name(id)])]), lies: () => this.id, stelle: id => this.stelle(id) }; if (!D) return [wahl, { art: 'werte', liste: [['Die Projektion', () => 'wird geladen …']] }];
    const B = D.blicke || [], blick = B.length > 1 ? [this.wahl('Blick', 'nah', B.map(b => b[0]), i => { this.nah = i; this.app.geraeteplatz.passe(true); })] : [];
    return [...D.felder(this, this.z), ...blick, tasten(knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.hell ? this.erhelle() : this.verdunkle()), knopf('Von vorn', () => { this.zurueck(); this.app.geraeteplatz.neu(); })), wahl];
  }
  taste(code, an) { return !!this.def?.taste?.(code, an, this.z, this); }
  leer(an) { this.def?.leer?.(an, this.z, this); }
  tipp() { return this.def?.tipp ? typeof this.def.tipp === 'function' ? this.def.tipp(this.z, this) : this.def.tipp : ''; }
  verdunkle() { if (this.hell) return; this.hell = verdunkle(this.ort.raum, 0, this.def?.schimmer ?? SCHIMMER, this.def?.ton); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell || this.bleibt) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  geschlossen() { this.bleibt = true; super.geschlossen(); this.bleibt = false; this.def?.still?.(this); if (this.def?.raeumtAuf && !this.app.tafelplatz?.offen) { if (this.S) this.S.visible = false; setTimeout(() => { if (!this.offen && this.def?.raeumtAuf && this.t.draussen) this.abbauen(); }); } } // raeumtAuf: Nach dem Schließen steht wieder der gewohnte Saal da. Sonst darf man im Dunkeln um die Projektion herumgehen
  raeumeEin() { this.def?.still?.(this); if (this.def?.ueberall) this.def.weg(this); /* was in anderen Räumen liegt, hängt nicht an diesem Gerät */ this.tafel = false; this.erhelle(); this.zurueckImSaal?.(); this.zurueckImSaal = null; super.raeumeEin(); }
  stelleAuf(...w) { if (this.ort.leer) { this.app.messplatz?.offen && this.app.messplatz.schliesse(); this.zurueckImSaal = leere(this.app, this.ort.raum, [this.t]); } return super.stelleAuf(...w); }
  blick(d = 0) {
    if (this.def?.blick) { const b = this.def.blick(this.z, this); return { ...b, mitte: this.welt(b.mitte[0], b.mitte[1] + HOCH, b.mitte[2]), auge: b.auge && this.welt(b.auge[0], b.auge[1] + HOCH, b.auge[2]), w: this.ort.g + (b.w || 0) }; }
    const B = this.def?.blicke?.[this.nah] || [], [x = 0, y = 0, z = 0, breite = 2.9, hoch = 1.9, a = 0, b = .12] = typeof B[1] === 'function' ? B[1](this.z, this) : B.slice(1); return { mitte: this.welt(x, y + HOCH, z), w: this.ort.g, a, b, breite, hoch, von: .35, bis: this.ort.leer ? 5.5 : 4, rand: this.ort.leer ? .45 : .1, weit: this.ort.leer ? 2.55 : 2.2, ...(this.ort.leer && (b > .6 || b > .24 && d > 3) && { nahgrenze: b > .6 ? .75 : .89 }) }; // von oben stört sonst die Lampe an der Decke, im Hochformat auch der Kanal vor der Kamera (über .9 nimmt geraeteplatz.js die Grenze nicht mehr zurück). weit: Im Hochformat hilft ein größerer Bildwinkel, und die Kamera bleibt unter dieser Höhe, sonst stören Lampen und Ampeln
  }
  // ------------------------------------------------------------ Anfassen
  // Griff zum Ziehen: ebene ist [nx, ny, nz, d] in den Maßen der Bühne oder eine Funktion dafür. zieh([x, y, z], [dx, dy, dz], Anfang) bekommt den Punkt darauf
  fass(ziel, masse, ort, text, { ebene = [0, 1, 0, 0], beginn, zieh, lass, wenn } = {}, tun = () => {}) {
    const g = this.griff(ziel || this.B.g, masse, ort, typeof text === 'function' ? text : () => text, tun), A = g.userData.aktion; A.reichweite = 14; let wo = []; if (wenn) Object.defineProperty(A, 'raeume', { get: () => wenn() ? wo : [], set: v => { wo = v; } });
    if (zieh) A.fasse = strahl => { const a = this.aufBuehne(strahl, typeof ebene === 'function' ? ebene() : ebene); if (!a) return null; const w = beginn?.(a); return { zieh: s => { const b = this.aufBuehne(s, typeof ebene === 'function' ? ebene() : ebene); if (b) zieh(b, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w); this.app.unruhe(500); }, lass: () => { lass?.(w); this.app.unruhe(900); } }; }; return g;
  }
  // Wo trifft der Strahl die Ebene n · p = d? Punkt in den Maßen der Bühne
  aufBuehne(strahl, [a, b, c, d]) { const g = this.B?.g; if (!g) return null; g.updateWorldMatrix(true, false); E.normal.copy(N3.set(a, b, c)); E.constant = -d; E.applyMatrix4(g.matrixWorld); if (!strahl.intersectPlane(E, Q3)) return null; g.worldToLocal(Q3); return [Q3.x, Q3.y, Q3.z]; }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    this.k = k; this.S = new THREE.Group(); this.S.position.y = HOCH; g.add(this.S);
    // Lichtkegel vom Projektor nach oben
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float s=.55+.45*sin(u.x*50.+t*.6)*sin(u.x*23.-t*.37);float k=pow(1.-u.y,1.7)*s*.13;gl_FragColor=vec4(.2*k,.58*k,.8*k,1.);}' });
    const n = this.kegel = new THREE.Mesh(new THREE.CylinderGeometry(1.05, .13, .95, 64, 1, true).translate(0, .56, 0), m); n.raycast = () => {}; n.renderOrder = 1; g.add(n); this.baue();
  }
  aktualisiere(dt) {
    const s = this.app.steuerung, d = Math.min(dt, .06); if (!this.B || !this.def) return false; if (this.hell && this.app.geraeteplatz.offen && !this.offen && s.raum === this.ort.raum) this.erhelle(); if (this.ort.leer && this.app.geraeteplatz.offen && !this.offen && s.raum === this.ort.raum) { this.abbauen(); return false; } const T = this.app.tafelplatz?.offen; if (T && this.hell) { this.tafel = true; this.erhelle(); } else if (this.tafel && !T && this.offen) { this.tafel = false; this.verdunkle(); } /* an der Tafel braucht man Licht */ if (s.raum !== this.ort.raum && !this.def.ueberall) return false;
    this.kegel.material.uniforms.t.value += d; const r = this.def.takt ? this.def.takt(this.z, d, this) : false; this.B.zeige?.(this.z, d); if (this.def.dunkel && !this.def.frei) this.staub?.(d); this.B.schritt(); return r !== false;
  }
}