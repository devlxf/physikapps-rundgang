// Start und Bildschleife.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { ladeLicht, warten, setzeAnisotropie } from './material.js';
import { baueGebaeude, tueren, tuerenLicht, aufzug, gruppen } from './bau.js';
import { baueMoebel } from './moebel.js';
import { baueNischen } from './feuerloescher.js';
import { baueSchraenke, ladeSchrankdaten, schraenkeSchritt, schraenke, schalte, einstellung, belichteSchraenke } from './schrank.js';
import { ladeLehrmittel, richteEin, deute, lehrmittelSchritt, belichteTeile } from './lehrmittel.js';
import { baueMoebelstuecke, moebel, moebelSchritt, schiebt, loslassen } from './beweglich.js';
import { bauePulte, pultSchritt } from './pult.js';
import { baueLicht, lichtSchritt, beiLicht, raeume as lichtraeume } from './licht.js';
import { baueTerminals, terminalSchritt, saele } from './terminals.js';
import { richteVersucheEin, versuchSchritt, belichteVersuche, loslassen as lasslos, haken as versuchshaken } from './versuch.js';
import { platz, richtePlatzEin, verbinde } from './messplatz.js';
import { baueTafeln, richteTafelEin, tafelSchritt, tafelGriff, tafelLos, tafelplatz } from './tafel.js';
import { baueBeamer, beamer, beamerSchritt } from './beamer.js';
import { baueTafelbilder, kreideSchritt } from './tafelbild.js';
import { baueWellenkanal, kanalSchritt } from './wellenkanal.js';
import { baueDrehscheibe, drehscheibeSchritt } from './drehscheibe.js';
import { baueVakuum, vakuumSchritt } from './vakuum.js';
import { baueRoehre, roehreSchritt } from './roehre.js';
import { baueMotor, motorSchritt } from './motor.js';
import { baueKondensator, kondensatorSchritt } from './kondensator.js';
import { baueFadenstrahl, fadenstrahlSchritt } from './fadenstrahl.js';
import { baueHallwachs, hallwachsSchritt } from './hallwachs.js';
import { wellenplatz, richteWellenplatzEin } from './wellenplatz.js';
import { drehplatz, richteDrehplatzEin } from './drehplatz.js';
import { geraeteplatz, richteGeraeteplatzEin } from './geraeteplatz.js';
import { richteEscapeEin, escapeSchritt } from './escape.js';
import { tour, tourSchritt, richteTourEin } from './tour.js';
import { influenzSchritt, richteInfluenzEin } from './influenz.js';
import { nimmSondenAuf } from './sonden.js';
import { baueDraussen, zeigeDraussen, teile } from './draussen.js';
import { baueSchulansicht, blickVonAussen, verlasseAussen } from './schulansicht.js';
import { bodenspiegel, spiegelGroesse, zeichneSpiegel } from './spiegel.js';
import { Steuerung, durchgang, begehbar, AUGE } from './steuerung.js';
import { baueOberflaeche, losKnopf } from './ui.js';

const flaeche = document.getElementById('bild'), grob = matchMedia('(pointer: coarse)').matches;
const welt = new THREE.Scene(); welt.userData.welt = true; const TAG = new THREE.Color('#e4eaee'), NACHT = new THREE.Color(0); welt.background = TAG;
const kamera = new THREE.PerspectiveCamera(68, 1, .06, 400), steuerung = new Steuerung(flaeche, kamera);
let renderer, ui, unruhigBis = 0, laeuft = false, moebelneu = false; const griffe = [];
if (grob) Object.assign(einstellung, { fotoKante: 1280, merken: 8 });

const app = {
  flaeche, steuerung, welt, kamera, schraenke, tueren, aufzug, gruppen, schalte, mehrFotos: {}, bilder: 0, begehbar, griffe, moebel, lichtraeume, saele, beamer,
  unruhe(ms = 400) { unruhigBis = Math.max(unruhigBis, performance.now() + ms); },
  springe(n) { if (app.escape?.laeuft || app.tour?.laeuft) return; const [x, z, g] = RAEUME[n].start; steuerung.setze(x, z, g); app.unruhe(1500); },
  vor(s, auf = 1) { // vor einen Schrank stellen
    const w = { S: 0, N: Math.PI, O: Math.PI / 2, W: -Math.PI / 2 }[s.plan.blick], nx = Math.sin(w), nz = Math.cos(w); let ort = null;
    for (let d = 1.55; d > .5 && !ort; d -= .1) for (const q of [0, .2, -.2, .4, -.4]) { const x = s.mitte.x + nx * d + nz * q, z = s.mitte.z + nz * d - nx * q; if (begehbar(x, z)) { ort = [x, z]; break; } }
    if (ort) { const dx = s.mitte.x - ort[0], dz = s.mitte.z - ort[1]; steuerung.setze(...ort, Math.atan2(-dx, -dz), Math.atan2(s.mitte.y - AUGE - (auf && s.plan.y > 1.9 ? .75 : 0), Math.hypot(dx, dz)) * (s.mitte.y < .9 ? 1 : .7)); } if (auf) schalte(s, 1); app.unruhe(1500);
  },
  traege() { traege = 0; schonzeit = performance.now() + 2500; }, // nach Pausen erst einmal nicht messen
  zielAt, setzeGuete(g) { guete = g; ratio = g === 'spar' ? .75 : Math.min(devicePixelRatio || 1, g === 'hoch' ? 2 : 1.5); traege = flott = gesenkt = 0; groesse(); bodenspiegel.an.value = app.gebaut && !grob && g !== 'spar' ? 1 : 0; },
};
window.rundgang = app;

let guete = 'auto', ratio = 1, traege = 0, flott = 0, schonzeit = 0, gesenkt = 0;
function groesse() {
  if (!renderer) return; renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight;
  kamera.fov = kamera.aspect >= 1 ? 66 : Math.min(84, 2 * Math.atan(Math.tan(33 * Math.PI / 180) / Math.sqrt(kamera.aspect)) * 180 / Math.PI); kamera.updateProjectionMatrix(); if (!grob && guete !== 'spar') spiegelGroesse(innerWidth * ratio, innerHeight * ratio); app.unruhe();
}
addEventListener('resize', groesse);

// ---------------------------------------------------------------- Was wird angesehen?
const strahl = new THREE.Raycaster(), punkt = new THREE.Vector2();
function zielAt(px, py) {
  if (schiebt) return loslassen; if (tafelGriff()) return tafelLos; if (!platz.offen && platz.greifend()) return lasslos;
  punkt.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); strahl.setFromCamera(punkt, kamera); strahl.far = 3.4; const raum = steuerung.raum || 'FLUR';
  const da = griffe.filter(g => g.userData.aktion.raeume.includes(raum)), t = strahl.intersectObjects(da, false)[0];
  return deute(strahl, t && t.distance <= t.object.userData.aktion.reichweite ? t : null);
}

// ---------------------------------------------------------------- Nur sichtbare Räume zeichnen
const OFFEN = [['FLUR', 'GANGS'], ['FLUR', 'GANGO'], ['FLUR', 'TREPPE'], ['GANGO', 'TREPPE'], ['GANGS', 'WC']];
function sichtbarkeit(raum) {
  if (!laeuft) { for (const n in gruppen) gruppen[n].visible = false; zeigeDraussen(null); welt.background = TAG; return false; } // Startbild
  if (!raum) raum = 'FLUR'; const sicht = new Set([raum]), offen = [raum]; if (raum === 'TREPPE' || raum === 'GANGO') { sicht.add('A313'); offen.push('A313'); } // über den Lichthof hinweg durch die Fenster der Sammlung
  const kanten = [...OFFEN, ...tueren.filter(t => t.offen > 0 || t.soll).map(t => t.raeume)];
  while (offen.length) { const r = offen.pop(); for (const [a, b] of kanten) for (const [p, q] of [[a, b], [b, a]]) if (p === r && !sicht.has(q)) { sicht.add(q); offen.push(q); } }
  if (raum === 'A313') sicht.add('TREPPE'); for (const n in gruppen) gruppen[n].visible = sicht.has(n); zeigeDraussen(raum, sicht);
  // Alle Fenster verdeckt? Dann darf der helle Himmel nicht durch Türfugen und unter den Wänden durchscheinen
  const zu = [...sicht].every(n => n === 'TREPPE' && !sicht.has('FLUR') || app.lichtraeume[n]?.lamellen.every(l => l.ist > .9)); welt.background = zu ? NACHT : TAG; return zu;
}

let zuletzt = 0, letztes = 0; const lage = new THREE.Matrix4();
function schleife(t) {
  requestAnimationFrame(schleife); const dt = Math.max(0, Math.min(.25, (t - zuletzt) / 1000)), roh = t - zuletzt; zuletzt = t; let bewegt = false;
  if (laeuft) { if (tourSchritt(dt)) bewegt = true; steuerung.schritt(Math.min(dt, .1)); platz.kamera(dt); platz.folge(); wellenplatz.kamera(dt); drehplatz.kamera(dt); geraeteplatz.kamera(dt); tafelplatz.kamera(dt); } else if (blickVonAussen(kamera, t)) bewegt = true; if (tafelSchritt(dt)) bewegt = true; if (versuchSchritt(dt)) bewegt = true;
  for (const u of tueren) if (!u.soll && !u.sperre && u.offen > .3 && durchgang(u, steuerung.x, steuerung.z)) u.soll = 1; // niemanden einklemmen
  for (const u of tueren) if (u.offen !== u.soll) { u.offen += Math.sign(u.soll - u.offen) * Math.min(dt / (u.eile || .9), Math.abs(u.soll - u.offen)); const e = u.offen * u.offen * (3 - 2 * u.offen); u.blatt.rotation.y = u.zu + (u.auf - u.zu) * e; bewegt = true; }
  if (aufzug.offen !== aufzug.soll) { aufzug.offen += Math.sign(aufzug.soll - aufzug.offen) * Math.min(dt / 1.6, Math.abs(aufzug.soll - aufzug.offen)); for (const [g, w] of aufzug.fluegel) g.position.x = w * aufzug.offen; bewegt = true; }
  // vor einem geöffneten Oberschrank: Trittleiter
  const oben = schraenke.some(s => s.soll && s.plan.y > 1.9 && s.plan.raum === steuerung.raum && Math.hypot(s.mitte.x - steuerung.x, s.mitte.z - steuerung.z) < 1.9); steuerung.stufe = oben ? .75 : 0; if (Math.abs(steuerung.auge - AUGE - steuerung.stufe) > .002) bewegt = true;
  if (escapeSchritt(dt)) bewegt = true; if (influenzSchritt(dt)) bewegt = true; if (lichtSchritt(dt, app)) bewegt = true; if (terminalSchritt(dt)) bewegt = true; if (beamerSchritt(dt)) bewegt = true; if (kreideSchritt(dt)) bewegt = true; if (kanalSchritt(dt)) bewegt = true; if (drehscheibeSchritt(dt)) bewegt = true; if (vakuumSchritt(dt)) bewegt = true; if (roehreSchritt(dt)) bewegt = true; if (motorSchritt(dt)) bewegt = true; if (kondensatorSchritt(dt)) bewegt = true; if (fadenstrahlSchritt(dt)) bewegt = true; if (hallwachsSchritt(dt)) bewegt = true; wellenplatz.schritt(); drehplatz.schritt(dt); geraeteplatz.schritt(); if (moebelSchritt(Math.min(dt, .1))) bewegt = moebelneu = true; else if (moebelneu && !schiebt) { moebelneu = false; app.beiHand?.(); } if (schiebt) moebelneu = true; if (pultSchritt(dt)) bewegt = true;
  const raum = steuerung.raum; if (schraenkeSchritt(dt, kamera.position, raum)) bewegt = true; kamera.updateMatrixWorld(); if (lehrmittelSchritt(dt)) bewegt = true;
  if (bewegt || !lage.equals(kamera.matrixWorld)) { lage.copy(kamera.matrixWorld); app.unruhe(150); }
  if (t < unruhigBis || t - letztes > 1000) {
    letztes = t; const zu = sichtbarkeit(raum); tuerenLicht(raum); if (laeuft) ui.schritt(); if (laeuft && bodenspiegel.an.value) zeichneSpiegel(renderer, welt, kamera, app.pano, zu); renderer.render(welt, kamera); app.bilder++;
    // zu langsam? Dann die Auflösung etwas senken
    if (guete === 'auto' && laeuft && !steuerung.pause && t > schonzeit && roh < 150 && document.hasFocus()) { traege = traege * .985 + (roh > 27 ? .015 : 0); // sehr lange Pausen bedeuten: Fenster verdeckt, nicht Rechner zu langsam
      if (traege > .6 && ratio > .7) { if (ratio < 1) bodenspiegel.an.value = 0; ratio *= .85; traege = flott = 0; gesenkt++; groesse(); }
      // Läuft es danach lange flüssig, war es nur ein Durchhänger: eine Stufe zurück, aber nicht endlos hin und her
      flott = traege < .02 ? flott + roh : 0; if (gesenkt > 0 && gesenkt < 4 && flott > 12000) { ratio = Math.min(Math.min(devicePixelRatio || 1, 1.5), ratio / .85); if (ratio >= .99 && !grob) bodenspiegel.an.value = 1; flott = 0; gesenkt = gesenkt < 2 ? 2 : gesenkt + 1; groesse(); } }
  }
}

// Adressen wie …/#/a314 (Raum) oder …/#/a314/4 (vor den geöffneten Schrank 4)
function ausAdresse() {
  const [raum, nr] = location.hash.replace(/^#\/?/, '').toUpperCase().split(/[/#]/); if (!RAEUME[raum]?.start) return false; app.springe(raum);
  const s = nr && schraenke.find(s => s.plan.raum === raum && (s.id === nr || s.id === `${raum}-${nr}`)); if (s) app.vor(s); return true;
}
async function start() {
  try { renderer = new THREE.WebGLRenderer({ canvas: flaeche, antialias: true, powerPreference: 'high-performance' }); } catch { ui.fehler('Dieser Browser kann leider keine 3D-Grafik (WebGL) anzeigen.'); return; }
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .86; setzeAnisotropie(Math.min(8, renderer.capabilities.getMaxAnisotropy())); groesse(); app.renderer = renderer;
  flaeche.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  ui.laden(.05); [, , app.mehrFotos] = await Promise.all([ladeLicht(), ladeSchrankdaten(), fetch('daten/fotos.json').then(r => r.json()), ladeLehrmittel()]);
  ui.laden(.15, 'Wände, Türen und Möbel …'); await new Promise(ok => setTimeout(ok)); baueGebaeude(welt); baueDraussen(welt); baueSchulansicht(teile.schule); baueNischen(welt); baueMoebel(welt); baueLicht(welt); baueMoebelstuecke(app); bauePulte(welt); baueTerminals(welt); baueTafeln(welt); baueBeamer(welt); baueTafelbilder(); beiLicht.push(belichteSchraenke, belichteTeile, belichteVersuche); baueSchraenke(welt); baueWellenkanal(app); baueDrehscheibe(app); baueVakuum(app); baueRoehre(app); richteEin(app); baueMotor(app); baueKondensator(app); baueFadenstrahl(app); baueHallwachs(app); richteVersucheEin(app); richteTafelEin(app); versuchshaken.neu = verbinde; richtePlatzEin(app); richteWellenplatzEin(app); richteDrehplatzEin(app); richteGeraeteplatzEin(app); richteEscapeEin(app); richteInfluenzEin(app); richteTourEin(app);
  welt.traverse(o => { if (o.userData.aktion) griffe.push(o); });
  let fertig = 0; for (const p of warten) p.then(() => ui.laden(.2 + .5 * ++fertig / warten.length, 'Oberflächen werden geladen …')); await Promise.all(warten);
  await nimmSondenAuf(renderer, welt, t => ui.laden(.7 + .3 * t, 'Licht und Spiegelungen …'));
  app.pano = welt.getObjectByName('Panorama').material; app.gebaut = true; app.setzeGuete(guete);
if (!ausAdresse()) app.springe('FLUR'); addEventListener('hashchange', ausAdresse); ui.bereit(); requestAnimationFrame(schleife);
  const los = () => { if (laeuft) return; ui.los(); laeuft = true; verlasseAussen(kamera, .06, 400); groesse(); app.traege(); app.weiter(); app.unruhe(1000); }; losKnopf().onclick = los; const fuehre = () => { los(); tour.starte(); }; document.querySelector('#tourstart').onclick = fuehre; if (/^#\/?tour$/i.test(location.hash)) fuehre();
  for (const b of document.querySelectorAll('#escwahl button')) b.onclick = () => { app.springe(b.value); los(); setTimeout(() => app.escape.starte(b.value), 1800); };
}
ui = baueOberflaeche(app); start().catch(f => { console.error(f); ui.fehler('Beim Aufbau ist etwas schiefgegangen: ' + f.message); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
