// Geführte Tour: Die Kamera geht von selbst eine Runde durch alle Räume, Türen
// öffnen sich, und unterwegs passiert etwas: Die Influenzmaschine kommt aus dem
// Schrank und wird angekurbelt, der Elektronikkoffer landet auf einem Tisch und
// daneben lädt ein Kondensator, der Beamer zeigt das Willkommensbild, die Stopfen fliegen von der Drehscheibe, auf
// dem Tisch daneben entlädt UV-Licht eine Zinkplatte (Hallwachs), im Wellenkanal laufen
// Wellen, an der Tafel entsteht das Tafelbild dazu, und hinten in A316 wird es kurz
// dunkel: Das Fadenstrahlrohr zeigt den Elektronenstrahl. Ein Klick ins Bild oder eine Gehtaste, und
// man geht dort selbst weiter, wo die Tour gerade ist. Ohne Eingabe beginnt sie
// am Ende von vorn. Die Adresse …/#/tour startet sie sofort (Tag der offenen Tür).
import * as THREE from 'three';
import { tueren } from './bau.js';
import { schraenke, schalte } from './schrank.js';
import { raeume as licht } from './licht.js';
import { saele } from './terminals.js';
import { beamer } from './beamer.js';
import { tafeln } from './tafel.js';
import { moebel, setze, lass, umriss, rechteck, treffen, herunterstellen } from './beweglich.js';
import * as lehr from './lehrmittel.js';
import { kanal } from './wellenkanal.js';
import { beschrifteTour, merke, stelleHer } from './tafelbild.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), TEMPO = 1.15, PAUSE = 15; // m/s; Sekunden bis zur nächsten Runde
let app = null, L = null, danach = []; // L: laufende Tour. danach: Aufgebautes, das verschwindet, sobald niemand mehr im Raum ist

// ---------------------------------------------------------------- Der Weg
// p: Ort. blick: Punkt, der auf dem Weg dorthin und beim Halt angesehen wird (sonst geradeaus).
// halt: Sekunden, tun: was beim Ankommen geschieht, text: was dazu gesagt wird
const WEG = [
  { p: [12.6, 14.6], text: '<b>Willkommen in der Physik!</b> In gut zwei Minuten geht es einmal durch alle Fachräume.', halt: 2.5, blick: [14.2, 1.5, 8.6] },
  { p: [14, 11.6] }, { p: [14.6, 9.2] }, { p: [14.65, 7.4], text: '<b>A313, die Sammlung.</b> Hier warten die Geräte für die Vorführungen.' }, { p: [14.4, 5.5], blick: [10.4, 1.2, 4.2] }, { p: [13.85, 4.6], blick: [9.6, 1.2, 4.2] },
  { p: [12.75, 4.42], blick: [9.3, 1.15, 4.15], halt: 6.5, tun: holeInfluenz, text: 'Aus dem Glasschrank kommt die <b>Influenzmaschine</b>, auch Wimshurst-Maschine genannt.' },
  { p: [12.35, 4.46], blick: [11.05, .98, 3.72], halt: 6, text: 'Zwei Scheiben drehen sich gegeneinander und trennen elektrische Ladungen. Zwischen den Kugeln springen <b>Funken</b> über.' },
  { p: [11.2, 4.47], blick: [10.6, .95, 3.6], tun: () => schrank('A313-3', 0) }, { p: [10.05, 4.2] }, { p: [9.92, 2.7] }, { p: [9.55, 1.35], text: '<b>A314, ein Physiksaal.</b> Was im Unterricht gebraucht wird, liegt in den Schränken an der Rückwand.' }, { p: [8.6, 1.25], tun: () => { stelleKanal(); beamerAn(); } },
  { p: [7.85, 1.7], blick: [4.9, 1.2, .9] },
  { p: [7.75, 3.78], blick: [5.4, 1.15, .7], halt: 3.4, tun: holeKoffer, text: 'Zum Beispiel ein <b>Elektronikkoffer</b>: Mit ihm bauen Schülerinnen und Schüler ihre Schaltungen selbst.' },
  { p: [7.62, 3.82], blick: [6.88, .7, 3.19], halt: 8.2, nah: 2.3, tun: () => schrank('A314-5', 0), text: 'Aus seinen Bausteinen entsteht der Versuch <b>Laden eines Kondensators</b>: Die Spannung steigt erst schnell, dann immer langsamer (hier im Zeitraffer).' },
  { p: [7.6, 5.9], blick: [4.2, 1.5, 9.6], tun: () => stelleVersuch(app.hallwachs, tisch('A315', 5.42, 13.74), Math.PI) }, { p: [5.9, 6.72], blick: [3.95, 1.45, 9.65], halt: 5, text: 'Der <b>Beamer</b> wirft sein Bild an die Wand. Dafür müssen die Tafeln ganz unten sein.' },
  { p: [6.9, 8.3], tun: () => { stelleTafelBereit(); stelleVersuch(app.fadenstrahl, tisch('A316', 6.56, 22.55), 0); } }, { p: [7.7, 9.75], text: '<b>A315, die Vorbereitung.</b> Hier werden Versuche aufgebaut, bevor sie in den Unterricht rollen.' }, { p: [7.5, 10.75], blick: [4.95, 1, 12.03], tun: () => dreheVor() },
  { p: [6.4, 11.13], blick: [4.95, .95, 12.03], halt: 8, text: 'Die <b>Drehscheibe</b> wird immer schneller. Bald reicht die Reibung nicht mehr, und die Stopfen fliegen davon: der äußere zuerst.' },
  { p: [6.0, 12.8], blick: [5.69, .98, 13.74], halt: 6.6, nah: 2.3, tun: () => app.hallwachs.zeigeVor(), text: 'Der <b>Hallwachs-Versuch</b>: Die Zinkplatte wird negativ geladen. Solange Plexiglas das UV-Licht abhält, bleibt sie es. Ohne Scheibe löst das Licht <b>Elektronen</b> heraus, und der Zeiger fällt.' },
  { p: [6.9, 12.45] }, { p: [7.6, 12.75] }, { p: [7.74, 13.7] }, { p: [7.7, 14.7], text: '<b>A316, der zweite Physiksaal.</b>' }, { p: [7.6, 16], blick: [5.6, .95, 16.6] },
  { p: [6.95, 17.55], blick: [5.65, .92, 16.6], halt: 6.5, text: 'Im <b>Wellenkanal</b> laufen Wasserwellen durch neongelb gefärbtes Wasser. So lässt sich messen, wie schnell sie sind.' }, { p: [6.6, 17.8], blick: [4.4, 1.6, 15], tun: () => schreibeTafel() },
  { p: [5.2, 18.02], blick: [3.95, 1.6, 14.9], halt: 2.8, text: 'Schnell noch das Wichtigste an die Tafel: <b>Ausbreitungsgeschwindigkeit</b> gleich Wellenlänge mal Frequenz. Und was geschieht, wenn sich zwei Wellen treffen?' },
  { p: [7.3, 18.12], blick: [7.6, 1.4, 23.8] }, { p: [7.82, 19.5], text: 'An den Schränken hängen <b>Steckbriefe</b> von Menschen, die die Physik geprägt haben.', blick: [6.6, 1.4, 23.9] }, { p: [7.84, 20.9], blick: [6.35, 1.5, 22.1], tun: () => app.fadenstrahl.zeigeVor('anschluss'), text: 'Hinten steht das <b>Fadenstrahlrohr</b> zwischen zwei großen Spulen. Den Strom liefert ein Terminal, das aus der Decke klappt.' },
  { p: [7.86, 22.35], blick: [6.4, 1.35, 22.2] }, { p: [7.5, 23.3], blick: [6.5, 1.2, 22.3] }, { p: [6.86, 23.42], blick: [6.66, 1, 22.6], halt: 5.2, nah: 1.9, tun: () => app.fadenstrahl.zeigeVor('strahl'), text: 'Licht aus: <b>Elektronen</b> bringen das Gas in der Röhre zum Leuchten, und das Magnetfeld biegt ihren Strahl zum Kreis. Aus seinem Radius folgt <b>e/m</b>, das Verhältnis von Ladung zu Masse.' },
  { p: [7.6, 23.2], blick: [8.4, 1.4, 22.2] }, { p: [8.0, 22.35] }, { p: [8.62, 22.03] }, { p: [9.9, 22.25] }, { p: [10.7, 21.3] }, { p: [10.5, 19.4], text: 'Einmal herum. Jetzt bist du dran: Öffne Schränke, baue Versuche auf oder wage dich in den <b>Escape-Room</b>.' }, { p: [10.4, 17.3] }, { p: [11.2, 15.4] }, { p: [12.6, 14.6], blick: [14.2, 1.5, 8.6] },
];
const kurve = new THREE.CatmullRomCurve3(WEG.map(w => new THREE.Vector3(w.p[0], 0, w.p[1])), false, 'centripetal'); kurve.arcLengthDivisions = 1600;
const LANG = kurve.getLength(), lang = kurve.getLengths(), STELLE = WEG.map((_, i) => lang[Math.round(i / (WEG.length - 1) * 1600)]); // Weglänge je Wegpunkt
const P = new THREE.Vector3(), Q = new THREE.Vector3(), ortBei = (s, v) => kurve.getPointAt(klemm(s / LANG, 0, 1), v);
export const wegpunkte = (d = .1) => Array.from({ length: Math.ceil(LANG / d) + 1 }, (_, i) => { ortBei(i * d, P); return [P.x, P.z, i * d]; }); // auch für die Prüfung, ob der Weg frei ist

// ---------------------------------------------------------------- Unterwegs
const spaeter = (raum, weg, sofort = false) => danach.push({ raum, weg, sofort }); // sofort: schon, wenn jemand die Tour verlässt und selbst weitergeht
const schrank = (id, auf) => { const s = schraenke.find(s => s.id === id); if (!s || s.soll === auf) return; schalte(s, auf); if (auf) spaeter(s.plan.raum, () => schalte(s, 0)); };
// Ein Gerät aus dem Schrank auf einen Tisch fliegen lassen. Liegt es schon draußen, bleibt es dort.
function hole(t, T, u, v, g, danachTun, dauer = 1.5) {
  if (!t || t.draussen || !T) return; const c = Math.cos(T.w), s = Math.sin(T.w), x = T.x + c * u + s * v, z = T.z - s * u + c * v; if (lehr.teile.some(q => q.ort?.rt === T && Math.hypot(q.ort.x - x, q.ort.z - z) < .5)) return;
  lehr.stelleHin(t, { raum: T.raum, x, y: T.y + T.flaechen[0].h1 + .002, z, g, rt: T }, dauer, () => { danachTun(); app.unruhe(); }).catch(console.error);
  spaeter(T.raum, () => { if (t.draussen && t !== lehr.hand && t.ort?.rt === T) lehr.legeZurueck(t); });
}
const tisch = (raum, x, z) => moebel.find(T => T.raum === raum && T.plan.x === x && T.plan.z === z);
function holeInfluenz() { schrank('A313-3', 1); const l = L; setTimeout(() => { if (L !== l) return; const t = lehr.teile.find(t => t.modell === 'influenz'); hole(t, tisch('A313', 11.15, 3.72), .02, .02, 1.0, () => setTimeout(() => { if (t.draussen && t.stufe === 0 && t.ort?.rt) lehr.stelleUm(t, 1); }, 500)); }, 900); }
function holeKoffer() { schrank('A314-5', 1); const l = L; setTimeout(() => { if (L !== l) return; const t = lehr.teile.find(t => t.modell === 'koffer' && !t.draussen); hole(t, tisch('A314', 6.56, 3.15), -.32, -.02, .3, () => setTimeout(() => { if (!t.draussen || t.stufe || !t.ort?.rt) return; lehr.stelleUm(t, 1); setTimeout(() => { if (L === l) holeKondensator(t); }, 350); }, 450)); }, 800); }
// Der Versuch aus dem Koffer: Laden eines Kondensators, gleich daneben
function holeKondensator(koffer) { const K = app.kondensator, l = L; if (!K || K.t.draussen) return; K.bereite(koffer); hole(K.t, koffer.ort.rt, .4, .02, .42, () => setTimeout(() => { if (L === l && K.t.draussen) K.schalte(true); }, 500), 1.1); }
function beamerAn() {
  const S = saele.A314, R = licht.A314, tafel = tafeln.find(t => t.raum === 'A314'), lampe = R.lampen.find(l => l.name === 'Tafel'), alt = { ein: S.ein, an: beamer.A314.an, l: lampe?.soll, y: tafel.blaetter.map(B => B.ziel) };
  S.ein = true; S.pruefe(); beamer.A314.schalte(true); for (const B of tafel.blaetter) B.schiebe(0); if (lampe) lampe.soll = 0;
  spaeter('A314', () => { if (!alt.an) beamer.A314.an = false; S.ein = alt.ein; S.pruefe(); if (lampe) lampe.soll = alt.l; tafel.blaetter.forEach((B, i) => B.schiebe(alt.y[i])); });
}
function stelleKanal() { // Wer ihn schon aufgebaut hat, findet ihn genau so wieder
  if (kanal.fahrt) return; const alt = kanal.merke(); if (alt) kanal.abbauen(true); if (!kanal.baueAuf({ raum: 'A316', x: 5.6, z: 16.6, w: 0 }, { sofort: true })) return; kanal.U = 9.2; kanal.fuelle(true, true); kanal.faerbe(true); kanal.schalte(true);
  spaeter('A316', () => { if (kanal.steht && kanal.raum === 'A316' && !app.wellenplatz.offen) { kanal.abbauen(true); kanal.stelleHer(alt); } });
}
// Fertiger Aufbau auf einem Tisch, bevor die Tour den Raum betritt. Liegt dort schon etwas, bleibt der Tisch, wie er ist
function stelleVersuch(V, T, g) { if (!V || V.t.draussen || !T || lehr.teile.some(q => q.ort?.rt === T)) return; V.bereite(); V.stelleAuf({ raum: T.raum, x: T.x, y: T.y + T.flaechen[0].h1 + .002, z: T.z, g, rt: T })?.catch?.(console.error); spaeter(T.raum, () => { if (V.t.draussen && V.t.ort?.rt === T) V.abbauen(); }); }
function dreheVor() { const D = app.drehscheibe; if (!D) return; const alt = D.fuehreVor(); spaeter('A315', () => D.stelleHer(alt)); }
function stelleTafelBereit() { const alt = merke('A316'); for (const { B } of alt) B.wische(); spaeter('A316', () => stelleHer(alt), true); } // Wer selbst weitergeht, findet wieder die Schrödingergleichung vor
const schreibeTafel = () => beschrifteTour('A316', 2.4);
// Verschobene Möbel, die im Weg stehen, kommen für die Dauer der Tour an ihren Platz
function machePlatz() {
  const punkte = wegpunkte(.25); for (const T of [...moebel]) { if (T === kanal.T || !T.plan || (T.x === T.plan.x && T.z === T.plan.z && T.raum === T.plan.raum && !T.auf)) continue; const braucht = [[11.15, 3.72], [6.56, 3.15], [4.95, 12.45], [5.42, 13.74], [6.56, 22.55]].some(([x, z]) => T.plan.x === x && T.plan.z === z), eng = braucht || punkte.some(([x, z]) => Math.abs(x - T.x) < 1.6 && Math.abs(z - T.z) < 1.6 && T.flaechen.some(k => treffen(umriss(k), rechteck(x, z, .6, .6)))); if (!eng) continue;
    if (T.auf) { herunterstellen(T); continue; } const [x, z, w, raum] = [T.x, T.z, T.w, T.raum]; setze(T, T.plan.x, T.plan.z, (T.plan.dreh || 0) * Math.PI / 180); spaeter(raum, () => { if (T.x === T.plan.x && T.z === T.plan.z) setze(T, x, z, w); }); }
  const T = tisch('A314', 6.56, 3.15); if (T) for (const S of [...(T.oben || [])]) if (S.auf) herunterstellen(S);
}

// ---------------------------------------------------------------- Ablauf
export const tour = { get laeuft() { return !!L; }, get stand() { return L; }, starte, uebernimm, raeumeAuf };
function starte() {
  if (L || !app.gebaut || app.escape.laeuft) return false; lass(); lehr.beendeAnsicht(); if (kanal.fahrt) kanal.flug(9); app.messplatz.schliesse(); app.wellenplatz.schliesse(); app.drehplatz.schliesse(); app.geraeteplatz.schliesse(); app.motor?.abbauen(); app.kondensator?.abbauen(); for (const v of app.aufbauten) v.abbauen(); app.tafelplatz.schliesse(); for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (lehr.hand) lehr.legeZurueck(); app.escape.raeumeAuf(); raeumeAuf(); machePlatz();
  const st = app.steuerung; st.setze(WEG[0].p[0], WEG[0].p[1], richtung(WEG[0].blick)[0], 0); st.halt = true; st.aktiv = false; st.taste = {}; st.setzePause(false); document.exitPointerLock?.();
  L = { seit: performance.now(), s: 0, v: 0, i: 0, halt: WEG[0].halt, wg: 0, wn: 0, pause: false, fertig: 0, tueren: tueren.map(t => ({ t, war: t.soll, s: naechste(t) })).filter(q => q.s !== null) }; document.body.classList.add('tour'); $('#fuehrung').hidden = false; $('#endlich').hidden = true; sage(WEG[0].text); male(); app.traege(); app.unruhe(2000);
  for (const m of ['influenz', 'koffer']) lehr.teile.find(t => t.modell === m && !t.draussen)?.bogen.laden(); return true;
}
const naechste = t => { let b = null, d0 = .7; const m = [(t.a + t.b) / 2, (t.von + t.bis) / 2], [x, z] = t.wand === 'x' ? [m[1], m[0]] : m; for (const [a, b2, s] of wegpunkte()) { const d = Math.hypot(a - x, b2 - z); if (d < d0) { d0 = d; b = s; } } return b; };
function richtung([x, y, z]) { const st = app.steuerung, dx = x - st.x, dz = z - st.z; return [Math.atan2(-dx, -dz), klemm(Math.atan2(y - st.auge, Math.hypot(dx, dz)), -.85, .5)]; }
const sage = t => { const p = $('#fuehrung p'); if (p.dataset.t === t) return; p.dataset.t = t; p.innerHTML = t; p.classList.remove('neu'); void p.offsetWidth; p.classList.add('neu'); };
const male = () => { $('#tourpause span').textContent = L.pause ? 'Weiter' : 'Anhalten'; $('#tourpause').hidden = L.fertig > 0; };
export function tourSchritt(dt) {
  const st = app.steuerung; if (!L) { if (danach.length && !app.escape.laeuft) raeumeAuf(st.raum); return false; } dt = Math.min(dt, .1);
  if (L.fertig) { if (!document.hidden) L.fertig -= dt; $('#nochmal span').textContent = `Noch einmal (${Math.max(0, Math.ceil(L.fertig))})`; if (L.fertig <= 0) { beende(); starte(); } return true; }
  if (L.pause) return false; const W = WEG;
  // gehen: vor jedem Halt sanft bremsen
  if (L.halt > 0) { L.halt -= dt; L.v = 0; } else {
    let h = L.i + 1; while (h < W.length - 1 && !W[h].halt) h++; const rest = STELLE[h] - L.s; L.v = Math.min(L.v + .9 * dt, TEMPO, Math.sqrt(2 * .55 * Math.max(0, rest)) + .06); L.s = Math.min(L.s + L.v * dt, STELLE[h]);
    while (L.i + 1 < W.length && L.s >= STELLE[L.i + 1] - 1e-4) { L.i++; const w = W[L.i]; w.tun?.(); if (w.text) sage(w.text); if (w.halt) { L.halt = w.halt; break; } } }
  ortBei(L.s, P); st.x = P.x; st.z = P.z;
  // schauen: weich, wie ein Mensch den Kopf dreht
  const w = W[L.halt > 0 ? L.i : Math.min(L.i + 1, W.length - 1)]; let ziel; if (w.blick) ziel = richtung(w.blick); else { ortBei(Math.min(LANG, L.s + 1.5), Q); if (L.s > LANG - .3) Q.set(...[W.at(-1).blick[0], 0, W.at(-1).blick[2]]); ziel = [Math.atan2(-(Q.x - P.x), -(Q.z - P.z)), -.04]; }
  const feder = (x, v, z, k) => { const a = k * k * (z - x) - 2 * k * v; v = klemm(v + a * dt, -1.25, 1.25); return [x + v * dt, v]; }, dg = Math.atan2(Math.sin(ziel[0] - st.gier), Math.cos(ziel[0] - st.gier)); [st.gier, L.wg] = feder(st.gier, L.wg, st.gier + dg, 2.3); [st.neig, L.wn] = feder(st.neig, L.wn, ziel[1], 2.3);
  // Bei kleinen Dingen beugt man sich vor: Das Bild wird größer
  const nah = L.halt > 0 && w.nah || 1; if (Math.abs(nah - st.kamera.zoom) > .002) { st.kamera.zoom += (nah - st.kamera.zoom) * (1 - Math.exp(-dt * 2.6)); st.kamera.updateProjectionMatrix(); }
  // Türen gehen rechtzeitig auf und hinter uns wieder zu
  for (const q of L.tueren) { const d = q.s - L.s; if (d < 2.7 && d > -1.4) q.t.soll = 1; else if (d <= -1.4 && !q.war) q.t.soll = 0; }
  $('#fuehrung i').style.width = 100 * L.s / LANG + '%'; if (L.i === W.length - 1) { L.fertig = PAUSE; $('#endlich').hidden = false; male(); } return true;
}
function beende() { for (const q of L.tueren) if (!q.war && Math.abs(q.s - L.s) > 1.4) q.t.soll = 0; L = null; document.body.classList.remove('tour'); $('#fuehrung').hidden = true; const st = app.steuerung; st.halt = false; st.vx = st.vz = 0; st.kamera.zoom = 1; st.kamera.updateProjectionMatrix(); app.beiHand(); app.unruhe(800); }
function uebernimm() { if (!L) return; const am = L.fertig > 0; beende(); const l = danach.filter(d => d.sofort); danach = danach.filter(d => !d.sofort); for (const d of l.reverse()) d.weg(); app.weiter(); if (!am) app.melde('Ab hier steuerst du selbst.'); }
// Aufgebautes wieder wegräumen; ausser: nicht in dem Raum, in dem gerade jemand steht
function raeumeAuf(ausser = null) { const l = danach.filter(d => d.raum !== ausser); if (!l.length) return; danach = danach.filter(d => d.raum === ausser); for (const d of l.reverse()) d.weg(); }

export function richteTourEin(a) {
  app = a; app.tour = tour; $('#tourpause').onclick = () => { if (!L) return; L.pause = !L.pause; male(); app.unruhe(); }; $('#selbst').onclick = $('#umsehen').onclick = uebernimm; $('#nochmal').onclick = () => { beende(); starte(); };
  $('#tourescape').onclick = () => { beende(); app.springe('A314'); app.weiter(); setTimeout(() => app.escape.starte('A314'), 1300); };
  app.flaeche.addEventListener('click', () => { if (L && performance.now() - L.seit > 700) uebernimm(); }); // seit: Der Klick auf den Startknopf zählt nicht
  addEventListener('keydown', e => { if (!L || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; if (e.code === 'Space') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); if (!L.fertig) $('#tourpause').click(); } else if (/^(Escape|Key[WASDE]|Arrow\w+)$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); uebernimm(); } });
}
