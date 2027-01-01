// Geführte Tour: Die Kamera geht von selbst eine Runde durch alle Räume, Türen
// öffnen sich, und unterwegs passiert etwas: Die Influenzmaschine kommt aus dem
// Schrank und wird angekurbelt. In A314 stehen zwei Versuche fertig da: an der Tür das Prisma, vorn die
// Rollenfahrbahn. Der Elektronikkoffer fliegt vor den Augen der Besucher aus seinem Schrank auf den Tisch, und
// im Nu ist die Messung an der Glühlampe aufgebaut. Der Beamer zeigt das Wassermodell des Stromkreises, die Stopfen fliegen von der Drehscheibe, auf
// dem Tisch daneben entlädt UV-Licht eine Zinkplatte (Hallwachs), im Wellenkanal laufen
// Wellen, an der Tafel entsteht das Tafelbild dazu, und hinten in A316 wird es kurz
// dunkel: Das Fadenstrahlrohr zeigt den Elektronenstrahl. Ein Sprecher erklärt, was zu sehen ist (sprecher.js).
// Am Anfang steht alles im Ausgangszustand (grundzustand.js). Ein Klick ins Bild oder eine Gehtaste, und
// man geht dort selbst weiter, wo die Tour gerade ist. Am Ende bleibt die Auswahl
// stehen, bis jemand übernimmt oder neu startet. Die Adresse …/#/tour startet sie sofort (Tag der offenen Tür).
import * as THREE from 'three';
import { tueren } from './bau.js';
import { RAUMTUEREN } from './begruessung.js';
import { schraenke, schalte } from './schrank.js';
import { raeume as licht } from './licht.js';
import { saele } from './terminals.js';
import { beamer } from './beamer.js';
import { tafeln } from './tafel.js';
import { moebel } from './beweglich.js';
import * as lehr from './lehrmittel.js';
import { kanal } from './wellenkanal.js';
import { beschrifteTour, merke, stelleHer } from './tafelbild.js';
import { stelleGrundzustand, stelleFreiBereit } from './grundzustand.js';
import { wassermodell } from './wassermodell.js';
import { sprecher, tour as rede } from './sprecher.js';
import { ton } from './ton.js';
import { stelleBahnHin } from './versuchsliste.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), TEMPO = 1.15; // m/s
let app = null, L = null, danach = []; // L: laufende Tour. danach: Aufgebautes, das verschwindet, sobald niemand mehr im Raum ist

// ---------------------------------------------------------------- Der Weg
// p: Ort. blick: Punkt, der auf dem Weg dorthin und beim Halt angesehen wird (sonst geradeaus).
// halt: Sekunden, tun: was beim Ankommen geschieht, sagt: was der Sprecher dazu erzählt (daten/tour.json). bis: so lange warten, bis das zutrifft (höchstens 6 s).
// erst: Blick, solange von diesem Text noch so viele Sätze laufen.
// Er redet immer aus: Beim Halt geht es erst danach weiter, unterwegs wartet die Führung vor dem nächsten Text
const WEG = [
  { p: [12.6, 14.6], sagt: 'los', halt: 1.2, blick: [14.2, 1.5, 8.6] },
  { p: [14, 11.6] }, { p: [14.6, 9.2] }, { p: [14.65, 7.4], sagt: 'vorbereitung' }, { p: [14.4, 5.5], blick: [10.4, 1.2, 4.2] }, { p: [13.85, 4.6], blick: [9.6, 1.2, 4.2] },
  { p: [12.75, 4.42], blick: [9.65, 1.2, 4.15], halt: 5.5, tun: holeInfluenz, sagt: 'wimshurst' },
  { p: [11.35, 4.4], blick: [10.9, 1, 2.6], tun: () => schrank('A313-3', 0) }, { p: [10.15, 4.1], blick: [10.93, .97, 2.45] },
  { p: [9.8, 2.55], blick: [10.93, .97, 2.45], halt: 8, nah: 1.2, oben: true, sagt: 'funke', tun: stelleSaalBereit }, { p: [9.55, 1.35], sagt: 'saal' }, { p: [8.6, 1.25], tun: () => { stelleKanal(); beamerAn(); } },
  { p: [7.7, 2.5], erst: { blick: [4.9, 1.45, .55], text: 'saal', saetze: 2 }, blick: [6.79, .76, 2.01], halt: 3, nah: 3.5 }, // erst die Schränke, zum dritten Satz der Versuch
  { p: [7.75, 3.55], blick: [5.4, 1.15, .7], halt: 3.2, tun: holeKoffer, bis: () => kofferDa() || app.elektrik.t.draussen, sagt: 'koffer' },
  { p: [7.68, 3.58], blick: [6.6, .78, 3.18], halt: 2.6, nah: 1.35, tun: () => schrank('A314-5', 0), bis: () => app.elektrik.t.draussen && !!app.elektrik.B },
  { p: [7.62, 3.6], blick: [6.86, .76, 3.24], halt: 9.5, nah: 2.1, tun: messeLampe, sagt: 'birne' },
  { p: [7.6, 5.7] }, { p: [4.35, 7.42], blick: [2.95, .76, 6.52], halt: 6, nah: 2.05, sagt: 'bahn', tun: fahreVor }, { p: [5.1, 7.1], blick: [3.95, 1.45, 9.65], tun: () => stelleVersuch(app.hallwachs, tisch('A315', 5.42, 13.74), Math.PI) }, { p: [5.9, 6.72], blick: [3.95, 1.45, 9.65], halt: 5, sagt: 'pult' },
  { p: [6.9, 8.3], tun: () => { stelleTafelBereit(); stelleVersuch(app.fadenstrahl, tisch('A316', 6.56, 22.55), 0); } }, { p: [7.7, 9.75], sagt: 'lehrerzimmer' }, { p: [7.5, 10.75], blick: [4.95, 1, 12.03], tun: () => dreheVor() },
  { p: [6.4, 11.13], blick: [4.95, .95, 12.03], halt: 8, sagt: 'drehscheibe' },
  { p: [6.0, 12.8], blick: [5.69, .98, 13.74], halt: 6.6, nah: 2.3, tun: () => app.hallwachs.zeigeVor(), sagt: 'hallwachs' },
  { p: [6.9, 12.45] }, { p: [7.6, 12.75] }, { p: [7.74, 13.7] }, { p: [7.7, 14.7], sagt: 'saal2' }, { p: [7.6, 16], blick: [5.6, .95, 16.6] },
  { p: [6.95, 17.55], blick: [5.65, .92, 16.6], halt: 6.5, sagt: 'kanal' }, { p: [6.6, 17.8], blick: [4.4, 1.6, 15], tun: () => schreibeTafel() },
  { p: [5.2, 18.02], blick: [3.95, 1.6, 14.9], halt: 2.8, sagt: 'tafel' },
  { p: [5.75, 18.06], blick: [2.2, 1.35, 20.6] }, // über den Saal umdrehen, nicht zur Wand
  { p: [7.3, 18.12], blick: [6.3, 1.4, 23.8], sagt: 'steckbriefe' }, { p: [7.82, 19.5], blick: [6.6, 1.4, 23.9] }, { p: [7.84, 20.9], blick: [6.35, 1.5, 22.1], tun: () => app.fadenstrahl.zeigeVor('anschluss'), sagt: 'fadenstrahl' },
  { p: [7.86, 22.35], blick: [6.4, 1.35, 22.2] }, { p: [7.5, 23.3], blick: [6.5, 1.2, 22.3] }, { p: [6.86, 23.42], blick: [6.66, 1, 22.6], halt: 5.2, nah: 1.9, tun: () => app.fadenstrahl.zeigeVor('strahl'), sagt: 'em' },
  { p: [7.6, 23.2], blick: [8.4, 1.4, 22.2] }, { p: [8.0, 22.35] }, { p: [8.62, 22.03] }, { p: [9.9, 22.25] }, { p: [10.7, 21.3] }, { p: [10.5, 19.4], sagt: 'ende' }, { p: [10.4, 17.3] }, { p: [11.2, 15.4] }, { p: [12.6, 14.6], blick: [14.2, 1.5, 8.6] },
];
const kurve = new THREE.CatmullRomCurve3(WEG.map(w => new THREE.Vector3(w.p[0], 0, w.p[1])), false, 'centripetal'); kurve.arcLengthDivisions = 1600;
const LANG = kurve.getLength(), lang = kurve.getLengths(), STELLE = WEG.map((_, i) => lang[Math.round(i / (WEG.length - 1) * 1600)]); // Weglänge je Wegpunkt
const P = new THREE.Vector3(), Q = new THREE.Vector3(), ortBei = (s, v) => kurve.getPointAt(klemm(s / LANG, 0, 1), v);
export const wegpunkte = (d = .1) => Array.from({ length: Math.ceil(LANG / d) + 1 }, (_, i) => { ortBei(i * d, P); return [P.x, P.z, i * d]; }); // auch für die Prüfung, ob der Weg frei ist

// ---------------------------------------------------------------- Unterwegs
const spaeter = (raum, weg, sofort = false) => danach.push({ raum, weg, sofort }); // sofort: schon, wenn jemand die Tour verlässt und selbst weitergeht
const schrank = (id, auf) => { const s = schraenke.find(s => s.id === id); if (!s || s.soll === auf) return; schalte(s, auf); if (auf) spaeter(s.plan.raum, () => schalte(s, 0)); };
const tisch = (raum, x, z) => moebel.find(T => T.raum === raum && T.plan.x === x && T.plan.z === z);
function holeInfluenz() {
  schrank('A313-3', 1); // Der linke Schrank daneben bleibt zu: Die Maschine wirkt vor der geschlossenen Front besser
  const l = L;
  setTimeout(() => { if (L === l) stelleVersuch(app.wimshurst, tisch('A313', 10.93, 2.45), -Math.PI / 2, 1.45); }, 900);
}
// Zwei fertige Versuche in A314, aufgestellt, solange die Führung noch vor der Influenzmaschine steht. Einer nach dem anderen, damit nichts ruckelt
const frei = T => T && !lehr.teile.some(q => q.ort?.rt === T), weg = (V, T) => spaeter(T.raum, () => { if (V.t.draussen && V.t.ort?.rt === T) V.abbauen(); });
// Der Koffer fliegt aus dem Schrank auf den Tisch, klappt auf, und die Schaltung entsteht daneben
const kofferDa = () => lehr.teile.some(t => t.modell === 'koffer' && t.draussen && t.ort?.rt?.plan.x === 6.56 && t.ort.rt.plan.z === 3.15);
function holeKoffer() {
  const E = app.elektrik, T = tisch('A314', 6.56, 3.15), l = L, da = f => () => { if (L === l) f(); }; schrank('A314-5', 1); if (E.t.draussen || !frei(T)) return;
  setTimeout(da(() => {
    const K = lehr.teile.find(t => t.modell === 'koffer' && !t.draussen && !t.fort); E.beginne(); if (E.v.id !== 'birne') E.wechsle('birne', { U: 0 }); weg(E, T); if (K) spaeter('A314', () => { if (K.draussen && K.ort?.rt === T) lehr.legeZurueck(K); }); if (!K) { E.stelleAn(T, .45, () => E.verbinde(1.1))?.catch?.(console.error); return; }
    const c = Math.cos(T.w), s = Math.sin(T.w); lehr.stelleHin(K, { raum: T.raum, x: T.x - .36 * c - .06 * s, z: T.z + .36 * s - .06 * c, y: T.y + T.flaechen[0].h1 + .002, g: T.w, rt: T }, .8, () => setTimeout(da(() => {
      if (!K.draussen || K.ort?.rt !== T) return; if (!K.stufe) lehr.stelleUm(K, 1); setTimeout(da(() => E.stelleAn(T, .6, () => E.verbinde(1.1))?.catch?.(console.error)), 450);
    }), 250)).catch(console.error);
  }), 850);
}
// Die Rollenfahrbahn fährt, solange von ihr die Rede ist: loslassen, zurückholen, wieder loslassen
function fahreVor() { const l = L, lauf = n => { const v = lehr.teile.find(t => t.modell === 'fahrbahn' && t.draussen && t.raum === 'A314')?.versuch; if (L !== l || !v || !n) return; v.los(); setTimeout(lauf, 4300, n - 1); }; setTimeout(lauf, 1300, 3); }
function stelleSaalBereit() {
  const l = L, schritte = [
    () => { const O = app.optik, T = tisch('A314', 6.56, 1.95); if (O.t.draussen || !frei(T)) return; O.beginne(); O.wechsle('oe5-1'); O.stelleAn(T, 0, () => O.verbinde(.6))?.catch?.(console.error); weg(O, T); },
    () => stelleBahnHin().then(v => { if (v) spaeter('A314', () => { if (v.t.versuch === v && v.t.draussen && v.t !== lehr.hand) v.abbauen(); }); }).catch(console.error),
    () => { app.elektrik.wechsle('birne', { U: 0 }); lehr.teile.find(t => t.modell === 'koffer' && !t.draussen)?.bogen.laden(); },
  ]; schritte.forEach((f, i) => setTimeout(() => { if (L === l) f(); }, 200 + i * 1300));
}
// Schalter zu, dann steigt die Spannung: Die Lampe wird heller, beide Multimeter zählen mit
function messeLampe() {
  const E = app.elektrik, l = L; if (!E.t.draussen || !E.B) return; if (E.v.id !== 'birne') E.wechsle('birne', { U: 0 }); for (const n of E.schalter) if (!E.teil(n).zu) E.lege(n);
  let t0 = performance.now(), n = 0; const lauf = () => { if (L !== l || !E.B || E.v.id !== 'birne') return; if (!E.laeuft && n++ < 50) t0 = performance.now(); /* das Terminal ist noch unterwegs */ const t = (performance.now() - t0) / 1000; E.o.U = Math.round(klemm((t - .8) / 5.2, 0, 1) * 60) / 10; E.regleQuelle(); app.unruhe(300); if (t < 6.2) setTimeout(lauf, 130); }; lauf();
}
function beamerAn() {
  const S = saele.A314, R = licht.A314, tafel = tafeln.find(t => t.raum === 'A314'), lampe = R.lampen.find(l => l.name === 'Tafel'), alt = { ein: S.ein, an: beamer.A314.an, bild: beamer.A314.quelle, l: lampe?.soll, y: tafel.blaetter.map(B => B.ziel) };
  S.ein = true; S.pruefe(); beamer.A314.schalte(true); beamer.A314.quelle = wassermodell.textur; for (const B of tafel.blaetter) B.schiebe(0); if (lampe) lampe.soll = 0;
  spaeter('A314', () => { if (!alt.an) beamer.A314.an = false; if (wassermodell.ist(beamer.A314.quelle)) beamer.A314.quelle = alt.bild; S.ein = alt.ein; S.pruefe(); if (lampe) lampe.soll = alt.l; tafel.blaetter.forEach((B, i) => B.schiebe(alt.y[i])); });
}
function stelleKanal() { // Wer ihn schon aufgebaut hat, findet ihn genau so wieder
  if (kanal.fahrt) return; const alt = kanal.merke(); if (alt) kanal.abbauen(true); if (!kanal.baueAuf({ raum: 'A316', x: 5.6, z: 16.6, w: 0 }, { sofort: true })) return; kanal.U = 9.2; kanal.fuelle(true, true); kanal.faerbe(true); kanal.schalte(true);
  spaeter('A316', () => { if (kanal.steht && kanal.raum === 'A316' && !app.wellenplatz.offen) { kanal.abbauen(true); kanal.stelleHer(alt); } });
}
// Fertiger Aufbau auf einem Tisch, bevor die Tour den Raum betritt. Liegt dort schon etwas, bleibt der Tisch, wie er ist
function stelleVersuch(V, T, g, dauer = 0) { if (!V || V.t.draussen || !T || lehr.teile.some(q => q.ort?.rt === T)) return; V.bereite(); V.stelleAuf({ raum: T.raum, x: T.x, y: T.y + T.flaechen[0].h1 + .002, z: T.z, g, rt: T }, dauer)?.catch?.(console.error); spaeter(T.raum, () => { if (V.t.draussen && V.t.ort?.rt === T) V.abbauen(); }); }
function dreheVor() { const D = app.drehscheibe; if (!D) return; const alt = D.fuehreVor(); spaeter('A315', () => D.stelleHer(alt)); }
function stelleTafelBereit() { const alt = merke('A316'); for (const { B } of alt) B.wische(); spaeter('A316', () => stelleHer(alt), true); } // Wer selbst weitergeht, findet wieder die Schrödingergleichung vor
const schreibeTafel = () => beschrifteTour('A316', 2.4);
// ---------------------------------------------------------------- Ablauf
export const tour = { get laeuft() { return !!L; }, get stand() { return L; }, get halt() { return L && L.halt > 0 ? WEG[L.i] : null; }, starte, uebernimm, raeumeAuf };
function starte(mitGruss = false) {
  if (L || !app.gebaut || app.escape.laeuft) return false; stelleGrundzustand(app);
  const st = app.steuerung; st.setze(WEG[0].p[0], WEG[0].p[1], richtung(WEG[0].blick)[0], 0); st.halt = true; st.aktiv = false; st.taste = {}; st.setzePause(false); document.exitPointerLock?.();
  L = { seit: performance.now(), s: 0, v: 0, i: 0, halt: mitGruss ? .35 : WEG[0].halt, wg: 0, wn: 0, sagt: WEG[0].sagt, pause: false, fertig: false, tueren: tueren.map(t => ({ t, war: t.soll || RAUMTUEREN.includes(t.id), s: naechste(t) })).filter(q => q.s !== null) };
  if (mitGruss) app.begruessung.starte();
  document.body.classList.add('tour'); $('#fuehrung').classList.remove('oben'); $('#fuehrung').hidden = false; $('#endlich').hidden = true;
  $('#fuehrung p').textContent = ''; $('#tonregler').hidden = false; sprecher.schweige(); sprecher.bereite(Object.keys(rede.ton));
  male(); app.traege(); app.unruhe(2000);
  for (const m of ['influenz', 'koffer', 'fahrbahn', 'optikkasten1']) lehr.teile.find(t => t.modell === m && !t.draussen)?.bogen.laden(); return true;
}
// Zum Schluss stehen alle Türen offen, auch die beiden zwischen A315 und den Sälen. Sie bleiben es, wenn jemand danach selbst losgeht
function oeffneAlles() { const l = L, st = app.steuerung, weit = t => t.wand === 'x' ? Math.hypot((t.von + t.bis) / 2 - st.x, (t.a + t.b) / 2 - st.z) : Math.hypot((t.a + t.b) / 2 - st.x, (t.von + t.bis) / 2 - st.z); for (const q of L.tueren) q.war = true; tueren.filter(t => !t.sperre && !t.soll).sort((a, b) => weit(a) - weit(b)).forEach((t, i) => setTimeout(() => { if (L === l || !L) { t.soll = 1; app.unruhe(1500); } }, 250 + 450 * i)); }
const naechste = t => { let b = null, d0 = .7; const m = [(t.a + t.b) / 2, (t.von + t.bis) / 2], [x, z] = t.wand === 'x' ? [m[1], m[0]] : m; for (const [a, b2, s] of wegpunkte()) { const d = Math.hypot(a - x, b2 - z); if (d < d0) { d0 = d; b = s; } } return b; };
function richtung([x, y, z]) { const st = app.steuerung, dx = x - st.x, dz = z - st.z; return [Math.atan2(-dx, -dz), klemm(Math.atan2(y - st.auge, Math.hypot(dx, dz)), -.85, .5)]; }
const sage = id => { const p = $('#fuehrung p'), t = rede.texte[id]; sprecher.sage(id); p.dataset.t = id; p.innerHTML = t; p.classList.remove('neu'); void p.offsetWidth; p.classList.add('neu'); };
const male = () => { $('#tourpause span').textContent = L.pause ? 'Weiter' : 'Anhalten'; $('#tourpause').hidden = L.fertig; };
export function tourSchritt(dt) {
  const st = app.steuerung; if (st.raum === 'A314' && beamer.A314.an && wassermodell.ist(beamer.A314.quelle) && wassermodell.schritt(Math.min(dt, .1))) app.unruhe(80); // läuft auch weiter, wenn jemand die Führung hier verlässt
  if (!L) { if (danach.length && !app.escape.laeuft) raeumeAuf(st.raum); return false; } dt = Math.min(dt, .1);
  if (L.fertig) return false; // Nur „Noch einmal“ startet eine weitere Runde.
  if (L.pause || app.begruessung.aktiv) return false; const W = WEG; if (L.sagt) { sage(L.sagt); L.sagt = null; } sprecher.schritt(dt); const redet = sprecher.spricht;
  // gehen: vor jedem Halt sanft bremsen
  if (L.halt > 0) { const w = W[L.i], offen = w.bis && (L.geduld -= dt) > 0 && !w.bis(); /* der Aufbau ist noch unterwegs, höchstens ein paar Sekunden warten */ L.halt = Math.max(L.halt - dt, (redet && L.i) || offen ? .01 : 0); L.v = 0; } else {
    let h = L.i + 1; while (h < W.length - 1 && !W[h].halt && !(redet && W[h].sagt)) h++; const rest = STELLE[h] - L.s; L.v = Math.min(L.v + .9 * dt, TEMPO, Math.sqrt(2 * .55 * Math.max(0, rest)) + .06); L.s = Math.min(L.s + L.v * dt, STELLE[h]);
    while (L.i + 1 < W.length && L.s >= STELLE[L.i + 1] - 1e-4 && !(redet && (W[L.i + 1].sagt || L.i + 2 === W.length))) { L.i++; const w = W[L.i]; $('#fuehrung').classList.toggle('oben', !!w.oben); w.tun?.(); if (w.sagt) sage(w.sagt); if (w.halt) { L.halt = w.halt; L.geduld = w.halt + 6; break; } } }
  ortBei(L.s, P); st.x = P.x; st.z = P.z;
  // schauen: weich, wie ein Mensch den Kopf dreht
  const w = W[L.halt > 0 ? L.i : Math.min(L.i + 1, W.length - 1)]; const zuerst = w.erst && sprecher.id === w.erst.text && sprecher.satz < w.erst.saetze ? w.erst : null, blick = zuerst ? zuerst.blick : w.blick; let ziel; if (blick) ziel = richtung(blick); else { ortBei(Math.min(LANG, L.s + 1.5), Q); if (L.s > LANG - .3) Q.set(...[W.at(-1).blick[0], 0, W.at(-1).blick[2]]); ziel = [Math.atan2(-(Q.x - P.x), -(Q.z - P.z)), -.04]; }
  const feder = (x, v, z, k) => { const a = k * k * (z - x) - 2 * k * v; v = klemm(v + a * dt, -1.25, 1.25); return [x + v * dt, v]; }, dg = Math.atan2(Math.sin(ziel[0] - st.gier), Math.cos(ziel[0] - st.gier)); [st.gier, L.wg] = feder(st.gier, L.wg, st.gier + dg, 2.3); [st.neig, L.wn] = feder(st.neig, L.wn, ziel[1], 2.3);
  // Bei kleinen Dingen beugt man sich vor: Das Bild wird größer
  const nah = L.halt > 0 && !zuerst && w.nah || 1; if (Math.abs(nah - st.kamera.zoom) > .002) { st.kamera.zoom += (nah - st.kamera.zoom) * (1 - Math.exp(-dt * 2.6)); st.kamera.updateProjectionMatrix(); }
  // Türen gehen rechtzeitig auf und hinter uns wieder zu; die vier Türen vom Flur in die Räume bleiben nach der Begrüßung offen
  for (const q of L.tueren) { const d = q.s - L.s; if (d < 2.7 && d > -1.4) q.t.soll = 1; else if (d <= -1.4 && !q.war) q.t.soll = 0; }
  $('#fuehrung i').style.width = 100 * L.s / LANG + '%'; if (L.i === W.length - 1) { L.fertig = true; oeffneAlles(); $('#endlich').hidden = false; male(); } return true;
}
function beende() { sprecher.schweige(); $('#tonregler').hidden = true; for (const q of L.tueren) if (!q.war && Math.abs(q.s - L.s) > 1.4) q.t.soll = 0; L = null; document.body.classList.remove('tour'); $('#fuehrung').hidden = true; const st = app.steuerung; st.halt = false; st.vx = st.vz = 0; st.kamera.zoom = 1; st.kamera.updateProjectionMatrix(); app.beiHand(); app.unruhe(800); }
function uebernimm() { if (!L) return; const am = L.fertig; app.begruessung.beende(); beende(); const l = danach.filter(d => d.sofort); danach = danach.filter(d => !d.sofort); for (const d of l.reverse()) d.weg(); stelleFreiBereit(app); app.weiter(); if (!am) app.melde('Ab hier steuerst du selbst.'); }
// Aufgebautes wieder wegräumen; ausser: nicht in dem Raum, in dem gerade jemand steht
function raeumeAuf(ausser = null) { const l = danach.filter(d => d.raum !== ausser); if (!l.length) return; danach = danach.filter(d => d.raum === ausser); for (const d of l.reverse()) d.weg(); }

// Lautstärke oben im Bild; ganz links ist der Ton aus. Der Lautsprecher schaltet stumm und wieder zurück
function richteTonreglerEin() {
  const box = $('#tonregler'), regler = $('#tonregler input'), knopf = $('#tonregler button'); let vorher = 1, merkt = null;
  const zeige = () => { const w = ton.laut; regler.value = w; regler.style.setProperty('--w', w * 100 + '%'); box.classList.toggle('stumm', !w); knopf.title = w ? 'Alles stumm' : 'Ton an'; knopf.setAttribute('aria-label', knopf.title); };
  const merke = (k, v) => { try { localStorage.setItem('rundgang.' + k, v); } catch { /* gesperrt */ } };
  const stelle = w => { if (w) vorher = w; ton.laut = w; clearTimeout(merkt); merkt = setTimeout(merke, 300, 'laut', w); };
  try { const w = parseFloat(localStorage.getItem('rundgang.laut')); if (w >= 0 && w <= 1) ton.laut = w; } catch { /* gesperrt */ } vorher = ton.laut || 1; ton.beiWechsel.push(zeige); zeige(); regler.oninput = () => stelle(+regler.value); knopf.onclick = () => stelle(ton.laut ? 0 : vorher);
}
export function richteTourEin(a) {
  app = a; app.tour = tour; richteTonreglerEin(); $('#tourpause').onclick = () => { if (!L) return; L.pause = !L.pause; sprecher.halt(L.pause); male(); app.unruhe(); }; $('#selbst').onclick = $('#umsehen').onclick = uebernimm; $('#nochmal').onclick = () => { beende(); starte(); };
  $('#tourescape').onclick = () => { beende(); app.springe('A314'); app.weiter(); setTimeout(() => app.escape.starte('A314'), 1300); };
  app.flaeche.addEventListener('click', () => { if (L && performance.now() - L.seit > 700) uebernimm(); }); // seit: Der Klick auf den Startknopf zählt nicht
  addEventListener('keydown', e => { if (!L || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.type === 'range' && e.code !== 'Escape') return; if (e.code === 'Space') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); if (!L.fertig) $('#tourpause').click(); } else if (/^(Escape|Key[WASDE]|Arrow\w+)$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); uebernimm(); } });
}
