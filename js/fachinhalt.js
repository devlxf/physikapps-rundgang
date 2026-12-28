// Was in den Schränken von A314, A315 (3 und 4) und A316 (1 und 3) als Körper im Fach steht (fachkoerper.js) statt auf dem Foto:
//   Schrank 1: alles, von den Chaospendeln oben bis zu den drei Bällen unten (Modelle in schrankeins.js)
//   Schrank 2: alles, auch die Gleise und Glasrohre an den Türen (Modelle in bahnteile.js)
//   Schrank 3: alles, was zu einem Versuch gehört (Modelle in schrankdrei.js, Bohrmaschine und Klemmblock in bohrmaschine.js)
//   Schrank 4: alles, oben Timer und Drehwaagen, darunter die blauen Setzkästen der Schülerversuche (mechanikkasten.js)
//   Schrank 1 in A316: alles zu Drehbewegungen, Erde und Himmel (schrankdreh.js); der Koffer bleibt zu, sein Inhalt ist unbekannt
//   Schrank 3 in A315: Waagen, Setzkästen, Messzeug und Gabellichtschranken (schrankwaagen.js), die Gewichte stellt gewichte.js auf
//   Schrank 2 in A313, Nordwand: nur das untere Fach mit den Pumpen
//   Schrank 4 in A315: Laborboys, Rollen, Stativmaterial und Kraftmesser (schrankstativ.js)
//   Schrank 5: alles, jedes Multimeter und jedes Mobile-CASSY einzeln (Modelle in schrankfuenf.js, vc272.js, vc150.js)
//   Schrank 6: alles, die Kästen MEC 2 mit Inhalt (schranksechs.js)
//   Schrank 7: alles, oben Stickstoffbehälter und Ölfleckversuch, unten Glas und Kohlebogenlampe (schranksieben.js)
//   Schrank 3 in A316: alles zu Wellen und Akustik (schrankwellen.js); oben liegt das Monochord, für das Fach etwas gekürzt
//   Hängeschränke in A315: 1 ganz (haengeschrank.js), 2 nur das untere Fach mit Formelsammlungen und Taschenrechnern (taschenrechner.js), die Bücher bleiben Foto
//   Schrank über dem Bücherregal in A315: Ordner, Hefte, Uhr und Rechner (schrankordner.js), ohne den Krimskrams vom Foto
//   Strahlenschutzschrank in A315: alles (strahlenschrank.js)
// Kästen, mit denen viele Versuche gehen, bieten beim Anklicken gleich die Liste dieser Versuche an.
import * as THREE from 'three';
import { schraenke } from './schrank.js';
import { neueMaterialien } from './material.js';
import { MODELLE, KOFFER_H } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { insFach, fototeil } from './fachkoerper.js';
import { KAESTEN } from './mechanikkasten.js';
import { WAAGENPLATZ } from './cavendish.js';
import { rundkasten } from './moebel.js';
import { front } from './versuchsaufbau.js';
import { Sammler } from './bau.js';
import { gleis } from './bahnteile.js';
import { ORDNER } from './schrankordner.js';
import { KASTEN } from './optikteile.js';
import { fuelleHolzkiste } from './schrankeins.js';
import './schrankdrei.js';
import './vc150.js';
import { PS } from './laborgeraete.js';
import { fuellePhycon } from './schrankfuenf.js';
import { fuelleMec, MEC_H } from './schranksechs.js';
import { fuelleOelkiste } from './schranksieben.js';
import './schrankwellen.js';
import './wilberforce.js';
import './schrankdreh.js';
import './schrankwaagen.js';
import './schrankstativ.js';
import './schrankschwing.js';
import './haengeschrank.js';
import { einlage } from './elektrostatik.js';
import { alsRechner, TI_HOCH } from './taschenrechner.js';
import './strahlenschrank.js';

const PI = Math.PI, B = 1.162;                            // Breite der Fächer
neueMaterialien({ mappenrot: { color: '#c1272d', roughness: .55 }, mappenschild: front(300, 420, '#f4f2ea', [['Schülerversuche', 150, 90, 34], ['Mechanik', 150, 140, 34], ['Anleitungen', 150, 220, 26, '#4b5056', 500]]) });
// Ältere Drehschieberpumpe in A313 (Foto 122547): graugrüner Blechkasten mit Griffmulde, oben Auspuff, vorn Ansaugstutzen
neueMaterialien({ pumpengruen: { color: '#a9b8ae', roughness: .5, metalness: .1 } });
MODELLE.drehschieber = { baue: s => {
  s.dazu('pumpengruen', rundkasten(.185, .245, .42, .008), 0, .1325, 0).kasten('dunkelblech', .186, .012, .4, 0, .006, 0).kasten('schwarz', .075, .004, .1, 0, .2555, -.1); s.rohr('anthrazit', [[0, .258, -.055], [0, .277, -.065], [0, .28, -.1], [0, .277, -.135], [0, .258, -.145]], .009, 10);
  const flansch = (x, y, z, r) => { s.zyl('schwarz', .02, .004, x, y, z, { ...r, n: 28 }).zyl('metall', .013, .03, x, y + (r.rx ? 0 : .014), z + (r.rx ? .014 : 0), { ...r, n: 24 }).zyl('alublank', .021, .011, x, y + (r.rx ? 0 : .025), z + (r.rx ? .025 : 0), { ...r, n: 30 }).kasten('alublank', .018, .012, .014, x + .026, y + (r.rx ? 0 : .025), z + (r.rx ? .025 : 0)); }; flansch(-.012, .256, .08, {}); flansch(.004, .185, .21, { rx: PI / 2 });
  s.zyl('papier', .009, .03, -.012, .305, .08, { n: 16 }).zyl('schwarz', .009, .05, .004, .176, .262, { rx: PI / 2 + .5, n: 18 }).zyl('schwarz', .011, .012, .04, .256, .1, { n: 20 }).zyl('schwarz', .008, .018, .03, .045, .219, { rx: PI / 2, n: 18 }).kasten('papier', .034, .011, .0008, .012, .08, .2106); for (const v of [-1, 1]) for (const y of [.03, .235]) s.zyl('metall', .003, .002, v * .084, y, .2106, { rx: PI / 2, n: 10 });
  s.rohr('kabelgrau', [[.06, .256, -.14], [-.02, .262, -.05], [-.075, .268, .05], [-.104, .2, .13], [-.11, .1, .2], [-.04, .06, .232], [.05, .09, .236], [.082, .17, .23], [.07, .262, .14], [.04, .272, .06], [.052, .264, -.03]], .0032, 6, 9);
}, schatten: [.5] };
MODELLE.mappe = { baue: s => { s.dazu('mappenrot', rundkasten(.075, .118, .29, .004), 0, .059, 0).kasten('papier', .066, .006, .28, 0, .1165, .002).kasten('mappenschild', .05, .072, .001, 0, .062, .1455); }, schatten: [.4] };

const A = (id, fn) => { const s = schraenke.find(s => s.id === id); if (s) fn(s, s.daten.boeden); };
// Gestapelte Geräte: Wer eines aus der Mitte nimmt, lässt die oberen nachrutschen. liste von unten nach oben, h: Bauhöhe
function stapel(liste, h) {
  const y0 = liste[0].bogen.s.drin.position.y, ordne = () => { let n = 0; for (const t of liste) { t.bogen.s.drin.position.y = y0 + n * h; if (!t.fort && !t.draussen) n++; } };
  for (const t of liste) for (const k of ['zeige', 'neu']) { const alt = t.bogen[k]; t.bogen[k] = (...a) => { ordne(); return alt?.(...a); }; }
}
// Innenseite einer Tür: Ursprung an der Angel, der Bau ragt nach hinten in den Schrank und ist nur bei offener Tür zu sehen
function anTuer(s, v, baue) { const G = new THREE.Group(), q = new Sammler(s.plan.raum), B = s.blaetter.find(b => b.v === v).g; baue(q); q.fertig(G); for (const n of G.children) n.raycast = () => {}; G.visible = false; B.add(G); (s.tuerteile ||= []).push(G); return G; }
const gleisdran = (q, x, y, neig, z) => { const A = q.basis; q.basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0)).setPosition(0, 0, z).premultiply(new THREE.Matrix4().makeRotationZ(neig)).premultiply(new THREE.Matrix4().makeTranslation(x, y, 0)); gleis(q, 1.08); q.basis = A; };

export function richteFachinhaltEin(app) {
  const spielt = () => app.escape?.laeuft || app.tour?.laeuft;
  // Kasten mit Versuchsangebot; mit V kommt er wie früher in die Hand
  const angebot = (bereich, text) => t => ({ get text() { return spielt() ? 'nehmen · ' + t.n : text; }, tun: () => spielt() ? lehr.nimm(t) : app.versuchsliste.zeige({ bereich, titel: text, kasten: t }), zweit: { text: 'Kasten herausnehmen', tun: () => lehr.nimm(t) } });
  const optik = angebot('optik', 'Versuche zur Optik aufbauen'), elektro = angebot('koffer', 'Versuche zur Elektrotechnik aufbauen');
  const starte = (id, text) => t => ({ text, tun: () => app.versuchsliste.starte(id) });

  A('A314-1', (s, y) => {
    const T = n => fototeil('121608', n), stell = (i, t, x, z, w = 0, o) => insFach(app, s, typeof t === 'number' ? T(t) : t, [x, i < 5 ? y[i] : 0, z], w, o), neu = (n, modell, ...u) => ({ n, modell, u });
    stell(0, 1, .29, -.24); stell(0, 2, .68, -.3); stell(0, 3, .87, -.22); stell(0, 0, 1.05, -.24);
    stell(1, 19, .29, -.24, .02); stell(1, fuelleHolzkiste(app, T(6)), .85, -.235, -.02);
    stell(2, 9, .2, -.3); stell(2, 10, .23, -.09, .1); stell(2, neu('Wurfgerät LEYBOLD 336 55', 'kugelwurfgeraet', 'kugelwurf'), .46, -.33, .3); stell(2, neu('Zwei Kugeln mit Bohrung', 'schwarzkugeln', 'kugelwurf'), .42, -.12, -.1); stell(2, neu('Wurfgerät 1460 00', 'bolzenwurfgeraet', 'bolzenwurf'), .66, -.24, 0); stell(2, neu('Stahlkugeln mit Ring', 'stahlkugelnfuenf', 'bolzenwurf'), .57, -.07, .1); stell(2, neu('Neigungsmesser zum Wurfgerät', 'neigungsmesser', 'bolzenwurf'), .76, -.07, -.1); stell(2, 7, .885, -.25, 0, { imFach: 'wurfgeraetflach' });
    stell(3, 15, .2, -.22, .15); stell(3, 14, .56, -.24, .35); stell(3, 13, .93, -.25);
    stell(4, 17, .58, -.25);
    stell(5, 20, .24, -.22, .03); stell(5, 18, .54, -.19, .05); stell(5, 21, .74, -.27); stell(5, neu('Roter Ball', 'ballrot', 'baelle'), .95, -.2); stell(5, neu('Weißer Ball', 'ballweiss', 'baelle'), 1.08, -.13);
  });
  A('A316-1', (s, y) => {
    const T = (n, modell, name, ...u) => { const t = fototeil('120138', n); t.modell = modell; if (name) t.n = name; if (u.length) t.u = u; return t; }, stell = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i < 6 ? y[i] : 0) + h, z], w, o), neu = (n, modell, ...u) => ({ n, modell, u });
    for (const n of [4, 8, 9, 11, 14, 15, 18, 20, 23, 24]) try { fototeil('120138', n).fort = true; } catch { /* gibt es nicht */ }
    stell(0, neu('Großer Globus', 'globusgross', 'globus'), .22, -.3, .5); stell(0, neu('Sonne', 'sonnegelb', 'planetenmodell'), .1, -.1); stell(0, T(3, 'globusklein', 'Kleiner Globus', 'globus'), .41, -.115, -.4); stell(0, T(2, 'himmelskuppel', 'Modellplanetarium', 'planetarium'), .605, -.26, .1); stell(0, T(0, 'himmelsglobus', 'Himmelsglobus: Erde im Sternenhimmel', 'himmelsglobus'), .965, -.25, .3); stell(0, neu('Kleine Planeten', 'planetenklein', 'planetenmodell'), .79, -.085, .05);
    stell(1, neu('Roter Rotor mit Radiergummi', 'rotorbecher', 'rotor'), .3, -.14, .4); stell(1, T(5, 'drehstab', 'Drehstab mit verschiebbaren Massen', 'traegheit'), .27, -.38, .08); stell(1, T(6, 'rotpendel', 'Rotierendes Pendel LEYBOLD 347 51', 'rotpendel'), .53, -.13, .25); stell(1, T(7, 'zentralkraftstehend', 'Zentralkraftgerät PHYWE 11008.00', 'zentralkraft'), .87, -.28, .04);
    stell(2, neu('Winkelschleifer im Karton', 'flexkarton', 'winkelschleifer'), .205, -.2, .07); stell(2, T(10, 'metallreifen', 'Metallreifen zur Abplattung', 'metallreifen'), .54, -.17); stell(2, neu('Achse zu den Metallreifen', 'reifachse', 'metallreifen'), .57, -.38, .06); stell(2, neu('Nutrolle nach Hoffmann PHYWE 02860.00', 'nutrolle', 'nutrolle'), .745, -.13, .3); stell(2, neu('Drehteller mit Kerzen und Glasring', 'kerzenteller', 'kerzenteller'), .955, -.22, .3);
    stell(3, neu('Holzplatte mit Gummistopfen', 'drehplattegummi', 'drehscheibe'), .23, -.25); stell(3, neu('Zwei kleine Holzscheiben', 'holzscheiben', 'traegheit'), .16, -.28, 0, .0195, { schatten: .2 }); stell(3, T(13, 'kuevette', 'Zentrifugalküvette PHYWE 02536.01', 'kuevette'), .53, -.23, .08); stell(3, T(12, 'zentralkraft', 'Zentralkraftgerät PHYWE 11008.00, zweites Stück', 'zentralkraft'), .87, -.32, .03); stell(3, neu('Kraftmesser 1 N für das Zentralkraftgerät', 'kraftmesserschwarz', 'zentralkraft'), .77, -.1, .12); stell(3, neu('Drehlager PHYWE 02845.00', 'drehlager', 'zentralkraft'), .93, -.1, .3);
    stell(4, neu('Scheiben mit verschiedenen Radien', 'scheibenstapel', 'traegheit'), .2, -.22); stell(4, T(16, 'halbring', 'Kugelschwebe LEYBOLD 347 53', 'halbring'), .62, -.225, .05); stell(4, neu('Zwei Kugeln zur Kugelschwebe', 'schwebekugeln', 'halbring'), .56, -.07); stell(4, neu('Fliehkraftregler', 'fliehkraftregler', 'fliehkraftregler'), .64, -.38, .04); stell(4, T(17, 'fliehkraftrahmen', 'Fliehkraftrahmen mit zwei Kugeln', 'fliehkraftrahmen'), .965, -.13, -.05);
    stell(5, neu('Koffer, Inhalt noch unbekannt', 'koffer50er'), .2, -.19, .04); stell(5, T(19, 'drehachse', 'Drehachse für Scheiben und Drehstab', 'traegheit'), .73, -.2, .03); stell(5, neu('Kurze Stativstange', 'stativstangekurz'), 1.09, -.26, .02);
    stell(6, T(21, 'hohlspiegel', 'Paar Hohlspiegel LEYBOLD 389 24', 'hohlspiegel'), .33, -.2); stell(6, T(22, 'eimer', 'Roter Eimer', 'wassereimer'), .84, -.23, .5);
  });
  // Glasschrank 3: Waagen und Längenmesser. Die Gewichte im zweiten Fach stellt gewichte.js auf
  // Schrank 2 an der Nordwand von A313: nur unten, dort ist rechts Platz für die Vakuumpumpe vom Rolltisch (wegstellen.js)
  A('A313-N2', s => { const T = n => fototeil('122547', n); insFach(app, s, Object.assign(T(13), { modell: 'drehschieber' }), [.33, 0, -.262], .02); insFach(app, s, T(12), [.6, 0, -.25], -.03); });
  A('A315-3', (s, y) => {
    const T = (n, modell, name, extra, ...u) => { const t = fototeil('120703', n); if (modell) t.modell = modell; if (name) t.n = name; if (extra) t.extra = extra; if (u.length) t.u = u; return t; }, stell = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i < 6 ? y[i] : 0) + h, z], w, o), neu = (n, modell, extra, ...u) => ({ n, modell, extra, u }), leer = m => ({ schatten: m ? 0 : .45 });
    stell(2, T(26, 'pendelkasten', 'Kasten mit Kugeln für das Riesenpendel', null, 'riesenpendel'), .068, -.29, .012); stell(2, T(25, 'hakenkasten', 'Kasten mit Hakengewichten und Metallscheiben'), .222, -.27, -.015); stell(2, T(18, 'waermegefaess', 'Hohes Plexiglasgefäß mit schwarzem Boden', null, 'waermegefaess'), .352, -.375, .05); stell(2, T(20, 'sichtbox', 'Grüner Sichtkasten mit Klebeband', { m: 'sichtgruen', b: .092, t: .13, h: .062, in: 'klebeband' }), .5, -.385, .02);
    stell(2, T(17, 'orangebox', 'Oranges Kästchen, leer', { b: .046, h: .05 }), .574, -.41, .06); stell(2, T(21, 'orangebox', 'Oranges Kästchen mit Stiften', { b: .058, h: .072, stifte: 5 }), .645, -.29, .04); stell(2, neu('Oranges Kästchen', 'orangebox', { b: .05, h: .06 }), .64, -.37, -.03); stell(2, neu('Oranges Kästchen', 'orangebox', { b: .046, h: .066 }), .635, -.435); stell(2, neu('Gelber Sichtkasten mit Etiketten', 'sichtbox', { b: .052, t: .06, h: .05, in: 'etiketten' }), .705, -.385, .05);
    stell(2, T(16, 'pulverflasche', 'Fläschchen mit grauem Pulver'), .787, -.42); stell(2, neu('Kurzes Stück Draht', 'drahtstueck'), .795, -.3, .2); stapel([stell(2, T(15, 'sichtbox', 'Gelber Sichtkasten', { in: 'leer' }), .882, -.425, .03), stell(2, neu('Gelber Sichtkasten mit Schnur', 'sichtbox', { in: 'schnur' }), .882, -.423, .05, .0565, leer(1))], .0565); stell(2, neu('Kleiner blauer Sichtkasten', 'sichtbox', { m: 'regalblau', b: .096, t: .08, h: .04 }), .892, -.32, -.04); stell(2, T(22, 'sichtbox', 'Gelber Sichtkasten mit Magnetband', { b: .098, t: .1, h: .05, in: 'band' }), .885, -.215, -.03);
    stell(2, T(19, 'sichtbox', 'Roter Sichtkasten', { m: 'sichtrot', b: .092, t: .14, h: .078 }), .99, -.415, .02); stell(2, neu('Roter Sichtkasten mit schwarzem Kabel', 'sichtbox', { m: 'sichtrot', b: .098, t: .14, h: .078, in: 'kabel' }), 1.093, -.415, -.02); for (const [i, [x, z]] of [[.972, -.3], [.973, -.232], [.977, -.162]].entries()) stell(2, i ? neu('Oranges Kästchen', 'orangebox') : T(24, 'orangebox', 'Oranges Kästchen'), x, z, .05 - i * .04); stell(2, T(23, 'pendelkugeln'), 1.08, -.2, -.04);
    stell(3, T(34, 'zollstockkasten', 'Kasten mit Zollstöcken'), .1, -.2, -.02); stell(3, neu('Kleine Rolle, blau und weiß', 'garnrolle'), .262, -.25, .5); stell(3, T(32, 'stahlbandmass', 'Maßband'), .31, -.11, .1); stell(3, T(28, 'rollbandmass'), .448, -.2, .04); stell(3, T(33), .585, -.18, .06); stell(3, T(31), .682, -.2, -.02); stell(3, T(27), .765, -.2, 1.3); stell(3, T(29, 'laserkarton'), .885, -.2, .1); stell(3, T(30, 'messetui', 'Schwarzes Etui und Holzgriff'), 1.015, -.23, .08); stell(3, neu('Langes Holzetui, dunkel', 'holzetuilang'), 1.098, -.21, .1);
    stell(4, T(36), .6, -.2, -.9); stell(4, T(35, 'gabelschaum', 'Gabellichtschranke mit Zähler im Schaumstoffkasten', { stab: 0 }, 'gabelzaehler'), .84, -.3, .1); stell(4, T(37, 'gabelschaum', 'Gabellichtschranke mit Zähler im Schaumstoffkasten, dazu zwei Stativstäbe', null, 'gabelzaehler'), 1.05, -.2, .06);
    const ohaus = 'Digitalwaage OHAUS CS für Schülerversuche'; stapel([stell(5, neu(ohaus, 'ohauswaage', undefined, 'schuelerwaage'), .085, -.2, .02), stell(5, T(41, 'ohauswaage', ohaus, null, 'schuelerwaage'), .088, -.205, -.03, .039, leer(1))], .039); stell(5, T(39, 'ohauswaage', ohaus, null, 'schuelerwaage'), .24, -.18, -.01); stell(5, T(38, 'kernwaage', 'Digitalwaage KERN EMB für Schülerversuche', null, 'schuelerwaage'), .41, -.21, -.06); stell(5, T(40, 'zeigerwaage', 'Hängewaage mit Zeiger im Styropor', null, 'zeigerwaage'), .625, -.18, -.02);
    const labor = 'Schul- und Laborwaage 301 LEYBOLD 315 10', zerlegt = { imFach: 'laborwaagezerlegt' }; stell(6, T(43, 'laborwaage', labor, { m: 'hell' }, 'laborwaage'), .13, -.25, PI / 2 - .15, 0, zerlegt); stell(6, neu(labor, 'laborwaage', { m: 'dunkel' }, 'laborwaage'), .31, -.27, PI / 2 + .1, 0, zerlegt); stell(6, T(42, 'stativA', 'Stativfuß'), .52, -.29, PI); stell(6, T(45, 'laborboy', null, { b: .19, t: .27, h: .11 }), .77, -.23, .02); stell(6, T(44, 'laborboy', null, { b: .22, t: .28, h: .085 }), 1.02, -.24, .06);
  });
  A('A315-4', (s, y) => {
    const T = (n, modell, name, extra, ...u) => { const t = fototeil('120720', n); if (modell) t.modell = modell; if (name) t.n = name; if (extra) t.extra = extra; if (u.length) t.u = u; return t; }, stell = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i < 5 ? y[i] : 0) + h, z], w, o), neu = (n, modell, extra, ...u) => ({ n, modell, extra, u }), leer = m => ({ schatten: m ? 0 : .45 });
    const boy = 'Laborboy (Hebebühne)', B = [.075, .062, .056]; stapel([stell(0, T(0, 'laborboy', boy, { b: .2, t: .2, h: B[0], art: 'gruen' }), .15, -.23, .03), stell(0, neu(boy, 'laborboy', { b: .2, t: .2, h: B[1], art: 'gruen' }, 'laborboy'), .152, -.232, -.02, B[0], leer(1)), stell(0, neu(boy, 'laborboy', { b: .2, t: .2, h: B[2], art: 'gruen' }, 'laborboy'), .148, -.228, .05, B[0] + B[1], leer(1))], B[0]);
    const platte = 'Platte mit Stativstab'; stell(0, neu(platte, 'stabplatte', undefined, 'stabplatte'), .375, -.33, .04); stell(0, T(3, 'stabplatte', platte, null, 'stabplatte'), .375, -.16, -.05); stell(0, T(5, 'schnurwickel', 'Schnurwickel'), .56, -.085, .2); stell(0, T(4, 'kleinteilkasten', 'Blauer Sichtkasten mit Krokodilklemmen'), .572, -.29, .02);
    stell(0, T(1, 'rollenkasten', 'Kasten mit gelben Rollen für den Flaschenzug: 1-fach, 2-fach, 3-fach', null, 'flaschenzugrollen'), .776, -.22, -.012); stell(0, T(2, 'kloetzekasten', 'Kasten mit Holzklötzen für Aufbauten', null, 'holzkloetze'), 1.028, -.22, .008);
    stell(1, T(6, 'rollenlager', 'Rollen am Stiel, gelb', { liste: 0 }), .16, -.22); stell(1, T(8, 'rollenlager', 'Rollen am Stiel, gelb', { liste: 1 }), .42, -.22); stell(1, T(7, 'rollenlager', 'Rollen, rot', { liste: 2 }), .65, -.24); stell(1, T(9, 'kistegrau'), .94, -.23, -.02);
    stell(2, T(12, 'stangenlade', 'Kasten mit Stativstäben'), .24, -.22, .01); stell(2, T(11, 'stangenrot', 'Rote Schale mit kurzen Stäben'), .53, -.21, -.02); stell(2, T(10, 'klammern', 'Tischklemmen', { n: 3 }), .67, -.2); stell(2, T(14, 'klammern', 'Tischklemmen', { n: 6 }), .85, -.22); stell(2, T(13, 'stativklein', 'Stativfüße, klein', null, 'stativfuesse'), 1.04, -.2);
    stell(3, T(19, 'muffenlose', 'Lose Muffen'), .05, -.16); stell(3, T(18, 'muffenblau', 'Blauer Kasten mit Muffen'), .175, -.2, .02); stell(3, T(20, 'klemmenblau', 'Blauer Kasten mit Stativklemmen'), .36, -.21, -.02); [[15, 'Kasten mit Blockmuffen'], [17, 'Kasten mit Kreuzmuffen'], [16, 'Kasten mit Drehmuffen']].forEach(([n, name], i) => stell(3, T(n, 'muffenkasten', name, { art: i }), .57 + i * .195, -.2, [.02, -.01, .015][i]));
    const fuss = (t, n, b, h, m, x, z, w, y = 0) => stell(4, typeof t === 'number' ? T(t, 'stativfuss', n, { b, t: b * .97, h, m }, 'stativfuesse') : neu(n, 'stativfuss', { b, t: b * .97, h, m }, 'stativfuesse'), x, z, w, y, leer(y)); stapel([fuss(25, 'Stativfuß, groß', .3, .04, 'guss', .19, -.24, .04), fuss(null, 'Stativfuß, groß (blau)', .3, .04, 'gussblau', .195, -.245, -.05, .058)], .058); fuss(23, 'Stativfuß, mittel', .24, .034, 'guss', .5, -.23, -.06);
    stell(4, T(24, 'stativT', 'Stativfuß in T-Form', null, 'stativfuesse'), .75, -.26, .04); stell(4, T(21, 'gewichtgruen', 'Grünes Gewicht mit Klemmschraube'), .9, -.1, .3); stell(4, neu('Grünes Gewicht mit Klemmschraube', 'gewichtgruen'), .9, -.19, -.5); stell(4, neu('Grünes Gewicht mit Klemmschraube', 'gewichtgruen'), .905, -.28, .8); fuss(22, 'Stativfuß, klein', .17, .028, 'guss', 1.04, -.14, .08); fuss(null, 'Stativfuß, klein', .17, .028, 'guss', 1.035, -.35, -.05);
    stell(5, T(26, 'maeykasten', 'Holzkasten mit Federkraftmessern: weich, mittel, hart', null, 'maey'), .24, -.22, .02); stell(5, T(27, 'federkiste', 'Holzkasten mit Schraubenfedern und Magneten'), .8, -.23, -.02);
  });
  A('A316-3', (s, y) => {
    const T = (n, modell, name) => { const t = fototeil('120245', n); if (modell) t.modell = modell; if (name) t.n = name; return t; }, stell = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i < 6 ? y[i] : 0) + h, z], w, o), neu = (n, modell, ...u) => ({ n, modell, u }), glas = { schatten: .25 };
    fototeil('120245', 0).fort = true; stell(0, T(1), .6, -.17, -.1);                      // was auf dem Foto wie ein Messstab aussieht, ist die Schiene der Magnetrollen
    stell(1, T(2), .42, -.37, .01, 0, glas); stell(1, neu('Abstimmschieber und Stange zum Kundtschen Rohr', 'kundtschieber', 'kundt'), .47, -.25, -.02); stell(1, neu('Füllstreifen zum Kundtschen Rohr', 'fuellstreifen', 'kundt'), .42, -.1, .02);
    stell(1, T(4, 'korkflasche'), .85, -.17, .4); stell(1, T(3, 'korkdose', 'Dose mit Korkmehl'), .955, -.32, -.1); stell(1, neu('Schwarzes Tuch', 'schwarztuch'), .965, -.21, .3); stell(1, neu('Stativstange mit Klemme', 'klemmstange'), .95, -.115, .06); stell(1, neu('Kleine Metalldose', 'metalldose'), 1.09, -.11, 0);
    stell(2, neu('Kasten mit zwei Drahtwellen', 'wellenkasten', 'drahtwellen'), .17, -.33, .12); stell(2, T(6), .5, -.33, -.02); stell(2, neu('Zwei Arretierbügel zur Wellenmaschine', 'arretierbuegel', 'weller'), .84, -.24, .1); stell(2, neu('Geigenbogen, dunkel', 'geigenbogendunkel'), .55, -.105, -.02); stell(2, neu('Geigenbogen', 'geigenbogen'), .59, -.06, -.03);
    stell(3, neu('Interferenzrohr nach Quincke PHYWE 03482.00', 'quincke', 'quincke'), .48, -.4, .02); stell(3, T(9), .52, -.325, .03); stell(3, T(13), .27, -.19, -.16); stell(3, T(10, 'schalltrichter'), .515, -.235, .1); stell(3, T(11), .625, -.21, .35); stell(3, T(16), .6, -.12, -.5); stell(3, neu('Zahnradsirene LEYBOLD 347 74', 'zahnradsirene', 'zahnradsirene'), .715, -.14, 1.3); stell(3, T(14, 'lochsirene'), .89, -.21, .2); stell(3, neu('Graues Gerät mit Glaszylinder', 'glasgeraet'), 1.08, -.23, -.12);
    stell(4, T(17), .36, -.23); stell(4, neu('Beutel mit Kleinteilen', 'plastiktuete'), .66, -.3, .2, 0, { schatten: .2 }); stell(4, neu('Kreuzklemme mit Stange', 'kreuzklemme'), .7, -.15, .2); stell(4, T(18, 'federn', 'Weiche Schraubenfedern'), .9, -.27, .05);
    stell(4, neu('Pendel nach Wilberforce LEYBOLD 346 51', 'wilberforce', 'wilberforce'), .47, -.09, .04);
    stell(5, neu('Wellenkette mit weißen Kugeln', 'kugelkette', 'wellenkette'), .56, -.12, .01);
    stell(6, T(22, 'wannengeraet'), .175, -.26, .06); stell(6, neu('Kasten mit Zubehör zur Wellenwanne', 'wannenkiste', 'wellenwanne'), .18, -.27, .04, .1062, { schatten: 0 }); stell(6, neu('Lampe zur Wellenwanne', 'wannenlampe', 'wellenwanne'), .46, -.34, .12); stell(6, neu('Säule zur Wellenwanne', 'wannensaeule', 'wellenwanne'), .82, -.47, 0); stell(6, neu('Spritzflasche, groß', 'spritzflaschegross'), .45, -.13, -.3); stell(6, T(23, 'wellenwanne'), .87, -.225, -.02);
    // Mit Saiten von 120 cm ist das Monochord 14 cm länger als das Fach. Es liegt darin gekürzt, in der Hand und im Versuch hat es seine volle Länge
    stell(0, neu('Monochord LEYBOLD 414 01', 'monochord', 'monochord'), B / 2, -.4, 0, 0, { imFach: 'monochordfach' });
  });
  A('A315-H1', (s, y) => { // links die Luftkissenbahn, rechts Glas
    const T = (n, modell, name, extra) => { const t = fototeil('120736', n); if (modell) t.modell = modell; if (name) t.n = name; if (extra) t.extra = extra; return t; }, glas = { schatten: .22 }, stell = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i ? 0 : y[0]) + h, z], w, o), neu = (n, modell, extra, ...u) => ({ n, modell, extra, u });
    T(13).fort = true;
    stell(0, T(2, 'orangebox', 'Oranges Kästchen', { b: .055, h: .085 }), .04, -.085, .04); stell(0, T(0), .372, -.165, .012);
    stell(1, T(7, 'hsdrahtkasten', 'Roter Kasten mit Stahldraht'), .112, -.15, .03); stell(1, T(11, 'hskugelkasten', 'Gelber Kasten mit Stahlkugeln'), .262, -.09, -.05); stell(1, T(8, 'lkschlauch'), .275, -.225, 0, 0, { imFach: 'lkschlauchfach' }); stell(1, T(9, 'lkgeblaese'), .457, -.165, .02);
    stell(0, T(1, 'hsvorratsflasche', 'Vorratsflasche mit Schliffstopfen'), .662, -.12, .12, 0, glas); stell(0, neu('Becherglas, hohe Form', 'hsbecher', { r: .036, h: .125 }), .762, -.085, .2, 0, glas); stell(0, neu('Becherglas mit Rührstab', 'hsbecher', { r: .042, h: .15, stab: 1 }), .775, -.2, -.1, 0, glas); stell(0, T(4, 'hsbecher', 'Becherglas, hohe Form', { r: .044, h: .16, draht: 1 }), .69, -.265, .3, 0, glas);
    stell(0, T(5, 'hsmesszylinder', 'Messzylinder 100 ml, Kunststoff'), .855, -.1, .1, 0, glas); stell(0, neu('Becherglas, hohe Form', 'hsbecher', { r: .04, h: .15 }), .87, -.225, 0, 0, glas); stell(0, T(3, 'hsbecher', 'Zwei Bechergläser ineinander', { r: .046, h: .135, zwei: 1 }), .955, -.11, -.2, 0, glas); stell(0, neu('Becherglas, hohe Form', 'hsbecher', { r: .036, h: .125 }), .957, -.24, .1, 0, glas);
    stell(0, neu('Standzylinder', 'hsstandzylinder', { r: .045, h: .235 }), 1.045, -.255, 0, 0, glas); stell(0, neu('Standzylinder', 'hsstandzylinder', { r: .045, h: .205 }), 1.105, -.16, .1, 0, glas); stell(0, neu('Glasschale, flach', 'hspetrischale'), 1.04, -.075, 0, 0, glas); stell(0, neu('Leiste mit Granitmuster', 'hsgranitleiste'), .83, -.026, 0);
    stell(1, T(14, 'hsbecher2000'), .822, -.105, .1, 0, glas); stell(1, T(6, 'hsrundkolben', 'Rundkolben', { r: .05, hals: .075, weit: .015 }), 1.09, -.278, 0, 0, glas); stell(1, neu('Rundkolben, klein', 'hsrundkolben', { r: .035, hals: .06, weit: .011 }), .625, -.27, 0, 0, glas); stell(1, neu('Messkolben', 'hsmesskolben'), .71, -.255, .2, 0, glas); stell(1, neu('Messkolben', 'hsmesskolben'), .795, -.275, -.3, 0, glas);
    stell(1, T(10, 'hserlenmeyer', 'Erlenmeyerkolben'), .97, -.185, .1, 0, glas); stell(1, neu('Messzylinder, Glas', 'hsglaszylinder'), .905, -.255, 0, 0, glas); stell(1, neu('Zwei Küvetten aus Acrylglas', 'hskuevette'), .99, -.285, .1, 0, glas); stell(1, neu('Kunststofftrichter', 'hstrichterweiss'), .7, -.15, .5, 0, glas); stell(1, T(15, 'hsschale', 'Glasschale mit Pinzetten'), .965, -.075, .2, 0, glas); stell(1, neu('Streifen aus Acrylglas', 'hsglasstreifen'), .69, -.05, .1, 0, glas); stell(1, T(12, 'hskunststoffbecher', 'Zwei Kunststoffbecher'), 1.095, -.12, -.1, 0, glas);
  });
  A('A315-H2', s => { // unteres Fach: Klassensätze und Taschenrechner
    const T = (n, modell, name) => { const t = fototeil('120746', n); if (modell) t.modell = modell; if (name) t.n = name; return t; }, stell = (t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, h, z], w, o);
    // Der Stapel bleibt stehen, das oberste Heft kann man nehmen. Der ganze Stapel ist Griff für dieses Heft
    const stoss = (modell, extra, t, x, z, w, h, hoch) => {
      const G = new THREE.Group(), q = new Sammler('A315'); MODELLE[modell].baue(q, 0, extra); q.fertig(G); for (const n of G.children) n.raycast = () => {}; G.position.set(x, .0012, z); G.rotation.y = w; s.drin.add(G); stell(t, x, z, w + .02, h, { schatten: 0 });
      const griff = new THREE.Mesh(new THREE.BoxGeometry(...hoch)); griff.visible = false; griff.position.y = hoch[1] / 2; griff.userData.aktion = s.stehend.at(-1).userData.aktion; G.add(griff); s.stehend.push(griff);
    };
    stoss('merkkasten', {}, T(23, null, 'Merkhilfe Physik'), .148, -.172, .01, .0695, [.25, .068, .32]); stoss('heftstapel', { h: .05, dick: .0042 }, T(22, null, 'IQB-Formelsammlung'), .455, -.165, -.05, .0508, [.21, .05, .297]); stoss('heftstapel', { h: .076, dick: .0016 }, T(21, null, 'Merkhilfe Mathematik'), 1.048, -.165, .03, .0766, [.21, .076, .297]);
    for (const [n, x, w] of [[20, .66, .015], [19, .785, -.02]]) { const k = stell(T(n, 'tikarton'), x, -.13, w, 0, { schatten: .4 }); k.inhalt = null; for (let i = 0; i < 10; i++) { const t = alsRechner(einlage(app, k, 'Taschenrechner TI-30X Plus', 'ti30')); t.gruppe = 'Taschenrechner TI-30X Plus'; } k.extra = { inhalt: k.inhalt }; k.u = ['ti30']; }
    const L = [.02, -.03, .015, -.01, .04].map((w, i) => stell(alsRechner(i ? { n: 'Taschenrechner TI-30X Plus', modell: 'ti30', u: [] } : T(18, 'ti30', 'Taschenrechner TI-30X Plus')), .888 + .003 * Math.sin(i * 2), -.13 + .004 * Math.sin(i * 3), w, i * TI_HOCH, { imFach: 'ti30zu', schatten: i ? 0 : .4 })); stapel(L, TI_HOCH);
  });
  A('A316-2', (s, y) => { // oben Drehpendel, Messbecher, Standzylinder und Stimmgabeln, darunter alles zu Schwingungen und Schall (schrankschwing.js)
    const stell = (t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, y[0] + h, z], w, o), neu = (n, modell, extra, ...u) => ({ n, modell, u, extra }), T = n => fototeil('120208', n); for (const n of [1, 2, 3]) T(n).fort = true;
    stell(T(0), .245, -.24, .04); stell(neu('Messbecher mit Schlauchstück', 'messbecherpp', undefined, 'luftsaeule'), .535, -.2, .5); stell(neu('Standzylinder mit Hahn', 'standzylinder2', undefined, 'luftsaeule'), .79, -.36, .3); const hell = 'Resonanzstimmgabel 440 Hz, heller Kasten', dunkel = 'Resonanzstimmgabel, dunkler Kasten';
    stell(neu(hell, 'gabelkasten', { art: 'hell' }, 'stimmgabeln'), .7, -.16, -PI / 2 + .06); stell(neu(hell, 'gabelkasten', { art: 'hell' }, 'stimmgabeln'), .81, -.155, PI / 2 - .05); stell(neu(dunkel, 'gabelkasten', { art: 'dunkel', gewicht: .08 }, 'stimmgabeln'), .935, -.17, -PI / 2 + .12); stell(neu(dunkel, 'gabelkasten', { art: 'dunkel', gewicht: .02 }, 'stimmgabeln'), 1.065, -.175, -PI / 2 - .05);
    const F = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i < 5 ? y[i] : 0) + h, z], w, o), G = (n, modell, name, ...u) => { const t = T(n); Object.assign(t, { modell, n: name, u }); return t; };
    F(1, neu('Bauanleitung der Pendeluhr', 'bauanleitung'), .1, -.19, .04); F(1, G(6, 'spielpendeluhr', 'Pendeluhr aus durchsichtigen Platten'), .092, -.21, .75, .0145); F(1, G(12, 'styroschale', 'Styroporschale mit Handgriff, Ring und Papierscheiben'), .235, -.21, -.05); F(1, neu('Zwei Stativbeine', 'stativbeine'), .335, -.19, -.12);
    F(1, G(11, 'resonanzrot', 'Mechanisches Resonanzmodell 346 55, rot', 'resonanzmodell'), .445, -.15, -PI / 2 + .1); F(1, G(10, 'resonanzgrau', 'Mechanisches Resonanzmodell 346 55, grau', 'resonanzmodell'), .575, -.15, PI / 2 - .08); F(1, G(4, 'seilwellengenerator', 'Seilwellengenerator 3B U8431776', 'seilwellen'), .755, -.38); F(1, G(7, 'winkelscheibe', 'Winkelscheibe mit Griff'), .69, -.13); F(1, G(9, 'treppenspirale', 'Schachtel „Rainbow“ mit Treppenspirale'), .79, -.12, .18); F(1, neu('Zwei Messlatten mit Feldern', 'messlatten'), .905, -.12); F(1, neu('Anleitungen auf Papier', 'faltblaetter'), .9, -.24, .1); F(1, G(5, 'kugeloese', 'Weiße Kugel mit Öse'), 1.005, -.15); F(1, G(8, 'kleinteilemotor', 'Kleiner Motor, Rohr und Scheibe'), 1.085, -.13, -.2);
    F(2, G(13, 'mikrofonkabel', 'Kabel mit Übertrager zum Messmikrofon', 'messmikrofon'), .18, -.16, .2); F(2, neu('Satz von 4 Pendeln 342 31', 'pendelstange', undefined, 'pendelstange'), .57, -.42); F(2, neu('Doppelpendel 346 45', 'doppelpendel', undefined, 'doppelpendel'), .62, -.275, .015); F(2, G(14, 'mikrofonetui', 'Etui mit Messmikrofon 03540.00', 'messmikrofon'), .6, -.11, .03);
    F(3, G(15, 'drehantriebkasten', 'Antrieb mit Drehscheibe'), .13, -.19, -.05); F(3, G(16, 'staebeklemmen', 'Stäbe, Klemmen und Metallklotz'), .42, -.18); F(3, neu('Kurze Stange mit Querkopf', 'querkopfstange'), .58, -.13, .35); F(3, G(17, 'schwarzeplatten', 'Schwarze Platten und Folie'), .83, -.2, .02);
    F(4, neu('Zwillingskabel mit Klemmen', 'zwillingskabel'), .17, -.14); F(4, G(19, 'zweistaebe', 'Zwei Stäbe'), .32, -.17); F(4, G(20, 'lautsprecherplatte', 'Lautsprecher auf quadratischem Rahmen'), .5, -.34, .3); F(4, neu('Lautsprecher auf quadratischem Rahmen', 'lautsprecherplatte'), .645, -.37, -.15); F(4, G(18, 'lautsprecherrund', 'Runder Lautsprecher'), .73, -.22); F(4, neu('Schwingungserreger 587 09', 'schwingerreger', undefined, 'schwingerreger'), .93, -.25, .25); F(4, neu('Kabel, gelb', 'gelbkabel'), .5, -.12); F(4, neu('Rote Perle', 'roteperle'), .63, -.08);
    F(5, G(21, 'nebelmaschine', 'Nebelmaschine'), .17, -.24); F(5, G(22, 'kanisterwanne', 'Kanister mit Nebelfluid in der Wanne'), .47, -.22);
    stell(neu('Anschlaghammer', 'gabelhammer', undefined, 'stimmgabeln'), .53, -.07, .1); stell(neu('Paar Stimmgabeln 1700 Hz', 'gabeln1700', undefined, 'gabel1700'), .4, -.09, .2);
  });
  A('A315-R', (s, y) => { // über dem Bücherregal: Ordner, Hefte, Uhr; der Krimskrams vom Foto ist weg
    const T = (n, modell, name, extra) => { const t = fototeil('120830', n); t.modell = modell; if (name) t.n = name; if (extra) t.extra = extra; t.u = []; return t; }, stell = (i, t, x, z, w = 0, h = 0, o = {}) => insFach(app, s, t, [x, (i ? 0 : y[0]) + h, z], w, o);
    for (const n of [0, 3, 4, 5, 14]) fototeil('120830', n).fort = true;
    stell(0, { n: 'Zwei Bücher', modell: 'srbuecher' }, .17, -.19, .06); stell(0, T(1, 'srtastatur', 'Tastatur'), .84, -.16, .03); stell(0, T(2, 'srrouter'), 1.06, -.2, -.08);
    stell(1, T(16, 'srkarton', 'Grauer Karton'), .075, -.14, .02); stell(1, T(17, 'bahnhofsuhrtisch'), .27, -.1, .12); stell(1, T(15, 'heftstapel', 'Stoß Hefte', { h: .19, dick: .0048 }), .455, -.17, .03); stell(1, { n: 'Schachtel zum Grafikrechner', modell: 'gtrschachtel' }, .455, -.115, .04, .191, { schatten: .3 }); stell(1, T(6, 'grafikrechner', 'Grafikrechner CFX-9850GC Plus'), .46, -.115, PI / 2 + .1, .242, { schatten: .3 });
    for (const [n, name, extra, x] of ORDNER) stell(1, T(n, 'aktenordner', name, extra), x, -.158);
  });
  A('A315-S', (s, y) => { // Strahlenschutzschrank
    const stell = (i, n, modell, u, x, z, w = 0, h = 0, o = {}, extra) => insFach(app, s, { n, modell, u, extra }, [x, (i ? 0 : y[0]) + h, z], w, o);
    stell(1, 'Platte mit schwarzem Stoffbezug', 'samtplatte', [], .16, -.11, .12); stell(1, 'Americium-241 im Schraubglas LEYBOLD 559 82', 'amglas', ['americium'], .163, -.125, .1, .0192, { schatten: 0 }); stell(1, 'Kleines Glasröhrchen', 'glasroellchen', [], .055, -.15, .5, 0, { schatten: .2 });
    stell(1, 'Bleiklotz', 'bleiklotz', [], .262, -.2, .05); stell(1, 'Alter Wecker, grün', 'wecker', ['wecker'], .33, -.2, -.1, 0, {}, { m: 'weckergruen' }); stell(1, 'Alter Wecker, cremefarben', 'wecker', ['wecker'], .325, -.095, -.06);
    stell(0, 'Beutel mit Papieren', 'papiertuete', [], .13, -.17, PI / 2 - .1); stell(0, 'Blätter', 'papierblaetter', [], .31, -.16, PI / 2 + .08);
  });
  A('A314-2', (s, y) => {
    const T = n => fototeil('121642', n), stell = (i, t, x, z, w = 0, o) => insFach(app, s, typeof t === 'number' ? T(t) : t, [x, i < 4 ? y[i] : 0, z], w, o), neu = (n, modell, ...u) => ({ n, modell, u });
    stell(0, neu('Weiße Fahrbahnen, vier Stück', 'weissbahn', 'weissebahn'), .57, -.07, .006); stell(0, fototeil('121639', 0), .955, -.312); stell(0, fototeil('121639', 1), .43, -.32, .05); stell(0, neu('Graue Drehscheibe', 'grauscheibe'), .17, -.33);
    stell(1, 0, .37, -.42, .02); stell(1, 6, .27, -.2, .02); stell(1, 1, .67, -.37, .05); stell(1, 2, .85, -.25, -.04); stell(1, 3, .65, -.11); stell(1, neu('Fingerkreisel', 'fingerkreisel'), .765, -.075, .3); stell(1, neu('Kleiner Elektromotor', 'kleinmotor'), .8, -.155, .4); stell(1, 4, .875, -.07, .22); stell(1, neu('Blockbatterie 9 V', 'blockbatterie'), .935, -.13, -.3); stell(1, 5, 1.05, -.125, -.04); stell(1, neu('Modellauto, blau', 'autoblau', 'dardabahn'), .545, -.23, .5); stell(1, neu('Modellauto, rot', 'autorot', 'dardabahn'), .535, -.1, -.35);
    stell(2, 7, .62, -.365); stell(2, 9, .39, -.13, .05); stell(2, 10, .68, -.11, -.03); stell(2, 8, .895, -.095, .25); stell(2, neu('Silberner Laborwagen', 'silberwagen', 'weissebahn'), 1.06, -.26, -.1); stell(2, neu('Silberner Laborwagen', 'silberwagen', 'weissebahn'), 1.055, -.35, .12); stell(2, neu('Newtonsche Wiege', 'newtonwiege', 'newtonwiege'), 1.055, -.1, .08);
    stell(3, neu('Fahrregler der LGB-Gartenbahn', 'lgbtrafo', 'gartenbahn'), .18, -.2, .1); stell(3, 15, .475, -.17, .03); stell(3, 12, .72, -.21, -PI / 2 + .06); stell(3, 14, .865, -.21, -PI / 2 - .08); stell(3, neu('Lok der LGB-Gartenbahn', 'lgblok', 'gartenbahn'), 1.025, -.2, -PI / 2 + .05);
    stell(4, 19, .64, -.17, -.05); stell(4, neu('Fahrradreifen', 'fahrradreifen', 'fahrradreifen'), .68, -.43); stell(4, neu('Motor zum Fahrradreifen', 'radmotor', 'fahrradreifen'), .19, -.25, .12);
    anTuer(s, 1, q => { for (const [x, n, z] of [[-.075, 0, -.006], [-.1, .008, -.03], [-.165, -.004, -.006], [-.245, .006, -.006], [-.3, .055, -.028], [-.43, -.075, -.028]]) gleisdran(q, x, .72, n, z); q.kasten('gelb', .04, 1.05, .003, -.19, .73, -.003).kasten('grau', .55, .045, .004, -.285, 1.16, -.052).kasten('grau', .54, .1, .004, -.28, .19, -.056).kasten('grau', .54, .004, .054, -.28, .142, -.029); for (const x of [-.008, -.556]) q.kasten('grau', .004, .045, .05, x, 1.16, -.026).kasten('grau', .004, .1, .054, x, .19, -.029); });
    anTuer(s, -1, q => q.kasten('leiste', .15, .045, .075, .3, .33, -.042)); const roehren = anTuer(s, -1, q => { for (const [x, m] of [[.27, 'blau'], [.335, 'kork']]) q.zyl('glas', .0165, 1.08, x, .88, -.042, { n: 26, offen: true }).zyl('metall', .0045, .82, x + .004, .79, -.042, { rz: .006, n: 12 }).zyl(m, .0185, .035, x, 1.43, -.042, { n: 24 }).zyl('glas', .004, .07, x, 1.48, -.042, { n: 12 }); q.rohr('nylon', [[.25, 1.27, -.062], [.3, 1.262, -.066], [.355, 1.27, -.062]], .0016, 8).rohr('nylon', [[.25, 1.27, -.022], [.3, 1.262, -.018], [.355, 1.27, -.022]], .0016, 8); });
    // Die Fallröhren kommen für den Versuch an die Vakuumpumpe in A313. Solange sie dort stehen, fehlen sie an der Tür
    roehren.userData.fort = () => app.vakuum?.rohr; const griff = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.2, .06)); griff.visible = false; griff.position.set(.303, .9, -.042); roehren.add(griff);
    griff.userData.aktion = { get raeume() { return s.offen > .5 && roehren.visible && !spielt() ? ['A314'] : []; }, reichweite: 2.8, u: ['fallroehren'], text: 'Fallröhren an die Vakuumpumpe in A313 bringen', tun: () => app.versuchsliste.starte('fallroehren') };
  });
  A('A314-3', (s, y) => {
    const T = (n, modell) => { const t = fototeil('121703', n); if (modell) t.modell = modell; return t; }, stell = (i, t, x, z, w = 0, o) => insFach(app, s, t, [x, i < 6 ? y[i] : 0, z], w, o), neu = (n, modell, ...u) => ({ n, modell, u });
    stell(0, neu('Bohrmaschine mit Bremszylinder', 'bohrmaschine', 'wirkungsgrad'), .22, -.17, .08); stell(0, neu('Klemmblock mit Metallarm', 'klemmblock', 'wirkungsgrad'), .345, -.42, .02); stell(0, T(3), .68, -.2, .03, { imFach: 'handykistegruen' }); stell(0, T(1), .97, -.22, -.03, { imFach: 'handykisteblau' });
    stell(1, T(6), .41, -.24, .02); stell(1, T(4), .85, -.3); stell(1, T(5, 'klotzkasten'), 1.03, -.17, -.05);
    stell(2, T(11, 'peltonkasten'), .2, -.22, .04); stell(2, T(9, 'halbkreis'), .5, -.2, -.2); stell(2, T(8, 'winkelplatte'), .74, -.21, .04); stell(2, T(12, 'bretterstapel'), 1.03, -.245);
    stell(3, T(16, 'schleifpapier'), .24, -.21, .08); stell(3, neu('Kästchen mit kleinen Stahlkugeln', 'kugelkasten', 'springkugel'), .72, -.13, -.12); stell(3, T(15), .93, -.19, .03);
    stell(4, T(19, 'kabelring'), .19, -.2, .3); stell(4, T(18), .5, -.18, .1);
    stell(5, T(22, 'messstaebe'), .34, -.2, .03); stell(5, T(21, 'keilschale'), .88, -.17, -.05);
    stell(6, T(24), .84, -.25);
  });
  // Holzkästen je achtmal. Fotografiert sind weniger, die übrigen sind Kopien. Optikkästen sind flacher als Elektronikkästen
  const kopie = t => ({ n: t.n, modell: t.modell, u: t.u }), OH = KASTEN.h + .0012, EH = KOFFER_H + .0012;
  A('A314-7', (s, y) => { // zwei Stapel zu vier, die lange Seite mit dem Schild nach vorn
    const T = n => fototeil('121845', n); [[13, 12, 10, 8], [11, 9, 7, 0]].forEach((q, i) => stapel(q.map((n, j) => insFach(app, s, n ? T(n) : kopie(T(13)), [i ? .868 : .294, y[1] + j * OH, -.245 + [0, .004, -.003, .002][j]], -PI / 2 + [.006, -.01, .008, -.004][j], { tun: optik, schatten: j ? 0 : .45 })), OH));
    const F = n => fototeil('121836', n), stell = (i, t, x, z, w = 0, o, h = 0) => insFach(app, s, t, [x, (i < 5 ? y[i] : 0) + h, z], w, o), neu = (n, modell, extra, ...u) => ({ n, modell, extra, u }), glas = { schatten: .25 }, mit = (t, modell) => { t.modell = modell; return t; };
    // oben: zwei Stickstoffbehälter, die Kiste zum Ölfleckversuch, Kanister und Flaschen
    stell(0, neu('Stickstoffbehälter, Aluminium', 'dewaralu', undefined, 'stickstoff'), .16, -.24, .12); stell(0, neu('Stickstoffbehälter im Drahtkorb', 'dewarkorb', undefined, 'stickstoff'), .38, -.23, -.15); fuelleOelkiste(app, stell(0, neu('Kiste „Ölfleck-Versuch“', 'oelkiste', undefined, 'oelfleck'), .59, -.2, -.02));
    stell(0, neu('Kanister', 'kanister'), .81, -.2, -.1); stell(0, neu('Spritzflasche', 'spritzflasche'), .975, -.17, .3); stell(0, neu('Kleine Spritzflasche', 'spritzflasche'), .93, -.4, 2); stell(0, neu('Flasche mit blauem Deckel', 'leichtbenzin'), 1.075, -.33, .4);
    // unter den Optikkästen: lange Schachteln mit U-Rohren und die Wasserschale
    stell(2, neu('Schachtel mit U-Rohren', 'urohrkarton', undefined, 'urohr'), .32, -.2, -.02); stell(2, neu('Große Wasserschale', 'wasserschale', undefined, 'oelfleck'), .87, -.22, .02);
    stell(3, neu('Schachtel für die Acrylplatte', 'plattenkarton'), .79, -.36, .01); stell(3, neu('U-Rohr auf Acrylplatte', 'urohrplatte', undefined, 'urohr'), .79, -.36, .01, { imFach: 'urohrflach', schatten: 0 }, .004); stell(3, neu('Schachtel mit Glasrohren und Bürette', 'rohrkarton'), .4, -.13, -.015); stell(3, neu('Gummiball zum U-Rohr', 'ballpumpe', undefined, 'urohr'), .85, -.12, .5); stell(3, neu('Kreuzfuß', 'kreuzfuss'), 1.0, -.15, .1);
    // darunter Laser, Kohlebogenlampe, Vorschaltwiderstand und Glasgefäße
    stell(4, mit(F(9), 'henelaser'), .085, -.21, .06); stell(4, F(6), .205, -.27, .2); stell(4, mit(F(8), 'vorschaltwiderstand'), .325, -.23, .05); stell(4, neu('Glasflasche mit Ablauf', 'abklaerflasche'), .49, -.2, 0, glas); stell(4, neu('Glasglocke', 'glasglocke'), .68, -.36, 0, glas); stell(4, neu('Glasbecken, flach', 'becken', { b: .25, h: .13, t: .13 }), .735, -.13, -.08, glas); stell(4, neu('Glasbecken, zwei ineinander', 'becken', { b: .21, h: .25, t: .34, innen: [[.12, .19, .1, .01, .02, .1], [.11, .1, .06, .01, .11, .1]] }), 1.01, -.23, -.03, glas);
    stell(5, mit(F(12), 'phyweschachtel'), .085, -.16, -.35); stell(5, neu('Glasbecken, groß', 'becken', { b: .24, h: .25, t: .3, innen: [[.15, .22, .15, .02, -.03, 0]] }), .27, -.24, .03, glas); stell(5, neu('Kunststoffrohr mit Muffe', 'pvcrohr'), .47, -.2);
    [[.62, -.12, .045, .13, 1], [.71, -.17, .042, .12, 1], [.8, -.13, .044, .125, 1], [.905, -.12, .05, .14, 0], [1.03, -.16, .058, .15, 0], [.62, -.3, .05, .14, 0], [.76, -.31, .055, .13, 0], [.89, -.29, .046, .12, 0], [1.02, -.33, .05, .13, 0]].forEach(([x, z, r, h, henkel], i) => stell(5, neu('Becherglas', 'becherglas', { r, h, henkel: !!henkel }), x, z, .4 * Math.sin(i * 3), glas));
  });
  A('A314-6', (s, y) => { // zwei Stapel zu drei, zwei weitere Kästen darunter
    const T = n => fototeil('121817', n); [[22, 20, 0], [23, 21, 0]].forEach((q, i) => stapel(q.map((n, j) => insFach(app, s, n ? T(n) : kopie(T(24)), [i ? .868 : .294, y[3] + j * OH, -.245 + [0, .003, -.004][j]], -PI / 2 + [-.005, .012, -.007][j], { tun: optik, schatten: j ? 0 : .45 })), OH));
    stapel([T(24), kopie(T(24))].map((t, j) => insFach(app, s, t, [.868, j * OH, -.245], -PI / 2 + j * .01, { tun: optik, schatten: j ? 0 : .45 })), OH);
    const stell = (i, t, x, z, w = 0, o, h = 0) => insFach(app, s, t, [x, y[i] + h, z], w, o), neu = (n, modell, ...u) => ({ n, modell, u }), leer = m => ({ schatten: m ? 0 : .45 });
    const paare = (l, h) => { const m = l.length / 2; for (let i = 0; i < m; i++) stapel([l[i], l[i + m]], h); }; paare([5, 6, 7, 8, 1, 2, 3, 4].map((n, i) => stell(0, fuelleMec(app, T(n)), .095 + (i % 4) * .166, -.19 + (i > 3 ? .003 : 0), .012 * Math.sin(i * 5), leer(i > 3), i > 3 ? MEC_H + .0005 : 0)), MEC_H + .0005); { const kit = 'Eschke-Bausatz, noch nicht zusammengebaut', noch = 'Elektro-Bausatzmotor nach Eschke'; stell(0, T(9), .8, -.085, -.2); stell(0, neu(noch, 'eschke', 'eschke'), 1.02, -.09, .14); stell(0, neu(noch, 'eschke', 'eschke'), .8, -.225, .1); stell(0, neu(noch, 'eschke', 'eschke'), 1.01, -.23, -.1); stell(0, neu('Grundplatten zum Eschke-Motor', 'eschkeplatten', 'eschke'), .8, -.385, .05); stell(0, neu(kit, 'eschkebausatz', 'eschke'), 1.02, -.385, -.06); stell(0, neu(kit, 'eschkebausatz', 'eschke'), 1.018, -.38, .04, { schatten: 0 }, .03); stell(0, neu(kit, 'eschkebausatz', 'eschke'), 1.024, -.387, -.02, { schatten: 0 }, .06); }
    stell(1, T(11), .18, -.24, .004); stell(1, T(12), .522, -.24, -.004); stell(1, neu('Lautsprecher, schwarz', 'boxschwarz'), .835, -.2, .3); { const t = T(13); t.modell = 'boxbeige'; stell(1, t, 1.0, -.22, -.12); }
    paare([17, 18, 19, 14, 15, 16].map((n, i) => stell(2, T(n), .215 + (i % 3) * .34, -.24 + (i > 2 ? .004 : 0), .004 * Math.sin(i * 4), leer(i > 2), i > 2 ? PS.fuss + PS.h + .003 : 0)), PS.fuss + PS.h + .003);
  });
  A('A314-5', (s, y) => { // vier Stapel zu zwei
    const T = n => fototeil('121801', n); for (const [n, x, h] of [[42, .294, y[6]], [41, .868, y[6]], [44, .294, 0], [43, .868, 0]]) stapel([0, 1].map(j => insFach(app, s, j ? T(n) : kopie(T(n)), [x + (j - .5) * .012, h + j * EH, -.27], (j - .5) * .018, { tun: elektro, schatten: j ? 0 : .45 })), EH);
    for (const [n, x, j] of [[2, .294, 0], [0, .294, 1], [3, .868, 0], [1, .868, 1]]) insFach(app, s, fototeil('121801', n), [x, y[0] + j * .0865, -.25], j ? .02 : -.012, { tun: starte('statik', 'Versuch „Kräfte in Konstruktionen“ aufbauen'), schatten: j ? 0 : .45 });
    const stell = (i, t, x, z, w = 0, o, h = 0) => insFach(app, s, t, [x, y[i] + h, z], w, o), neu = (n, modell, extra, ...u) => ({ n, modell, extra, u }), setz = (n, inhalt, b, h, t = .32, schild = false) => neu(n, 'setzkasten', { b, t, h, in: inhalt, schild }), leer = m => ({ schatten: m ? 0 : .45 });
    const paare = (l, h) => { const m = l.length / 2; for (let i = 0; i < m; i++) stapel([l[i], l[i + m]], h); }; paare([5, 6, 7, 8, 9, 10, 11, 12].map((n, i) => stell(1, fuellePhycon(app, T(n)), .1 + (i % 4) * .166, -.16 + (i > 3 ? .004 : 0), .01 * Math.sin(i * 5), leer(i > 3), i > 3 ? .0835 : 0)), .0835); { const t = T(4); t.modell = 'cassykarton'; stell(1, t, .935, -.17, -.05); }
    [['Setzkasten mit Kabeln', 'kabel'], ['Setzkasten mit Fühlerkabeln', 'fuehler'], ['Setzkasten, leer', 'leer']].forEach(([n, i], k) => stell(2, setz(n, i, .235, .078), .15 + k * .262, -.2, .01 * (k - 1))); stell(2, neu('Blauer Lagerkasten mit Kabeln', 'lagerkasten', { m: 'stapelblau', b: .22, t: .3, h: .078, in: 'kabel' }), .945, -.2, -.03);
    // acht Mobile-CASSY 2: drei Stapel zu zwei, daneben zwei einzelne
    const C = [[.075, -.38, .1, 0], [.09, -.14, -.35, 0], [.2, -.33, -.05, 0], [.2, -.325, -.02, 1], [.31, -.34, .03, 0], [.312, -.335, .06, 1], [.42, -.34, -.02, 0], [.422, -.337, .01, 1]].map(([x, z, w, h], i) => { const t = i < 4 ? T([17, 18, 19, 21][i]) : neu('Mobile-CASSY 2 LEYBOLD', 'mobilcassy', undefined, 'mobilcassy'); t.modell = 'mobilcassy'; return stell(3, t, x, z, w, leer(h), h * .0405); }); for (const i of [2, 4, 6]) stapel([C[i], C[i + 1]], .0405);
    stell(3, setz('Setzkasten mit Schachteln', 'schachteln', .2, .1), .59, -.18, .015); stell(3, setz('Setzkasten mit Netzteilen', 'netzteile', .2, .1), .806, -.18, -.01); stell(3, setz('Setzkasten mit Netzteilen', 'netzteile', .2, .1, .32, true), 1.025, -.19, -.03);
    // Multimeter: jedes ist ein eigenes Gerät und lässt sich einzeln nehmen
    for (const [k, [x, z]] of [[.095, -.4], [.19, -.41], [.085, -.24], [.18, -.235]].entries()) stapel([0, 1, 2].map(j => stell(4, neu('Digitalmultimeter VOLTCRAFT VC150', 'vc150', undefined, 'vc150'), x + .004 * Math.sin(j * 4 + k), z + .006 * Math.sin(j * 3 + k), .05 * Math.sin(j * 5 + k * 2) - (k > 1 ? .12 : 0), leer(j), j * .0385)), .0385);
    for (const k of [0, 1, 2, 3]) stapel((k < 3 ? [0, 1, 2, 3] : [0, 1, 2]).map(j => { const t = !k && !j ? T(28) : k === 1 && !j ? T(31) : neu('Digitalmultimeter VOLTCRAFT VC272', 'vc272', undefined, 'vc272'); return stell(4, t, .297 + k * .0965 + .0015 * Math.sin(j * 4 + k), -.31 + .004 * Math.sin(j * 3 + k), .02 * Math.sin(j * 5 + k * 2), leer(j), j * .0415); }), .0415);
    { const t = T(35); t.modell = 'vcheft'; stell(4, t, .13, -.075, -.16 - PI / 2); const f = T(27); f.modell = 'flachkarton'; stell(4, f, .73, -.33, .03); const l = T(25); l.n = 'Kästen mit Lämpchen'; l.modell = 'birnenkasten'; stell(4, l, .965, -.27, -.15); const b = T(32); b.n = 'Dose mit Batterien'; b.modell = 'batteriedose'; stell(4, b, 1.06, -.12, -.12); }
    stell(4, neu('Kästen mit Sicherungen', 'sicherungskasten'), .855, -.35, .04); stell(4, neu('Kästen mit Schrauben', 'schraubenkasten'), 1.08, -.36, -.3); stell(4, neu('Batterien AAA im Vorratspack', 'batteriepack'), .36, -.1, .12); stell(4, neu('Batterie, Baby (C)', 'monozelle'), .7, -.13);
    stell(5, neu('Lagerkasten mit Tüten und Schachteln', 'lagerkasten', { m: 'stapelpetrol', b: .19, t: .36, h: .125, in: 'tueten' }), .12, -.21, .02); stell(5, setz('Setzkasten mit Thermoelementen', 'fuehler', .125, .12, .34, true), .295, -.2); stell(5, setz('Setzkasten mit Messleitungen', 'kabel', .125, .12, .34, true), .43, -.2, .01);
    stell(5, neu('Blaue Wanne mit Lampenfassungen', 'wanne', { in: 'fassungen' }), .665, -.21); stell(5, neu('Blaue Wanne mit elektronischen Bauteilen', 'wanne', { in: 'bauteile' }), .99, -.21, -.01);
  });
  A('A314-4', (s, y) => {
    const T = n => fototeil('121730', n), stell = (t, x, h, z, w, o) => insFach(app, s, t, [x, y[0] + h, z], w, o);
    // oben: Timer an den Seiten, in der Mitte die beiden Drehwaagen, hinten die Skala, vorn das Zubehör
    stell(T(9), .135, 0, -.4, .03); stell(T(2), .135, .262, -.4, -.02, { schatten: 0 }); stell(T(12), .13, 0, -.135, .09); stell(T(6), 1.03, 0, -.4, -.03); stell(T(1), 1.03, .262, -.4, .02, { schatten: 0 }); stell(T(11), 1.035, 0, -.135, -.09);
    { const t = T(3); t.fest = true; insFach(app, s, t, WAAGENPLATZ, 0, { tun: starte('cavendish', 'Cavendish-Versuch aufbauen') }); } // ist an der Schrankwand festgeschraubt
    stell(T(4), .415, 0, -.215, .06); stell({ n: 'Styroporblock für die Bleikugeln', modell: 'schaumblock' }, .31, 0, -.39, .1); stell({ n: 'Zwei Bleikugeln, je 1,5 kg', modell: 'bleikugeln', u: ['drehwaage'] }, .31, .012, -.39, .1, { schatten: 0 }); T(5).fort = true;
    { const t = T(7); t.modell = 'klebeband'; stell(t, .33, 0, -.12, .3); } stell({ n: 'Papierskala für den Lichtzeiger', modell: 'skalenband', u: ['drehwaage'] }, .6, 0, -.475, 0, { schatten: 0 }); stell(T(8), .75, 0, -.25, .25); { const t = T(10); t.modell = 'waagenheft'; stell(t, .575, 0, -.1, .04); } stell({ n: 'Linse in Fassung', modell: 'linsefassung' }, .81, 0, -.105, -.1);
    // darunter die Setzkästen, je Fach gleichmäßig verteilt; Breite und Tiefe wie beim herausgezogenen Kasten
    const reihe = (h, foto, liste) => { const M = liste.map(n => typeof n === 'number' ? KAESTEN[foto][n].slice(2, 4) : n.slice(1)), luecke = (B - M.reduce((a, [b]) => a + b, 0)) / (liste.length + 1); let x = luecke; liste.forEach((n, i) => { const [b, t] = M[i]; insFach(app, s, typeof n === 'number' ? fototeil(foto, n) : n[0], [x + b / 2, h, -.025 - t / 2], .012 * Math.sin(i * 7.3 + h * 40), { schatten: .4 }); x += b + luecke; }); };
    reihe(y[1], '121730', [20, 18, 19, 16, 17, 15, 13, 14]); reihe(y[2], '121730', [25, 21, 24, 23, 22]); reihe(y[3], '121730', [31, 30, 33, 28, 32, 27, 26, 29]);
    reihe(y[4], '121734', [5, 1, 3, 4, 0, 2]); reihe(y[5], '121734', [6, 7, 9, 11, 10, 8]); const mappe = fototeil('121734', 14); mappe.modell = 'mappe'; reihe(y[6], '121734', [13, 12, 16, 15, [mappe, .08, .29]]);
    insFach(app, s, fototeil('121734', 17), [.2, 0, -.2], 0); insFach(app, s, fototeil('121734', 18), [.77, 0, -.13], 0);
  });
}
