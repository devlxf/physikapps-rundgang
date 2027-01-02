// Virtuelles Experiment: Standsicherheit vorn in A314. Ein Klotz wird an einer Schnur gezogen, bis er kippt. Ein Lkw steht quer auf
// einer Kippbühne, das Lot vom Schwerpunkt zeigt, ob er stehen bleibt. Ein Baukran hebt eine Last, der Ballast hält dagegen. Kraftmesser,
// Bühne, Last und Ballast lassen sich greifen und ziehen. Lkw, Bühne und Kran zeichnet standteile.js, das erst mit dem Versuch lädt.
// Maße und Massen sind angenommen, Lkw 1 : 5 und Kran 1 : 20 verkleinert. Nichts rutscht, alle Körper sind starr.
import * as THREE from 'three';
import { schrift, seiten, tief, quer, kugel } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, zahl } from './versuchsaufbau.js';
import { Virtuell, FARBEN, PLATTE, platte, tafelbild, pfeilbau, armbau, steil } from './virtuell.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, sin, cos, atan, atan2, hypot, round, sign } = Math, GRAD = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_standsicherheit.mjs benutzt)
export const G0 = 9.81;
// Klotz der Masse m mit der Standbreite b, Zug waagerecht in der Höhe h: Momente um die Kippkante in Nm
export const klotz = (m, b, h, F) => ({ stand: m * G0 * b / 2, kipp: F * h });
export const sicher = ({ stand, kipp }) => kipp > 1e-9 ? stand / kipp : Infinity;
// Lkw: Leergewicht und Ladung, Schwerpunkt seitlich (positiv: bergab) und in der Höhe, in m am echten Fahrzeug
export const LKW = { spur: 2.1, leer: [8, 0, 1], ladung: [null, [12, 0, 1.6], [12, 0, 2.4], [12, .35, 2.4]] };
export function schwerpunkt(teile) { let m = 0, x = 0, y = 0; for (const [q, a, b] of teile.filter(Boolean)) { m += q; x += q * a; y += q * b; } return { m, x: x / m, y: y / m }; }
export const lkwpunkt = i => schwerpunkt([LKW.leer, LKW.ladung[i]]);
export const kippwinkel = ({ x, y }, b = LKW.spur) => atan((b / 2 - x) / y) / GRAD;
// Baukran: Kräfte in kN, Längen in m. Kanten bei ±2 m, Ballast 6 m hinter dem Turm, Wind greift in 11 m Höhe an (positiv: von hinten)
export const KRAN = { halb: 2, mast: 28, hinten: 6, hoch: 11, wind: 3.2, lang: 20 };
export function kran(FB, FL, a, FW = 0) {
  const { halb: k, mast: FM, hinten: b, hoch: h } = KRAN, w = FW * h; return { vorn: { stand: FM * k + FB * (b + k), kipp: FL * max(0, a - k) + max(0, w) }, hinten: { stand: FM * k + FL * (a + k), kipp: FB * (b - k) + max(0, -w) } };
}

// ---------------------------------------------------------------- Teile
const TISCH = .58, AUF = TISCH + PLATTE, LAGEN = [[.36, .2, .12], [.2, .36, .12], [.12, .36, .2]], BX = -.12, L5 = .2, K20 = .05, KX = -.32, TURM = 22 * K20, HUB = .55;
const DREH = .66, LANG = 1.25, STAND = -.73, ARM = 1.08; // Drehkante der Bühne, ihre Länge, Ort der unteren Räder und der Stützen
const sockel = s => { platte(s, 1.9, .74); s.kasten('vgrund', 1.8, 1.44, .02, 0, PLATTE + .72, -.34).kasten('vrand', 1.816, 1.456, .008, 0, PLATTE + .728, -.346); };
const punktS = (s, x, y, z) => { s.zyl('weiss', .017, .002, x, y, z, { ...tief, n: 30 }); for (const i of [0, 1]) s.dazu('schwarz', new THREE.CylinderGeometry(.0172, .0172, .0024, 12, 1, false, i * PI, PI / 2).rotateX(PI / 2), x, y, z); };
// So weit dreht sich der Lkw um die unteren Räder, bis Spiegel, Pritsche oder Ballen die Bühne berühren
export const umfallwinkel = ladung => min(...[[1.46, 2.08], [1.21, 1.02], ...(ladung === 3 ? [[1.405, 1.16], [1.755, 2.03], [2.105, 2.9]] : [])].map(([x, y]) => atan2(y, x - LKW.spur / 2)));

const LADUNG = ['leer', 'Kies, niedrig', 'Stroh, hoch', 'Stroh, hoch und verrutscht'];
export class Standsicherheit extends Virtuell {
  wissen = '<li><b>Standmoment</b> · Die Gewichtskraft hält den Körper am Boden: M<sub>Stand</sub> = F<sub>G</sub> · s<sub>G</sub>. Gemessen wird der Abstand ihrer Wirkungslinie von der Kippkante.</li><li><b>Kippmoment</b> · Zug, Wind oder eine Last außerhalb der Standfläche drehen den Körper um die Kippkante: M<sub>Kipp</sub> = F<sub>K</sub> · s<sub>K</sub>.</li><li><b>Standsicherheit</b> · S = M<sub>Stand</sub> : M<sub>Kipp</sub>. Ist S größer als 1, steht der Körper. Bei S = 1 liegt die Kippgrenze, darunter kippt er.</li><li><b>Lot</b> · Ein Körper steht, solange das Lot vom Schwerpunkt die Standfläche trifft.</li><li><b>Breit und tief</b> · Große Standbreite und niedriger Schwerpunkt machen standsicher.</li><li><b>Kran</b> · Der Ballast darf weder zu leicht noch zu schwer sein. Ohne Last könnte der Kran nach hinten kippen.</li><li>Maße und Massen sind angenommen. Nichts rutscht, alle Körper sind starr.</li>';
  constructor(app) {
    super(); this.M = null; this.richte(app, 'standsicherheit', 'Standsicherheit (virtuelles Experiment)', 'Standsicherheit', [1.9, 1.5, .74], sockel); this.t.u = []; this.art = 0; this.beginne();
    const nur = (f, a) => ({ ...f, wenn: () => this.art === a }), ruht = () => this.lage !== 'steht', neu = key => v => { this[key] = v; this.baueUm(); };
    this.felder = [
      this.wahl('Versuch', 'art', ['Klotz', 'Lkw am Hang', 'Baukran'], i => { this.art = i; this.baueUm(); this.app.geraeteplatz.neu?.(true); }),
      tasten(knopf(() => this.lage === 'kippt' || this.lage === 'liegt' ? 'Wieder aufstellen' : this.art === 0 ? this.zieht ? 'Schnur lockern' : 'An der Schnur ziehen' : this.art === 1 ? this.hebt ? 'Bühne anhalten' : 'Bühne weiter kippen' : this.hebt ? 'Last absetzen' : 'Last anheben', () => this.weiter(), true)),
      nur({ ...this.wahl('Der Klotz', 'stand', ['liegt', 'steht', 'steht schmal'], neu('stand')), fest: ruht }, 0), nur({ ...this.regler('Masse des Klotzes', 'm', 2, 10, 1, 'kg', 0, neu('m')), fest: ruht }, 0), nur({ ...this.regler('Zugkraft', 'F', 0, 80, 1, 'N'), fest: ruht }, 0), nur({ ...this.regler('Höhe der Schnur über dem Tisch', 'hk', 4, 36, 2, 'cm', 0, v => { this.hk = min(v, this.masse[1] * 100); }), fest: ruht }, 0),
      nur({ ...this.wahl('Ladung', 'ladung', LADUNG, neu('ladung')), fest: ruht }, 1), nur({ ...this.regler('Neigung der Bühne', 'alpha', 0, 50, .5, '°', 1, v => { this.hebt = false; this.neige(v); }), fest: ruht }, 1), nur(tasten(knopf('Bühne zurück', () => { this.hebt = false; this.alpha = 0; this.stelleAufrecht(); }), ), 1),
      nur({ ...this.regler('Ballast hinten', 'FB', 0, 40, 1, 'kN'), }, 2), nur({ ...this.regler('Last am Haken', 'FL', 1, 30, 1, 'kN') }, 2), nur({ ...this.regler('Ausladung: Abstand der Last vom Turm', 'aus', 4, KRAN.lang, .5, 'm', 1) }, 2), nur(this.wahl('Wind', 'wind', ['still', 'von hinten', 'von vorn']), 2),
      nur({ art: 'werte', liste: [['Breite des Klotzes am Boden', () => zahl(this.masse[0] * 100) + ' cm'], ['Höhe des Klotzes', () => zahl(this.masse[1] * 100) + ' cm']] }, 0), nur({ art: 'werte', liste: [['Spurweite am echten Lkw', () => zahl(LKW.spur, 1) + ' m']] }, 1),
      nur({ art: 'werte', liste: [['Gewichtskraft des Krans', () => KRAN.mast + ' kN'], ['Standbreite', () => 2 * KRAN.halb + ' m'], ['Abstand Ballast zum Turm', () => KRAN.hinten + ' m'], [() => 'Windkraft in 11 m Höhe', () => this.wind ? zahl(KRAN.wind, 1) + ' kN' : 'keine']] }, 2),
      this.wahl('Kräfte und Hebelarme', 'zeigt', ['aus', 'einzeichnen']), this.wahl('Momente', 'loesung', ['selbst berechnen', 'anzeigen']),
      { art: 'werte', liste: [['Standmoment', () => zahl(this.momente.stand, 2) + this.einheit], ['Kippmoment', () => zahl(this.momente.kipp, 2) + this.einheit], ['Standsicherheit S', () => Number.isFinite(sicher(this.momente)) ? zahl(sicher(this.momente), 2) : 'kein Kippmoment']], wenn: () => this.loesung === 1 },
    ];
  }
  get titel() { return ['Standsicherheit: Wann kippt der Klotz?', 'Standsicherheit: Lkw am Hang', 'Standsicherheit: Baukran'][this.art]; }
  get v() { return { id: ['kippklotz', 'lkwhang', 'baukran'][this.art] }; }
  get masse() { return LAGEN[this.stand]; }
  get einheit() { return this.art === 0 ? ' Nm' : ' kNm'; }
  get windkraft() { return [0, 1, -1][this.wind] * KRAN.wind; }
  get momente() {
    if (this.art === 0) return klotz(this.m, this.masse[0], this.hk / 100, this.F); if (this.art === 1) { const S = lkwpunkt(this.ladung), G = S.m * G0, a = this.alpha * GRAD; return { stand: G * cos(a) * (LKW.spur / 2 - S.x), kipp: G * sin(a) * S.y }; }
    const q = kran(this.FB, this.amHaken ? this.FL : 0, this.aus, this.windkraft); return sicher(q.vorn) < sicher(q.hinten) ? q.vorn : q.hinten;
  }
  beginne() { Object.assign(this, { stand: 1, m: 5, F: 20, hk: 30, ladung: 0, alpha: 0, FB: 10, FL: 6, aus: 12, wind: 0, zeigt: 1, loesung: 0, katze: 12, hoch: .6 }); this.stelleAufrecht(); }
  stelleAufrecht() { Object.assign(this, { lage: 'steht', theta: 0, om: 0, zieht: false, hebt: false, hub: 0, amHaken: false, zug: 0 }); }
  stelle(art, werte = {}) { this.beginne(); this.art = art; Object.assign(this, werte); this.katze = this.aus; this.baueUm(); this.app.geraeteplatz.neu?.(true); }
  neige(v) { if (this.lage !== 'steht') return; const ab = kippwinkel(lkwpunkt(this.ladung)); this.alpha = klemm(v, 0, 50); if (this.alpha >= ab) { this.alpha = ab; this.lage = 'kippt'; this.hebt = false; this.om = .04; } }
  weiter() {
    Ton.riegel(); this.app.unruhe(3000); if (this.lage !== 'steht') { if (this.art === 1) this.alpha = max(0, this.alpha - 12); this.stelleAufrecht(); return; }
    if (this.art === 0) this.zieht = !this.zieht; else this.hebt = !this.hebt;
  }
  leer(an) { if (an) this.weiter(); }
  tipp() {
    if (this.lage !== 'steht') return ['Gekippt. Vergleiche Standmoment und Kippmoment kurz vor dem Kippen.', `Bei ${zahl(this.alpha, 1)}° ist er gekippt. Wo lag das Lot in diesem Moment?`, 'Der Kran kippt. Um welche Kante dreht er sich?'][this.art];
    if (this.art === 0) return this.zieht ? 'Er steht noch. Erhöhe die Zugkraft nach dem Lockern, bis er gerade kippt.' : 'Berechne zuerst, bei welcher Zugkraft der Klotz kippt. Fasse dann den Kraftmesser und ziehe nach rechts. Nach oben und unten verschiebst du die Schnur.';
    if (this.art === 1) return this.hebt ? 'Achte auf das Lot vom Schwerpunkt: Trifft es noch die Fläche zwischen den Rädern?' : 'Fasse die Bühne am gelben Bügel und hebe sie an. Wie weit lässt sie sich kippen? Schätze zuerst.'; return this.hebt ? this.amHaken ? 'Die Last hängt. Fasse sie und fahre sie langsam nach außen.' : 'Gleich strafft sich das Seil.' : 'Steht der Kran auch ohne Last sicher? Berechne beide Seiten, bevor du die Last nach oben ziehst. Auch den Ballast kannst du greifen.';
  }
  blick() { const g = this.ort.g; return [{ mitte: this.welt(.08, AUF + .16, 0), w: g, a: .12, b: steil(.1, .16), breite: 1.5, hoch: .78, von: .7, bis: 3 }, { mitte: this.welt(-.02, AUF + .45, 0), w: g, a: .1, b: steil(.07, .16), breite: 1.62, hoch: 1.28, von: .7, bis: 3.2 }, { mitte: this.welt(.02, .66, 0), w: g, a: .06, b: steil(.07), breite: 1.7, hoch: 1.4, von: .8, bis: 3.2 }][this.art]; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum); this.raumname = raum; this.gruppen = []; this.wurzel = null; if (!this.M) import('./standteile.js').then(m => { this.M = m; if (this.W === W && this.innen) this.baueUm(); });
    this.griff(g, [1.7, 1.2, .1], [0, .75, -.27], () => this.lage === 'steht' ? ['An der Schnur ziehen', 'Bühne kippen', 'Last anheben'][this.art] : 'Wieder aufstellen', () => this.weiter());
    const ort = () => { const n = new THREE.Group(); g.add(n); return n; }, O = this.O = { messer: ort(), buehne: ort(), last: ort(), ballast: ort() }, da = art => () => this.art === art && this.lage === 'steht', rund = (v, s) => round(v / s) * s;
    this.ziehgriff(O.messer, [.34, .09, .12], [-.08, 0, 0], () => 'Kraftmesser ziehen: nach rechts kräftiger, nach oben und unten die Höhe', { wenn: da(0), beginn: () => { const w = [this.zieht ? this.F : 0, this.hk]; this.zieht = true; this.F = w[0]; return w; }, zieh: (_, [x, y], w) => { if (this.lage !== 'steht') return; this.F = klemm(round(w[0] + x * 260), 0, 80); this.hk = klemm(rund(w[1] + y * 100, 2), 4, this.masse[1] * 100); } }, () => this.weiter());
    this.ziehgriff(O.buehne, [.3, .16, .6], [-.02, 0, 0], () => 'Bühne anheben oder senken', { wenn: da(1), beginn: () => { this.hebt = false; return this.alpha; }, zieh: ([x, y], [dx, dy], w) => { const W = (a, b) => atan2(b - AUF, DREH - a) / GRAD; this.neige(w + W(x, y) - W(x - dx, y - dy)); } }, () => this.weiter());
    this.ziehgriff(O.last, [.2, .3, .16], [0, .1, 0], () => 'Last ziehen: anheben, senken, nach außen fahren', { wenn: da(2), beginn: () => [this.aus, this.hub, this.hebt], zieh: (_, [x, y], w) => { if (this.lage !== 'steht') return; const h = klemm(w[1] + y / HUB, 0, 1); if (!this.hebt && h < .03) return; this.hebt = h > .02; if (this.hebt) this.hoch = max(.04, h); this.hub = h; this.aus = klemm(rund(w[0] + x / K20, .5), 4, KRAN.lang); }, lass: () => { if (this.hub < .05) { this.hebt = false; this.hoch = .6; } } }, () => this.weiter());
    this.ziehgriff(O.ballast, [.2, .24, .14], [0, -.05, 0], () => 'Ballast: nach unten ziehen macht ihn schwerer, nach oben leichter', { wenn: da(2), beginn: () => this.FB, zieh: (_, [, y], w) => { if (this.lage === 'steht') this.FB = klemm(round(w - y * 90), 0, 40); } });
    this.baueUm();
  }
  baueUm() {
    this.stelleAufrecht(); const W = this.W; if (!W || !this.innen) return; if (this.hk > this.masse[1] * 100) this.hk = this.masse[1] * 100; if (this.art !== 1) this.alpha = 0;
    for (const h of this.gruppen) W.entferne(h); this.gruppen = []; this.wurzel?.removeFromParent(); this.T = null; if (this.art && !this.M) { this.wurzel = null; return; } const M = this.M, G = (...a) => { const h = W.gruppe(...a); this.gruppen.push(h); return h; }, B = { gruppe: G }; const R = this.wurzel = new THREE.Group(); this.innen.add(R); const leer = (x, y, z, ziel = R) => { const n = new THREE.Group(); n.position.set(x, y, z); ziel.add(n); return n; }, T = this.T = {};
    if (this.art < 2) G(s => s.kasten('vgrund', 1.5, TISCH, .6, 0, PLATTE + TISCH / 2, 0).kasten('vrand', 1.512, .008, .612, 0, AUF - .012, 0), 0, 0, 0, R);
    if (this.art === 0) {
      const [b, h, t] = this.masse; T.kante = BX + b / 2; T.klotz = leer(T.kante, AUF, 0); G(s => { s.kasten('vgelb', b, h, t, -b / 2, h / 2, 0); punktS(s, -b / 2, h / 2, t / 2 + .0012); s.kasten('schwarz', .004, h, .004, .001, h / 2, 0); }, 0, 0, 0, T.klotz); G(s => s.kasten('vgrau', .008, .006, t + .05, T.kante + .005, AUF + .003, 0), 0, 0, 0, R);
      T.schild = tafelbild(T.klotz, this.raumname, [.07, .035], [-b + .04, h - .024, t / 2 + .0015], 240); T.schild.male((g, b, h) => schrift(g, this.m + ' kg', b / 2, h / 2, 84, '#17203a', 800)); T.haken = G(s => s.zyl('chrom', .004, .012, .006, 0, 0, { ...quer, n: 14 }), 0, 0, 0, T.klotz);
      G(s => s.zyl('vgrau', .009, .46, .66, AUF + .23, 0, { n: 24 }).zyl('vgrau', .05, .012, .66, AUF + .006, 0, { n: 36 }), 0, 0, 0, R); T.messer = G(s => { s.zyl('vhell', .0125, .15, -.1, 0, 0, { ...quer, n: 28 }).zyl('vcyan', .0135, .02, -.032, 0, 0, { ...quer, n: 28 }).zyl('chrom', .0025, .05, -.005, 0, 0, { ...quer, n: 12 }).kasten('vgrau', .03, .03, .03, .022, 0, 0); }, .66 - .022, 0, 0, R); T.faden = G(s => s.zyl('vhell', .0016, 1, .5, 0, 0, { ...quer, n: 8 }), 0, 0, 0, R);
      T.G = pfeilbau(B, 'vrot', T.klotz); T.K = pfeilbau(B, 'vcyan', R); T.aG = armbau(B, 'vrot', R); T.aK = armbau(B, 'vcyan', R); T.drehpunkt = G(s => s.zyl('vgruen', .011, .008, T.kante, AUF, t / 2 + .012, { ...tief, n: 24 }), 0, 0, 0, R);
    } else if (this.art === 1) {
      T.buehne = leer(DREH, AUF + .012, 0); G(s => M.buehne(s, LANG), 0, 0, 0, T.buehne); G(M.lager, DREH, AUF + .012, 0, R); G(s => { for (const v of seiten) s.kasten('schwarz', .5, .001, .056, DREH - ARM + .2, AUF + .0006, v * .19); }, 0, 0, 0, R);
      T.stuetzen = seiten.map(v => [G(M.zylinderrohr, 0, 0, v * .19, R), G(M.kolbenstange, 0, 0, v * .19, R)]); const S = T.S = lkwpunkt(this.ladung), b = LKW.spur * L5; T.lkw = leer(STAND, .022, 0, T.buehne); G(s => M.lkw(s, this.ladung), -b / 2, 0, 0, T.lkw);
      T.punkt = G(s => punktS(s, 0, 0, 0), -b / 2 + S.x * L5, S.y * L5, .172, T.lkw); T.lot = G(s => s.kasten('vrot', .0035, 1, .0015, 0, -.5, 0), 0, 0, .18, R); T.fuss = G(s => s.kasten('vgruen', b, .006, .004, -b / 2, 0, 0), STAND, .026, .19, T.buehne); T.ende = G(s => kugel(s, 'vrot', .007, 0, 0, 0, 16), 0, 0, .18, R);
    } else {
      const K = T.kran = leer(KX, PLATTE, 0), h = KRAN.halb * K20; G(s => M.turmkran(s, { halb: h, turm: TURM, lang: KRAN.lang * K20, hinten: KRAN.hinten * K20 }), 0, 0, 0, K); G(s => M.baustelle(s, .36, -.22), 0, PLATTE, 0, R);
      T.platten = Array.from({ length: 8 }, () => G(M.betonplatte, 0, TURM - .004, 0, K)); T.katze = G(M.katze, 0, TURM, 0, K); T.seil = seiten.map(() => G(s => s.zyl('schwarz', .0009, 1, 0, -.5, 0, { n: 6 }), 0, 0, 0, R)); T.haken = G(M.haken, 0, 0, 0, R); T.last = G(M.palette, 0, 0, 0, R); T.gehaenge = G(s => { for (const a of seiten) for (const b of seiten) s.rohr('chrom', [[a * .5, 0, b * .5], [0, 1, 0]], .012, 6, false); }, 0, 0, 0, R);
      T.zeichen = G(s => { for (const v of seiten) s.zyl('vgruen', .009, .008, KX + v * h, PLATTE, .105, { ...tief, n: 22 }); }, 0, 0, 0, R); T.schild = tafelbild(R, this.raumname, [.5, .05], [.3, PLATTE + .03, .3], 700); T.schild.male((g, b, h) => schrift(g, 'Maßstab 1 : 20 · rote Marken alle 4 m', b / 2, h / 2, 34, '#AEB5AF', 600));
      T.fB = pfeilbau(B, 'vgruen', R); T.fM = pfeilbau(B, 'vgruen', R); T.fL = pfeilbau(B, 'vrot', R); T.fW = pfeilbau(B, 'vrot', R); T.aB = armbau(B, 'vgruen', R); T.aL = armbau(B, 'vrot', R);
    }
    this.zeige(); this.app.unruhe(1200);
  }
  zeige() {
    const T = this.T, O = this.O; if (!T || !this.wurzel) return; const ruht = this.lage === 'steht';
    if (this.art === 0) {
      const [b, h, t] = this.masse, hk = this.hk / 100, th = this.theta; T.klotz.rotation.z = -th; T.haken.position.y = hk; const x = T.kante + hk * sin(th) + .012 * cos(th), y = AUF + hk * cos(th) - .012 * sin(th), X = .66 - .2, Y = AUF + hk, lang = hypot(X - x, Y - y); T.messer.position.y = Y; O.messer.position.set(.66, Y, 0); const schlaff = !this.zieht && ruht; T.messer.visible = true; T.faden.visible = !T.klotz.liegt && lang > .01 && x < X; T.faden.position.set(x, y - (schlaff ? .002 : 0), 0); T.faden.scale.x = lang; T.faden.rotation.z = atan2(Y - y, X - x);
      const an = this.zeigt && ruht; T.G(an, -b / 2, h / 2, 0, -this.m * G0 * .0022, t / 2 + .006); T.K(an && this.F > 0, T.kante + .014, Y, this.F * .0035, 0, t / 2 + .006); T.aG(an, T.kante - b / 2, AUF + .012, T.kante, AUF + .012, t / 2 + .014); T.aK(an, T.kante + .04, AUF, T.kante + .04, AUF + hk, t / 2 + .006);
    } else if (this.art === 1) {
      const a = this.alpha * GRAD, S = T.S, b = LKW.spur * L5, c = cos(a), q = sin(a), p = (x, y) => [DREH + x * c + y * q, AUF + .012 - x * q + y * c]; T.buehne.rotation.z = -a; T.lkw.rotation.z = -this.theta; O.buehne.position.set(...p(-LANG - .04, .04), 0);
      const [sx, sy] = p(-ARM, -.006), frei = max(.002, sy - AUF); for (const [rohr, stange] of T.stuetzen) { rohr.position.x = stange.position.x = sx; rohr.position.y = AUF - .2 + min(.18, frei * .45); stange.position.y = AUF - .1; stange.scale.y = frei + .1; } // das Rohr steigt aus dem Schlitz, die Stange fährt aus ihm heraus
      const lx = -b / 2 + S.x * L5, ly = S.y * L5, u = STAND + lx * cos(this.theta) + ly * sin(this.theta), v = .022 - lx * sin(this.theta) + ly * cos(this.theta), [X, Y] = p(u, v), d = (v - .022) / c; // senkrecht hinunter bis auf die Bühne
      const an = !!this.zeigt && this.theta < .9; T.punkt.visible = !!this.zeigt; T.lot.visible = T.ende.visible = T.fuss.visible = an; T.lot.position.x = X; T.lot.position.y = Y; T.lot.scale.y = max(.001, d); T.ende.position.set(X, Y - d, .17);
    } else {
      const th = this.theta, h = KRAN.halb * K20, vorn = th >= 0 ? 1 : -1, px = KX + vorn * h, c = cos(th), s = sin(th), dreh = (x, y) => { const X = x + KX - px, Y = y; return [px + X * c + Y * s, PLATTE - X * s + Y * c]; }; T.kran.rotation.z = -th; const [ox, oy] = dreh(0, 0); T.kran.position.set(ox, oy, 0);
      const voll = Math.ceil(this.FB / 5 - 1e-6); T.platten.forEach((n, i) => { n.visible = i < voll; n.position.x = -KRAN.hinten * K20 + (i - (voll - 1) / 2) * .0155; n.scale.y = i === voll - 1 ? max(.2, this.FB / 5 - i) : 1; }); const r = .1; T.katze.position.x = this.katze * K20; const [kx, ky] = dreh(this.katze * K20, TURM - .012), gr = .034 + .0024 * this.FL, unten = max(PLATTE, this.lastY ?? PLATTE); T.last.scale.set(gr * 1.3, gr, gr * 1.05); T.last.position.set(kx, unten, 0); T.gehaenge.scale.set(gr * 1.2, .034, gr); T.gehaenge.position.set(kx, unten + gr, 0); const oben = unten + gr + .034; T.haken.position.set(kx, oben, 0); T.seil.forEach((n, i) => { n.position.set(kx + seiten[i] * .006, ky, 0); n.scale.y = max(.001, ky - oben - .032); }); O.last.position.set(kx, unten, 0); O.ballast.position.set(...dreh(-KRAN.hinten * K20, TURM), 0);
      const an = this.zeigt && ruht, e = .009, z = .085; T.fB(an && this.FB > 0, KX - KRAN.hinten * K20, TURM - r, 0, -this.FB * e, z); T.fM(an, KX, .42, 0, -KRAN.mast * e, z); T.fL(an && this.amHaken, kx, unten + gr / 2, 0, -this.FL * e, z); T.fW(an && !!this.wind, KX - sign(this.windkraft) * .14, PLATTE + KRAN.hoch * K20, sign(this.windkraft) * .1, 0, z); T.aB(an && this.FB > 0, KX - KRAN.hinten * K20, PLATTE + .008, KX + h, PLATTE + .008, .14); T.aL(an && this.amHaken, KX + h, PLATTE + .03, kx, PLATTE + .03, .14);
    }
  }
  aktualisiere(dt) {
    let bewegt = false; const kippe = (moment, traegheit, ende) => { this.om += moment / traegheit * dt; this.theta += this.om * dt; bewegt = true; if (abs(this.theta) >= ende) { this.theta = sign(this.theta) * ende; this.lage = 'liegt'; this.om = 0; Ton.aufprall(1.1, 260); } };
    if (this.art === 0) {
      const [b, h] = this.masse, F = this.zieht ? this.F : 0, hk = this.hk / 100, g = this.m * G0; this.zug += klemm(F - this.zug, -90 * dt, 90 * dt); if (abs(F - this.zug) > .01) bewegt = true;
      if (this.lage === 'steht' && this.zug * hk > g * b / 2 + 1e-6) { this.lage = 'kippt'; this.om = .05; } if (this.lage === 'kippt') { const c = cos(this.theta), s = sin(this.theta); kippe(max(.02 * g * h, (this.theta < .8 ? this.zug * hk * c : 0) - g * (b / 2 * c - h / 2 * s)), this.m * (b * b + h * h) / 3, PI / 2); }
    } else if (this.art === 1) {
      const S = lkwpunkt(this.ladung); if (this.lage === 'steht' && this.hebt) { this.neige(this.alpha + 5 * dt); bewegt = true; if (this.alpha >= 50) this.hebt = false; }
      if (this.lage === 'kippt') { const r = hypot(LKW.spur / 2 - S.x, S.y); kippe(max(.05, 9.81 * r * sin(this.theta + .03)), r * r * 1.4, umfallwinkel(this.ladung)); }
    } else {
      const d = klemm(this.aus - this.katze, -8 * dt, 8 * dt); if (abs(d) > 1e-6 && this.lage === 'steht') { this.katze += d; bewegt = true; } const soll = this.hebt && this.lage === 'steht' ? this.hoch : 0; if (abs(soll - this.hub) > 1e-4 && this.lage === 'steht') { this.hub += klemm(soll - this.hub, -.28 * dt, .28 * dt); bewegt = true; } this.amHaken = this.hub > .02;
      const M = kran(this.FB, this.amHaken ? this.FL : 0, this.katze, this.windkraft); if (this.lage === 'steht') { this.lastY = PLATTE + HUB * this.hub; if (sicher(M.vorn) < 1) { this.lage = 'kippt'; this.om = .02; } else if (sicher(M.hinten) < 1) { this.lage = 'kippt'; this.om = -.02; } }
      // Der Kran neigt sich, bis die Last oder der Ballast den Boden erreicht. Danach bleibt er so stehen
      if (this.lage === 'kippt') { const r = sign(this.om) || 1; kippe(r * .9 * (.1 + abs(this.theta) * 2), 1, r > 0 ? .33 : .3); const x = (KRAN.halb + this.katze - 2 * KRAN.halb) * K20; if (r > 0) this.lastY = max(PLATTE, (this.lastY ?? PLATTE) - dt * abs(this.om) * x * 1.05); }
    }
    this.zeige(); return bewegt;
  }
  raeumeEin() { this.stelleAufrecht(); super.raeumeEin(); }
}
