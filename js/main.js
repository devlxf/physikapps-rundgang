import { helligkeit } from './tageszeit.js';
// Start und Bildschleife.
import * as THREE from 'three';
import { RAEUME, raumBei } from './plan.js';
import { ladeLicht, warten, setzeAnisotropie, zuerstLaden, nachzuegler } from './material.js';
import { spaeter } from './leerlauf.js';
import { baueGebaeude, tueren, tuerenLicht, aufzug, gruppen } from './bau.js';
import { baueMoebel } from './moebel.js';
import { baueNischen } from './feuerloescher.js';
import { baueSchraenke, ladeSchrankdaten, schraenkeSchritt, schraenke, schalte, einstellung, belichteSchraenke } from './schrank.js';
import { ladeLehrmittel, richteEin, deute, lehrmittelSchritt, belichteTeile, teile as lehrteile, unterlagen } from './lehrmittel.js';
import { baueMoebelstuecke, moebel, moebelSchritt, schiebt, loslassen } from './beweglich.js';
import { bauePulte, pultSchritt } from './pult.js';
import { setzeTageslicht, stelleLicht, baueLicht, lichtSchritt, beiLicht, raeume as lichtraeume } from './licht.js';
import { baueTerminals, terminalSchritt, saele } from './terminals.js';
import { richteVersucheEin, versuchSchritt, belichteVersuche, loslassen as lasslos, haken as versuchshaken } from './versuch.js';
import { platz, richtePlatzEin, verbinde } from './messplatz.js';
import { baueTafeln, richteTafelEin, tafelSchritt, tafelGriff, tafelLos, tafelplatz } from './tafel.js';
import { schalteMonitoreEin } from './schulbild.js';
import { baueBeamer, beamer, beamerSchritt } from './beamer.js';
import { baueTafelbilder, kreideSchritt } from './tafelbild.js';
import { vorBild, nachBild } from './wucht.js';
import { richteTafelfolgeEin, schritt as tafelfolgeSchritt } from './tafelfolge.js';
import { baueWellenkanal, kanalSchritt } from './wellenkanal.js';
import { baueDrehscheibe, drehscheibeSchritt } from './drehscheibe.js';
import { baueVakuum, vakuumSchritt } from './vakuum.js';
import { baueRoehre, roehreSchritt } from './roehre.js';
import { baueMotor, motorSchritt } from './motor.js';
import { baueKondensator, kondensatorSchritt } from './kondensator.js';
import { baueFadenstrahl, fadenstrahlSchritt } from './fadenstrahl.js';
import { baueHallwachs, hallwachsSchritt } from './hallwachs.js';
import { baueEschke, eschkeSchritt } from './eschke.js';
import { baueMillikan, millikanSchritt } from './millikan.js';
import { baueWandteile } from './wand.js';
import { FranckHertz } from './franckhertz.js';
import { LEDVersuch } from './ledversuch.js';
import { Ladungsmessung } from './ladungsmessung.js';
import './sammlung.js';
import './formelhefte.js';
import { Prandtl } from './prandtl.js';
import { stelleBecherAuf } from './arbeitsplatz.js';
import { Kraefteplatz } from './kraefteplatz.js';
import { stelleBahnAuf } from './luftkissenbahn.js';
import { Impulsversuch } from './impulsversuch.js';
import { Brachistochrone } from './brachistochrone.js';
import { Tesla } from './teslaversuch.js';
import { Schwingkreis } from './schwingkreis.js';
import { Bandversuch } from './bandgenerator.js';
import { baueWimshurst } from './wimshurst.js';
import { baueCoulomb, coulombSchritt } from './coulomb.js';
import { fellSchritt } from './reibzeug.js';
import { wellenplatz, richteWellenplatzEin } from './wellenplatz.js';
import { drehplatz, richteDrehplatzEin } from './drehplatz.js';
import { geraeteplatz, richteGeraeteplatzEin } from './geraeteplatz.js';
import { richteEscapeEin, escapeSchritt, RAUMFOLGE, THEMA, geloest, naechstes, raetselFuer } from './escape.js';
import { tour, tourSchritt, richteTourEin } from './tour.js';
import { einrichten } from './einrichten.js';
import { gehSchritt, richteTippenEin } from './tippen.js';
import { griffDa, saalSchritt, ruht } from './saalleer.js';
import { richteWegstellenEin } from './wegstellen.js';
import { richteLoopingbahnenEin } from './loopingbahnen.js';
import { richteSchrankdachEin } from './schrankdach.js';
import { freiaufbau, richteFreiaufbauEin } from './freiaufbau.js';
import { influenzSchritt, richteInfluenzEin } from './influenz.js';
import { nimmSondenAuf, uebersetze } from './sonden.js';
import { setzeAussicht, baueDraussen, zeigeDraussen, teile } from './draussen.js';
import { baueSchulansicht, blickVonAussen, verlasseAussen } from './schulansicht.js';
import { richteBegruessungEin } from './begruessung.js';
import { felder, engeEin, ohneSchrankinhalt, abGroesse, kleinteile } from './sichtfeld.js';
import { bodenspiegel, spiegelGroesse, zeichneSpiegel } from './spiegel.js';
import { Steuerung, durchgang, begehbar, AUGE } from './steuerung.js';
import { baueOberflaeche, losKnopf } from './ui.js';
import { Kletterseil } from './kletterseil.js';
import { Wasserwurf } from './wasserwurf.js';
import { Riesenpendel } from './riesenpendel.js';
import { Wurfversuch } from './wurfversuch.js';
import { Hubschrauber } from './hubschrauber.js';
import { Fallrad } from './fallrad.js';
import { Segnerrad } from './segnerrad.js';
import { Wasserrakete } from './wasserrakete.js';
import { Hanlage } from './hanlage.js';
import { Induktion } from './induktion.js';
import { Feldspulen } from './feldspulen.js';
import { Elektrikplatz } from './elektrikplatz.js';
import { Optikplatz } from './optikplatz.js';
import { Stromwaage } from './stromwaage.js';
import { Luftkissentisch } from './luftkissentisch.js';
import { Dampfmaschine } from './dampfmaschine.js';
import { Springkugel } from './springkugel.js';
import { richteErsteHilfeEin } from './erstehilfe.js';
import { richteWasserEin } from './wasserhahn.js';
import { richteGashaehneEin } from './gashahn.js';
import { loescherEinrichten } from './brandschutz.js';
import { nuklidkarte } from './nuklidkarte.js';
import { richteAlarmkartenEin } from './alarmkarte.js';
import { richteLeiternEin, aufLeiter } from './leiter.js';
import { richteFensterEin } from './fensterfluegel.js';
import { richteGewichteEin } from './gewichte.js';
import { richteRegalstueckeEin } from './regalstuecke.js';
import { richteFachinhaltEin } from './fachinhalt.js';
import { richteRechnerEin } from './taschenrechner.js';
import { richteZahlenschlossEin } from './zahlenschloss.js';
import { zeigeRahmen } from './fachkoerper.js';
import { Cavendish } from './cavendish.js';
import { Kugelwagen } from './kugelwagen.js';
import { Gartenbahn } from './gartenbahn.js';
import { Radmotor } from './radmotor.js';
import { Riesenrad } from './riesenrad.js';
import { Dardabahn } from './dardabahn.js';
import { Weissebahn } from './weissebahn.js';
import { Vektormodell } from './vektormodell.js';
import { Newtonwiege } from './newtonwiege.js';
import { Atwood } from './atwood.js';
import { Energiependel } from './energiependel.js';
import { Elektronenbeugung } from './elektronenbeugung.js';
import { Funkenzaehler } from './funkenzaehler.js';
import { Kugelwurf } from './kugelwurf.js';
import { Bolzenwurf } from './bolzenwurf.js';
import { Pohlrad } from './pohlrad.js';
import { Luftsaeule } from './luftsaeule.js';
import { Stimmgabeln } from './stimmgabeln.js';
import { Loopingversuch } from './loopingversuch.js';
import { Resonanzmodell } from './resonanzmodell.js';
import { Federerreger } from './federerreger.js';
import { Pendelstange } from './pendelstange.js';
import { Messmikrofon } from './messmikrofon.js';
import { Gummipfeil } from './gummipfeil.js';
import { Affenschuss } from './affenschuss.js';
import { Bohrmaschine } from './bohrmaschine.js';
import { URohr } from './urohr.js';
import { Magnetrollen } from './magnetrollen.js';
import { Kundt } from './kundt.js';
import { Wellenmaschine } from './wellenmaschine.js';
import { Federwellen } from './federwellen.js';
import { Seilwellen } from './seilwellen.js';
import { Drahtwellen, Wellenkette } from './wellenmodelle.js';
import { Wellenkoffer } from './wellenkoffer.js';
import { Laserbank, Linsenbank, Pohllicht } from './lichtbank.js';
import { Wasserplatz, Blitzfach, Linsenfach, Spiegelfach, Prismenfach, Farbfach, Grossprisma } from './lichtversuche.js';
import { Koppelplatz, Schalllabor, Lautsprecherpaar } from './laborschall.js';
import { Woelbspiegel, HFGenerator, Michelson, Newtonplatz, Mikroskop, Drehspiegel, DrehspiegelLinks, Phasenplatz } from './laboroptik.js';
import { Waermeplatz } from './waermeplatz.js';
import { SAMMLUNGSPLAETZE } from './sammlungsplaetze.js';
import { Gasplatz } from './gasplatz.js';
import { Magnetenergie } from './magnetenergie.js';
import { Steplatz } from './ste.js';
import { Ploemo } from './ploemopak.js';
import { ATOMPLAETZE } from './atomlabor.js';
import { Mikrowellen } from './mikrowellenlabor.js';
import { Dezimeter } from './dezimeter.js';
import { Digitalspektrum, Handprisma, Gruenkaleidoskop } from './spektren.js';
import { Wellenwanne } from './wellenwanne.js';
import { Monochord } from './monochord.js';
import { Hoerweg } from './hoerweg.js';
import { Quincke } from './quincke.js';
import { Zahnradsirene } from './zahnradsirene.js';
import { Wassereimer } from './wassereimer.js';
import { Sternhimmel } from './himmelsversuche.js';
import { Jahreszeiten } from './himmelsversuche.js';
import { Planetenlauf } from './planetenlauf.js';
import { Hohlspiegelversuch } from './hohlspiegelversuch.js';
import { Traegheitsversuch } from './traegheitsversuch.js';
import { Nutrollenseil } from './nutrollenseil.js';
import { Rotorversuch } from './rotorversuch.js';
import { Kuevette } from './fliehversuche.js';
import { Kerzen } from './fliehversuche.js';
import { Zentralkraft } from './fliehversuche.js';
import { Rotpendel } from './kreisversuche.js';
import { Kugelpaar } from './kreisversuche.js';
import { Metallreifen } from './kreisversuche.js';
import { Fliehkraftregler } from './kreisversuche.js';
import { Kugelschwebe } from './kreisversuche.js';
import { Wilberforce } from './wilberforce.js';
import { Kohlebogen } from './kohlebogen.js';
import { Oelfleck } from './oelfleck.js';
import { Springfrosch } from './springfrosch.js';
import { Galilei } from './galilei.js';
import { Laborwagen } from './laborwagen.js';
import { Sehtest } from './sehtest.js';
import { Korbwurf } from './korbwurf.js';
import { Streichholzrakete } from './streichholzrakete.js';
import { Getriebe } from './getriebe.js';
import { Standsicherheit } from './standsicherheit.js';
import { Grossprojektion } from './grossprojektion.js';
import { Fahrrad } from './fahrrad.js';
import { Messbruecke } from './messbruecke.js';
import { Winkelschleifer } from './winkelschleifer.js';
import { richteContainerEin } from './rollcontainer.js';
import { richteGarderobenEin } from './garderobe.js';
import { Balkenwaage } from './balkenwaage.js';
import { Bandschleifer } from './bandschleifer.js';
import { Statik } from './statik.js';
import { Gaerballon } from './gaerballon.js';
import { Seilkraefte } from './seilkraefte.js';
import { Grossflaschenzug } from './grossflaschenzug.js';
import { SchiefeEbene } from './schiefeebene.js';
import { Handybahn, Handypendel, Handyteller } from './handyversuche.js';
import * as versuchsliste from './versuchsliste.js';
import { blattErgaenzen } from './zuordnung.js';
import { ladeSprecher } from './sprecher.js';
import { ladeAnmoderation, richteAnmoderationEin, schritt as anmoderationSchritt } from './anmoderation.js';
import { schulgongSchritt } from './schulgong.js';
import { sparsam, neuLaden } from './sparsam.js';

const flaeche = document.getElementById('bild'), grob = matchMedia('(pointer: coarse)').matches;
const welt = new THREE.Scene(); welt.userData.welt = true; const TAG = new THREE.Color('#e4eaee'), NACHT = new THREE.Color(0), NACHTHIMMEL = new THREE.Color('#14233e'); const HIMMEL=TAG.clone(); welt.background = TAG;
const kamera = new THREE.PerspectiveCamera(68, 1, .06, 400), steuerung = new Steuerung(flaeche, kamera);
let renderer, ui, unruhigBis = 0, laeuft = false, moebelneu = false; const griffe = [];
if (grob) Object.assign(einstellung, { fotoKante: 1280, merken: 8 });

const app = {
  vr: null, // läuft die Ansicht in einer VR-Brille, stellt sie sich hier hinein (js/vr/vr.js)
  flaeche, steuerung, welt, kamera, schraenke, tueren, aufzug, gruppen, schalte, mehrFotos: {}, bilder: 0, begehbar, griffe, moebel, lichtraeume, saele, beamer,
  unruhe(ms = 400) { unruhigBis = Math.max(unruhigBis, performance.now() + ms); },
  springe(n) { if (app.escape?.laeuft || app.tour?.laeuft) return; const [x, z, g] = RAEUME[n].start; steuerung.setze(x, z, g); app.unruhe(1500); },
  vor(s, auf = 1) { // vor einen Schrank stellen, vor einen Oberschrank auf die Leiter
    const oben = auf && s.plan.y > 1.9;
    const w = { S: 0, N: Math.PI, O: Math.PI / 2, W: -Math.PI / 2 }[s.plan.blick], nx = Math.sin(w), nz = Math.cos(w); let ort = null;
    for (let d = 1.55; d > .5 && !ort; d -= .1) for (const q of [0, .2, -.2, .4, -.4]) { const x = s.mitte.x + nx * d + nz * q, z = s.mitte.z + nz * d - nx * q; if (begehbar(x, z)) { ort = [x, z]; break; } }
    if (ort) { const dx = s.mitte.x - ort[0], dz = s.mitte.z - ort[1]; steuerung.setze(...ort, Math.atan2(-dx, -dz), Math.atan2(s.mitte.y - AUGE - (auf && s.plan.y > 1.9 ? .75 : 0), Math.hypot(dx, dz)) * (s.mitte.y < .9 ? 1 : .7)); } if (oben && app.aufDieLeiter?.(s)) return; if (auf) schalte(s, 1); app.unruhe(1500);
  },
  traege() { traege = 0; schonzeit = performance.now() + 2500; }, // nach Pausen erst einmal nicht messen
  setzeZeit(modus, vorab=false) { // vorab: vor den ersten Rundumbildern, damit sie gleich zur Tageszeit passen
    this.tageszeit=modus;
    if(!laeuft&&!vorab)return;
    // In der Dämmerung in Stufen: Nach jeder Änderung müssen die Spiegelbilder neu entstehen
    const h=modus==='auto'?Math.round(helligkeit(Date.now())*50)/50:Number(modus==='tag');
    if(this.hell===h)return;
    this.hell=h;
    HIMMEL.copy(NACHTHIMMEL).lerp(TAG,h);
    setzeAussicht(h);setzeTageslicht(h);if(vorab)stelleLicht();this.unruhe(1500);
  },
  zielAt, raumBei, setzeGuete(g) { guete = g; ratio = g === 'spar' ? .75 : Math.min(devicePixelRatio || 1, g === 'hoch' ? 2 : 1.5); traege = flott = gesenkt = 0; groesse(); spiegelziel = app.gebaut && !grob && g !== 'spar' ? 1 : 0; if (!laeuft) bodenspiegel.an.value = spiegelziel; },
};
window.rundgang = app;

let guete = 'auto', ratio = 1, traege = 0, flott = 0, schonzeit = 0, gesenkt = 0, spiegelziel = 0; // spiegelziel: Der Bodenspiegel blendet weich aus und ein
// Änderungen an der Canvas-Größe löschen den Zeichenpuffer. Die automatische
// Qualitätswahl kann direkt nach render() laufen. Den Puffer deshalb erst
// unmittelbar vor dem nächsten vollständigen Bild neu anlegen.
let groesseOffen=false;
function groesse() {
  if(!renderer)return;
  groesseOffen=true;
  kamera.aspect = innerWidth / Math.max(1,innerHeight);
  kamera.fov = kamera.aspect >= 1 ? 66 : Math.min(84, 2 * Math.atan(Math.tan(33 * Math.PI / 180) / Math.sqrt(kamera.aspect)) * 180 / Math.PI); kamera.userData.winkel = kamera.fov; kamera.updateProjectionMatrix(); // am Versuchsplatz darf er größer werden (geraeteplatz.js)
  app.unruhe();
}
function passePufferAn(){
  groesseOffen=false;
  const b=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  if(renderer.getPixelRatio()!==ratio||flaeche.width!==Math.floor(b*ratio)||flaeche.height!==Math.floor(h*ratio)){
    renderer.setDrawingBufferSize(b,h,ratio);
  }
  if(!grob&&guete!=='spar')spiegelGroesse(b*ratio,h*ratio);
}
addEventListener('resize', groesse);

// ---------------------------------------------------------------- Was wird angesehen?
const strahl = new THREE.Raycaster(), punkt = new THREE.Vector2();
// weit: auch nach Dingen außer Reichweite suchen (tippen.js). Solche Ziele tragen fern und ort, den Punkt, auf den der Strahl trifft
function zielAt(px, py, weit = 0) {
  if (schiebt) return loslassen; if (tafelGriff()) return tafelLos; if (!platz.offen && platz.greifend()) return lasslos;
  punkt.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); strahl.setFromCamera(punkt, kamera); strahl.far = weit || (geraeteplatz.offen ? 14 : 3.4); /* die Großversuche betrachtet man aus mehreren Metern */ const raum = steuerung.raum || 'FLUR';
  const da = griffe.filter(g => g.userData.aktion.raeume.includes(raum) && griffDa(g)), t = strahl.intersectObjects(da, false)[0];
  if (!weit) return deute(strahl, t && t.distance <= t.object.userData.aktion.reichweite ? t : null); if (!t) return null;
  const z = deute(strahl, t, weit); return z && Object.assign(Object.create(z), { fern: true, ort: t.point.clone() });
}

// ---------------------------------------------------------------- Nur sichtbare Räume zeichnen
const OFFEN = [['FLUR', 'GANGS'], ['FLUR', 'GANGO'], ['FLUR', 'TREPPE'], ['GANGO', 'TREPPE'], ['GANGS', 'WC']];
const blickMatrix = new THREE.Matrix4(); let feld = new Map();
function sichtbarkeit(raum) {
  if (!laeuft) { for (const n in gruppen) gruppen[n].visible = false; zeigeDraussen(null); welt.background = TAG; return false; } // Startbild
  if (!raum) raum = 'FLUR'; const start = [raum]; if (raum === 'TREPPE' || raum === 'GANGO') start.push('A313'); // über den Lichthof hinweg durch die Fenster der Sammlung
  // Hinter einer offenen Tür wird nur gezeichnet, was die Öffnung im Bild freigibt (sichtfeld.js)
  feld = felder(start, [...OFFEN, ...tueren.filter(t => t.offen > 0 || t.soll).map(t => [...t.raeume, t])], blickMatrix.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse)); const sicht = new Set(feld.keys());
  if (raum === 'A313') sicht.add('TREPPE'); for (const n in gruppen) gruppen[n].visible = sicht.has(n); zeigeDraussen(raum, sicht);
  // Alle Fenster verdeckt? Dann darf der helle Himmel nicht durch Türfugen und unter den Wänden durchscheinen
  const zu = [...sicht].every(n => n === 'TREPPE' && !sicht.has('FLUR') || app.lichtraeume[n]?.lamellen.every(l => l.ist > .9)); welt.background = zu ? NACHT : HIMMEL; return zu;
}

let zuletzt = 0, letztes = 0; const lage = new THREE.Matrix4();
let naechsteZeit=0;
function schleife(t) {
  const V=app.vr;if(V&&!V.imBild){V.ausgesetzt=true;return;} // in der Brille gibt sie den Takt der Bilder vor
  if(laeuft&&app.tageszeit==='auto'&&t>=naechsteZeit){
    naechsteZeit=t+10000;app.setzeZeit('auto');
  }
  if(!V)requestAnimationFrame(schleife); const dt = Math.max(0, Math.min(.25, (t - zuletzt) / 1000)), roh = t - zuletzt; zuletzt = t; let bewegt = false;
  if (laeuft) { if (tourSchritt(dt)) bewegt = true; if (V) V.bewege(dt); else { gehSchritt(Math.min(dt, .1)); steuerung.schritt(Math.min(dt, .1)); platz.kamera(dt); } platz.folge(); if (!V) { wellenplatz.kamera(dt); drehplatz.kamera(dt); geraeteplatz.kamera(dt); tafelplatz.kamera(dt); } } else if (!V && blickVonAussen(kamera, t)) bewegt = true; if (tafelSchritt(dt)) bewegt = true; if (versuchSchritt(dt)) bewegt = true;
  for (const u of tueren) if (!u.soll && !u.sperre && u.offen > .3 && durchgang(u, steuerung.x, steuerung.z)) u.soll = 1; // niemanden einklemmen
  for (const u of tueren) if (u.offen !== u.soll) { u.offen += Math.sign(u.soll - u.offen) * Math.min(dt / (u.eile || .9), Math.abs(u.soll - u.offen)); const e = u.offen * u.offen * (3 - 2 * u.offen); u.blatt.rotation.y = u.zu + (u.auf - u.zu) * e; bewegt = true; }
  if (aufzug.offen !== aufzug.soll) { aufzug.offen += Math.sign(aufzug.soll - aufzug.offen) * Math.min(dt / 1.6, Math.abs(aufzug.soll - aufzug.offen)); for (const [g, w] of aufzug.fluegel) g.position.x = w * aufzug.offen; bewegt = true; }
  // vor einem geöffneten Oberschrank steht man auf der Leiter
  steuerung.stufe = aufLeiter(app) ? .75 : 0; if (steuerung.geduckt && (steuerung.stufe || app.tour?.laeuft || [platz, wellenplatz, drehplatz, geraeteplatz, tafelplatz].some(p => p.offen))) steuerung.buecke(false); if (Math.abs(steuerung.auge - steuerung.augziel) > .002) bewegt = true;
  if (escapeSchritt(dt)) bewegt = true; if (influenzSchritt(dt)) bewegt = true; if (lichtSchritt(dt, app)) bewegt = true; if (terminalSchritt(dt)) bewegt = true; if (beamerSchritt(dt)) bewegt = true; if (kreideSchritt(dt)) bewegt = true; if (kanalSchritt(dt)) bewegt = true; if (drehscheibeSchritt(dt)) bewegt = true; if (vakuumSchritt(dt)) bewegt = true; if (roehreSchritt(dt)) bewegt = true; if (motorSchritt(dt)) bewegt = true; if (kondensatorSchritt(dt)) bewegt = true; if (fadenstrahlSchritt(dt)) bewegt = true; if (hallwachsSchritt(dt)) bewegt = true; if (eschkeSchritt(dt)) bewegt = true; if (millikanSchritt(dt)) bewegt = true; if (coulombSchritt(dt)) bewegt = true; if (fellSchritt(dt, app)) bewegt = true; if (app.wimshurst?.schritt(dt)) bewegt = true;
  if (saalSchritt(dt, app)) bewegt = true; for(const v of app.messplaetze) { if(v!==app.grossprojektion&&v.t?.draussen&&ruht(v.t.raum)) continue; if(v.schritt(dt)) bewegt=true; } // im Boden ruht alles
  wellenplatz.schritt(); drehplatz.schritt(dt); geraeteplatz.schritt(); versuchsliste.schritt(); anmoderationSchritt(); tafelfolgeSchritt(); if (moebelSchritt(Math.min(dt, .1))) bewegt = moebelneu = true; else if (moebelneu && !schiebt) { moebelneu = false; app.beiHand?.(); } if (schiebt) moebelneu = true; if (pultSchritt(dt)) bewegt = true;
  if (app.gebaut) { if (einrichten.schritt(dt, t, roh, { laeuft, grob, vr: V })) bewegt = true; } if (laeuft) { schulgongSchritt(dt); freiaufbau.schritt(dt); } if (laeuft && app.begruessung.schritt()) bewegt = true;
  const raum = !V && geraeteplatz.geraet?.kameraraum || steuerung.raum; if (schraenkeSchritt(dt, kamera.position, raum)) bewegt = true; kamera.updateMatrixWorld(); if (lehrmittelSchritt(dt)) bewegt = true;
  if(app.kehrdienst?.schritt(dt)) bewegt=true;
  const geht = !lage.equals(kamera.matrixWorld); if (bewegt || geht) { lage.copy(kamera.matrixWorld); app.unruhe(150); einrichten.bewegt(t, geht); }
  if (V) { // jedes Bild, für beide Augen, ohne Bodenspiegel
    V.vorBild(); letztes = t; sichtbarkeit(raum); tuerenLicht(raum); if (laeuft) ui.schritt(); const ganz = laeuft ? engeEin(welt, gruppen, feld, raum, blickMatrix, kamera.position) : () => {}; try { V.zeichne(); } finally { ganz(); abGroesse(kamera, 1, 0); } app.bilder++; return;
  }
  if (groesseOffen || t < unruhigBis || t - letztes > 1000) {
    if(groesseOffen)passePufferAn();
    letztes = t; const an = bodenspiegel.an; if (an.value !== spiegelziel) { an.value += Math.max(-dt * 1.5, Math.min(dt * 1.5, spiegelziel - an.value)); app.unruhe(100); } const zu = sichtbarkeit(raum); tuerenLicht(raum); if (laeuft) ui.schritt(); const ganz = laeuft ? engeEin(welt, gruppen, feld, raum, blickMatrix, kamera.position) : () => {}; const klein = n => abGroesse(kamera, laeuft ? flaeche.height : 0, n * (grob || guete === 'spar' ? 1.6 : 1)); try { if (laeuft && bodenspiegel.an.value) { klein(kleinteile.spiegel); ohneSchrankinhalt(kamera.position, 4, () => zeichneSpiegel(renderer, welt, kamera, app.pano, zu)); welt.matrixWorldAutoUpdate = false; } klein(laeuft ? kleinteile.bild : 0); if (vorBild(kamera, dt)) app.unruhe(120); renderer.render(welt, kamera); } finally { nachBild(kamera); welt.matrixWorldAutoUpdate = true; ganz(); abGroesse(kamera, 1, 0); } app.bilder++;
    // zu langsam? Dann zuerst auf den Bodenspiegel verzichten, er kostet fast ein zweites Bild, danach die Auflösung etwas senken. Was das
    // Einrichten im Hintergrund kostet, zählt nicht mit
    if (guete === 'auto' && laeuft && !steuerung.pause && t > schonzeit && roh < 150 && document.hasFocus()) { traege = traege * .985 + (einrichten.ohne > 27 ? .015 : 0); // sehr lange Pausen bedeuten: Fenster verdeckt, nicht Rechner zu langsam
      if (traege > .6 && (spiegelziel || ratio > .7)) { if (spiegelziel) spiegelziel = 0; else ratio *= .85; traege = flott = 0; gesenkt++; groesse(); }
      // Läuft es danach lange flüssig, war es nur ein Durchhänger: eine Stufe zurück, aber nicht endlos hin und her
      flott = traege < .02 ? flott + roh : 0; if (gesenkt > 0 && gesenkt < 4 && flott > 12000) { const voll = Math.min(devicePixelRatio || 1, 1.5); if (ratio < voll - .01) ratio = Math.min(voll, ratio / .85); else if (!grob) spiegelziel = 1; flott = 0; gesenkt = gesenkt < 2 ? 2 : gesenkt + 1; groesse(); } }
  }
}

// Adressen wie …/#/a314 (Raum) oder …/#/a314/4 (vor den geöffneten Schrank 4)
function ausAdresse() {
  const [raum, nr] = location.hash.replace(/^#\/?/, '').toUpperCase().split(/[/#]/); if (!RAEUME[raum]?.start) return false; app.springe(raum);
  const s = nr && schraenke.find(s => s.plan.raum === raum && (s.id === nr || s.id === `${raum}-${nr}`)); if (s) app.vor(s); return true;
}
function direktziel(){
  const name=location.hash.replace(/^#\/?/,'').toLowerCase().replace('franck-hertz','franckhertz').replace(/^(impulserhaltung|luftkissenbahn)$/,'impuls');
  return ['wimshurst','ladung','bandgenerator','led','franckhertz','tesla','schwingkreis','prandtl','vakuum','brachistochrone','kraefte','impuls'].includes(name)?name:null;
}
async function start() {
  try { renderer = new THREE.WebGLRenderer({ canvas: flaeche, antialias: !sparsam.leicht, powerPreference: 'high-performance' }); } catch { ui.fehler('Dieser Browser kann leider keine 3D-Grafik (WebGL) anzeigen.'); return; }
  renderer.debug.checkShaderErrors = /[?&]pruefe/.test(location.search); // die Fehlersuche hält den Start auf, sie läuft nur mit …/?pruefe
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .86; setzeAnisotropie(Math.min(8, renderer.capabilities.getMaxAnisotropy())); groesse(); app.renderer = renderer;
  flaeche.addEventListener('webglcontextlost', e => { e.preventDefault(); neuLaden(t => ui.fehler(t)); });
  // Zuerst nur, was man gleich sieht: der Flur mit seinen Nebenräumen und, bei einer Adresse wie …/#/a314 oder …/#/versuch/influenz, dieser Raum
  const ziel = location.hash.match(/A31[3-6]/i)?.[0].toUpperCase() || versuchsliste.versuchZu(versuchsliste.ausAdresse())?.raum, nahe = ['FLUR', 'GANGS', 'GANGO', 'TREPPE', ...(ziel ? [ziel] : [])]; zuerstLaden(nahe);
  nachzuegler.neu = t => { if (app.gebaut) spaeter(() => { renderer.initTexture(t); app.unruhe(200); }, { vorrang: 1 }); };
  ui.laden(.05); [, , app.mehrFotos] = await Promise.all([ladeLicht(), ladeSchrankdaten(), fetch('daten/fotos.json').then(r => r.json()), ladeLehrmittel(), ladeSprecher(), ladeAnmoderation()]);
  ui.laden(.15, 'Wände, Türen und Möbel …'); await new Promise(ok => setTimeout(ok)); baueGebaeude(welt); nuklidkarte(app); baueDraussen(welt); baueSchulansicht(teile.schule); baueNischen(welt); baueMoebel(welt); baueLicht(welt); baueMoebelstuecke(app); bauePulte(welt); baueTerminals(welt); baueTafeln(welt); baueBeamer(welt); baueTafelbilder(); beiLicht.push(belichteSchraenke, belichteTeile, belichteVersuche); baueSchraenke(welt); baueWellenkanal(app); baueDrehscheibe(app); baueVakuum(app); baueRoehre(app); richteEin(app); richteRegalstueckeEin(app); richteFachinhaltEin(app); app.rahmen = z => zeigeRahmen(app, z); baueWandteile(app); baueMotor(app); baueKondensator(app); baueFadenstrahl(app); baueHallwachs(app); baueEschke(app); baueMillikan(app); baueCoulomb(app); baueWimshurst(app);
  app.ladung=new Ladungsmessung(app);
  app.bandgenerator=new Bandversuch(app);
  app.led=new LEDVersuch(app);
  app.franckhertz=new FranckHertz(app);
  app.tesla=new Tesla(app);
  app.schwingkreis=new Schwingkreis(app);
  app.prandtl=new Prandtl(app);
  stelleBecherAuf(app,[.4-.02,.75,12.25-.93]); // auf der Arbeitsplatte am Fenster
  app.brachistochrone=new Brachistochrone(app);
  app.kraefte=new Kraefteplatz(app);
  richteSchrankdachEin(app); richteLoopingbahnenEin(app); // was oben auf den Schränken nur dasteht
  richteRechnerEin(app); stelleBahnAuf(app); // hochkant neben dem Hängeschrank in A315
  app.impuls=new Impulsversuch(app);
  app.kletterseil=new Kletterseil(app);
  app.wasserwurf=new Wasserwurf(app);
  app.riesenpendel=new Riesenpendel(app);
  app.wurf=new Wurfversuch(app);
  app.hubschrauber=new Hubschrauber(app);
  app.fallrad=new Fallrad(app);
  app.segnerrad=new Segnerrad(app);
  richteGewichteEin(app); app.balkenwaage=new Balkenwaage(app);
  app.wasserrakete=new Wasserrakete(app); app.raketepult=new Wasserrakete(app,true);
  app.hanlage=new Hanlage(app);
  app.dampfmaschine=new Dampfmaschine(app); app.luftkissentisch=new Luftkissentisch(app); app.induktion=new Induktion(app); app.induktion316=new Induktion(app,'A316'); app.feldspulen=new Feldspulen(app); app.stromwaage=new Stromwaage(app);
  app.elektrik=new Elektrikplatz(app); app.optik=new Optikplatz(app); app.optik316=new Optikplatz(app,true);
  app.springkugel=new Springkugel(app);
  app.bandschleifer=new Bandschleifer(app);
  app.statik=new Statik(app); app.gaerballon=new Gaerballon(app);
  app.seil=new Seilkraefte(app); app.seilpult=new Seilkraefte(app,true); app.flaschenzugpult=new Grossflaschenzug(app);
  app.cavendish=new Cavendish(app);app.kugelwagen=new Kugelwagen(app);app.gartenbahn=new Gartenbahn(app);app.radmotor=new Radmotor(app);app.riesenrad=new Riesenrad(app);app.dardabahn=new Dardabahn(app);app.weissebahn=new Weissebahn(app);app.vektormodell=new Vektormodell(app);app.newtonwiege=new Newtonwiege(app);
  app.kugelwurf=new Kugelwurf(app);app.bolzenwurf=new Bolzenwurf(app);app.pohlrad=new Pohlrad(app);app.luftsaeule=new Luftsaeule(app);app.stimmgabeln=new Stimmgabeln(app);app.loopingversuch=new Loopingversuch(app);app.resonanzmodell=new Resonanzmodell(app);app.federerreger=new Federerreger(app);app.pendelstange=new Pendelstange(app);app.messmikrofon=new Messmikrofon(app);app.gummipfeil=new Gummipfeil(app);app.affenschuss=new Affenschuss(app);app.wirkungsgrad=new Bohrmaschine(app);app.urohr=new URohr(app);app.magnetrollen=new Magnetrollen(app);app.kundt=new Kundt(app);app.wellenmaschine=new Wellenmaschine(app);app.federwellen=new Federwellen(app);app.seilwellen=new Seilwellen(app);app.drahtwellen=new Drahtwellen(app);app.wellenkette=new Wellenkette(app);app.wellenwanne=new Wellenwanne(app);app.monochord=new Monochord(app);app.quincke=new Quincke(app);app.hoerweg=new Hoerweg(app);app.zahnradsirene=new Zahnradsirene(app);app.oelfleck=new Oelfleck(app);app.springfrosch=new Springfrosch(app);app.galilei=new Galilei(app);app.laborwagen=new Laborwagen(app);app.sehtest=new Sehtest(app);app.korbwurf=new Korbwurf(app);app.streichholzrakete=new Streichholzrakete(app);app.getriebe=new Getriebe(app);app.standsicherheit=new Standsicherheit(app);app.grossprojektion=new Grossprojektion(app);app.fahrrad=new Fahrrad(app);app.messbruecke=new Messbruecke(app);app.winkelschleifer=new Winkelschleifer(app);app.wassereimer=new Wassereimer(app);app.sternhimmel=new Sternhimmel(app);app.jahreszeiten=new Jahreszeiten(app);app.planetenlauf=new Planetenlauf(app);app.hohlspiegelversuch=new Hohlspiegelversuch(app);app.traegheitsversuch=new Traegheitsversuch(app);app.nutrollenseil=new Nutrollenseil(app);app.rotorversuch=new Rotorversuch(app);app.kuevette=new Kuevette(app);app.kerzen=new Kerzen(app);app.zentralkraft=new Zentralkraft(app);app.rotpendel=new Rotpendel(app);app.kugelpaar=new Kugelpaar(app);app.metallreifen=new Metallreifen(app);app.fliehkraftregler=new Fliehkraftregler(app);app.kugelschwebe=new Kugelschwebe(app);app.wilberforce=new Wilberforce(app);app.kohlebogen=new Kohlebogen(app);
  app.schiefeebene=new SchiefeEbene(app);
  app.atwood=new Atwood(app);app.energiependel=new Energiependel(app);if(app.roehre)app.elektronenbeugung=new Elektronenbeugung(app);app.funkenzaehler=new Funkenzaehler(app);
  app.handybahn=new Handybahn(app); app.handypendel=new Handypendel(app); app.handyteller=new Handyteller(app);
  app.wellenkoffer=new Wellenkoffer(app); app.laserbank=new Laserbank(app); app.linsenbank=new Linsenbank(app);
  app.pohllicht=new Pohllicht(app); app.digitalspektrum=new Digitalspektrum(app);
  app.handspektroskop=new Handprisma(app,true); app.taschenspektroskop=new Handprisma(app,false); app.gruenkaleidoskop=new Gruenkaleidoskop(app);
  const labor=[...ATOMPLAETZE,Steplatz,Magnetenergie,Gasplatz,Waermeplatz,...SAMMLUNGSPLAETZE,Ploemo,Wasserplatz,Blitzfach,Linsenfach,Spiegelfach,Prismenfach,Grossprisma,Farbfach,Koppelplatz,Schalllabor,Lautsprecherpaar,Dezimeter,Mikrowellen,Michelson,Newtonplatz,Mikroskop,DrehspiegelLinks,Drehspiegel,Phasenplatz,Woelbspiegel,HFGenerator].map(Klasse=>new Klasse(app));
  for (const platz of labor) app[platz.key]=platz;
  app.messplaetze=[...labor,app.wellenkoffer,app.laserbank,app.linsenbank,app.pohllicht,app.digitalspektrum,app.handspektroskop,app.taschenspektroskop,app.gruenkaleidoskop,...richteContainerEin(app),...richteGarderobenEin(app),...richteErsteHilfeEin(app),...richteWasserEin(app),...richteAlarmkartenEin(app),...loescherEinrichten(app),...richteFensterEin(app),...richteLeiternEin(app),app.cavendish,app.kugelwagen,app.gartenbahn,app.radmotor,app.riesenrad,app.dardabahn,app.weissebahn,app.vektormodell,app.newtonwiege,app.atwood,app.energiependel,app.funkenzaehler,...(app.elektronenbeugung?[app.elektronenbeugung]:[]),app.kugelwurf,app.bolzenwurf,app.pohlrad,app.luftsaeule,app.stimmgabeln,app.loopingversuch,app.resonanzmodell,app.federerreger,app.pendelstange,app.messmikrofon,app.gummipfeil,app.affenschuss,app.wirkungsgrad,app.urohr,app.magnetrollen,app.kundt,app.wellenmaschine,app.federwellen,app.seilwellen,app.drahtwellen,app.wellenkette,app.wellenwanne,app.monochord,app.quincke,app.hoerweg,app.zahnradsirene,app.oelfleck,app.springfrosch,app.galilei,app.laborwagen,app.sehtest,app.korbwurf,app.streichholzrakete,app.getriebe,app.standsicherheit,app.grossprojektion,app.fahrrad,app.messbruecke,app.winkelschleifer,app.kohlebogen,app.wilberforce,app.kugelschwebe,app.fliehkraftregler,app.metallreifen,app.kugelpaar,app.rotpendel,app.zentralkraft,app.kerzen,app.kuevette,app.rotorversuch,app.nutrollenseil,app.traegheitsversuch,app.hohlspiegelversuch,app.jahreszeiten,app.planetenlauf,app.sternhimmel,app.wassereimer,app.balkenwaage,app.luftkissentisch,app.induktion,app.induktion316,app.feldspulen,app.stromwaage,app.elektrik,app.optik,app.optik316,app.dampfmaschine,app.springkugel,app.bandschleifer,app.statik,app.schiefeebene,app.handybahn,app.handypendel,app.handyteller,app.kletterseil,app.wasserwurf,app.riesenpendel,app.wurf,app.hubschrauber,app.fallrad,app.segnerrad,app.wasserrakete,app.raketepult,app.seil,app.seilpult,app.flaschenzugpult,app.gaerballon,app.hanlage,app.impuls,app.brachistochrone,app.kraefte,app.prandtl,app.tesla,app.schwingkreis,app.ladung,app.bandgenerator,app.led,app.franckhertz];
  richteVersucheEin(app); richteTafelEin(app); versuchshaken.neu = verbinde; richtePlatzEin(app); richteWellenplatzEin(app); richteDrehplatzEin(app); richteGeraeteplatzEin(app); richteTippenEin(app); richteEscapeEin(app); richteInfluenzEin(app); richteTourEin(app);
  richteBegruessungEin(app); richteZahlenschlossEin(app); versuchsliste.richteVersuchslisteEin(app); richteTafelfolgeEin(app); richteFreiaufbauEin(app); richteGashaehneEin(app); richteAnmoderationEin(app);
  welt.traverse(o => { if (o.userData.aktion) griffe.push(o); });
  const shader = uebersetze(renderer, welt, kamera); let fertig = 0; for (const p of warten) p.then(() => ui.laden(.2 + .5 * ++fertig / warten.length, 'Oberflächen werden geladen …')); await Promise.all(warten); schalteMonitoreEin(welt);
  ui.laden(.75, 'Licht und Spiegelungen …'); await shader;
  app.setzeZeit(app.tageszeit || 'auto', true); einrichten.starte(app, ui, renderer);
  await nimmSondenAuf(renderer, welt, nahe, t => ui.laden(.8 + .2 * t));
  app.pano = welt.getObjectByName('Panorama').material; blattErgaenzen(lehrteile, unterlagen); app.gebaut = true; app.setzeGuete(guete);
  nachzuegler.los(); app.vakuum.kenneHaelften(); richteWegstellenEin(app);
  if (!ausAdresse()) app.springe('FLUR'); addEventListener('hashchange', () => {
    const v = versuchsliste.ausAdresse(); if (v && laeuft) { versuchsliste.starte(v); return; }
    if(!ausAdresse() && (v || direktziel() || /^#\/?tour$/i.test(location.hash)))location.reload();
  });
  // Erst ein Bild fertig zeichnen, damit der Film beim Direktstart nicht
  // schon läuft, während die Grafikkarte noch die Räume vorbereitet.
  requestAnimationFrame(schleife);
  await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
  ui.bereit();
  const los = (maus = true) => {
    if (laeuft) return;
    ui.los(); laeuft = true; app.setzeZeit(app.tageszeit); verlasseAussen(kamera, .06, 400); groesse(); app.traege();
    if (maus) app.weiter(); else steuerung.aktiv = true;
    app.unruhe(1000); setTimeout(() => einrichten.versuche(), 60); // falls sie nicht schon beim Startbild aufgebaut wurden; nicht bei der Führung
  };
  losKnopf().onclick = () => { los(); app.begruessung.starte(); };
  // VR-Brille: Die Knöpfe erscheinen nur, wenn der Browser eine gefunden hat. Erst beim Drücken wird js/vr geladen. Handys melden auch eine, gemeint ist
  // dort eine Pappbrille ohne Hände. Kann die Brille das eigene Zimmer zeigen, läuft alles als immersive-ar: Zu Beginn ist nichts durchsichtig,
  // im Menü blendet ein Regler das Zimmer ein (js/vr/durchsicht.js). Sonst und wenn das scheitert, als immersive-vr
  const kann = art => navigator.xr?.isSessionSupported?.(art).catch(() => false), handy = /Android|iPhone|iPad/i.test(navigator.userAgent) && !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent);
  if (navigator.xr && !handy) Promise.all([kann('immersive-vr'), kann('immersive-ar')]).then(([vr, ar]) => {
    if (!vr && !ar) return; app.brille = true; const alle = ['#vrstart', '[data-tun=vr]'].map(s => document.querySelector(s)), fordere = art => navigator.xr.requestSession('immersive-' + art, { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking', 'layers'] }).then(s => [s, art === 'ar' && s.environmentBlendMode !== 'opaque']);
    const hinein = async () => {
      if (app.vr || alle[0].disabled) return; for (const k of alle) k.disabled = true;
      try {
        // Die Sitzung muss sofort angefordert werden, sonst gilt der Knopfdruck für den Browser nicht mehr
        const [[sitzung, zimmer], modul] = await Promise.all([ar ? fordere('ar').catch(f => { if (!vr) throw f; return fordere('vr'); }) : fordere('vr'), import('./vr/vr.js')]);
        await modul.starte(app, sitzung, { schleife, los, laeuft: () => laeuft, groesse, zimmer });
      } catch (f) { console.error(f); app.vr = null; (laeuft ? app.melde : ui.fehler)('Die VR-Ansicht ließ sich nicht öffnen: ' + f.message); } finally { for (const k of alle) k.disabled = false; }
    };
    for (const k of alle) { k.hidden = false; k.onclick = hinein; }
  }).catch(() => {});
  const fuehre = () => { los(); tour.starte(true); };
  document.querySelector('#tourstart').onclick = fuehre; if (/^#\/?tour$/i.test(location.hash)) fuehre();
  // Direkte Vorschau des Experiments mit freier Maus für die Regler.
  const direkt=direktziel();
  if(direkt) {
    los(false);
    if(direkt==='led')steuerung.setze(1.54,23.27,0,-.8);
    else if(direkt==='franckhertz')steuerung.setze(2.87,23.33,0,-.7);
    else if(direkt==='prandtl')steuerung.setze(14.2,5.37,0,-.42);
    else if(direkt==='kraefte')steuerung.setze(2.2,5.6,0,-.5);
    else if(direkt==='impuls')steuerung.setze(3.95,2.75,1.14,-.35);
    else if(direkt==='brachistochrone')steuerung.setze(9.75,2.1,0,-.1);
    else if(direkt==='vakuum')steuerung.setze(13.93,5.62,Math.PI/2,-.63);
    else steuerung.setze(11.35,4.44,.29,-.71);
    if(['vakuum','brachistochrone'].includes(direkt))app.geraeteplatz.oeffne(app[direkt]);
    else app[direkt].baueAuf();
  }
  // …/#/versuch/dunkelzeit baut diesen Versuch auf, …/#/versuche zeigt die Liste
  const versuch = versuchsliste.ausAdresse(); if (versuch) { los(false); versuchsliste.starte(versuch); } else if (versuchsliste.listeAusAdresse()) { los(false); versuchsliste.zeige(); }
  // Escape-Rooms: je Raum eine Zeile mit drei Leveln. Das nächste ist offen, gelöste kann man wiederholen. …/#/escape/A313/2 führt direkt hinein
  const spiele = (raum, level) => { app.springe(raum); los(); setTimeout(() => app.escape.starte(raum, { level }), 1800); };
  app.malEscwahl = () => document.querySelector('#escwahl').replaceChildren(...RAUMFOLGE.map(raum => { const z = document.createElement('div'), t = document.createElement('span'), n = document.createElement('b'), da = geloest(raum); n.textContent = raum; t.append(n, ' ' + THEMA[raum]); z.append(t, ...[1, 2, 3].map(i => { const b = document.createElement('button'), zu = i > da + 1, titel = raetselFuer(raum, i).titel; b.textContent = i <= da ? `✓ ${i}` : `Level ${i}`; b.disabled = zu; b.className = i <= da ? 'geloest' : ''; b.title = zu ? `Löse zuerst Level ${i - 1}` : i <= da ? `${titel}: gelöst, noch einmal spielen` : titel; b.setAttribute('aria-label', `${raum}, Level ${i}: ${b.title}`); b.onclick = () => spiele(raum, i); return b; })); return z; })); app.malEscwahl();
  const gleich = location.hash.match(/^#\/?escape\/(A31[3-6])(?:\/([123]))?$/i); if (gleich) { const raum = gleich[1].toUpperCase(); spiele(raum, +gleich[2] || naechstes(raum)); }
}
ui = baueOberflaeche(app); start().catch(f => { console.error(f); ui.fehler('Beim Aufbau ist etwas schiefgegangen: ' + f.message); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
