// Escape-Room in den Physiksälen. Auslöser: Knopf in der Leiste, Startseite oder
// ein gedrückter Notaus. Die Türen schlagen zu, das Licht fällt aus, die Rollos
// rasen herunter. Dann beleuchten zwei Laborleuchten einen Versuch. Der gemessene
// Wert öffnet das Zahlenschloss einer kleinen Truhe, darin liegt der Schlüssel für
// die Türen. Jeder Raum hat ein Thema und drei Level: A314 Kinematik, A313 Kräfte,
// A315 Elektrotechnik, A316 Schwingungen und Wellen. Wer ein Level löst, bekommt im
// selben Raum das nächste. Level 1 in A314 (Fahrbahn) und A316 (Wellenkanal) steht
// hier, die übrigen zehn Rätsel in raetselaufgaben.js und raetselplatz.js.
// Abbrechen darf man jederzeit, aber so wie in echten Escape-Rooms: durch den
// Notausgang. Nach fünf Minuten ohne Eingabe geht er von selbst auf.
import * as THREE from 'three';
import { RAEUME, SPIEGEL } from './plan.js';
import { Sammler, gruppe, tueren } from './bau.js';
import { starr, neueMaterialien } from './material.js';
import { raeume as licht } from './licht.js';
import { saele, beiNotaus, alleNotaus } from './terminals.js';
import { strahler } from './strahler.js';
import { beamer } from './beamer.js';
import { moebel, setze, lass, rechteck, treffen, umriss, neuesMoebel, auskunft, schatten } from './beweglich.js';
import * as lehr from './lehrmittel.js';
import { Versuch } from './versuch.js';
import { G } from './fahrphysik.js';
import { kanal } from './wellenkanal.js';
import { WK, tempo, wellenzahl, frequenzBei, spannungFuer } from './wellenphysik.js';
import { beschrifte, beschrifteRaetsel, merke, stelleHer } from './tafelbild.js';
import { THEMA, aufgabe } from './raetselaufgaben.js';
import { Raetselplatz } from './raetselplatz.js';
import { GERAEUSCH as Ton } from './ton.js';
import { stelleFreiBereit } from './grundzustand.js';

const $ = s => document.querySelector(s), PI = Math.PI, klemm = (x, a, b) => Math.min(b, Math.max(a, x)), sanft = t => t * t * (3 - 2 * t), zahl = (x, n = 2) => x.toFixed(n).replace('.', ','), wahl = l => l[Math.floor(Math.random() * l.length)];
const UHR = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, RUHE = 300; // Sekunden ohne Eingabe
neueMaterialien({ truhe: { color: '#5d3a1e', roughness: .55 }, beschlag: { color: '#c39a45', metalness: .75, roughness: .32 }, samt: { color: '#7a1420', roughness: 1 }, goldschluessel: { color: '#ffd35a', metalness: .6, roughness: .25, emissive: '#c98a10', emissiveIntensity: .35 } });
let app = null; const griffe = [];

// ---------------------------------------------------------------- Level
export { THEMA };
export const RAUMFOLGE = ['A314', 'A313', 'A315', 'A316'];
const merkmal = raum => 'rundgang.level.' + raum;
export const geloest = raum => { try { return klemm(+localStorage.getItem(merkmal(raum)) || 0, 0, 3); } catch { return 0; } };   // höchstes gelöstes Level
export const naechstes = raum => Math.min(3, geloest(raum) + 1), raetselFuer = (raum, level) => level === 1 && ERSTES[raum] || aufgabe(raum, level);
const schaffe = (raum, level) => { try { if (level > geloest(raum)) localStorage.setItem(merkmal(raum), level); } catch { /* egal */ } };

// ---------------------------------------------------------------- Die großen Versuche der Säle
const ERSTES = { // Level 1 mit den großen Versuchen der Säle
  A314: {
    titel: 'Die schiefe Ebene', einheit: 'm/s²', formel: 'a', tol: .05, auftrag: 'Bestimme die <b>Beschleunigung a</b> des Laborwagens auf der schiefen Ebene.',
    tipps: ['An der Tafel steht alles, was du brauchst: Der Weg ist s = ½·a·t².', 'Geh zum Versuch und öffne den Versuchsplatz. Starte den Wagen. Die Tabelle zeigt für jede Lichtschranke den Weg s und die Zeit t, beide ab dem Start.', 'Nimm eine einzige Zeile der Tabelle, rechne s in Meter um (30 cm = 0,30 m) und dann a = 2·s/t². Zieh die beiden Zeiten nicht voneinander ab: An der ersten Schranke fährt der Wagen ja schon.'],
    // Der häufigste Irrtum: Weg und Zeit zwischen den Schranken in s = ½·a·t² einsetzen. Dann kommt (√s₂ + √s₁)/(√s₂ – √s₁)-mal zu viel heraus, bei 30 und 60 cm das 5,8-fache
    nah: (x, w, E) => { const [a, b] = [0, 1].map(i => Math.sqrt(Math.max(0, E.v.weg(i)))).sort((p, q) => p - q), k = (b + a) / (b - a || 1e-9); return [k, k / 2].some(f => Math.abs(x / w / f - 1) < .05) ? 'Du hast mit Weg und Zeit zwischen den beiden Schranken gerechnet. Dort fährt der Wagen aber schon, und s = ½·a·t² gilt nur ab dem Start. Nimm s und t einer einzigen Schranke.' : Math.abs(x / w - .5) < .04 ? 'Knapp daneben: Denk an das ½ in s = ½·a·t².' : Math.abs(x / w - 2) < .12 ? 'Das ist doppelt so viel. Wo gehört die 2 hin?' : ''; },
  },
  A316: {
    titel: 'Der Wellenkanal', einheit: 'm/s', formel: 'c', tol: .08, auftrag: 'Bestimme die <b>Geschwindigkeit c</b> der Wasserwellen im Wellenkanal.',
    tipps: ['An der Tafel steht alles, was du brauchst: c = λ·f oder c = s/t.', 'Geh zum Wellenkanal und öffne den Versuchsplatz. Mit „Standbild“ bleibt die Welle stehen. Schiebe die beiden Marken auf zwei benachbarte Wellenberge: Das ist die Wellenlänge λ.', 'Die Frequenz f zeigt das Netzgerät. Rechne λ in Meter um und multipliziere mit f.'],
    nah: (x, w, E) => Math.abs(x / E.lambda - 1) < .06 ? 'Das ist die Wellenlänge. Es fehlt noch die Frequenz.' : Math.abs(x / frequenzBei(kanal.U) - 1) < .03 ? 'Das ist die Frequenz. Es fehlt noch die Wellenlänge.' : '',
  },
};
// Bühne je Raum: b = Mitte des Versuchs und Blickrichtung in Grad, stand = Standort im Blackout, leuchten, versteck der Truhe
// (Boden [x, z, Grad] oder Tisch mit Lage darauf) und ausweich = Platz für Möbel, die im Weg stehen
const SAAL = { b: [5.35, 7.75, 180], stand: [4.07, 4.75], leuchten: [[3.62, 7], [6.75, 6.6]], ausweich: [7.6, 6.6], versteck: [{ x: .3, z: 3.55, w: 90, wo: 'auf dem Boden am Fenster' }, { tisch: [6.56, 1.95], u: .3, v: .02, w: 12 }, { tisch: [1.55, 3.1], u: -.34, v: .02, w: -8 }, { x: 8.2, z: 5.1, w: -90, wo: 'auf dem Boden an der Flurwand' }] };
const gespiegelt = o => ({ b: [o.b[0], SPIEGEL - o.b[1], 0], stand: [o.stand[0], SPIEGEL - o.stand[1]], ausweich: [o.ausweich[0], SPIEGEL - o.ausweich[1]], leuchten: o.leuchten.map(([x, z]) => [x, SPIEGEL - z]), versteck: o.versteck.map(v => v.tisch ? { ...v, tisch: [v.tisch[0], SPIEGEL - v.tisch[1]] } : { ...v, z: SPIEGEL - v.z, w: 180 - v.w }) });
export const ORTE = { A314: SAAL, A316: gespiegelt(SAAL),
  A313: { b: [14.95, 4.75, -90], stand: [13.4, 6.85], leuchten: [[13.75, 3.4], [14.4, 6.35]], ausweich: [14, 1.2], versteck: [{ x: 10.25, z: 4.02, w: 25, wo: 'auf dem Boden zwischen den Labortischen' }, { x: 9.8, z: 4.6, w: 90, wo: 'auf dem Boden vor den Glasschränken' }, { x: 15.3, z: .95, w: -60, wo: 'auf dem Boden in der Ecke hinter dem Rolltisch' }, { tisch: [10.93, 2.45], u: .35, v: -.05, w: 100 }] },
  A315: { b: [5.42, 13.72, 180], stand: [6.95, 12.25], leuchten: [[4.3, 13.0], [7.4, 13.15]], ausweich: [7.2, 10.9], versteck: [{ x: 3.4, z: 13.25, w: 90, wo: 'auf dem Boden neben dem Schreibtisch' }, { x: 7.75, z: 10.45, w: -40, wo: 'auf dem Boden bei der Leiter' }, { x: 1.35, z: 14.1, w: 130, wo: 'auf dem Boden am Fenster' }, { x: 5.0, z: 11.0, w: 0, wo: 'auf dem Boden vor den Schränken' }] } };
const tuch = R => R.rollo ? [R.rollo] : R.lamellen; // A313 hat kein Rollo, dort schließen die Lamellen

// ---------------------------------------------------------------- Modelle
const kiste = (ziel, b, h, t, x, y, z, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = a; ziel.add(m); griffe.push(m); app.griffe.push(m); return m; };
function baueTruhe(E) {
  const r = E.raum, B = .3, T = .2, H = .12, g = new THREE.Group(), s = new Sammler(r), teil = f => { const q = new Sammler(r), G = new THREE.Group(); f(q); q.fertig(G); g.add(G); return G; };
  s.kasten('truhe', B, .014, T, 0, .007, 0).kasten('samt', B - .03, .004, T - .03, 0, .05, 0); for (const v of [-1, 1]) s.kasten('truhe', B, H, .014, 0, H / 2, v * (T / 2 - .007)).kasten('truhe', .014, H, T - .028, v * (B / 2 - .007), H / 2, 0); for (const x of [-.1, .1]) for (const v of [-1, 1]) s.kasten('beschlag', .022, H, .003, x, H / 2, v * (T / 2 + .001)); for (const a of [-1, 1]) for (const b of [-1, 1]) s.kasten('beschlag', .02, .02, .02, a * (B / 2 - .008), .012, b * (T / 2 - .008)); s.kasten('beschlag', .1, .05, .006, 0, .08, T / 2 + .002).fertig(g);
  const bogen = new THREE.Shape([...Array.from({ length: 13 }, (_, i) => new THREE.Vector2(-T / 2 * Math.cos(i / 12 * PI), .062 * Math.sin(i / 12 * PI))), ...Array.from({ length: 13 }, (_, i) => new THREE.Vector2((T / 2 - .012) * Math.cos(i / 12 * PI), .05 * Math.sin(i / 12 * PI)))]);
  const deckel = teil(q => { q.dazu('truhe', new THREE.ExtrudeGeometry(bogen, { depth: B, bevelEnabled: false }), -B / 2, 0, T / 2, 0, PI / 2, 0); const voll = new THREE.Shape(Array.from({ length: 13 }, (_, i) => new THREE.Vector2(-T / 2 * Math.cos(i / 12 * PI), .062 * Math.sin(i / 12 * PI)))); for (const x of [-B / 2, B / 2 - .012]) q.dazu('truhe', new THREE.ExtrudeGeometry(voll, { depth: .012, bevelEnabled: false }), x, 0, T / 2, 0, PI / 2, 0); const band = new THREE.Shape([...Array.from({ length: 13 }, (_, i) => new THREE.Vector2(-(T / 2 + .002) * Math.cos(i / 12 * PI), .065 * Math.sin(i / 12 * PI))), ...Array.from({ length: 13 }, (_, i) => new THREE.Vector2((T / 2 - .001) * Math.cos(i / 12 * PI), .061 * Math.sin(i / 12 * PI)))]); for (const x of [-.111, .089]) q.dazu('beschlag', new THREE.ExtrudeGeometry(band, { depth: .022, bevelEnabled: false }), x, 0, T / 2, 0, PI / 2, 0); q.kasten('beschlag', .03, .03, .006, 0, -.004, T + .004); });
  deckel.position.set(0, H, -T / 2); E.deckel = deckel;
  // Zahlenschloss mit drei Rädchen
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const z = new THREE.Mesh(new THREE.PlaneGeometry(.076, .0285), new THREE.MeshBasicMaterial({ map: t })); z.position.set(0, .08, T / 2 + .0056); g.add(z); E.raeder = w => { const q = c.getContext('2d'); q.fillStyle = '#15110c'; q.fillRect(0, 0, 256, 96); w.forEach((n, i) => { const x = 14 + i * 80; q.fillStyle = '#efe6cf'; q.fillRect(x, 10, 62, 76); q.fillStyle = '#221a10'; q.font = '700 64px Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, x + 31, 51); }); t.needsUpdate = true; }; E.raeder(E.stellung);
  E.schluessel = teil(q => { q.dazu('goldschluessel', new THREE.TorusGeometry(.017, .0042, 10, 30), -.045, 0, 0, PI / 2, 0, 0).zyl('goldschluessel', .0036, .08, .012, 0, 0, { rz: PI / 2, n: 14 }).kasten('goldschluessel', .008, .004, .02, .042, 0, .011).kasten('goldschluessel', .007, .004, .014, .029, 0, .008); }); E.schluessel.position.set(0, .06, 0); E.schluessel.rotation.y = .5;
  kiste(g, B + .06, .25, T + .06, 0, .11, 0, { raeume: [r], reichweite: 2.6, text: () => !E.offen ? 'Zahlenschloss der Truhe einstellen' : E.hat ? 'leere Truhe' : 'Schlüssel nehmen', tun: () => { if (!E.offen) oeffneSchloss(); else if (!E.hat) nimmSchluessel(); } }); g.add(schatten({ b: B, t: T, flaechen: [{ u: 0, v: 0, b: B, t: T, h0: 0, h1: H }] })); return g;
}
const kegelbild = () => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(255,240,210,.5)'); v.addColorStop(.5, 'rgba(255,240,210,.12)'); v.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = v; g.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); };
function baueLeuchte(E, i) { // Laborleuchte auf einem Dreifuß-Stativ
  const r = E.raum, [x, z] = ORTE[r].leuchten[i], g = new THREE.Group(), s = new Sammler(r), ziel = new THREE.Vector3(ORTE[r].b[0], .88, ORTE[r].b[1]), ort = new THREE.Vector3(x, 1.72, z); g.position.set(x, 0, z); s.zyl('chrom', .009, 1.66, 0, .86, 0, { n: 20 }).zyl('schwarz', .02, .05, 0, .1, 0, { n: 20 }).kasten('schwarz', .03, .035, .035, 0, 1.6, 0); for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3 + .5; s.rohr('schwarz', [[0, .11, 0], [Math.cos(a) * .13, .05, Math.sin(a) * .13], [Math.cos(a) * .24, .012, Math.sin(a) * .24]], .009, 8); } s.rohr('schwarz', [[.01, 1.6, 0], [.05, 1.2, .02], [.02, .5, .01], [.1, .02, -.02], [.3, .006, -.1]], .004, 6).fertig(g);
  const k = new THREE.Group(), q = new Sammler(r); q.zyl('anthrazit', .045, .1, 0, 0, -.06, { rx: PI / 2, n: 32 }).zyl('schwarz', .085, .1, 0, 0, .03, { rx: PI / 2, r2: .05, n: 36, offen: true }).zyl('edelstahl', .082, .096, 0, 0, .031, { rx: -PI / 2, r2: .046, n: 36, offen: true }).fertig(k); const glas = new THREE.Mesh(new THREE.CircleGeometry(.062, 32), new THREE.MeshBasicMaterial({ toneMapped: false })); glas.position.z = .02; k.add(glas); k.position.set(0, 1.72, 0); k.lookAt(ziel.clone().sub(g.position)); g.add(k);
  const L = ort.distanceTo(ziel) * 1.05, kegel = new THREE.Mesh(new THREE.CylinderGeometry(.07, .62, L, 40, 1, true).translate(0, -L / 2, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: kegelbild(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); kegel.position.z = .08; kegel.renderOrder = 4; k.add(kegel); gruppe(app.welt, r).add(g);
  const U = strahler[r], d = ziel.clone().sub(ort).normalize(); U.spOrt.value[i].set(ort.x + d.x * .1, ort.y + d.y * .1, ort.z + d.z * .1, 0); U.spRichtung.value[i].set(d.x, d.y, d.z, .86);
  return { g, h: 0, setze(h) { this.h = h; U.spOrt.value[i].w = h * 6.5; glas.material.color.setRGB(.05 + 1.6 * h, .05 + 1.5 * h, .06 + 1.3 * h); kegel.material.opacity = Math.min(1, h * .5); kegel.visible = h > .02; } };
}

// ---------------------------------------------------------------- Zustand des Spiels
// Gesprochene Texte (daten/sprecher.json, Kennungen raetsel…). Die Begrüßung hört man einmal je Besuch, nach dem Not-Aus jedes Mal
let begruesst = false; const erzaehle = (id, anhaengen) => app.anmoderation?.erzaehle(id, anhaengen);
let E = null;  // laufendes oder gerade beendetes Spiel
export const escape = { get laeuft() { return !!E && !E.vorbei; }, get spiel() { return E; }, kann: raum => raum in THEMA && !escape.laeuft && !app.tour?.laeuft, starte, verlasse, raeumeAuf };
export let eingabe = 0; for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(n, () => { eingabe = performance.now(); }, { passive: true, capture: true });

function starte(raum, { notaus = null, level = naechstes(raum) } = {}) {
  if (!escape.kann(raum) || !app.gebaut) return false; if (E) raeumeAuf(); app.tour?.raeumeAuf(); lass(); lehr.beendeAnsicht(); if (raum === 'A314' && app.freiaufbau.bloecke) app.freiaufbau.ausgang(); if (kanal.fahrt) kanal.flug(9); app.messplatz.schliesse(); app.wellenplatz.schliesse(); app.drehplatz.schliesse(); app.geraeteplatz.schliesse(); app.motor?.abbauen(); app.kondensator?.abbauen(); app.impuls?.merke(); for (const v of app.aufbauten) v.abbauen(); app.tafelplatz.schliesse?.(); for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (lehr.hand) lehr.legeZurueck();
  const st = app.steuerung, S = saele[raum], R = licht[raum]; if (st.raum !== raum) { const [x, z, g] = RAEUME[raum].start; st.setze(x, z, g); }
  E = { raum, level, R: raetselFuer(raum, level), S, t: 0, uhr: 0, stufe: 0, stellung: [0, 0, 0], versuche: 0, tipps: 0, offen: false, hat: false, vorbei: false, notaus, gemerkt: { lampen: R.lampen.map(l => l.soll), tuch: tuch(R).map(a => ({ a, soll: a.soll, dauer: a.dauer })), beamer: !!beamer[raum]?.an, tafel: null } }; eingabe = performance.now(); if (lehr.siehtAn()) lehr.beendeAnsicht();
  // steht man in einer Tür, erst einmal hinein
  const r = RAEUME[raum]; st.setze(klemm(st.x, r.x0 + .5, r.x1 - .55), klemm(st.z, r.z0 + .55, r.z1 - .55), st.gier, st.neig); st.halt = true; document.body.classList.add('blackout', 'raetsel'); $('#auftrag').classList.remove('klein');
  for (const t of tueren) if (t.raeume.includes(raum)) { if (t.soll || t.offen) Ton.tuer(.22); t.soll = 0; t.eile = .26; t.sperre = SPERRE; } Ton.tuer(.2); Ton.riegel(.42); if (notaus) Ton.strom();
  app.anmoderation?.schweige(); starr.add(raum); if (beamer[raum]) beamer[raum].an = false; for (const { a } of E.gemerkt.tuch) { a.dauer = 1.15; a.soll = a.letztes = 1; } Ton.rollo(1.2 * (1 - E.gemerkt.tuch[0].a.ist) + .05);
  E.vorrat = raum === 'A314' && level === 1 ? lehr.teile.find(t => t.modell === 'fahrbahn' && !t.draussen) : null; E.bereit = E.vorrat?.bogen.laden(); $('#auftrag').hidden = true; app.unruhe(9000); app.traege(); app.beiHand(); return true;
}
const SPERRE = { text: t => E.hat ? 'Tür aufschließen' : t.id.endsWith('Flur') ? 'abgeschlossen · Notausgang öffnen?' : 'abgeschlossen', tun: t => { if (E.hat) gewonnen(t); else { Ton.riegel(); if (t.id.endsWith('Flur')) frageAusgang(); } } };

// Im Dunkeln: Bühne aufbauen
async function baueBuehne() {
  const r = E.raum, O = ORTE[r], [X, Z, grad] = O.b, W = grad * PI / 180, st = app.steuerung, flaeche = rechteck(X, Z, 2.1, 1.5, W), im = T => T.flaechen.some(k => treffen(umriss(k), flaeche, 0)); E.gemerkt.tafel = merke(r); for (const { B } of E.gemerkt.tafel) if (!B.fest) B.schiebe(B.heim); /* ein Versuch kann die Blätter hochgeschoben haben */ E.level === 1 && r in ERSTES ? beschrifte(r, true) : beschrifteRaetsel(r, E.R); const k = kanal;
  if (k.steht && (r === 'A316' || (k.raum === r && im(k.T)))) { E.gemerkt.kanal = k.merke(); k.abbauen(true); }
  for (const T of [...moebel]) if (T.raum === r && !T.hub && im(T)) { E.gemerkt.weg = [...(E.gemerkt.weg || []), [T, T.x, T.z, T.w]]; setze(T, T.plan.x, T.plan.z, T.plan.dreh * PI / 180); if (T.raum === r && im(T)) setze(T, ...O.ausweich, 0); }
  for (const t of lehr.teile) if (t.raum === r && t.ort?.x !== undefined && treffen(rechteck(t.ort.x, t.ort.z, t.mass.x, t.mass.z, t.ort.g), flaeche, 0) && !t.versuch) lehr.legeZurueck(t);
  const platte = (b, t) => { const q = Math.abs(Math.sin(W)) > .7; strahler[r].spPlatte.value.set(X - (q ? t : b), X + (q ? t : b), Z - (q ? b : t), Z + (q ? b : t)); };
  if (!(r === 'A316' && E.level === 1)) { // ein freier Rolltisch kommt auf die Bühne
    const frei = T => T.plan.art === 'rolltisch' && !T.plan.belegt && !lehr.teile.some(t => t.ort?.rt === T), T = E.tisch = moebel.find(T => frei(T) && T.plan.x === 5.42) || moebel.find(frei); if (T) { E.gemerkt.tisch = [T.x, T.z, T.w]; T.egal = new Map(); setze(T, X, Z, W); } await E.bereit;
  }
  const T = E.tisch;
  if (!(E.level === 1 && r in ERSTES)) {
    const y = T ? .752 : 0; E.platz = new Raetselplatz(app, r, E.R, { x: X, y, z: Z, w: W }); E.wert = E.platz.wert; platte(.75, .35); strahler[r].spPlatteY.value = y;
  } else if (r === 'A314') {
    const t = E.vorrat, y = T ? .752 : 0; if (t) { await lehr.stelleHin(t, { raum: r, x: X, y, z: Z, g: W, rt: T }); const v = E.v = new Versuch(t); v.alles(); v.stelle('faden', false); v.stelle('neigung', wahl([1, 1, 2])); v.stelle('art', 'lauf'); v.spiel = E; const f = v.fahrt; E.wert = G * (Math.sin(f.winkel) - f.mu * Math.cos(f.winkel)) * f.mWagen / (f.mWagen + .004); }
    platte(.75, .35); strahler[r].spPlatteY.value = y;
  } else {
    k.baueAuf({ raum: r, x: X, z: Z, w: 0 }, { sofort: true }); k.fuelle(true, true); k.faerbe(true); k.U = Math.round(spannungFuer(wahl([1.8, 1.9, 2, 2.1, 2.2])) * 10) / 10; k.gegen = k.gegenSoll = 0; k.vlies = k.vliesSoll = k.ende = k.endeSoll = 1; k.zeit = 1; k.marken = [.55, .85]; k.schwimmer = 1; k.an = true; k.uhr = null; k.spiel = E; k.maleSchirm(); for (let i = 0; i < 900; i++) k.takt(); k.bewege(); const f = frequenzBei(k.U); E.wert = tempo(f, WK.tiefe); E.lambda = 2 * PI / wellenzahl(2 * PI * f, WK.tiefe);
    app.wellenplatz.reihen.length = 0; strahler[r].spPlatte.value.set(X - .8, X + .72, Z - .085, Z + .085); strahler[r].spPlatteY.value = .75;
  }
  E.leuchten = [0, 1].map(i => baueLeuchte(E, i)); for (const l of E.leuchten) l.setze(0); E.staender = O.leuchten.map(([x, z]) => { const T = neuesMoebel({ art: 'leuchte', raum: r, x, z, dreh: 0, b: .24, t: .24 }, { name: 'Laborleuchte', quader: [[0, 0, .24, .24, 0, 1.7]] }); T.aktion = { raeume: [r] }; T.nah = .06; return T; });
  E.truhe = baueTruhe(E); versteckeTruhe();
  st.setze(...O.stand, Math.atan2(-(X - O.stand[0]), -(Z - O.stand[1])), -.17); alleNotaus(r).forEach(n => n.an && n.setze(false)); E.fertig = true;
}
function versteckeTruhe() {
  const r = E.raum, V = ORTE[r].versteck, tischBei = ([x, z]) => moebel.find(T => /^(labor)?tisch$/.test(T.plan.art) && T.raum === r && Math.hypot(T.x - x, T.z - z) < .4), moeglich = V.filter(o => o.tisch ? tischBei(o.tisch) && !lehr.teile.some(t => t.ort?.rt === tischBei(o.tisch)) && !tischBei(o.tisch).oben.length : !moebel.some(T => T.raum === r && Math.hypot(T.x - o.x, T.z - o.z) < .6)), o = wahl(moeglich.length ? moeglich : [V[0]]), w = o.w * PI / 180;
  if (o.tisch) { const T = tischBei(o.tisch); T.g.add(E.truhe); E.truhe.position.set(o.u, .75, o.v); E.truhe.rotation.y = w; E.wo = 'auf einem der Tische'; } else { gruppe(app.welt, r).add(E.truhe); E.truhe.position.set(o.x, 0, o.z); E.truhe.rotation.y = w; E.wo = o.wo; }
}

// ---------------------------------------------------------------- Ablauf
const flacker = (t, von) => { const q = t - von; return q < 0 ? 0 : q < .06 ? 1 : q < .13 ? .12 : q < .2 ? .8 : q < .27 ? .3 : 1; };
export function escapeSchritt(dt) {
  if (!E) return false; const R = licht[E.raum], st = app.steuerung;
  if (E.vorbei) { if (E.rest && st.raum !== E.raum) raeumeAuf(); else if (E.platz) return E.platz.schritt(dt); return false; }
  if (performance.now() - eingabe > RUHE * 1000 && E.stufe > 3) { verlasse('Fünf Minuten lang hat niemand gespielt. Der Notausgang hat sich geöffnet.'); return true; }
  const lebt = E.platz && E.stufe > 2 && E.platz.schritt(dt); const t = E.t += Math.min(dt, .1), ab = (i, zeit) => { if (E.stufe !== i || t < zeit) return false; E.stufe++; return true; };
  if (E.stufe === 0) { const l = R.lampen; l.forEach((q, i) => { const aus = .12 + i * .17; q.soll = t < aus ? (t > aus - .1 ? .3 : q.soll) : 0; }); }
  if (ab(0, 1.5)) { for (const l of R.lampen) l.soll = 0; $('#schwarz').classList.add('an'); if (E.notaus) erzaehle('raetselnotaus'); else if (!begruesst) erzaehle('raetselstart'); begruesst = true; }
  if (ab(1, 1.85)) baueBuehne().catch(f => { console.error(f); E.fertig = true; });
  if (E.stufe === 2 && !E.fertig) { E.t = Math.min(E.t, 2.3); return true; }
  if (ab(2, 2.7)) { $('#schwarz').classList.remove('an'); Ton.lampe(.55); Ton.lampe(1.15); E.l0 = t + .55; }
  if (E.stufe === 3) { E.leuchten.forEach((l, i) => l.setze(flacker(t, E.l0 + i * .6))); if (t > E.l0 + 1.7 && $('#auftrag').hidden) { $('#auftrag').hidden = false; male(); erzaehle('raetsel' + E.raum.slice(1) + E.level, true); }
    if (t > E.l0 + 4.4) { E.stufe = 4; E.hell = t; for (const { a, soll } of E.gemerkt.tuch) { a.dauer = 2.6; a.soll = a.letztes = soll; } if (E.gemerkt.tuch[0].soll < 1) Ton.rollo(2.6); R.lampen.forEach((l, i) => { l.soll = E.gemerkt.lampen.some(Boolean) ? E.gemerkt.lampen[i] : 1; }); starr.delete(E.raum); st.halt = false; document.body.classList.remove('blackout'); if (E.S) { E.S.ein = true; E.S.pruefe(); } app.beiHand(); } }
  if (E.stufe === 4) { const h = 1 - .82 * sanft(klemm((t - E.hell) / 2, 0, 1)); E.leuchten.forEach(l => l.setze(h)); if (t > E.hell + 2.7) { E.stufe = 5; for (const { a, dauer } of E.gemerkt.tuch) a.dauer = dauer; licht[E.raum].offen = true; } }
  if (E.stufe > 3) { const v = Math.floor(E.uhr); E.uhr += dt; if (Math.floor(E.uhr) !== v) $('#auftrag time').textContent = UHR(E.uhr); }
  if (E.offen && E.auf < 1) { E.auf = Math.min(1, E.auf + dt / .9); const e = sanft(E.auf); E.deckel.rotation.x = -1.75 * e; E.schluessel.position.y = .06 + .1 * e; return true; }
  if (E.offen && !E.hat) { E.schluessel.rotation.y += dt * 1.2; return true; } return lebt || E.stufe < 5;
}

// ---------------------------------------------------------------- Auftrag, Tipps, Zahlenschloss
function male() {
  const A = $('#auftrag'), R = E.R; A.querySelector('b').textContent = `Level ${E.level} · ${R.titel}`; A.querySelector('p').innerHTML = E.hat ? 'Du hast den <b>Schlüssel</b>. Schließ eine der Türen auf!' : E.offen ? 'Die Truhe ist offen. Nimm den <b>Schlüssel</b>!' : `${R.auftrag} Der Wert öffnet das <b>Zahlenschloss</b> einer kleinen Truhe. Sie steht irgendwo im Raum, darin liegt der Schlüssel.`;
  const T = [...R.tipps, `Die Truhe steht ${E.wo}.`], l = $('#auftrag ol'); l.replaceChildren(...T.slice(0, E.tipps).map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); const b = $('#tipp'); b.hidden = E.offen; b.disabled = E.tipps >= T.length; b.lastElementChild.textContent = E.tipps < T.length ? `Tipp ${E.tipps + 1} von ${T.length}` : 'keine Tipps mehr'; app.unruhe();
}
function tipp() { if (!escape.laeuft || E.stufe < 4 || E.offen || E.tipps > E.R.tipps.length) return; $('#auftrag').classList.remove('klein'); E.tipps++; male(); }
const wertDerRaeder = () => E.stellung[0] + E.stellung[1] / 10 + E.stellung[2] / 100;
function oeffneSchloss() { $('#schloss h2').textContent = 'Zahlenschloss'; $('#schloss p').textContent = `Gesucht ist ${E.R.formel} ${E.R.einheit.startsWith('·') ? 'als Vielfaches von ' + E.R.einheit.slice(2) : 'in ' + E.R.einheit}, auf zwei Stellen nach dem Komma gerundet.`; $('#schloss .einheit').textContent = E.R.einheit; $('#schloss .meldung').textContent = ''; maleRaeder(); app.zeige($('#schloss')); $('#schloss .auf').focus(); }
const maleRaeder = () => document.querySelectorAll('#schloss output').forEach((o, i) => { o.textContent = E.stellung[i]; });
function drehe(i, d) { E.stellung[i] = (E.stellung[i] + d + 10) % 10; Ton.rad(); maleRaeder(); E.raeder(E.stellung); $('#schloss .meldung').textContent = ''; app.unruhe(); }
function versuche() {
  const x = wertDerRaeder(), w = E.wert; if (Math.abs(x - w) <= Math.max(.011, E.R.tol * w)) { E.offen = true; E.auf = 0; $('#schloss').close(); Ton.truhe(); erzaehle('raetseltruhe'); male(); app.unruhe(2000); return; }
  E.versuche++; Ton.falsch(); if (E.versuche % 3 === 0) erzaehle('raetselfalsch', true); $('#schloss .meldung').textContent = E.R.nah(x, w, E.platz ? E.platz.z : E) || (E.versuche % 3 ? 'Das Schloss bleibt zu. Miss noch einmal nach.' : 'Das Schloss bleibt zu. Brauchst du einen Tipp?'); const d = $('#schloss .raeder'); d.classList.remove('falsch'); void d.offsetWidth; d.classList.add('falsch');
}
function nimmSchluessel() { E.hat = true; E.schluessel.visible = false; Ton.schluessel(); male(); app.melde('Schlüssel genommen'); }

// ---------------------------------------------------------------- Ende
const entsperre = () => { for (const t of tueren) if (t.sperre === SPERRE) { t.sperre = null; t.eile = 0; } };
function schliesseAb() { app.anmoderation?.schweige(); E.vorbei = true; E.rest = true; entsperre(); $('#auftrag').hidden = true; $('#schwarz').classList.remove('an'); document.body.classList.remove('blackout', 'raetsel'); app.steuerung.halt = false; starr.delete(E.raum); for (const { a, dauer } of E.gemerkt.tuch) a.dauer = dauer; if (E.v) E.v.spiel = null; kanal.spiel = null; kanal.melde(); app.beiHand(); }
function gewonnen(t) {
  const s = E.uhr; schliesseAb(); t.soll = 1; Ton.riegel(); Ton.geschafft(); erzaehle(E.level < 3 ? 'raetselfrei' : 'raetselganz'); let best = null; const { raum, level } = E, key = 'rundgang.rekord.' + raum + (level > 1 ? '.' + level : ''); schaffe(raum, level); try { best = +localStorage.getItem(key) || null; if (!best || s < best) localStorage.setItem(key, s); } catch { /* egal */ }
  $('#geschafft .zeit').textContent = UHR(s); $('#geschafft .text').textContent = `${E.R.formel} = ${zahl(E.wert)} ${E.R.einheit}, das passt zu deiner Messung (${zahl(wertDerRaeder())} ${E.R.einheit}). ${E.tipps ? `Tipps: ${E.tipps}.` : 'Und das ganz ohne Tipp!'} ${best ? (s < best ? `Neue Bestzeit an diesem Gerät, vorher ${UHR(best)}.` : `Bestzeit an diesem Gerät: ${UHR(best)}.`) : ''}`;
  $('#geschafft h2').textContent = level < 3 ? `Level ${level} geschafft!` : `${raum} ganz gelöst!`; $('#geschafft .sterne').innerHTML = `<b>${THEMA[raum]}</b> ${[1, 2, 3].map(i => `<i class="${i <= geloest(raum) ? 'an' : ''}">${i}</i>`).join('')}`;
  // Ein Level weiter im selben Raum. Nach dem dritten geht es in einen Raum, in dem noch etwas offen ist
  const i = RAUMFOLGE.indexOf(raum), offen = [1, 2, 3].map(k => RAUMFOLGE[(i + k) % 4]).find(r => geloest(r) < 3), ziel = level < 3 ? raum : offen, stufe = level < 3 ? level + 1 : ziel && naechstes(ziel), n = $('#weiterraetseln'); n.hidden = !ziel; if (ziel) n.textContent = ziel === raum ? `Weiter zu Level ${stufe}: ${raetselFuer(ziel, stufe).titel}` : `Nächster Raum: ${ziel}, ${THEMA[ziel]}`;
  n.onclick = () => { $('#geschafft').close(); if (ziel === raum) { app.weiter(); setTimeout(() => starte(raum, { level: stufe }), 500); } else { app.springe(ziel); setTimeout(() => starte(ziel, { level: stufe }), 1300); } }; app.malEscwahl?.(); app.zeige($('#geschafft'));
}
function frageAusgang() { if (escape.laeuft && E.stufe > 3) { app.zeige($('#ausgang')); $('#bleiben').focus(); } }
function verlasse(grund = 'Notausgang geöffnet. Der Rundgang geht normal weiter.') { if (!escape.laeuft) return; const r = E.raum; app.messplatz.schliesse(); app.wellenplatz.schliesse(); app.drehplatz.schliesse(); app.geraeteplatz.schliesse(); app.motor?.abbauen(); for (const d of document.querySelectorAll('#schloss[open], #ausgang[open]')) d.close(); schliesseAb(); const R = licht[r], g = E.gemerkt; for (const { a, soll } of g.tuch) a.soll = a.letztes = soll; R.lampen.forEach((l, i) => { l.soll = g.lampen.some(Boolean) ? g.lampen[i] : 1; }); if (E.S) { E.S.ein = true; E.S.pruefe(); } raeumeAuf(); const t = tueren.find(t => t.raeume.includes(r) && t.id.endsWith('Flur')); if (t) t.soll = 1; Ton.riegel(); erzaehle('raetselausgang'); app.melde(grund, 5000); }
// Alles, was für das Spiel aufgebaut wurde, wieder weg
function raeumeAuf() {
  if (!E) return; if (!E.vorbei) schliesseAb(); const e = E, g = e.gemerkt, r = e.raum; E = null; for (const l of e.leuchten || []) { l.setze(0); l.g.removeFromParent(); } for (const T of e.staender || []) moebel.splice(moebel.indexOf(T), 1); e.truhe?.removeFromParent(); e.platz?.weg(); for (const m of griffe) { const i = app.griffe.indexOf(m); if (i >= 0) app.griffe.splice(i, 1); } griffe.length = 0;
  if (e.v && e.vorrat.draussen) { app.messplatz.schliesse(e.v); if (e.vorrat.versuch) { e.v.timerteil = null; e.v.wegDamit(); } lehr.legeZurueck(e.vorrat); } if (e.tisch && g.tisch) setze(e.tisch, ...g.tisch);
  if (e.fertig) { if (r === 'A316' && kanal.steht) kanal.abbauen(true); kanal.stelleHer(g.kanal); }
  for (const [T, x, z, w] of g.weg || []) setze(T, x, z, w); if (g.tafel) stelleHer(g.tafel); if (g.beamer) beamer[r].an = true; strahler[r].spPlatteY.value = -1; app.beiHand(); app.impuls?.stelleWiederHer(); stelleFreiBereit(app); /* A314, sobald niemand mehr im Saal ist */ app.unruhe(800);
}

// ---------------------------------------------------------------- Einrichten
export function richteEscapeEin(a) {
  app = a; app.escape = escape; beiNotaus.push((raum, n) => { if (escape.kann(raum)) starte(raum, { notaus: n }); });
  const belegt = auskunft.belegt; auskunft.belegt = (T, ...flaeche) => (E?.truhe && E.truhe.parent === T.g) || (E?.platz && T === E.tisch) || belegt(T, ...flaeche); const sperrt = auskunft.sperrt; auskunft.sperrt = T => (E?.platz && T === E.tisch) || escape.laeuft && (T === E.tisch || (E.raum === 'A316' && T === kanal.T)) ? 'gehört zum Rätsel' : sperrt(T); auskunft.statt = T => E?.platz && T === E.tisch ? { text: 'Versuchsplatz öffnen', tun: () => app.geraeteplatz.oeffne(E.platz) } : escape.laeuft && T === E.tisch && E.v ? { text: 'Versuchsplatz öffnen', tun: () => app.messplatz.oeffne(E.v) } : null;
  document.querySelectorAll('#schloss .rad').forEach((r, i) => { const [auf, ab] = r.querySelectorAll('button'); auf.onclick = () => drehe(i, 1); ab.onclick = () => drehe(i, -1); r.addEventListener('wheel', e => { e.preventDefault(); drehe(i, e.deltaY < 0 ? 1 : -1); }, { passive: false }); }); let stelle = 0;
  $('#schloss').addEventListener('keydown', e => { if (/^\d$/.test(e.key)) { E.stellung[stelle] = +e.key; stelle = (stelle + 1) % 3; drehe(0, 0); } else if (e.key === ',' || e.key === '.') stelle = 1; else if (e.key === 'Backspace') { stelle = 0; } }); $('#schloss').addEventListener('close', () => { stelle = 0; });
  $('#auftrag header').onclick = () => { $('#auftrag').classList.toggle('klein'); app.weiter(); }; $('#schloss .auf').onclick = versuche; $('#tipp').onclick = () => { tipp(); app.weiter(); }; $('#raus').onclick = frageAusgang; $('#bleiben').onclick = () => $('#ausgang').close(); $('#wirklichraus').onclick = () => verlasse(); $('#fertiggeraten').onclick = () => $('#geschafft').close();
  addEventListener('keydown', e => { if (!escape.laeuft || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /^(SELECT|INPUT)$/.test(e.target.tagName)) return; if (e.code === 'KeyI') tipp(); else if (e.code === 'KeyN') { e.preventDefault(); frageAusgang(); } });
}

