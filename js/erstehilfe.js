// Erste Hilfe: der Verbandkasten an der Wand in A315 (abnehmen, auf einen Tisch stellen, öffnen, Fälle üben) und die
// Augenduschen an den Spülen in A314 und A316 (Fotos 121505 und 120022: grüner Köcher, durchsichtiger Griff mit
// orangem Hebel, zwei Brauseköpfe mit Staubkappen).
import * as THREE from 'three';
import { neueMaterialien, leinwand, mat, zufall } from './material.js';
import { Sammler, gruppe } from './bau.js';
import { MODELLE } from './modelle.js';
import { MOEBEL } from './plan.js';
import { quer, bild, schrift, strich, ring, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { rundeck } from './laborgeraete.js';
import { werkbank, klemm, weich } from './versuchsaufbau.js';
import { Strahl } from './strahl.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, min, max, floor } = Math, V = (...p) => new THREE.Vector3(...p);
const zeilen = (g, text, x, y, w, h, px, farbe, dick = 500) => { let z = ''; g.font = `${dick} ${px}px Arial, Helvetica, sans-serif`; for (const t of text.split(' ')) { const n = z ? z + ' ' + t : t; if (g.measureText(n).width > w && z) { schrift(g, z, x, y, px, farbe, dick, 'left'); y += h; z = t; g.font = `${dick} ${px}px Arial, Helvetica, sans-serif`; } else z = n; } schrift(g, z, x, y, px, farbe, dick, 'left'); return y + h; };
const kreuz = (g, x, y, k) => { g.fillStyle = '#fff'; g.fillRect(x - k / 2, y - k / 2, k, k); g.fillStyle = '#1d8a43'; g.fillRect(x - k * .45, y - k * .45, k * .9, k * .9); g.fillStyle = '#fff'; g.fillRect(x - k * .32, y - k * .11, k * .64, k * .22); g.fillRect(x - k * .11, y - k * .32, k * .22, k * .64); };

// ---------------------------------------------------------------- Verbandkasten: Teile und Fälle zum Üben
// [Kürzel, Name, Wozu, im Deckel, Spalte, Zeile, Breite, Tiefe, Höhe, Farbe]
const TEILE = [
  ['pflaster', 'Wundschnellverband', 'Pflaster zum Zuschneiden und fertige Strips für kleine Wunden. Die Wundauflage nicht mit den Fingern berühren.', 0, -.11, -.068, .064, .046, .02, '#f3ead6'],
  ['rolle', 'Heftpflaster', 'Klebt Kompressen und Verbände fest. Es kommt nicht direkt auf die Wunde.', 0, -.037, -.068, .05, .05, .022, '#ffffff'],
  ['finger', 'Fingerverband', 'Zugeschnittene Pflaster für Fingerkuppe und Fingergelenk. Sie halten, auch wenn man den Finger bewegt.', 0, .037, -.068, .064, .046, .018, '#f3ead6'],
  ['augen', 'Augenkompresse', 'Deckt ein verletztes Auge locker ab, ohne Druck. Ist eine Chemikalie im Auge, wird zuerst gespült: Dafür ist die Augendusche da.', 0, .11, -.068, .064, .05, .018, '#f6f7f8'],
  ['kompresse', 'Wundkompresse', 'Keimfrei verpackt. Sie ist die erste Lage auf einer größeren Wunde und wird mit Binde oder Heftpflaster befestigt.', 0, -.11, -.012, .066, .05, .024, '#f6f7f8'],
  ['vp', 'Verbandpäckchen', 'Binde mit angenähter, keimfreier Wundauflage. Damit legt man auch einen Druckverband an.', 0, -.037, -.012, .066, .05, .034, '#efe3c8'],
  ['binde', 'Fixierbinde', 'Elastische Binde. Sie hält Kompressen oder ein Kühlkissen an Arm und Bein.', 0, .037, -.012, .056, .044, .034, '#ffffff'],
  ['handschuhe', 'Einmalhandschuhe', 'Zuerst anziehen. Sie schützen beide Seiten vor Keimen, die mit Blut übertragen werden.', 0, .11, -.012, .064, .05, .02, '#7fb6dc'],
  ['tuch', 'Verbandtuch', 'Großes, keimfreies Tuch für großflächige Wunden. Es wird nur locker aufgelegt.', 0, -.107, .058, .068, .07, .03, '#f6f7f8'],
  ['kalt', 'Kälte-Sofortkompresse', 'Beim Drücken platzt ein Beutel im Inneren. Ein Salz löst sich im Wasser, und dabei wird die Lösung kalt. Immer ein Tuch dazwischen legen, nie auf offene Wunden.', 0, .107, .058, .068, .07, .03, '#2f7fc1'],
  ['schere', 'Verbandschere', 'Schneidet Binden und Kleidung. Die stumpfe Spitze schützt die Haut.', 1, -.105, .105, .06, .15, .01, ''],
  ['dreieck', 'Dreiecktuch', 'Wird zur Armschlinge oder stützt einen verletzten Arm.', 1, -.034, .075, .066, .1, .024, '#e9dfc6'],
  ['decke', 'Rettungsdecke', 'Hält warm: Die metallische Folie wirft die Wärmestrahlung des Körpers zurück und hält den Wind ab.', 1, .037, .075, .066, .1, .024, '#d8a92e'],
  ['heft', 'Erste-Hilfe-Broschüre', 'Erklärt die wichtigsten Handgriffe. Jede Erste Hilfe wird außerdem aufgeschrieben.', 1, .108, .105, .062, .14, .006, '#1d8a43'],
];
const FAELLE = [
  ['Beim Aufbauen hat sich jemand in den Finger geschnitten, die Wunde blutet. Was nimmst du zuerst?', 'handschuhe', 'Genau. Erst die Handschuhe, dann die Wunde.'],
  ['Der kleine Schnitt sitzt genau am Fingergelenk. Was hält dort am besten?', 'finger', 'Richtig. Ein gerades Pflaster würde sich beim Beugen lösen.'],
  ['Eine Wunde am Unterarm blutet stark.', 'vp', 'Richtig. Arm hochhalten, auf die Wunde drücken, Druckverband anlegen und 112 anrufen.'],
  ['Jemand ist umgeknickt, der Knöchel schwillt an.', 'kalt', 'Richtig. Mit einem Tuch dazwischen kühlen und das Bein hochlagern.'],
  ['Nach einem Unfall sitzt eine Person zitternd auf dem kalten Boden.', 'decke', 'Richtig. Zudecken, dabeibleiben und beruhigen.'],
  ['Der Unterarm schmerzt nach einem Sturz stark und soll nicht bewegt werden.', 'dreieck', 'Richtig. Den Arm so ruhigstellen, wie er am wenigsten schmerzt.'],
  ['Ein Splitter steckt im Auge.', 'augen', 'Richtig. Nichts herausziehen, locker abdecken und 112 anrufen.'],
  ['Der Ärmel verdeckt eine Wunde am Oberarm.', 'schere', 'Richtig. Vorsichtig aufschneiden, statt den Arm aus dem Ärmel zu ziehen.'],
];
const KB = .31, KT = .215, KH = .062;                                                      // Breite, Tiefe, Höhe einer Hälfte
neueMaterialien({
  ehorange: { color: '#e8561a', roughness: .38 }, ehinnen: { color: '#d64c14', roughness: .5 }, ehweiss: { color: '#f3f4f4', roughness: .4 }, ehfolie: { color: '#dfeaf0', roughness: .08, transparent: true, opacity: .22, depthWrite: false },
  ehdeckel: { map: () => leinwand(1024, 560, (g, b, h) => { g.fillStyle = '#e8561a'; g.fillRect(0, 0, b, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.roundRect(16, 16, b - 32, h - 32, 10); g.stroke(); kreuz(g, b / 2, 210, 250); schrift(g, 'Verbandkasten DIN 13169', b / 2, 440, 66, '#fff', 700); }), roughness: .38 },
  ...Object.fromEntries(TEILE.filter(t => t[9]).map(([id, name, , , , , , , , f]) => ['eh_' + id, { map: () => leinwand(256, 200, (g, b, h) => { const dunkel = ['#2f7fc1', '#1d8a43'].includes(f), c = dunkel ? '#ffffff' : '#1f2a33', r = zufall(name.length * 7); g.fillStyle = f; g.fillRect(0, 0, b, h); if (id === 'decke') for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,250,220,${r() * .5})`; g.beginPath(); g.moveTo(r() * b, r() * h); g.lineTo(r() * b, r() * h); g.lineTo(r() * b, r() * h); g.fill(); } if (id === 'heft') kreuz(g, b / 2, 130, 90); const w = name.replace('Erste-Hilfe-', 'Erste-Hilfe- ').replace('Kälte-', 'Kälte- ').replace('schnellverband', 'schnell- verband').replace('handschuhe', 'hand- schuhe').split(' '); w.forEach((t, i) => schrift(g, t, 14, 28 + i * 30, 27, c, 800, 'left')); if (id !== 'heft') { g.fillStyle = dunkel ? 'rgba(255,255,255,.55)' : 'rgba(31,42,51,.4)'; for (let i = 0; i < 6; i++) g.fillRect(14, 100 + i * 14, (.45 + r() * .45) * (b - 28), 4); } }), roughness: id === 'decke' ? .3 : .6, metalness: id === 'decke' ? .5 : 0 }])),
});
// Umriss mit Grifföffnung an der Vorderseite (−y der Form liegt nach dem Drehen vorn)
const griffloch = () => { const l = new THREE.Path(); l.moveTo(-.052, -KT / 2 + .018); l.lineTo(-.052, -KT / 2 + .044); l.lineTo(.052, -KT / 2 + .044); l.lineTo(.052, -KT / 2 + .018); l.closePath(); return l; }, innen = () => { const l = new THREE.Path(), x = KB / 2 - .007, y = KT / 2 - .007; for (const [i, p] of [[-x, y], [x, y], [x, -y], [.062, -y], [.062, -KT / 2 + .053], [-.062, -KT / 2 + .053], [-.062, -y], [-x, -y]].entries()) i ? l.lineTo(...p) : l.moveTo(...p); l.closePath(); return l; };
const FORM = {}, schale = () => FORM.s ||= (() => { const f = rundeck(KB, KT, .016), w = rundeck(KB, KT, .016); f.holes.push(griffloch()); w.holes.push(griffloch(), innen()); const e = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }).rotateX(-PI / 2); return { boden: e(f, .004), wand: e(w, KH) }; })();
const haelfte = (s, z, oben) => { const F = schale(); s.dazu('ehorange', F.wand, 0, 0, z).dazu('ehorange', F.boden, 0, oben ? KH - .004 : 0, z); };
const unterteil = s => { haelfte(s, 0, false); for (const v of seiten) s.kasten('ehweiss', .034, .03, .006, v * .1, KH - .004, KT / 2 + .003).kasten('ehorange', .02, .012, .012, v * .125, .006, KT / 2 + .004); };
const deckel = s => { haelfte(s, KT / 2, true); bild(s, 'ehdeckel', .19, .104, 0, KH + .0006, .075, -PI / 2, 0, PI); for (const v of seiten) s.kasten('ehweiss', .03, .014, .008, v * .1, .008, KT + .003); };
function packung(s, [id, , , , , , b, t, h]) { // liegt, Aufdruck nach oben
  if (id === 'rolle' || id === 'binde') { const r = t / 2 - .002; s.zyl(id === 'rolle' ? 'ehweiss' : 'papier', r, id === 'rolle' ? .02 : b, 0, r, 0, id === 'rolle' ? { n: 40 } : { ...quer, n: 30 }); if (id === 'rolle') s.zyl('ehinnen', r * .62, .0206, 0, r, 0, { n: 30 }); return s.basis && bild(s, 'eh_' + id, id === 'rolle' ? .034 : .044, .026, 0, id === 'rolle' ? r + .0105 : 2 * r + .0003, 0, -PI / 2); }
  if (id === 'schere') { for (const v of seiten) { ring(s, 'schwarz', .017, .005, v * .018, .006, .048, PI / 2); s.kasten('schwarz', .01, .008, .04, v * .009, .006, .018, 0, v * -.24).kasten('chrom', .009, .0022, .075, v * -.003, .006 + v * .0012, -.036, 0, v * .06); } s.zyl('metall', .005, .008, 0, .006, 0, { n: 20 }); return; }
  s.kasten(id === 'handschuhe' ? 'eh_handschuhe' : 'ehweiss', b, h, t, 0, h / 2, 0); bild(s, 'eh_' + id, b * .98, t * .98, 0, h + .0004, 0, -PI / 2);
}
MODELLE.verbandkasten = { baue: unterteil, schatten: [.35] };

export class Verbandkasten extends Messplatz {
  titel = 'Verbandkasten';
  wissen = '<li><b>Notruf</b> · 112. Sage, wo du bist, was passiert ist und wie viele Menschen verletzt sind. Warte auf Rückfragen.</li><li><b>Reihenfolge</b> · Erst die Gefahr beseitigen, zum Beispiel den Strom abschalten. Dann Hilfe holen, dann Handschuhe anziehen und helfen.</li><li><b>Physik im Kasten</b> · Rettungsdecke: Spiegelung von Wärmestrahlung. Kälte-Sofortkompresse: Lösen von Salz braucht Energie, die aus dem Wasser kommt.</li><li><b>Danach</b> · Jede Erste Hilfe wird aufgeschrieben und Verbrauchtes sofort ersetzt.</li><li>Die Auswahl hier zeigt die wichtigsten Teile, nicht das vollständige Verzeichnis der Norm. Üben kann man Erste Hilfe nur in einem Kurs.</li>';
  constructor(app) {
    super(); this.richteEin(app, { name: 'Verbandkasten DIN 13169', kurz: 'Verbandkasten', modell: 'verbandkasten', mass: [.32, .13, .23], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.beginne();
    // geschlossen an der Wand, dahinter die orange Halterung
    const m = MOEBEL.find(m => m.art === 'verbandkasten'), O = new THREE.Group(), H = this.oben = new THREE.Group(), w = m.dreh * PI / 180, bau = (ziel, fn) => { const s = new Sammler(m.raum); fn(s); s.fertig(ziel, n => mat(n, m.raum)); for (const n of ziel.children) n.raycast = () => {}; }; O.position.set(m.x, m.y || .83, m.z); O.rotation.y = w; gruppe(app.welt, m.raum).add(O); const rahmen = new THREE.Group(); O.add(rahmen, H);
    bau(rahmen, s => { s.kasten('ehorange', .33, .014, .012, 0, .1, .006).kasten('ehorange', .33, .014, .012, 0, -.1, .006).kasten('ehorange', .014, .2, .012, -.158, 0, .006).kasten('ehorange', .014, .2, .012, .158, 0, .006).kasten('ehorange', .33, .014, .006, 0, 0, .003).kasten('ehorange', .014, .2, .006, 0, 0, .003).kasten('ehorange', .2, .03, .02, 0, -.115, .016); for (const x of seiten) for (const y of seiten) s.zyl('metall', .005, .004, x * .15, y * .1, .013, { rx: PI / 2, n: 14 }); });
    const K = new THREE.Group(); const M = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)); K.quaternion.setFromRotationMatrix(M); K.position.z = .014; H.add(K); const u = new THREE.Group(), d = new THREE.Group(); d.position.set(0, KH, -KT / 2); K.add(u, d); bau(u, unterteil); bau(d, deckel);
    const g = this.obengriff = new THREE.Mesh(new THREE.BoxGeometry(.33, .24, .15)); g.visible = false; g.position.z = .08; H.add(g); const ich = this; g.userData.aktion = { get raeume() { return H.visible ? [m.raum] : []; }, reichweite: 3, geraet: { get raum() { return app.steuerung.raum; }, knopf: 'Verbandkasten öffnen', hole: () => ich.baueAuf() }, text: () => 'Verbandkasten von der Wand nehmen', tun: () => ich.baueAuf() };
    this.felder = [
      tasten(knopf(() => this.auf ? 'Deckel schließen' : 'Deckel öffnen', () => this.klappe(), true), knopf(() => this.fall < 0 ? 'Fälle üben' : 'Nächster Fall', () => { this.klappe(true); this.fall = (this.fall + 1) % FAELLE.length; this.wahl_ = ''; this.urteil = 0; Ton.riegel(); })),
      { art: 'bild', name: 'Beschreibung', b: 340, h: 190, zeichne: (g, b, h) => this.karte(g, b, h) }, { art: 'wahl', name: 'Inhalt', werte: TEILE.map(t => t[1]), lies: () => TEILE.findIndex(t => t[0] === this.wahl_), stelle: i => this.nimm(TEILE[i][0]) }, { ...tasten(knopf('Üben beenden', () => { this.fall = -1; this.wahl_ = ''; })), wenn: () => this.fall >= 0 },
    ];
  }
  extra = knopf('An die Wand hängen', () => this.abbauen());
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { auf: false, w: 0, wahl_: '', fall: -1, urteil: 0, punkte: 0, hub: TEILE.map(() => 0) }); }
  stelleAuf(...a) { const r = super.stelleAuf(...a); this.oben.visible = false; this.app.unruhe(800); return r; }
  raeumeEin() { super.raeumeEin(); this.oben.visible = true; this.app.unruhe(800); }
  geoeffnet() { super.geoeffnet?.(); setTimeout(() => this.klappe(true), 700); }
  klappe(auf = !this.auf) { if (auf === this.auf) return; this.auf = auf; if (!auf) this.wahl_ = ''; Ton.riegel(); this.app.unruhe(1500); }
  leer(an) { if (an) this.klappe(); }
  nimm(id) { if (!this.auf) { this.klappe(true); return; } this.wahl_ = this.wahl_ === id && this.fall < 0 ? '' : id; if (this.fall >= 0) { this.urteil = FAELLE[this.fall][1] === id ? 1 : -1; this.urteil > 0 ? Ton.geschafft?.() : Ton.falsch?.(); } else Ton.plopp(.3); this.app.unruhe(1200); }
  tipp() { return !this.auf ? 'Öffne die beiden weißen Verschlüsse.' : this.fall >= 0 ? 'Klicke im Kasten auf das, was du nehmen würdest.' : this.wahl_ ? 'Klicke noch einmal, um das Teil zurückzulegen.' : 'Klicke auf ein Teil im Kasten oder in der Liste.'; }
  karte(g, b, h) {
    const T = TEILE.find(t => t[0] === this.wahl_), F = FAELLE[this.fall]; g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, b, h); g.fillStyle = F ? '#e8561a' : '#1d8a43'; g.fillRect(0, 0, 5, h);
    if (F) { schrift(g, `Fall ${this.fall + 1} von ${FAELLE.length}`, 18, 18, 12, '#b3410f', 700, 'left'); const y = zeilen(g, F[0], 18, 42, b - 36, 19, 14.5, '#1f2a33', 600); if (this.urteil) { schrift(g, T[1], 18, y + 12, 14, this.urteil > 0 ? '#1d7a3d' : '#a3301b', 800, 'left'); zeilen(g, this.urteil > 0 ? F[2] : 'Das passt hier nicht. ' + T[2], 18, y + 34, b - 36, 17.5, 13, '#1f2a33'); } return; }
    if (!T) { kreuz(g, b / 2, 74, 64); schrift(g, this.auf ? 'Was ist wofür da?' : 'Verbandkasten DIN 13169', b / 2, 138, 15, '#1f2a33', 700); return; } schrift(g, T[1], 18, 26, 17, '#17602f', 800, 'left'); zeilen(g, T[2], 18, 56, b - 36, 20, 14.5, '#1f2a33');
  }
  blick() { return { mitte: this.welt(0, .11, -.02), w: this.t.ort.g, a: .08, b: .72, breite: .46, hoch: .42, von: .35, bis: 1.4 }; }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.deckel = new THREE.Group(); T.deckel.position.set(0, KH, -KT / 2); g.add(T.deckel); W.gruppe(s => { deckel(s); s.kasten('ehfolie', .285, .0012, .2, 0, .012, KT / 2 - .004); for (const v of seiten) s.zyl('metall', .003, .03, v * .1, 0, 0, { ...quer, n: 10 }); }, 0, 0, 0, T.deckel);
    T.teile = TEILE.map((t, i) => { const h = new THREE.Group(), [, , , oben, x, z, b, tt, hh] = t; (oben ? T.deckel : g).add(h); W.gruppe(s => packung(s, t), 0, 0, 0, h); h.userData.heim = V(x, oben ? KH - .006 : .0045, z); if (oben) h.rotation.x = PI; this.griff(h, [b, max(.03, hh), tt], [0, hh / 2, 0], () => !this.auf ? 'Deckel öffnen' : t[1], () => this.nimm(t[0])); return h; });
    this.griff(T.deckel, [KB, .02, KT], [0, KH + .004, KT / 2], () => this.auf ? 'Deckel schließen' : 'Deckel öffnen', () => this.klappe()); this.zeige();
  }
  zeige() { const T = this.T; if (!T) return; T.deckel.rotation.x = -weich(this.w) * 1.83; TEILE.forEach((t, i) => { const h = T.teile[i], p = h.userData.heim, u = weich(this.hub[i]); h.position.copy(p); if (t[3]) { h.position.y -= u * .07; h.position.z += u * .02; } else { h.position.y += u * .1; h.rotation.x = u * .55; } }); }
  aktualisiere(dt) { let regt = false; const z = +this.auf; if (this.w !== z) { this.w = klemm(this.w + (z - this.w > 0 ? 1 : -1) * dt * 1.3, 0, 1); regt = true; } TEILE.forEach((t, i) => { const s = +(t[0] === this.wahl_); if (this.hub[i] !== s) { this.hub[i] = klemm(this.hub[i] + (s ? 1 : -1) * dt * 3.2, 0, 1); regt = true; } }); this.zeige(); return regt; }
}

// ---------------------------------------------------------------- Augendusche: bleibt an ihrer Spüle
neueMaterialien({
  adgruen: { color: '#0f6b50', roughness: .42 }, adgriff: { color: '#cfd6d8', roughness: .12, transparent: true, opacity: .5, depthWrite: false, glasrand: .6 }, adhebel: { color: '#f0521e', roughness: .45 }, adgummi: { color: '#121315', roughness: .75 }, adbrause: { color: '#d9dee1', roughness: .4 },
  augenschild: { map: () => leinwand(300, 400, (g, b, h) => { g.fillStyle = '#12804a'; g.fillRect(0, 0, b, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 9; g.strokeRect(12, 12, b - 24, h - 24); g.fillRect(222, 34, 18, 54); g.fillRect(204, 52, 54, 18); g.beginPath(); g.ellipse(126, 130, 82, 48, 0, 0, 7); g.fill(); g.fillStyle = '#12804a'; g.beginPath(); g.arc(126, 130, 32, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(126, 130, 13, 0, 7); g.fill(); for (const [x, y] of [[88, 214], [126, 204], [164, 214], [106, 252], [146, 252]]) { g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo(x + 13, y + 6, x, y + 12); g.quadraticCurveTo(x - 13, y + 6, x, y - 14); g.fill(); } g.lineWidth = 12; g.beginPath(); g.moveTo(66, 296); g.quadraticCurveTo(150, 372, 234, 296); g.stroke(); strich(g, 150, 334, 150, 372); }), roughness: .5 },
});
const KOPF = .036, NEIG = .62;                                                             // halber Abstand der Köpfe, Neigung nach oben
const imKopf = (s, v, fn) => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2 - NEIG).setPosition(v * KOPF, .262, .012)); fn(s); s.basis = A; }; // y zeigt aus dem Kopf heraus
const koecher = s => { s.zyl('adgruen', .041, .084, 0, .042, 0, { n: 44, r2: .038 }).zyl('adgruen', .044, .005, 0, .0025, 0, { n: 44 }).zyl('adgummi', .03, .001, 0, .0845, 0, { n: 36 }); };
const brause = s => { // Ursprung: unteres Ende des Griffs
  s.zyl('adgruen', .017, .05, 0, .025, 0, { n: 28 }).zyl('adgriff', .021, .15, 0, .115, 0, { n: 32, r2: .0225 }).zyl('adbrause', .007, .15, -.006, .115, -.004, { n: 16 }).zyl('adgruen', .0225, .05, 0, .212, 0, { n: 32, r2: .019 }).kasten('adgruen', .1, .022, .03, 0, .24, -.004).zyl('metall', .0235, .003, 0, .189, 0, { n: 32 });
  for (const v of seiten) imKopf(s, v, s => { s.zyl('adgruen', .022, .024, 0, -.004, 0, { n: 32, r2: .031 }).zyl('adbrause', .027, .002, 0, .0085, 0, { n: 36 }); ring(s, 'adgummi', .031, .0052, 0, .013, 0, PI / 2); s.zyl('adgummi', .0345, .014, 0, .005, 0, { n: 40, offen: true }); for (const i of reihe(8)) s.zyl('schwarz', .0012, .0006, .016 * cos(i * PI / 4), .0098, .016 * sin(i * PI / 4), { n: 6 }); });
};
const hebelteil = s => s.kasten('adhebel', .016, .1, .012, 0, -.045, .006).kasten('adhebel', .018, .02, .02, 0, 0, 0).kasten('adhebel', .02, .012, .008, 0, -.092, .012);
const kappe = s => s.zyl('adgruen', .034, .008, 0, .004, 0, { n: 40, r2: .031 }).zyl('adgruen', .0235, .003, 0, .0095, 0, { n: 36 });

export class Augendusche {
  titel = 'Augendusche'; knopf = 'Augendusche benutzen';
  wissen = '<li><b>Sofort</b> · Bei einem Spritzer ins Auge zählt jede Sekunde. Jemand führt die verletzte Person zur Augendusche, jemand anderes holt Hilfe und ruft 112 an.</li><li><b>Kopf neigen</b> · Das verletzte Auge zeigt nach unten außen, damit nichts in das gesunde Auge läuft.</li><li><b>Lider offen halten</b> · Mit zwei Fingern aufhalten und das Auge in alle Richtungen bewegen. Von der Nase nach außen spülen.</li><li><b>Lange spülen</b> · Mindestens zehn Minuten, auch wenn es schon besser wird. Danach immer in ärztliche Behandlung.</li><li><b>Der Strahl</b> · Er ist weich und breit und steigt nur wenige Zentimeter hoch. Warum wäre ein harter Strahl wie am Wasserhahn gefährlich?</li><li><b>Prüfen</b> · Augenduschen lässt man regelmäßig kurz laufen, damit kein abgestandenes Wasser in der Leitung bleibt.</li>';
  constructor(app, m) {
    Object.assign(this, { app, raum: m.raum, an: false, hand: 0, nimmt: false, kappen: m.raum === 'A314' ? 1 : 0, druck: 0, zeit: 0, raffer: 0, uhr: 0 }); const H = this.heim = new THREE.Group(), d = m.dreh ? 1 : -1; H.position.set(m.x + d * .47, .94, m.z + d * .09); H.rotation.y = m.dreh ? 0 : PI; this.w = H.rotation.y; gruppe(app.welt, m.raum).add(H);
    const G = (fn, ziel = H, x = 0, y = 0, z = 0) => { const s = new Sammler(m.raum), n = new THREE.Group(); fn(s); s.fertig(n, q => mat(q, m.raum)); n.position.set(x, y, z); for (const c of n.children) c.raycast = () => {}; ziel.add(n); return n; }, T = this.T = {}; G(koecher); T.dusche = new THREE.Group(); H.add(T.dusche); G(brause, T.dusche); T.hebel = G(hebelteil, T.dusche, 0, .182, .026); const kopf = v => { const h = new THREE.Group(); h.position.set(v * KOPF, .262, .012); h.rotation.x = PI / 2 - NEIG; T.dusche.add(h); return h; }; T.kappen = seiten.map(v => { const a = new THREE.Group(); a.position.set(0, .013, .034); const h = kopf(v); h.add(a); G(kappe, a, 0, 0, -.034); return a; });
    const k = { userData: { netze: [] } }; T.schlauch = new Strahl(k, H, m.raum, 26, 9, 'adgummi'); T.netze = seiten.flatMap(v => reihe(4).map(i => ({ s: new Strahl(k, H, m.raum, 14, 6, 'strahlwasser'), v, i })));
    const griff = (ziel, [b, h, t], [x, y, z], text, tun) => { const n = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); n.visible = false; n.position.set(x, y, z); n.userData.aktion = { raeume: [m.raum], reichweite: 2.6, geraet: this, text: () => this.dran ? text() : 'Augendusche', tun: () => this.dran ? tun() : app.geraeteplatz.oeffne(this) }; ziel.add(n); }; griff(T.dusche, [.16, .32, .12], [0, .15, 0], () => this.hand < .5 ? 'Augendusche herausnehmen' : this.an ? 'Hebel loslassen' : 'Hebel drücken', () => this.hand < .5 ? this.nehme() : this.drueck());
    this.felder = [
      tasten(knopf(() => this.nimmt ? 'Zurückstellen' : 'Herausnehmen', () => this.nehme()), knopf(() => this.an ? 'Hebel loslassen' : 'Hebel drücken', () => this.drueck(), true, () => this.hand < .5)), { art: 'wahl', name: 'Zeit', werte: ['normal', '60-mal schneller'], lies: () => this.raffer, stelle: i => { this.raffer = i; } },
      { art: 'werte', liste: [['Spülzeit', () => `${floor(this.zeit / 60)}:${String(floor(this.zeit % 60)).padStart(2, '0')} min`]] }, { art: 'bild', name: 'Anleitung', b: 340, h: 176, zeichne: (g, b, h) => this.karte(g, b, h) },
    ]; this.zeige();
  }
  get dran() { return this.app.geraeteplatz.geraet === this; }
  nehme() { this.nimmt = !this.nimmt; if (!this.nimmt) this.an = false; Ton.plopp(.3); this.app.unruhe(1500); }
  drueck() { if (this.hand < .5) { this.nehme(); return; } this.an = !this.an; if (this.an) { this.kappen = 1; if (this.zeit >= 600) this.zeit = 0; } Ton.riegel(); this.app.unruhe(1500); }
  leer(an) { if (an) this.drueck(); }
  geoeffnet() { this.zeit = 0; this.app.unruhe(1500); }
  geschlossen() { this.an = this.nimmt = false; this.raffer = 0; this.app.unruhe(2500); }
  tipp() { return !this.nimmt ? 'Nimm die Augendusche aus dem Köcher und halte sie über das Becken.' : !this.an && !this.zeit ? 'Drücke den Hebel. Die Staubkappen klappen von selbst auf.' : this.an && this.zeit < 600 ? 'Das Wasser läuft in zwei weichen Strahlen, für jedes Auge einer.' : this.zeit >= 600 ? 'Zehn Minuten sind geschafft. Danach geht es in jedem Fall in ärztliche Behandlung.' : 'Zu kurz gespült. Mindestens zehn Minuten müssen es sein.'; }
  karte(g, b, h) { const z = this.zeit, S = [['Hilfe rufen, sofort zum Wasser', z > 0], ['Hebel drücken, Kopf zur Seite neigen', z > 0], ['Lider weit offen halten', z > 20], ['Von der Nase nach außen spülen', z > 60], ['Mindestens zehn Minuten lang', z >= 600]]; g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, b, h); g.fillStyle = '#12804a'; g.fillRect(0, 0, 5, h); S.forEach(([t, an], i) => { const y = 24 + i * 32; g.fillStyle = an ? '#12804a' : '#c9d2cc'; g.beginPath(); g.arc(28, y, 11, 0, 7); g.fill(); schrift(g, an ? '✓' : '' + (i + 1), 28, y + .5, 13, an ? '#fff' : '#3a4a41', 800); schrift(g, t, 48, y, 13.5, '#1f2a33', 600, 'left'); }); }
  blick() { return { mitte: this.heim.localToWorld(V(-.1, .16, .08)), w: this.w, a: .25, b: .32, breite: .6, hoch: .55, von: .45, bis: 1.4 }; }
  zeige() {
    const T = this.T, e = weich(this.hand), D = T.dusche; D.position.set(-.17 * e, .012 + .1 * e + .16 * sin(PI * this.hand), .36 * e); D.rotation.x = -.95 * e; T.hebel.rotation.x = .26 - .2 * this.druck; T.kappen.forEach((a, i) => { a.rotation.x = weich(this.klapp ?? this.kappen) * 2.5; }); D.updateMatrix();
    const u = V(0, .004, 0).applyMatrix4(D.matrix), r = V(0, -1, 0).applyQuaternion(D.quaternion), A = [u, u.clone().addScaledVector(r, .05 + .1 * e), V(.08, .13 * e, .02), V(.07, -.06, -.02)], c = new THREE.CubicBezierCurve3(...A); if (e > .01) T.schlauch.lege(reihe(26).map(i => c.getPoint(i / 25).toArray()), () => .0085); else T.schlauch.aus();
    const q = D.quaternion, hoch = 1.25 * this.druck; for (const { s, v, i } of T.netze) { if (this.druck < .05) { s.aus(); continue; } const w = i * PI / 2 + .4, n = V(0, cos(PI / 2 - NEIG), sin(PI / 2 - NEIG)), o = V(v * KOPF + .013 * cos(w), .262, .012).addScaledVector(n, .012).add(V(0, .013 * sin(w) * -sin(PI / 2 - NEIG), .013 * sin(w) * cos(PI / 2 - NEIG))).applyMatrix4(D.matrix), d = n.clone().applyQuaternion(q).multiplyScalar(hoch).add(V(-v * .1 + .05 * cos(w), 0, .13 + .05 * sin(w))), ende = 1.3 * hoch / 9.81 + .16; s.lege(reihe(14).map(j => { const t = j / 13 * ende, z = .0012 * sin(this.uhr * 31 + j * 1.7 + i * 2); return [o.x + d.x * t + z, max(-.12, o.y + d.y * t - 4.905 * t * t), o.z + d.z * t + z]; }), j => .0032 + .0045 * j / 13 + .0006 * sin(j * 2.1 + this.uhr * 40)); }
  }
  schritt(dt) {
    dt = min(dt, .1); let regt = false; const zu = (k, ziel, v) => { const a = this[k] ?? ziel; if (a !== ziel) { this[k] = klemm(a + (ziel > a ? 1 : -1) * v * dt, min(a, ziel), max(a, ziel)); regt = true; } else this[k] = ziel; }; zu('hand', +this.nimmt, 1.5); zu('druck', +this.an, 4); zu('klapp', this.kappen, 4); if (this.an) { this.uhr += dt; this.zeit = min(600, this.zeit + dt * (this.raffer ? 60 : 1)); regt = true; if (this.zeit >= 600 && this.raffer) this.an = false; } if (this.dran && this.an && (this.rausch = (this.rausch || 0) - dt) < 0) { this.rausch = .5; Ton.zischt(.8, .05); } if (regt) this.zeige(); return regt;
  }
}
export const richteErsteHilfeEin = app => { app.verbandkasten = new Verbandkasten(app); app.augenduschen = MOEBEL.filter(m => m.art === 'medien').map(m => new Augendusche(app, m)); return [app.verbandkasten, ...app.augenduschen]; };
