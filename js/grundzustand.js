// Ausgangszustand: Alles steht so da wie am Morgen vor der ersten Stunde. Kein Schrank ist offen,
// kein Versuch aufgebaut, jedes Lehrmittel liegt an seinem Platz. So beginnt die Führung, egal,
// was vorher ausprobiert wurde. Nur was jemand an die Tafel geschrieben hat, bleibt stehen.
import { ZWISCHENTUEREN } from './begruessung.js';
import { schraenke } from './schrank.js';
import { tueren, aufzug } from './bau.js';
import { raeume as licht } from './licht.js';
import { saele, alleNotaus } from './terminals.js';
import { beamer } from './beamer.js';
import { tafeln } from './tafel.js';
import { pulte } from './pult.js';
import { lass, ordne } from './beweglich.js';
import { kanal } from './wellenkanal.js';
import * as lehr from './lehrmittel.js';
import { ruhe } from './leerlauf.js';

const PLAETZE = ['messplatz', 'wellenplatz', 'drehplatz', 'geraeteplatz', 'tafelplatz'];
export function schliessePlaetze(app) { for (const p of PLAETZE) if (app[p]?.offen) app[p].schliesse(); for (const d of document.querySelectorAll('dialog[open]')) d.close(); }

export function stelleGrundzustand(app) {
  lass(); lehr.beendeAnsicht(); if (kanal.fahrt) kanal.flug(9); schliessePlaetze(app); app.begruessung?.beende(); app.escape?.raeumeAuf(); app.tour?.raeumeAuf();
  // Versuche abbauen, Lehrmittel in die Schränke
  app.motor?.abbauen(); app.kondensator?.abbauen(); for (const v of app.aufbauten) v.abbauen(); kanal.abbauen(true); lehr.alleZurueck();
  app.aufgeraeumt = false; for (const V of app.rollplaetze || []) { V.raeumeAuf(); V.stelleHin(true); } app.drehscheibe?.stelleHer({ U: 4, an: false }); app.drehscheibe?.stelleHin(true); app.freiaufbau.stelleUm(false, null); // Tische in Reihen, alle Möbel an ihren Platz
  // Leitern an den Haken, Schränke, Türen, Fenster und Hähne zu
  for (const L of app.leitern || []) { L.s = L.platz = L.fahrt = L.mensch = null; L.drauf = false; L.lege(L.haken); }
  for (const s of schraenke) { s.soll = s.offen = 0; s.wartet = null; for (const b of s.blaetter) b.g.rotation.y = 0; }
  for (const t of tueren) { t.soll = t.offen = 0; t.blatt.rotation.y = t.zu; } aufzug.soll = aufzug.offen = 0; for (const [g] of aufzug.fluegel) g.position.x = 0;
  for (const f of app.fenster || []) f.zu(); for (const h of app.haehne || []) h.an = false; app.container?.zu(); for (const G of app.garderoben || []) G.leere(true);
  // Strom an, Beamer aus, Licht an, Lamellen und Rollos oben
  for (const k of alleNotaus('A313')) if (k.an) k.setze(false);
  for (const n in saele) {
    const S = saele[n]; for (const k of S.notaus) if (k.an) k.setze(false); if (S.netzgeraet.an) S.netzgeraet.schliesseAn(); for (const q of S.terminals) for (const k of ['birne', 'stecker']) if (q[k]) { q[k].removeFromParent(); q[k] = null; }
    for (const a of S.antriebe) springe(a); S.ein = true; S.pruefe();
  }
  for (const n in beamer) beamer[n].an = false;
  for (const n in licht) { const R = licht[n]; for (const l of R.lampen) l.soll = 1; for (const a of [...R.lamellen, R.rollo]) if (a) springe(a); R.offen = true; }
  // Tafeln und Pulte auf ihre gewohnte Höhe
  for (const T of tafeln) for (const B of T.blaetter) if (!B.fest) B.ziel = B.heim; app.tafelfolge?.setzeZurueck(); for (const n in pulte) { const P = pulte[n]; P.ist = P.soll = 0; P.stelle(); }
  app.beiHand?.(); app.unruhe(2500);
}
// Knopf „Aufräumen“: Alles, was irgendwo aufgebaut ist oder herumsteht, kommt in seinen Schrank, auch was schon beim Betreten da war.
// A314 steht danach wieder in Reihen, die Rolltische in A313 sind leer. Türen, Licht und Tafeln bleiben, wie sie sind.
export function raeumeAlles(app) {
  app.aufgeraeumt = true; app.escape?.raeumeAuf(); app.tour?.raeumeAuf(); if (kanal.fahrt) kanal.flug(9); schliessePlaetze(app);
  app.motor?.abbauen(); app.kondensator?.abbauen(); for (const v of app.aufbauten) v.abbauen(); if (kanal.steht) kanal.abbauen(); app.drehscheibe?.stelleHin(false);
  lehr.alleZurueck(); for (const V of app.rollplaetze || []) V.stelleHin(false); app.freiaufbau.ausgang(); ordne(); app.beiHand?.();
}
// und wieder zurück: A314 in Längsblöcken, die vorbereiteten Versuche stehen wie am Anfang da
export function stelleVersucheBereit(app) { app.aufgeraeumt = false; app.freiaufbau.ausgang(); for (const V of app.rollplaetze || []) V.stelleHin(true); stelleFreiBereit(app, true); }

// Beim freien Begehen ist A314 zum Ausprobieren hergerichtet (freiaufbau.js), und am Fenstertisch in A313 wartet schon ein Versuch:
// der Leiterrahmen im Magnetfeld. Für die Führung ist der Tisch leer. gleich: auch A314 sofort, obwohl jemand darin steht
export async function stelleFreiBereit(app, gleich = false) {
  if (app.aufgeraeumt || app.tour?.laeuft || app.escape?.laeuft) return; for (const t of tueren) if (ZWISCHENTUEREN.includes(t.id) && !t.sperre) t.soll = 1; const a = app.freiaufbau.bereit(gleich), b = app.freiaufbau.physiksaal(); if (app.drehscheibe?.da && !app.drehplatz.offen && app.steuerung.raum !== app.drehscheibe.T.raum) app.drehscheibe.stelleHin(false);
  await Promise.all([a, b, stelleRahmenBereit(app)]); // einer nach dem anderen, immer wenn gerade Zeit ist (leerlauf.js)
}
async function stelleRahmenBereit(app) {
  await ruhe(); if (app.aufgeraeumt || app.tour?.laeuft || app.escape?.laeuft) return; const V = app.stromwaage, T = V.stamm; if (!T || V.t.draussen || lehr.teile.some(t => t.draussen && t.ort?.rt === T)) return;
  V.beginne(); V.vonAnfang = true; app.tafelfolge?.zeige('stromwaage', T.raum, V); await V.stelleAuf({ raum: T.raum, x: T.x, z: T.z, y: T.y + T.flaechen[0].h1 + .002, g: T.w + Math.PI, rt: T }, 0, () => { V.verbinde(.5); app.beiHand?.(); }).catch(console.error);
}
// Antrieb sofort in die Ausgangslage, ohne Fahrt
function springe(a) { a.ist = a.soll = a.letztes = 0; a.eile = 0; a.stelle?.(); }
