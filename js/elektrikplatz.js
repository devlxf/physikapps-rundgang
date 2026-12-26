// Der Elektronikkoffer im Einsatz: ein Aufbau, der jeden Versuch aus elektrikversuche.js auf den Tisch steckt. Gerechnet wird
// in schaltung.js, die Teile kommen aus bausteine.js, gemessen wird mit dem Multimeter VC272. Gleichspannung liefert das
// Labornetzgerät PS-2403D, Wechselspannung das Netzgerät Nr. 671; beide hängen am heruntergeklappten Deckenterminal.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { moebel } from './beweglich.js';
import { schrift, strich, seiten } from './nachbau.js';
import { Messplatz, knopf } from './messgeraete.js';
import { werkbank, zahl, klemm, raeumeTisch } from './versuchsaufbau.js';
import { ps2403, psBuchse, psAnzeige } from './laborgeraete.js';
import { netz671, ngBuchse } from './netz671.js';
import { vc272, vcBuchse, vcAnzeige } from './vc272.js';
import { P, OBEN, ORT, baueFeld, buchsenort, trafo, trafoBuchse, ziehe, farbe } from './bausteine.js';
import { ELEKTRIK, KAPITEL, anfang, setzeZusammen, spannung, stellePoti, stelleUm, regle } from './elektrikversuche.js';
import { ZUBEHOER } from './elektrikzubehoer.js';
import { Messwerk } from './schaltung.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, min, max, abs, round, sqrt, floor, log10 } = Math, FARBEN = ['#ffd98a', '#7fd4ff', '#ff9c8f', '#8fd9b6', '#d3b0ff', '#f2f6f8'], NETZ = -.066, MX = .102;
const NEIGUNG = { motor: .56, hub: .3, galvo: .72, magnetspule: .66, generator: .66, trog: .84, anker: .8, kompass: .8, schaukel: .62 }; // Blick von oben: flacher, wenn etwas hoch baut
MODELLE.elektrik = { baue: s => { for (const v of seiten) s.zyl('spsweiss', .001, .001, v * .309, .0005, v * .319); }, schatten: [.16] }; // nur die Grundfläche, alles andere wechselt mit dem Versuch
export const elektrikVersuch = id => ELEKTRIK.find(v => v.id === id);

export class Elektrikplatz extends Messplatz {
  v = ELEKTRIK[0]; an = true; felder = []; liste = {}; takt = 0; rest = 0; rate = 1;
  constructor(app) {
    super(); const ps = lehr.teile.filter(t => t.modell === 'ps2403'); this.richteEin(app, { name: 'Versuch mit dem Elektronikkoffer', kurz: 'Elektronikversuch', modell: 'elektrik', mass: [.62, .34, .64], stamm: null, teile: t => t.u?.includes('vc272') && !t.geraet, einzeln: t => t === ps.at(-2), leiste: [0, .07, -.312] });
    this.t.u = ['koffer', 'elektronik', 'vc272', 'netz671']; this.stamm = moebel.find(T => T.raum === 'A314' && T.plan.x === 6.56 && T.plan.z === 3.15); this.o = anfang(this.v); this.beginne();
    const ich = this, t = this.t; for (const K of lehr.teile) if (K.modell === 'koffer') K.geraet = { get raum() { return K.raum; }, get knopf() { return t.draussen && t.raum === K.raum ? 'Zum Elektronikversuch' : 'Elektronikversuch aufbauen'; }, hole: () => ich.baueAuf(K) };
  }
  // Links auf dem Tisch der offene Koffer, rechts daneben der Versuch
  baueAuf(q = null) {
    const a = this.app, raum = a.steuerung.raum; if (!this.frei || this.t.draussen) return super.baueAuf(q); const K = lehr.draussen().find(t => t.modell === 'koffer' && t.raum === raum && t.ort?.rt), T = raum === this.stamm?.raum ? this.stamm : K?.ort.rt; if (!T) return super.baueAuf(q);
    raeumeTisch(a, T, this.t, [K]); if (lehr.draussen().some(t => t.ort?.rt === T && t.modell !== 'koffer')) return super.baueAuf(q); this.beginne(); return this.stelleAn(T, .45, () => { this.verbinde(2.6); if (a.steuerung.aktiv && a.steuerung.raum === T.raum) a.geraeteplatz.oeffne(this); });
  }
  async stelleAn(T, dauer = 0, danach = null) {
    const c = Math.cos(T.w), s = Math.sin(T.w), ort = (x, z) => ({ raum: T.raum, x: T.x + x * c + z * s, z: T.z - x * s + z * c, y: T.y + T.flaechen[0].h1 + .002, g: T.w, rt: T });
    let K = lehr.draussen().find(t => t.modell === 'koffer' && t.ort?.rt === T); if (!K && (K = lehr.teile.find(t => t.modell === 'koffer' && !t.draussen && !t.fort))) { this.koffer = K; await lehr.stelleHin(K, ort(-.36, -.06)); } else this.koffer = K || null; if (K?.draussen && !K.stufe) lehr.stelleUm(K, 1);
    return this.stelleAuf(ort(.33, 0), dauer, danach);
  }
  get titel() { return this.v.titel; }
  get wissen() { return this.v.wissen; }
  beginne() { this.an = true; }
  tipp() {
    const v = this.v, K = this.K; if (!K) return ''; if (Object.values(K.nach).some(e => e.kaputt && e.art === 'lampe')) return 'Der Glühfaden ist durchgebrannt: Die Spannung war zu groß. Setze eine neue Lampe ein.'; if (this.werke?.some(w => w.z?.text === 'OL')) return 'Die Anzeige OL heißt „over limit“: Der Messbereich reicht nicht. Verringere die Spannung.'; if (K.nach.Q?.begrenzt) return 'Das Netzgerät begrenzt den Strom auf 3 A. Irgendwo ist ein Kurzschluss.';
    if (v.quelle && !this.laeuft) return this.an && this.anschluss && this.steck < 1 ? 'Das Terminal kommt gerade herunter.' : this.an ? 'Am Terminal liegt keine Spannung. Schalte die Tische am Lehrerplatz ein.' : 'Das Netzgerät ist aus.'; const offen = this.schalter.filter(n => !K.nach[n].zu); return offen.length ? 'Schalter schließen: im Bedienfeld, mit der Leertaste oder direkt am Baustein.' : v.schritte[min(v.schritte.length - 1, this.meine.length ? 1 : 0)];
  }
  get meine() { return this.liste[this.v.id] ||= []; }
  teil(n) { return this.K.nach[n]; }

  // ------------------------------------------------------------ Versuch wählen, umbauen
  wechsle(id, o = {}) { const v = elektrikVersuch(id); if (!v) return; summen(0, 100, 'hoerer'); this.v = v; this.o = { ...anfang(v), ...o }; this.z = null; this.K = null; this.an = true; this.uhr = null; this.baueUm(); }
  stelle(key, wert) { if (this.o[key] === wert) return; this.o[key] = wert; if (this.v.neu?.includes(key)) this.z = null; this.baueUm(true); }
  baueUm(gleich = false) {
    const alt = gleich ? this.K : null; this.z ||= this.v.z0?.(this.o) || {}; this.K = setzeZusammen(this.v, this.o, alt); this.schalter = Object.keys(this.K.nach).filter(n => this.K.nach[n].art === 'schalter' && !this.K.nach[n].bild); this.umschalter = Object.keys(this.K.nach).filter(n => this.K.nach[n].seite); this.rate = this.o.lupe ? .05 : 1; this.rest = 0; this.flamme = 0; this.regleQuelle();
    const offen = this.app.geraeteplatz.geraet === this; if (this.B) { if (offen) this.meldeGriffe(false); this.stecke(); if (offen) this.meldeGriffe(true); } this.felder = this.macheFelder(); if (offen) this.app.geraeteplatz.neu(!gleich); this.app.unruhe(900);
  }
  regleQuelle() { const q = this.K?.nach.Q; if (q) { q.U = spannung(this.o); q.aus = !this.laeuft; } if (this.K?.nach.Z2) this.K.nach.Z2.aus = !this.laeuft; }
  macheFelder() {
    const v = this.v, F = [{ art: 'liste', name: 'Versuch', gruppen: Object.entries(KAPITEL).map(([k, t]) => [t, ELEKTRIK.filter(q => q.kap === +k).map(q => [q.id, `${q.nr}  ${q.titel}`]).concat(k === '4' ? [['kondensator', '4.2  Kondensator laden und entladen']] : []).sort((a, b) => +k === 4 ? a[1].localeCompare(b[1]) : 0)]).filter(g => g[1].length), lies: () => this.v.id, stelle: id => id === 'kondensator' ? this.app.versuchsliste.starte(id) : this.wechsle(id) }], K = this.K, B = [];
    const netz = v.quelle || v.zweite; if (netz) B.push(knopf(() => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => { this.an = !this.an; Ton.rad(); }, !this.schalter.length && !this.umschalter.length)); this.schalter.forEach((n, i) => B.push({ haupt: !i, text: () => { const e = this.K.nach[n]; return e.an ? (e.zu ? e.aus : e.an) : `Schalter ${e.name ? e.name + ' ' : ''}${e.zu ? 'öffnen' : 'schließen'}`; }, tun: () => this.lege(n) })); this.umschalter.forEach((n, i) => B.push({ haupt: !i, text: () => `Umschalter ${this.v.id === 'eb1-5' && this.umschalter.length > 1 ? i + 1 + ' ' : ''}umlegen`, tun: () => this.lege(n) }));
    for (const b of v.tasten || []) B.push({ haupt: b.haupt, text: () => b.text(this.z), ...(b.halten ? { halten: an => b.halten(this.z, an) } : { tun: () => { b.tun(this.z); Ton.rad(); this.app.unruhe(800); } }), fest: () => !!b.fest?.(this.z) });
    if (v.flamme) B.push({ text: () => v.foehn ? (this.flamme > 0 ? 'Föhn aus' : 'Föhn an') : 'Streichholz darunterhalten', tun: () => { this.flamme = v.foehn ? (this.flamme > 0 ? 0 : 1e9) : 5; Ton.zischt(.5, .12); }, fest: () => !v.foehn && this.flamme > 0 }); if (v.knopf) B.push({ text: () => v.knopf.text, tun: () => { v.knopf.tun(this); Ton.rad(); }, fest: () => !v.knopf.nur(this) });
    if (Object.values(K.nach).some(e => e.art === 'lampe')) F.push({ art: 'knoepfe', liste: [{ text: () => 'Neue Lampe einschrauben', tun: () => { for (const e of Object.values(this.K.nach)) if (e.art === 'lampe') Object.assign(e, { kaputt: false, T: 293 }); Ton.rad(); } }], wenn: () => Object.values(this.K?.nach || {}).some(e => e.art === 'lampe' && e.kaputt) }); if (B.length) F.push({ art: 'knoepfe', liste: B });
    if (v.reglerZ) { const q = v.reglerZ; F.push({ art: 'regler', name: q.name, min: q.min, max: q.max, stufe: q.stufe, lies: () => q.lies(this.z), stelle: x => { q.stelle(this.z, x); this.app.unruhe(600); }, text: () => q.text(this.z) }); }
    if (v.quelle?.arten) { const A = v.quelle.arten; F.push({ art: 'wahl', name: 'Netzgerät', werte: A.map(a => a ? a + ' V ~' : 'Gleichspannung'), lies: () => A.indexOf(this.o.ac), stelle: i => this.stelle('ac', A[i]) }); }
    if (v.quelle && !(v.quelle.ac && !v.quelle.arten)) F.push({ art: 'regler', name: 'Netzspannung', min: 0, max: v.quelle.max || 12, stufe: v.quelle.stufe || .1, lies: () => this.o.U, stelle: U => { this.o.U = U; this.regleQuelle(); this.app.unruhe(500); }, text: U => zahl(U, v.quelle.n || 1) + ' V', wenn: () => !this.o.ac });
    for (const k in v.poti || {}) F.push({ art: 'regler', name: 'Drehknopf', min: 0, max: 1, stufe: .005, sprung: .01, lies: () => this.o['p' + k], stelle: s => { this.o['p' + k] = s; stellePoti(this.K.nach[k], s); this.app.unruhe(500); }, text: s => zahl(s * 100) + ' %' });
    for (const r of v.regler || []) F.push({ art: 'regler', name: r.name, min: r.min, max: r.max, stufe: r.stufe, lies: () => this.o[r.key], stelle: x => { this.o[r.key] = x; v.stelle?.(this.K.nach, this.o); this.app.unruhe(500); }, wenn: r.nur && (() => r.nur(this.o)), text: r.licht ? x => x < .1 ? 'abgedeckt' : x < .4 ? 'schwach' : x < .66 ? 'Raumlicht' : x < .92 ? 'hell' : 'Taschenlampe' : x => zahl(x) + ' ' + r.einheit });
    for (const w of v.wahl || []) F.push(w.lang || w.werte.length > 4 || w.werte.join('').length > 46 ? { art: 'liste', name: w.name, gruppen: [[w.name, w.werte.map((t, i) => [String(i), t])]], lies: () => String(this.o[w.key]), stelle: i => this.stelle(w.key, +i) } : { art: 'wahl', name: w.name, werte: w.werte, lies: () => this.o[w.key], stelle: i => this.stelle(w.key, i) });
    if (v.werte) F.push({ art: 'werte', liste: v.werte.map(([n, f]) => [n, () => f(this.z)]) });
    if (v.uhr && !v.uhrweg) F.push({ art: 'werte', liste: [['Stoppuhr seit dem Umlegen', () => this.uhr === null ? '–' : zahl(this.uhr, 1) + ' s']] });
    if (K.messer.length) { F.push({ art: 'knoepfe', liste: [{ text: () => 'Messwerte notieren', titel: 'M', tun: () => this.notiere() }, { text: () => 'Notizen löschen', tun: () => { this.liste[v.id] = []; }, fest: () => !this.meine.length }] }); F.push({ art: 'bild', name: 'Notierte Messwerte', b: 340, h: v.diagramm ? 210 : 176, zeichne: (g, b, h) => v.diagramm ? this.diagramm(g, b, h) : this.tabelle(g, b, h), wenn: () => this.meine.length > 0 }); }
    this.tasten = { KeyM: () => this.notiere() }; return F;
  }
  lege(n) { const e = this.K.nach[n]; if (e.seite) { stelleUm(e, e.seite === 'a' ? 'b' : 'a'); if (this.v.uhr === n) { this.uhr = 0; if ('t' in (this.z || {}) && this.v.uhrweg) this.z.t = 0; } } else e.zu = !e.zu; Ton.rad(); this.app.unruhe(700); }
  leer(an) { if (an) { const n = this.schalter?.[0] || this.umschalter?.[0]; if (n) this.lege(n); else this.an = !this.an; } }

  // ------------------------------------------------------------ Aufstellen
  baueTeile(g, k, raum) { this.B = { g, k, raum }; if (!this.K) { this.K = null; this.baueUm(); return; } this.stecke(); }
  raeumeFeld() { const B = this.B; if (!B?.feld) return; B.feld.traverse(n => { if (n.isMesh) { n.geometry.dispose(); if (n.userData.bild) { n.userData.bild.dispose(); n.material.dispose(); } } }); B.feld.removeFromParent(); const weg = new Set(B.netze); B.k.userData.netze = B.k.userData.netze.filter(n => !weg.has(n)); B.feld = null; this.griffe = []; }
  stecke() { // baut alles neu auf, was zum gewählten Versuch gehört
    this.raeumeFeld(); const B = this.B, { k, raum } = B, K = this.K, v = this.v, F = B.feld = new THREE.Group(); B.g.add(F); const eigen = { userData: { netze: [] } }, W = this.W = werkbank(F, eigen, raum), b = K.spalten, h = K.reihen, M = K.messer.length, sp = K.spulen, lampe = v.leuchte, zb = v.zubehoer?.(this.o), ZB = zb && ZUBEHOER[zb.art], links = (ZB ? ZB.breit : 0) + (sp ? .145 : lampe ? .07 : 0), breit = links + (K.plan.zellen.length ? b * P : 0) + (M ? .02 + M * MX : 0), X0 = -breit / 2 + links + b * P / 2, Z0 = max(.115, h * P / 2 - .012), ort = ORT(b, h);
    this.mitte = [0, Z0]; this.breit = breit; const feld = new THREE.Group(); feld.position.set(X0, 0, Z0); F.add(feld); const WF = { ...W, g: feld, gruppe: (fn, x, y, z) => W.gruppe(fn, x, y, z, feld), eben: (q, m, x, y, z) => W.eben(q, m, x, y, z, feld), punkt: (r, f, x, y, z) => W.punkt(r, f, x, y, z, feld) }; const T = K.plan.zellen.length ? baueFeld(WF, K.plan.zellen, b, h, raum) : { los: [] }; this.los = T.los.map(q => ({ ...q, e: K.nach[q.q.name] })).filter(q => q.e);
    const stellen = {}, gestapelt = {}, setze = (n, o) => { stellen[n] = o; }, ac = this.o.ac; for (const q of K.plan.zellen) if (q.buchse) for (const n of q.buchse === '#' ? [1, 2] : [1]) { const [x, y, z] = buchsenort(q, b, h, n); setze(`${q.s},${q.z}${q.buchse === '#' ? ',' + n : ''}`, { oben: [x + X0, y, z + Z0] }); }
    const NX = v.zweite ? -.145 : X0 * .5, ZX = .175; this.quelle = null; this.anker[0] = NX;
    this.werke = K.messer.map((m, i) => ({ m, w: new Messwerk(), x: breit / 2 - MX / 2 - (M - 1 - i) * MX + .004, z: .118 }));
    const spX = -breit / 2 + (ZB ? ZB.breit : 0) + .062, spZ = .13, kern = sp && sp.kern !== 'ohne';
    this.zub = null; W.gruppe(s => {
      if (ZB) { this.zub = ZB.baue(W, s, -breit / 2 + ZB.breit / 2, .135, zb, raum); for (const n in this.zub.buchsen) setze(n, this.zub.buchsen[n]); }
      if (v.haube) { const q = K.plan.zellen.find(z => `${z.s},${z.z}` === v.haube), [x, z] = ort(q.s, q.z); s.zyl('klingelschale', .022, .007, x + X0, OBEN + .0036, z + Z0, { n: 44, r2: .016, offen: true }).zyl('klingelschale', .016, .001, x + X0, OBEN + .0072, z + Z0, { n: 44 }); }
      if (v.quelle) { if (ac) { netz671(s, NX, NETZ); setze('Q+', { vorn: ngBuchse(ac, NX, NETZ) }); setze('Q-', { vorn: ngBuchse(0, NX, NETZ) }); } else { ps2403(s, NX, NETZ, { ohne: [0] }); setze('Q+', { vorn: psBuchse('A', 'plus', NX, NETZ) }); setze('Q-', { vorn: psBuchse('A', 'minus', NX, NETZ) }); } } if (v.zweite) { netz671(s, ZX, NETZ); setze('Z+', { vorn: ngBuchse(v.zweite.ac, ZX, NETZ) }); setze('Z-', { vorn: ngBuchse(0, ZX, NETZ) }); }
      for (const w of this.werke) { const A = w.m.art, st = A === 'A' ? 'zehn' : A === 'V' || A === 'mV' ? 'V' : 'mA'; vc272(s, w.x, w.z, A); setze(`M${w.m.i}+`, { oben: vcBuchse(st, w.x, w.z) }); setze(`M${w.m.i}-`, { oben: vcBuchse('COM', w.x, w.z) }); }
      if (sp) { trafo(s, spX, spZ, sp.n[0], sp.n[1], kern); if (kern && sp.kern === 'offen') { /* Joch liegt daneben */ s.kasten('kernblech', .084, .02, .02, spX, .01, spZ + .075); } [['P1', 0, -1], ['P2', 0, 1], ['S1', 1, -1], ['S2', 1, 1]].forEach(([n, q, r]) => sp.n[q] && setze(n, { vorn: trafoBuchse(spX, spZ, q, r, kern) })); }
      for (const q of K.plan.zellen) if (q.teil?.probe) { const [x, z] = ort(q.s, q.z), n = q.teil.lang || 1, l = n * P + .03, d = q.teil.dick; if (!q.teil.schmilzt) s.zyl(q.teil.probe, d ? d * .0022 + .0002 : .0028, l, x + X0 + (n - 1) * P / 2, OBEN + .0085, z + Z0, { rz: PI / 2, n: 14 }); }
      if (v.hoerer) { const X = breit / 2 + .075, Z = .15, [a, y, c] = (stellen['4,1,1'] || stellen['3,0']).oben, kx = .036; for (const u of seiten) s.zyl('schwarz', .03, .022, X + u * kx, .0115, Z, { n: 34 }).zyl('stoff', .026, .008, X + u * kx, .026, Z, { n: 30 }); s.rohr('schwarz', [[X - kx, .02, Z - .025], [X - kx - .004, .03, Z - .08], [X, .038, Z - .11], [X + kx + .004, .03, Z - .08], [X + kx, .02, Z - .025]], .0045, 14, 8); s.rohr('schwarz', [[a, y + .004, c], [a + .02, y + .02, c - .03], [(a + X) / 2, .012, -.02], [X - .06, .006, .06], [X - kx - .025, .01, Z]], .0016, 12, 6); }
      const paare = new Map(); K.kabel.forEach(([a, c, f], i) => { const o = n => { const S = stellen[n] || stellen[n.replace(/,1$/, '')]; if (!S) return null; const p = S.oben || S.vorn, key = p.map(q => q.toFixed(4)).join(), z = gestapelt[key] = (gestapelt[key] ?? -1) + 1; return S.oben ? { oben: [p[0], p[1] + z * .0128, p[2]] } : { vorn: [p[0], p[1], p[2] + z * .014] }; }, A = o(a), C = o(c); if (!A || !C) return; if (/^M/.test(a)) { const q = C.oben || C.vorn; A.w = q[0] < A.oben[0] - .02 ? -PI / 2 - .2 : 0; } ziehe(s, farbe(f), C, A, i); });
    }, 0, 0, 0); // Leitungen, Netzgerät, Messgeräte
    for (const w of this.werke) w.z = Object.assign(vcAnzeige(W, w.x, w.z, { art: w.m.art, wechsel: this.wechselt(w.m) }), {}); if (v.quelle && !ac) this.quelle = psAnzeige(W, raum, NX, NETZ);
    for (const n of this.schalter.concat(this.umschalter)) { const q = K.plan.zellen.find(z => z.name === n); if (q) { const [x, z] = ort(q.s, q.z); this.griff(F, [.044, .03, .044], [x + X0, .034, z + Z0], () => K.nach[n].seite ? 'Umschalter umlegen' : K.nach[n].zu ? 'Schalter öffnen' : 'Schalter schließen', () => this.lege(n)); } }
    const bei = n => { const q = K.plan.zellen.find(z => z.name === n), [x, z] = ort(q.s, q.z); return [x + X0, OBEN, z + Z0]; }; this.lichtteil = null; this.flammteil = null; this.faden = null;
    if (lampe) { const [x, y, z] = bei(lampe), kopf = W.gruppe(s => s.zyl('schwarz', .019, .036, 0, .02, 0, { n: 30, r2: .012 }).kasten('schwarz', .05, .008, .01, -.03, .026, 0), x, y, z), stab = x - .052; W.gruppe(s => s.kasten('schwarz', .05, .012, .05, stab, .006, z).zyl('chrom', .004, .3, stab, .16, z, { n: 16 })); const kegel = W.punkt(.09, '#ffe2a8', x, y + .004, z), birne = W.punkt(.05, '#fff2d0', 0, .002, 0, kopf); this.lichtteil = () => { const d = this.o.abstand / 1000; kopf.position.y = y + .006 + d; kegel.scale.setScalar(.05 + d * .5); kegel.material.opacity = klemm(.05 / d, .15, .95); birne.material.opacity = .9; }; }
    const L = (v.regler || []).find(r => r.licht); if (L) { const q = K.plan.zellen.find(z => z.teil?.bild === 'ldr'), [x, z] = ort(q.s, q.z), hof = W.punkt(.08, '#fff3cf', x + X0, OBEN + .005, z + Z0), haube = W.gruppe(s => s.kasten('schwarz', .03, .016, .03, 0, .008, 0), x + X0, OBEN, z + Z0), taschenlampe = W.gruppe(s => s.zyl('alu', .013, .016, 0, .06, 0, { n: 28, r2: .009 }).zyl('schwarz', .009, .07, 0, .1, 0, { n: 26 }), x + X0, OBEN + .01, z + Z0); this.lichtteil = () => { const l = this.o.licht; hof.visible = l > .5; hof.material.opacity = klemm((l - .5) * 1.8, 0, .9); hof.scale.setScalar(.04 + l * .06); haube.visible = l < .1; taschenlampe.visible = l > .9; }; }
    if (v.flamme) { const [x, y, z] = bei(v.flamme), foehn = v.foehn, holz = W.gruppe(s => foehn ? s.zyl('petrol', .022, .09, 0, .01, .075, { rx: PI / 2 - .35, n: 28, r2: .017 }).kasten('petrol', .024, .08, .03, 0, -.012 + .05, .13) : s.kasten('leiste', .003, .003, .05, 0, -.002, .034), x, y + .012, z), rot = W.punkt(foehn ? .07 : .034, foehn ? '#ff7a40' : '#ffb347', x, y + .013, z), kern = W.punkt(.012, '#fff3c0', x, y + .012, z); this.flammteil = t => { const an = this.flamme > 0; holz.visible = an; rot.visible = an; kern.visible = an && !foehn; if (an) { const f = foehn ? 1 : 1 + .25 * Math.sin(t * 19) * Math.sin(t * 7.3); rot.scale.set((foehn ? .07 : .026) * f, (foehn ? .05 : .046) * f, 1); rot.material.opacity = foehn ? .25 : .9; } }; if (this.K.nach[v.flamme].bild === 'bimetall') { const strip = W.gruppe(s => s.kasten('messinghell', .036, .0006, .006, .018, 0, 0).kasten('eisendraht', .036, .0006, .006, .018, .0007, 0), x - .018, y + .009, z); this.biege = () => { const e = this.K.nach[v.flamme], w = klemm((e.T - 293) / 90, 0, 1.4) * .16; strip.rotation.z = e.schliesser ? .13 - w : w; }; } else this.biege = null; } else this.biege = null;
    { const q = K.plan.zellen.find(z => z.teil?.schmilzt); if (q) { const [x, z] = ort(q.s, q.z), m = new THREE.MeshBasicMaterial({ color: '#8f959a', toneMapped: false }), l = P + .03, n = W.eben(new THREE.CylinderGeometry(.0007, .0007, l, 10).rotateZ(PI / 2), m, x + X0, OBEN + .0085, z + Z0), r = [-1, 1].map(v => W.eben(new THREE.CylinderGeometry(.0007, .0007, l * .3, 10).rotateZ(PI / 2 + v * .25), m, x + X0 + v * l * .34, OBEN + .0068, z + Z0)), hof = W.punkt(.09, '#ff7a30', x + X0, OBEN + .0085, z + Z0); this.faden = () => { const e = K.nach[q.name], g = klemm((e.T - 750) / 900, 0, 1); n.visible = !e.kaputt; for (const s of r) s.visible = !!e.kaputt; m.color.setRGB(.45 + .55 * g, .46 - .1 * g + .4 * g * g, .48 - .38 * g); hof.visible = !e.kaputt && g > .01; hof.material.opacity = g; }; } }
    if (K.nach.X && v.hoerer) this.ohr = new Messwerk(); else this.ohr = null;
    F.traverse(n => { if (n.isSprite) n.renderOrder = 4; }); // Lichtschein nach allem anderen zeichnen
    B.netze = eigen.userData.netze; for (const n of B.netze) k.userData.netze.push(n); this.takt = 9; this.zeige(0);
  }
  wechselt(m) { return !!(m.wechsel || (!m.gleich && this.o.ac)); }

  // ------------------------------------------------------------ Rechnen und anzeigen
  aktualisiere(dt) {
    const K = this.K; if (!K || !this.W) return false; this.regleQuelle(); const N = K.netz; this.rest += dt * this.rate; const n = min(240, floor(this.rest / N.dt)); this.rest = min(this.rest - n * N.dt, N.dt);
    if (this.flamme > 0) this.flamme -= dt; const f = this.v.flamme && K.nach[this.v.flamme]; if (f) { f.flamme = this.flamme > 0; if (f.bild === 'bimetall') f.T += ((f.flamme ? 420 : 293) - f.T) * (1 - Math.exp(-dt / 2.2)); else f.waerme = f.flamme ? (this.v.foehn ? .3 : f.kalt ? .16 : .45) : 0; }
    for (const e of K.mess) e.s1 = e.s2 = 0;
    for (let i = 0; i < n; i++) { N.schritt(); for (const e of K.mess) { e.s1 += e.i; e.s2 += e.i * e.i; } if (i % 4 === 0) { const t = regle(K); if (t) (t === 'klick' ? Ton.riegel : Ton.funke)(); } for (const w of this.werke) w.w.nimm(w.m.art === 'V' || w.m.art === 'mV' ? w.m.e.u : w.m.e.i, N.dt); if (this.ohr) this.ohr.nimm(K.nach.X.i, N.dt); }
    if (n) for (const e of K.mess) { e.mi = e.s1 / n; e.mi2 = e.s2 / n; } const z = this.z; if (this.v.takt) { this.v.takt(K, this.o, z, dt); if (z.schlag) (z.schlag === 'leise' ? Ton.rad : this.v.id === 'eb9-3' ? Ton.glocke : Ton.riegel)(); }
    if (this.v.klang) { const [l, f] = this.v.klang(K, this.o, z); this.tonlauf = (this.tonlauf || 0) + dt; if (this.tonlauf > .1) { this.tonlauf = 0; summen(this.app.geraeteplatz.geraet === this ? l : 0, f, 'hoerer'); } }
    if (this.uhr !== null) this.uhr += dt; this.takt += dt; if (this.ohr && !this.v.klang && this.takt > .2) summen(min(.5, this.ohr.lies().eff * 420), 100, 'hoerer'); return this.zeige(dt);
  }
  zeige(dt) {
    let neu = false; for (const q of this.los) if (q.zeige(q.e, dt)) neu = true; if (this.zub) this.zub.zeige(this.z, this.o, this.K, dt, performance.now() / 1000); this.lichtteil?.(); this.flammteil?.(performance.now() / 1000); this.biege?.(); this.faden?.();
    if (this.takt > .36) { this.takt = 0; for (const w of this.werke) { if (w.w.zeit > 0) { w.w.lies(); w.wert = this.wechselt(w.m) ? w.w.eff : w.w.mittel; } if (w.z(w.wert || 0)) neu = true; } const Q = this.K.nach.Q; if (this.quelle?.zeige(this.laeuft, Q.begrenzt ? max(0, Q.u) : this.o.U, max(0, Q.i || 0), !!Q.begrenzt)) neu = true; }
    return neu || !!this.zub || this.flamme > 0 || Object.values(this.K.nach).some(e => e.w);
  }
  geschlossen() { super.geschlossen(); summen(0, 100, 'hoerer'); }
  raeumeEin() { summen(0, 100, 'hoerer'); this.B = null; super.raeumeEin(); const K = this.koffer; this.koffer = null; if (K?.draussen && K.ort !== 'heim' && lehr.hand !== K) lehr.legeZurueck(K); }
  blick() { const o = this.t.ort, [, z] = this.mitte || [0, .1], v = this.v, b = NEIGUNG[v.zubehoer?.(this.o).art] ?? .98, h = v.hoch, flach = .98 - b; return { mitte: this.innen.localToWorld(new THREE.Vector3(v.hoerer ? .05 : 0, h ? h * .4 : .03 + flach * .06, h ? .06 : z - .045 + flach * .06)), w: o.g, a: 0, b, breite: max(.44, (this.breit || .5) * 1.1 + (v.hoerer ? .24 : h ? .25 : .06)), hoch: h ? h + .22 : max(.4, .15 + (this.K?.reihen || 3) * .056), von: .35, bis: h ? 2.6 : 1.6 }; }

  // ------------------------------------------------------------ Notizen
  ziffer(i) { const w = this.werke[i]; return +w.z.text.replace('OL', 'NaN'); }
  notiere() {
    if (!this.werke?.length) return; const v = this.v, o = this.o, D = v.diagramm, wahl = (v.wahl || []).filter(w => !['lupe', 'raffer', 'pol'].includes(w.key)).map(w => w.werte[o[w.key]]), text = this.werke.map(w => `${w.z.text.replace('.', ',').replace('-', '−')} ${{ uA: 'µA' }[w.m.art] || w.m.art}`); let reihe = D?.eine ? '' : wahl.join(' · ') + (D?.je ? ` ${zahl(o['p' + D.je] * 100)} %` : '') + (o.ac && v.quelle?.arten ? ` ${o.ac} V~` : '');
    const x = !D ? 0 : typeof D.x === 'string' ? o[D.x] : this.ziffer(D.x), y = !D ? 0 : this.ziffer(D.y); if (D && !(isFinite(x) && isFinite(y))) return; const q = v.quelle ? o.ac ? `${o.ac} V ~` : zahl(o.U, v.quelle.n || 1) + ' V' : ''; this.meine.push({ x, y, reihe, name: [wahl.join(', '), (v.regler || []).map(r => r.licht ? 'Licht ' + zahl(o[r.key] * 100) + ' %' : zahl(o[r.key]) + ' ' + r.einheit).join(' '), v.quelle?.arten || !wahl.length ? q : q && !v.quelle.ac ? q : '', v.notiz?.(this.z)].filter(Boolean).join(' · '), text }); if (this.meine.length > 60) this.meine.shift(); this.app.unruhe(300);
  }
  tabelle(g, b, h) {
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const S = this.meine.slice(-7), n = this.werke.length; g.font = '12px Arial, Helvetica, sans-serif'; S.forEach((p, i) => { const y = 16 + i * 23; if (i % 2) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, y - 12, b, 23); } const platz = b - 20 - p.text.length * 74; let t = p.name; g.font = '500 11px Arial, Helvetica, sans-serif'; while (g.measureText(t).width > platz && t.length > 4) t = t.slice(0, -2).trimEnd() + '…'; schrift(g, t, 8, y, 11, '#cfdbe4', 500, 'left'); p.text.forEach((q, j) => schrift(g, q, b - 8 - (p.text.length - 1 - j) * 74, y, 12.5, '#f2f6f8', 600, 'right')); });
  }
  diagramm(g, b, h) {
    const D = this.v.diagramm, S = this.meine, schoen = v => { if (v <= 0) return 1; const e = 10 ** floor(log10(v)); return [1, 1.2, 1.5, 2, 3, 4, 5, 6, 8, 10].find(q => q * e >= v * 1.001) * e; }, xs = S.map(p => p.x), ys = S.map(p => p.y), mx = schoen(max(...xs, .001)), my = schoen(max(...ys.map(abs), .001)), neg = ys.some(y => y < -my / 50), xneg = xs.some(x => x < -mx / 50) || max(...xs) <= 0 && min(...xs) < 0, mmx = xneg ? schoen(max(...xs.map(abs))) : mx, X0 = 44, X1 = b - 12, Y0 = 26, Y1 = h - 26, X = v => xneg ? (X0 + X1) / 2 + v / mmx * (X1 - X0) / 2 : X0 + v / mx * (X1 - X0), Y = v => neg ? (Y0 + Y1) / 2 - v / my * (Y1 - Y0) / 2 : Y1 - v / my * (Y1 - Y0), st = m => m < .5 ? 2 : m < 8 ? 1 : 0;
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); g.lineWidth = 1; for (let i = neg ? -4 : 0; i <= 4; i += neg ? 2 : 1) { const v = my * i / 4; g.strokeStyle = i ? '#26394b' : '#7f95a8'; strich(g, X0, Y(v), X1, Y(v)); schrift(g, zahl(v, st(my / 4) + (my / 4 < 1 && my / 4 >= .5 ? 1 : 0)), X0 - 5, Y(v), 10.5, '#a9c3d4', 500, 'right'); } for (let i = xneg ? -4 : 0; i <= 4; i += xneg ? 2 : 1) { const v = mmx * i / 4; g.strokeStyle = i ? '#26394b' : '#7f95a8'; strich(g, X(v), Y0, X(v), Y1); schrift(g, zahl(v, st(mmx / 4) + (mmx / 4 < 1 && mmx / 4 >= .5 ? 1 : 0)), X(v), Y1 + 11, 10.5, '#a9c3d4', 500); }
    const yn = typeof D.yn === 'function' ? D.yn(this.o) : D.yn, R = [...new Set(S.map(p => p.reihe))]; schrift(g, yn.replace('_B', ' Basis').replace('_C', ' Kollektor').replace('_CE', ' CE'), 6, 11, 11, '#dfe8ee', 600, 'left'); schrift(g, D.xn.replace('_B', ' Basis').replace('_CE', ' CE'), X1, h - 6, 11, '#dfe8ee', 600, 'right'); if (R.length > 1 || R[0]) { let x = b - 8; for (const [i, r] of [...R.entries()].slice(-3).reverse()) { g.font = '500 10.5px Arial, Helvetica, sans-serif'; let t = r; while (g.measureText(t).width > 92 && t.length > 4) t = t.slice(0, -2).trimEnd() + '…'; const w = g.measureText(t).width; schrift(g, t, x, 11, 10.5, '#dfe8ee', 500, 'right'); g.fillStyle = FARBEN[i % 6]; g.beginPath(); g.arc(x - w - 8, 11, 3.6, 0, 7); g.fill(); x -= w + 24; } }
    for (const p of S) { g.fillStyle = '#132232'; g.beginPath(); g.arc(X(p.x), Y(p.y), 5, 0, 7); g.fill(); g.fillStyle = FARBEN[R.indexOf(p.reihe) % 6]; g.beginPath(); g.arc(X(p.x), Y(p.y), 3.8, 0, 7); g.fill(); }
  }
}
