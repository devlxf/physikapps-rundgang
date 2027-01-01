// Die blauen Kästen in Schrank A314-4: Was drinliegt, liegt nach dem Herausziehen als
// 3D-Teil darin und lässt sich einzeln nehmen. Zuordnung nach den Etiketten (Fach 5–23)
// und den Fotos der geöffneten Kästen; bei den Kästen mit Strichzeichnung zählt die Zeichnung.
// Schlüssel: Foto und Platz auf dem Foto wie in daten/lehrmittel.json.
// zub: So heißt das Teil im Fahrbahnversuch (ZUBEHOER in versuch.js).
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { Sammler } from './bau.js';
import { MODELLE } from './modelle.js';
import { schrift, seiten } from './nachbau.js';
import { einlage, datenblatt } from './elektrostatik.js';
import * as lehr from './lehrmittel.js';
import './mechanikteile.js';

const PI = Math.PI, T = (n, modell, zahl = 1, mehr = {}) => ({ n, modell, zahl, ...mehr });
// Der Kasten der Luftkissenbahn ist von Hand eingeräumt, Reihenfolge wie im Inhalt: [x, Höhe, z, Drehung, schief]
const BAHNFACH = (() => {
  const je = (n, f) => Array.from({ length: n }, (_, i) => f(i)), q = PI / 2;
  return [...je(3, i => [-.124 + i * .101, 0, .061, q, 0]), [.043, 0, -.018, 0, .05], [.073, 0, -.018, 0, -.04], [-.022, 0, -.018, 0, .02], [.104, 0, -.016, 0, .1], [.13, 0, -.018, 0, -.1], ...je(4, i => [-.054 + i * .05, 0, -.094, 0, .02]), ...je(5, i => [.139 + i % 2 * .023, (i >> 1) * .0034, .078, q, .06 * (i - 2)]), ...je(3, i => [.137 + i % 2 * .024, 0, -.112 + (i >> 1) * .03, q, .05]), [-.055, 0, -.044, 0, .1], [-.009, 0, -.044, 0, -.08], [.031, 0, -.046, 0, .1], [.066, 0, -.046, 0, -.05], [.105, 0, -.045, 0, .1], [.15, 0, -.046, 0, -.1], [-.146, 0, -.09, 0, 0], ...je(8, i => [-.097, (i & 3) * .0072, i < 4 ? -.109 : -.073, 0, i * .7]), ...je(6, i => [-.097, i * .0022, -.045, 0, i * .9])];
})();
export const KAESTEN = {
  '121730': {
    20: ['Fach 5', ['Startvorrichtung', '11309.00'], .115, .3, [T('Startvorrichtung', 'm_start', 4, { zub: 'start' })]],
    18: ['Fach 6', ['Drahtauslöser'], .115, .3, [T('Drahtauslöser', 'm_ausloeser', 4)]],
    19: ['Fach 7', ['Gabellichtschranke', 'Blende · Halter'], .19, .3, [T('Gabellichtschranke', 'm_gabel', 4, { zub: 'schranken' }), T('Halter für Lichtschranke', 'm_gabelhalter', 3), T('Blende 100 mm', 'm_blende', 2), T('Gewindestange', 'm_gewinde', 3)]],
    16: ['Fach 8', ['Halter für Umlenkrolle', 'Umlenkrolle 11305.10'], .125, .3, [T('Halter für Umlenkrolle, schwarz', 'm_ublock', 3), T('Umlenkrolle', 'm_umlenk', 4, { zub: 'rolle' }), T('Halter für Umlenkrolle, blau', 'm_blauhalter', 2)]],
    17: ['Fach 9', ['Endhalter · Gabel', 'Gummiband'], .115, .3, [T('Endhalter', 'm_endhalter', 4), T('Gabel mit Stecker', 'm_gummigabel', 3), T('Gummiband für Gabel', 'm_gummi', 3)]],
    15: ['Fach 10', ['Nadel · Platte', 'Magnet · Röhrchen'], .115, .3, [T('Nadel mit Stecker', 'm_nadel', 4), T('Platte mit Stecker', 'm_platte', 3), T('Haltemagnet mit Stecker', 'm_magnet', 4), T('Röhrchen mit Stecker', 'm_roehrchen', 4)]],
    13: ['Fach 11', ['Gewicht 400 g', 'Haltebolzen · 1 g'], .115, .3, [T('Gewicht 400 g', 'm_klotz400', 4, { zub: 'last' }), T('Haltebolzen', 'm_bolzen', 3), T('Schlitzgewicht 1 g', 'm_schlitz1', 5)]],
    14: ['Fach 12', ['Schlitzgewichte', 'Gewichtsteller'], .115, .3, [T('Gewichtsteller 10 g', 'm_teller', 3, { zub: 'gewichte' }), T('Schlitzgewicht 50 g', 'm_schlitz50', 5), T('Schlitzgewicht 10 g', 'm_schlitz10', 8)]],
    25: ['Fach 13', ['Messwagen', '11306.00'], .2, .3, [T('Messwagen', 'm_wagen', 4, { zub: 'wagen' })]],
    21: ['Fach 14', ['Messwagen mit Antrieb', '11061.00'], .2, .3, [T('Messwagen mit Antrieb', 'm_motorwagen', 3)]],
    24: ['Fach 15', ['Explosionsvorrichtung', 'Stange · Halter'], .125, .3, [T('Explosionsvorrichtung', 'm_explosion', 3), T('Stange mit Bohrung', 'm_lochstab', 3), T('Kraftmesserhalter', 'm_kmhalter', 3), T('Halter für Umlenkrolle, blau', 'm_blauhalter', 1)]],
    23: ['Fach 16', ['Fangschalter'], .19, .3, [T('Fangschalter', 'm_fang', 5)]],
    22: ['Fach 17', ['Auslöser mit Kugel'], .15, .24, [T('Auslöser für Fallkugel', 'm_kugelausloeser', 5), T('Stahlkugel', 'm_stahlkugel', 3)], 'sichtblau'],
    31: ['Fach 18', ['Kraftmesser 1 N'], .105, .26, [T('Kraftmesser 1 N', 'm_kraft1', 4)]], 30: ['Fach 19', ['Kraftmesser 2 N'], .105, .26, [T('Kraftmesser 2 N', 'm_kraft2', 5)]], 33: ['Fach 20', ['Kraftmesser 5 N'], .105, .26, [T('Kraftmesser 5 N', 'm_kraft5', 4)]],
    28: ['Fach 21', ['Kraftmesser 10 N'], .105, .26, [T('Kraftmesser 10 N', 'm_kraft10', 5)]], 32: ['Fach 22', ['Kraftmesser 20 N'], .105, .26, [T('Kraftmesser 20 N', 'm_kraft20', 4)]], 27: ['Fach 23', ['Kraftmesser 100 N'], .105, .26, [T('Kraftmesser 100 N', 'm_kraft100', 3)]],
    26: ['Kleinteile', [], .15, .24, [T('Haken mit Gewinde', 'm_haken', 8), T('Stahlkugel', 'm_stahlkugel', 2)], 'sichtblau'],
    29: ['Klemmen', ['Haken'], .15, .24, [T('Klemme', 'm_klemme', 6), T('Haken mit Gewinde', 'm_haken', 5), T('Kraftmesser 10 N', 'm_kraft10', 1)], 'sichtblau'],
  },
  '121734': {
    5: ['Reiter · Stäbe', [], .12, .36, [T('Reiter für Stäbe', 'm_reiter', 4), T('Stab 25 cm', 'm_stab', 4)]],
    1: ['Wagen', [], .22, .36, [T('Wagen für Schülerversuche', 'm_schuelerwagen', 5)]],
    3: ['Messschieber', ['Schnur'], .12, .36, [T('Messschieber', 'messschieber', 2), T('Rolle Schnur', 'm_schnur', 2)]],
    4: ['Klötze · Lot', [], .12, .36, [T('Plattensatz', 'm_plattensatz', 2), T('Reibungsklotz mit Haken', 'm_reibklotz', 2), T('Lot', 'm_lot', 2)]],
    0: ['Gewichtsteller', ['Schlitzgewichte'], .25, .36, [T('Gewichtsteller 10 g', 'm_teller', 6, { zub: 'gewichte' }), T('Schlitzgewicht 50 g', 'm_schlitz50', 10), T('Schlitzgewicht 10 g', 'm_schlitz10', 12), T('Stahlkugel', 'm_stahlkugel', 4)]],
    2: ['Stoppuhr', ['Maßband'], .12, .36, [T('Stoppuhr', 'm_stoppuhr', 3), T('Maßband 2 m', 'm_massband', 2), T('Maßband 2 m, rot', 'm_massband', 1, { extra: { farbe: 'rot' } }), T('Gelbe Klemmleiste', 'm_gelbclip', 6)]],
    6: ['Rollen am Stiel', [], .13, .36, [T('Rolle 65 mm am Stiel', 'm_stielgross', 3), T('Rolle 40 mm am Stiel', 'm_stielklein', 3)]],
    7: ['Lose Rollen', ['Doppelrollen'], .22, .36, [T('Doppelrolle 65/40 mm', 'm_doppelrolle', 3), T('Lose Rolle 65 mm mit Haken', 'm_losgross', 3), T('Lose Rolle 40 mm mit Haken', 'm_losklein', 4)]],
    9: ['Waagschalen', [], .24, .36, [T('Waagschale mit Bügel', 'm_waagschale', 6)]],
    11: ['Wägesatz', [], .15, .36, [T('Wägesatz', 'm_waegesatz', 4)]],
    10: ['Nadelstäbe', [], .2, .36, [T('Stab mit Spitze', 'm_nadelstab', 6), T('Golfball', 'm_golfball', 1)]],
    8: ['Kugeln', [], .15, .36, [T('Kugel mit Öse, silbern', 'm_holzkugel', 2, { extra: { r: .034, m: 'mtstyropor' } }), T('Kugel mit Öse, rot', 'm_holzkugel', 2, { extra: { r: .032, m: 'rot' } }), T('Golfball', 'm_golfball', 1)], 'sichtblau'],
    13: ['Hebel', ['Skala mit Zeiger'], .23, .46, [T('Hebel 42 cm', 'm_hebel', 4), T('Skala mit Zeiger', 'm_hebelskala', 3)]],
    12: ['Schraubenfedern', ['3 N/m · 20 N/m'], .22, .3, [T('Schraubenfeder 3 N/m', 'm_feder3', 6), T('Schraubenfeder 20 N/m', 'm_feder20', 6)]],
    16: ['Fach 3', ['Netzgerät 5 VDC'], .22, .34, [T('Netzgerät 5 V', 'm_netz5', 4)]],
    15: ['Fach 4', ['Netzkabel'], .22, .34, [T('Netzkabel', 'm_netzkabel', 4)]],
    18: ['', [], .7, .16, [T('Stativstange 60 cm', 'm_stab', 5, { extra: { l: .6, r: .005 } }), T('Stativstange 25 cm', 'm_stab', 4, { extra: { l: .25, r: .005 } }), T('Doppelmuffe', 'm_muffe', 6)]],
  },
  '120736': { // Hängeschrank in A315: cremefarbener Kasten, von Hand beschriftet
    0: ['Luftkissenbahn', [], .366, .27, [...[1, 2].map(nr => T(`Schlitten ${nr}, 200 g mit Blende`, 'lkschlitten', 1, { extra: { nr, blende: .1 } })), T('Schlitten, 170 g', 'lkschlitten', 1, { extra: {} }), T('Blende 25 mm', 'lkblende25', 2), T('Blende 100 mm', 'm_blende', 1), T('Halter mit Stecker', 'lkhalter', 2), T('Gabel mit Stecker', 'm_gummigabel', 4), T('Gummiband', 'm_gummi', 5), T('Platte mit Stecker', 'm_platte', 3), T('Haken mit Stecker', 'm_haken', 2), T('Röhrchen mit Stecker', 'm_roehrchen', 2), T('Nadel mit Stecker', 'm_nadel', 2), T('Spule 400 Windungen', 'lkspule', 1), T('Schlitzgewicht 50 g', 'm_schlitz50', 8), T('Schlitzgewicht 1 g', 'm_schlitz1', 6)], 'kastencreme', BAHNFACH],
  },
};
const name = (foto, i) => `mkschild${foto}_${i}`, HOCH = .1;

// Mit blauem Filzstift direkt auf den Kasten geschrieben
const handschrift = titel => ({ map: () => leinwand(900, 260, (g, b, h) => { g.fillStyle = '#e9e4d2'; g.fillRect(0, 0, b, h); g.fillStyle = '#2f7fc4'; g.textBaseline = 'middle'; g.font = '500 118px "Comic Sans MS", "Segoe Print", "Bradley Hand", "Comic Neue", cursive'; const k = Math.min(1, 780 / (g.measureText(titel).width + 5 * titel.length)); [...titel].reduce((x, z, i) => { g.font = `500 ${116 + 7 * Math.sin(i * 2.3)}px "Comic Sans MS", "Segoe Print", "Bradley Hand", "Comic Neue", cursive`; g.save(); g.scale(k, 1); g.translate(x, h / 2 + 5 * Math.sin(i * 1.9)); g.rotate(.03 * Math.sin(i * 3.1)); g.fillText(z, 0, 0); const w = g.measureText(z).width; g.restore(); return x + w + 5; }, 60); }), roughness: .5 });
function etikett(titel, zeilen, unten) {
  return { map: () => leinwand(420, 260, (g, b, h) => { g.fillStyle = unten ? '#1597dc' : '#f7f6f1'; g.beginPath(); g.fillRect(0, 0, b, h); if (unten) { g.fillStyle = '#f6f5ef'; g.beginPath(); g.roundRect(18, 18, b - 36, h - 36, 22); g.fill(); } const px = Math.min(64, 610 / Math.max(6, titel.length)); schrift(g, titel, b / 2, zeilen.length ? 78 : h / 2, px, '#17191c', 800); zeilen.forEach((z, i) => schrift(g, z, b / 2, 140 + i * 46, Math.min(40, 640 / Math.max(10, z.length)), '#26292e', 500)); }), roughness: .55 };
}
neueMaterialien(Object.fromEntries(Object.entries(KAESTEN).flatMap(([foto, k]) => Object.entries(k).filter(([, v]) => v[0]).map(([i, [t, z]]) => [name(foto, i), foto === '120736' ? handschrift(t) : etikett(t, z, foto === '121734' && ![15, 16].includes(+i))]))));
neueMaterialien({ kastenblau: { color: '#232653', roughness: .42 }, sichtblau: { color: '#2b8fcf', roughness: .4 } });

function schale(s, { b, t, m, schild }) {
  const creme = m === 'kastencreme', h = creme ? .125 : HOCH, w = .0035, sicht = m === 'sichtblau'; s.kasten(m, b, .004, t, 0, .003, 0); for (const v of seiten) s.kasten(m, w, h, t, v * (b - w) / 2, h / 2, 0).kasten(m, .008, .004, t + .004, v * (b / 2 + .001), h, 0); s.kasten(m, b, h, w, 0, h / 2, -(t - w) / 2).kasten(m, b + .008, .004, .008, 0, h, -(t / 2 + .001));
  const vorn = sicht ? h * .55 : h; s.kasten(m, b, vorn, w, 0, vorn / 2, (t - w) / 2).kasten(m, b + .006, .004, .008, 0, vorn, t / 2 + .001); if (b > .5) for (let i = 1; i < 7; i++) for (const v of seiten) s.kasten(m, .005, h - .006, .003, -b / 2 + i * b / 7, h / 2, v * (t / 2 + .001));
  if (schild && creme) s.dazu(schild, new THREE.PlaneGeometry(b * .86, b * .86 * 260 / 900), 0, h * .5, t / 2 + .0008); else if (schild) { const H = Math.min(.05, vorn - .008), B = Math.min(b - .02, H * 420 / 260); s.dazu(schild, new THREE.PlaneGeometry(B, B * 260 / 420), b > .17 && !sicht ? -b / 2 + B / 2 + .012 : 0, vorn - B * 130 / 420 - .006, t / 2 + .0008); }
}
// Teile reihenweise von vorn nach hinten einlegen; ist der Boden voll, kommt die nächste Lage darauf
function einpacken(liste, b, t) {
  const B = b - .014, T = t - .014, aus = []; let x = -B / 2, z = T / 2, tief = 0, lage = 0, hoch = 0;
  for (const [i, k] of liste.entries()) {
    const laengs = k.x > k.z, dreh = (laengs && k.x > B - .02) || (!laengs && k.z > T - .02) || (!laengs && k.z <= B && k.z > k.x * 1.4 && k.z < B * .55); let bx = dreh ? k.z : k.x, bz = dreh ? k.x : k.z;
    if (x + bx > B / 2 + .001) { x = -B / 2; z -= tief + .003; tief = 0; } if (z - bz < -T / 2 - .001) { x = -B / 2; z = T / 2; tief = 0; lage += hoch * .82; hoch = 0; }
    aus.push([x + bx / 2, lage, z - bz / 2, dreh ? PI / 2 : 0, .05 * Math.sin(i * 5.3)]); x += bx + .003; tief = Math.max(tief, bz); hoch = Math.max(hoch, k.y);
  }
  return aus;
}
const masse = {};                                        // Modell und Ausführung -> Größe und Mitte
function mass(t) { const k = t.modell + JSON.stringify(t.extra || ''); if (masse[k]) return masse[k]; const s = new Sammler('A314'), kasten = new THREE.Box3(), e = new THREE.Box3(); MODELLE[t.modell].baue(s, 0, t.extra || {}); for (const l of Object.values(s.teile)) for (const g of l) kasten.union(e.setFromBufferAttribute(g.attributes.position)); const m = kasten.getSize(new THREE.Vector3()), c = kasten.getCenter(new THREE.Vector3()); return masse[k] = { x: m.x, y: m.y, z: m.z, mx: c.x, my: kasten.min.y, mz: c.z }; }
MODELLE.mechanikkasten = {
  baue(s, _, o) {
    schale(s, o); const M = o.inhalt.map(mass), orte = o.orte ||= einpacken(M, o.b, o.t);
    o.inhalt.forEach((t, i) => { if (t.fort || t.draussen) return; const q = new Sammler(s.raum), [x, y, z, w, schief] = orte[i]; MODELLE[t.modell].baue(q, 0, t.extra || {}); const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(w + schief).setPosition(x, y + .0055 - M[i].my, z)).multiply(new THREE.Matrix4().makeTranslation(-M[i].mx, 0, -M[i].mz)); for (const [n, l] of Object.entries(q.teile)) for (const g of l) s.dazu(n, g); s.basis = A; });
  }, schatten: [.45],
};
// Kurzblätter: [Titel, Beschreibung, Hinweis]
const BLATT = {
  lkschlitten: ['Schlitten · PHYWE 11202.02', 'Dach aus schwarzem Aluminium, 13 cm lang. Oben und an den Stirnseiten sitzen 4-mm-Buchsen für Blende und Steckelemente.', 'Mit Blende und zwei Steckern wiegt er 200 g. Zwei oder vier Schlitzgewichte machen daraus 300 g oder 400 g.'],
  lkhalter: ['Halter mit Stecker · PHYWE 11202.11', 'U-förmiger Weicheisenkern. Er haftet am Elektromagneten der Startvorrichtung, solange Strom fließt.', 'Beim Abschalten wird der Schlitten ohne Ruck frei.'],
  lkspule: ['Spule · 400 Windungen', 'Sitzt auf dem Eisenkern am Anfang der Luftkissenbahn und hält den Schlitten fest.', 'Mit wenigen Volt Gleichspannung betreiben, damit der Kern nicht magnetisch bleibt.'],
  m_nadel: ['Nadel mit Stecker', 'Bohrt sich beim unelastischen Stoß in die Knetmasse des Röhrchens.', 'Nadel und Röhrchen gehören auf die einander zugewandten Stirnseiten.'],
  m_start: ['Startvorrichtung · PHYWE 11309.00', 'Stößel mit Feder und drei Raststellungen. Ein Drahtauslöser gibt den Wagen frei.', 'Jede Raststellung gibt dem Wagen denselben Anstoß wieder, so lassen sich Messungen wiederholen.'],
  m_gabel: ['Gabellichtschranke compact · PHYWE 11207.20', 'Eine Blende am Wagen unterbricht den Lichtstrahl zwischen den Schenkeln. Anschlüsse für Signal, Masse und 5 V.', 'Aus der Breite der Blende und der Dunkelzeit folgt die Geschwindigkeit: v = Δs / Δt.'],
  m_explosion: ['Explosionsvorrichtung · PHYWE 11311.00', 'Gespannte Feder zwischen zwei Wagen. Beim Auslösen stößt sie beide auseinander.', 'Vorher ruht alles, also bleibt der Gesamtimpuls null: m₁·v₁ = m₂·v₂.'],
  m_fang: ['Fangschalter · Kugelfallgerät PHYWE', 'Becher mit Metallring auf einer Stange. Fällt die Kugel hinein, stoppt der Schalter die Uhr.', 'Zusammen mit dem Auslöser aus Fach 17 misst man Fallzeiten bei verschiedenen Höhen.'],
  m_kugelausloeser: ['Auslöser für die Fallkugel · PHYWE', 'Der Halter klemmt eine Stahlkugel zwischen zwei Kontakten. Beim Loslassen startet die Uhr.', 'Gehört zum Fangschalter aus Fach 16.'],
  m_wagen: ['Messwagen · PHYWE 11306.00', 'Leichtlaufender Wagen für die Rollenfahrbahn, mit Buchsen für Stecker und Platz für Zusatzgewichte.', 'Die Fahrbahnen stehen im Schrank A313-1. Mit V am Wagen oder an der Bahn beginnt der Versuch.'],
  m_motorwagen: ['Messwagen mit Antrieb · PHYWE 11061.00', 'Ein Motor treibt den Wagen gleichmäßig an. Am Schieber stellt man das Tempo ein, zwei Umschalter wählen Richtung und Bereich.', 'Mit V fährt er im Mittelgang am Maßband entlang, das Diagramm entsteht an der Tafel.'],
  m_hebel: ['Hebel · 42 cm', 'Auf jeder Seite zehn Stifte im Abstand von 2 cm.', 'Mit V öffnest du den Versuchsplatz „Kräfte und Hebel“.'],
  m_doppelrolle: ['Doppelrolle · 65 mm und 40 mm', 'Zwei leicht drehbare Rollen in einem gemeinsamen Bügel.', 'Aus zwei Doppelrollen entsteht der Flaschenzug mit vier tragenden Seilstücken.'],
  m_losgross: ['Lose Rolle · 65 mm', 'Rolle im Bügel mit Haken an beiden Enden.', 'Eine lose Rolle hängt an zwei Seilstücken.'],
  m_feder3: ['Schraubenfeder · 3 N/m', 'Weiche Feder für kleine Kräfte.', 'Belaste sie nur mit 10 g bis 50 g, sonst bleibt sie gedehnt.'], m_feder20: ['Schraubenfeder · 20 N/m', 'Härtere Feder.', 'Geeignet für 20 g bis 200 g.'],
  m_reibklotz: ['Reibungsklotz', 'Holzklotz mit Haken und zwei Zapfen für Zusatzgewichte, eine Seite mit Gummi.', 'Ziehe ihn mit dem Kraftmesser gleichmäßig über den Tisch.'],
};
for (const N of [1, 2, 5, 10, 20, 100]) BLATT['m_kraft' + N] = [`Kraftmesser · ${N} N`, `Schraubenfeder in einem durchsichtigen Rohr. Messbereich 0 bis ${N} N.`, 'Vor der Messung hängend auf null prüfen. Die Farbe kennzeichnet den Messbereich.'];

export function bestueckeMechanik(app) {
  for (const foto in KAESTEN) for (const i in KAESTEN[foto]) {
    const kiste = lehr.teile.find(t => t.bogen.bild === foto && t.platz === +i), [titel, , b, t, liste, m = 'kastenblau', orte] = KAESTEN[foto][i]; if (!kiste) { console.warn('Kasten fehlt:', foto, i); continue; }
    kiste.modell = 'mechanikkasten';
    for (const e of liste) for (let j = 1; j <= e.zahl; j++) { const q = einlage(app, kiste, e.zahl > 1 ? `${e.n} · Nr. ${j}` : e.n, e.modell, e.extra); q.gruppe = e.n; if (e.zub) q.zubehoer = e.zub; if (BLATT[q.modell]) datenblatt(q, BLATT[q.modell]); }
    kiste.extra = { inhalt: kiste.inhalt, b, t, m, schild: titel ? name(foto, i) : '', orte };
  }
  const fuss = lehr.teile.find(t => t.bogen.bild === '121734' && t.platz === 17); if (fuss) fuss.modell = 'm_fuss';
}
