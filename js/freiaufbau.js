// Freies Begehen: A314 ist zum Ausprobieren hergerichtet. Die Tische stehen in zwei Längsblöcken unter den
// Terminals, die Stühle gestapelt vorn an der Wand. Einige Versuche sind fertig aufgebaut, auf den leeren Tischen
// liegt ein Zettel als Einladung. „Aufräumen“ bringt den Saal in den Ausgangszustand (Reihen, Stühle an den Tischen,
// alles im Schrank), danach stellt „Versuche bereitstellen“ alles wieder hin (grundzustand.js). Führung und Escape-Room beginnen immer im Ausgangszustand.
import * as THREE from 'three';
import { moebel, heimat, stapelraeume, ordne } from './beweglich.js';
import { leinwand, texturMat } from './material.js';
import { raeumeTisch } from './versuchsaufbau.js';
import { stelleBahnFrei } from './versuchsliste.js';
import * as lehr from './lehrmittel.js';

const RAUM = 'A314', GR = Math.PI / 180, tisch = (raum, x, z) => moebel.find(T => T.raum === raum && T.plan.x === x && T.plan.z === z);
// Aus jeder Reihe [z im Plan, x im Plan des linken und rechten Tisches] werden zwei Tische hintereinander: Ort x, z des
// linken, z des rechten, Drehung. Wer davorsteht, steht immer außen am Block. Die Paare bleiben für lange Aufbauten zusammen
const L = [1.55, 2.86], R = [5.25, 6.56], BLOCK = [
  [3.1, L, 2.375, 3.45, 2.15, 90], [6.5, L, 2.375, 6.05, 4.75, 90], [4.25, L, 1.725, 4.75, 6.05, -90], [5.4, L, 1.725, 2.15, 3.45, -90],
  [1.95, R, 6.025, 4.75, 6.05, -90], [4.35, R, 6.025, 2.15, 3.45, -90], [3.15, R, 6.675, 6.05, 4.75, 90], [5.55, R, 6.675, 3.45, 2.15, 90],
  [1.95, L, .4, 5.4, 4.1, 90],                                        // unter den Terminals ist nur für acht Paare Platz, das neunte steht am Fenster
];
// Zettel: [Raum, Tisch im Plan, Ort auf dem Tisch u, v, Drehung]
const ZETTEL = [['A314', 2.86, 6.5, .1, .1, .12], ['A314', 5.25, 4.35, -.12, .08, -.1], ['A314', 6.56, 5.55, .08, .1, .16], ['A314', 1.55, 4.25, 0, .1, -.14], ['A314', 2.86, 1.95, -.1, .1, .1], ['A313', 11.73, 5.6, .2, -.12, Math.PI + .12]];
let app = null, steht = false, wartet = false, zettel = [], uhr = 0;

export const freiaufbau = {
  get bloecke() { return steht; },
  // Tische umstellen; was darauf steht, fährt mit. Ohne raum: das ganze Haus (Grundzustand)
  stelleUm(an, raum = RAUM) {
    if (steht !== an) { steht = an; an ? stapelraeume.add(RAUM) : stapelraeume.delete(RAUM); for (const [z, [a, b], x, za, zb, w] of BLOCK) [[a, za], [b, zb]].forEach(([px, zz]) => { const T = moebel.find(q => q.plan.raum === RAUM && q.plan.x === px && q.plan.z === z); if (T) T.heim = an ? [x, zz, w * GR] : null; }); }
    ordne(raum); const s = app.steuerung; if (s.raum === RAUM && !app.tour?.laeuft && !app.geraeteplatz?.offen && !app.messplatz?.offen) s.befreie(); zeigeZettel(); app.beiHand?.(); app.unruhe(1500);
  },
  // Beim Betreten ist alles vorbereitet. gleich: auch dann, wenn jemand im Saal steht; sonst warten, bis er draußen ist
  bereit(gleich = false) { if (steht || gleich) { wartet = false; if (!steht) this.stelleUm(true); baueStationen(); } else wartet = true; },
  // Versuche, die hier jemand vorfindet oder aufgebaut hat, kommen in den Schrank, die Tische in Reihen
  ausgang() { wartet = false; raeumeSaal(); this.stelleUm(false); },
  schritt(dt) {
    if ((uhr -= dt) > 0) return; uhr = .4; const frei = !app.tour?.laeuft && !app.escape?.laeuft; zeigeZettel(frei);
    if (wartet && frei && app.steuerung.raum !== RAUM && !lehr.draussen().some(t => t.raum === RAUM)) this.bereit(true);
  },
};
function raeumeSaal() {
  for (const p of ['messplatz', 'geraeteplatz']) if (app[p]?.offen) app[p].schliesse();
  for (const v of app.aufbauten) if (v.t.draussen && v.t.raum === RAUM) v.abbauen(); if (app.motor?.raum === RAUM) app.motor.abbauen();
  for (const t of [...lehr.draussen()]) if (t.raum === RAUM && t !== lehr.hand) { if (t.versuch) { t.versuch.timerteil = null; t.versuch.wegDamit(); } lehr.legeZurueck(t); }
}
// ---------------------------------------------------------------- Die fertigen Versuche
const leer = T => T && !T.oben.length && !lehr.teile.some(t => t.draussen && t.ort?.rt === T), fertig = V => { V.vonAnfang = true; app.beiHand?.(); };
const auf = (T, g = T.w) => ({ raum: T.raum, x: T.x, z: T.z, y: T.y + T.flaechen[0].h1 + .002, g, rt: T });
async function baueStationen() {
  const da = V => V && !V.t.draussen, tue = async f => { if (app.tour?.laeuft || app.escape?.laeuft || !steht) return; try { await f(); } catch (e) { console.error(e); } };
  await tue(async () => { const O = app.optik, T = tisch(RAUM, 6.56, 1.95); if (!da(O) || !leer(T)) return; O.beginne(); O.wechsle('oe5-1'); await O.stelleAn(T, 0, () => { O.verbinde(.6); fertig(O); }); });
  await tue(async () => { const P = app.handypendel, T = tisch(RAUM, 5.25, 1.95); if (!da(P) || !leer(T)) return; P.beginne(); await P.stelleAuf(auf(T), 0, () => fertig(P)); });
  await tue(async () => { const E = app.elektrik, T = tisch(RAUM, 6.56, 3.15); if (!da(E) || !leer(T)) return; E.beginne(); E.wechsle('eb1-7'); await E.stelleAn(T, 0, () => { E.verbinde(.6); fertig(E); }); if (E.koffer) E.koffer.anfang = E.koffer.ort; });
  await tue(async () => { const N = app.newtonwiege, T = tisch(RAUM, 1.55, 6.5); if (!da(N) || !leer(T)) return; N.beginne(); await N.stelleAuf(auf(T), 0, () => fertig(N)); });
  await tue(async () => { const v = await stelleBahnFrei({ neigung: 1, bild: 's-t2', wege: [.2, .5] }); if (v) v.t.anfang = v.t.ort; });
  for (const n of ['wasserrakete', 'flaschenzugpult']) await tue(async () => { const V = app[n], O = V?.ort; if (!da(V) || V.ort.nachbarn.some(k => app[k]?.t.draussen)) return; V.beginne(); await V.stelleAuf({ raum: O.raum, x: O.x, y: .002, z: O.z, g: O.g }, 0, () => fertig(V)); });
  app.beiHand?.(); app.unruhe(1500);
}
// ---------------------------------------------------------------- Zettel auf den leeren Tischen
function male(g, b, h) {
  g.fillStyle = '#fdfbf3'; g.fillRect(0, 0, b, h); g.fillStyle = '#1f3f7a'; g.textAlign = 'center'; g.textBaseline = 'middle'; const z = (t, y, px, dick = 600) => { g.font = `${dick} ${px}px "Comic Neue", "Segoe Print", "Comic Sans MS", cursive, sans-serif`; g.fillText(t, b / 2, y); };
  z('Hier ist Platz für dich!', 88, 60, 700); g.strokeStyle = '#d2452f'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(150, 132); g.bezierCurveTo(330, 118, 560, 146, b - 150, 128); g.stroke();
  g.fillStyle = '#26282c'; z('Nimm einen Versuch', 214, 66); z('aus dem Schrank', 296, 66); z('und experimentiere hier.', 378, 66);
}
export function richteFreiaufbauEin(a) {
  app = a; app.freiaufbau = freiaufbau; const bild = leinwand(840, 480, male), geo = new THREE.PlaneGeometry(.297, .17).rotateX(-Math.PI / 2), klebeband = leinwand(8, 8, (g, b, h) => { g.fillStyle = '#eee3b8'; g.fillRect(0, 0, b, h); });
  zettel = ZETTEL.map(([raum, x, z, u, v, w]) => {
    const T = tisch(raum, x, z); if (!T) return null; const g = new THREE.Group(); g.position.set(u, T.flaechen[0].h1 + .0012, v); g.rotation.y = w; g.add(new THREE.Mesh(geo, texturMat(bild, raum, { roughness: .9 })));
    for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(.045, .016).rotateX(-Math.PI / 2), texturMat(klebeband, raum, { transparent: true, opacity: .8 })); k.position.set(s * .142, .0006, -.08); k.rotation.y = s * -.75; g.add(k); } T.g.add(g); return { g, T, raum };
  }).filter(Boolean); zeigeZettel();
}
function zeigeZettel(frei = true) { for (const q of zettel) { const an = frei && (q.raum !== RAUM || steht) && !q.T.oben.length && !lehr.teile.some(t => t.draussen && t.ort?.rt === q.T); if (q.g.visible !== an) { q.g.visible = an; app.unruhe(600); } } }
