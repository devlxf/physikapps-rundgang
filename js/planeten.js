// Das Sonnensystem an der Betonwand von A314 (Fotos 121420, 121438), dazu die
// kleinen Blätter unter den äußeren Planeten. Abstände und Durchmesser der
// Planeten sind maßstäblich, wie im Raum: 1 Astronomische Einheit = 28,2 cm,
// Jupiter = 34 cm. Nur die Sonne ist viel zu klein – sie wäre 3,3 m groß.
import { leinwand, texturMat, zufall } from './material.js';
import { haengen } from './bau.js';

const RAUM = 'A314', WAND = 8.5, SONNE = .73, AE = .282, HOEHE = 2.42, JUPITER = .34 / 142984;
const PLANETEN = [ // Name, Abstand in AE, Durchmesser in km, Farben
  ['Merkur', .387, 4879, ['#9c948c', '#756e68']], ['Venus', .723, 12104, ['#e2c58c', '#c49a5a']], ['Erde', 1, 12756, ['#3d76b8', '#5f9a5c']], ['Mars', 1.524, 6792, ['#c1643a', '#8f4526']],
  ['Jupiter', 5.203, 142984, ['#e3d3ba', '#b9805a', '#efe3cf', '#a96f4c', '#d8bf9c'], '1,898 · 10²⁷ kg', '11,9 Jahre', '95 bekannte Monde, der Große Rote Fleck'],
  ['Saturn', 9.537, 120536, ['#ecdba6', '#d9bf82', '#f2e6bd', '#cbb078'], '5,683 · 10²⁶ kg', '29,5 Jahre', 'Ringe aus Eis und Gestein'],
  ['Uranus', 19.19, 51118, ['#a9d3da', '#93c0ca'], '8,681 · 10²⁵ kg', '84 Jahre', 'Drehachse liegt fast in der Bahnebene'],
  ['Neptun', 30.07, 49528, ['#5b83c9', '#40639f'], '1,024 · 10²⁶ kg', '165 Jahre', 'aus Bahnstörungen des Uranus vorhergesagt'],
];
// Scheibe mit Wolkenbändern (wie ein ausgeschnittenes Foto); m = Mitte, R = Radius in Bildpunkten
function scheibe(g, m, R, farben, saat) {
  const r = zufall(saat); g.save(); g.beginPath(); g.arc(m, m, R, 0, 7); g.clip();
  if (farben.length > 2) for (let y = -R, i = 0; y < R; i++) { const h = R * (.07 + r() * .16); g.fillStyle = farben[i % farben.length]; g.beginPath(); g.moveTo(m - R, m + y); for (let k = 0; k <= 24; k++) g.lineTo(m - R + k / 12 * R, m + y + Math.sin(k * 1.7 + i * 2) * R * .012); g.lineTo(m + R, m + R); g.lineTo(m - R, m + R); g.fill(); y += h; }
  else { g.fillStyle = farben[0]; g.fillRect(m - R, m - R, 2 * R, 2 * R); for (let i = 0; i < 26; i++) { g.globalAlpha = .28; g.fillStyle = farben[1]; g.beginPath(); g.ellipse(m + (r() * 2 - 1) * R, m + (r() * 2 - 1) * R, R * (.08 + r() * .3), R * (.05 + r() * .14), r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (farben.length === 5) { g.fillStyle = '#b4583a'; g.beginPath(); g.ellipse(m + R * .38, m + R * .36, R * .15, R * .085, 0, 0, 7); g.fill(); }
  const s = g.createRadialGradient(m - R * .25, m - R * .25, R * .2, m, m, R); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(.75, 'rgba(0,0,0,.06)'); s.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = s; g.fillRect(m - R, m - R, 2 * R, 2 * R); g.restore();
}
function saturn(g, m, R, farben) {
  const ringe = (von, bis) => { for (const [a, f] of [[2.24, '#cdb98a'], [2.02, '#8d7f63'], [1.97, '#e6d7aa'], [1.6, '#c9b483'], [1.32, '#a3946f']]) { g.strokeStyle = f; g.lineWidth = R * (a === 2.02 ? .05 : .17); g.beginPath(); g.ellipse(m, m, R * (a - .08), R * (a - .08) * .3, -.32, von, bis); g.stroke(); } };
  ringe(Math.PI, 2 * Math.PI); scheibe(g, m, R, farben, 5); ringe(0, Math.PI);
}
export function baueSonnensystem(welt) {
  const klebe = (bild, z, y, b) => haengen(welt, RAUM, texturMat(bild, RAUM, { transparent: true, alphaTest: .4, roughness: .7 }), z, y, 'O', WAND, b, b, .0025);
  // Sonne: ausgefranste gelbe Scheibe oben über der Tür
  klebe(leinwand(512, 512, g => { const r = zufall(9); for (let i = 0; i < 90; i++) { const w = i / 90 * 2 * Math.PI, l = 224 + r() * 30; g.strokeStyle = r() < .5 ? '#f4c21c' : '#f7a81a'; g.lineWidth = 15; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(w) * l, 256 + Math.sin(w) * l); g.stroke(); } const k = g.createRadialGradient(256, 256, 20, 256, 256, 232); k.addColorStop(0, '#ffe95e'); k.addColorStop(.7, '#fbc81f'); k.addColorStop(1, 'rgba(247,168,26,.0)'); g.fillStyle = k; g.fillRect(0, 0, 512, 512); }), SONNE, 2.77, .56);
  for (const [name, ae, km, farben, masse, jahr, satz] of PLANETEN) {
    const z = SONNE + AE * ae, d = km * JUPITER, ring = name === 'Saturn', px = d > .2 ? 512 : d > .1 ? 256 : 64, k = ring ? 2.4 : 1.04;
    klebe(leinwand(px * (ring ? 2 : 1), px * (ring ? 2 : 1), (g, b) => ring ? saturn(g, b / 2, b / 2 / k, farben) : scheibe(g, b / 2, b / 2 / k, farben, km % 97 + 3)), z, HOEHE, d * k);
    // Blatt darunter
    if (masse) haengen(welt, RAUM, texturMat(leinwand(420, 594, (g, b, h) => {
      g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, b, h); g.save(); g.translate(300, 28); g.scale(.19, .19); g.fillStyle = '#15171c'; g.fillRect(0, 0, 512, 380); g.translate(0, -66); ring ? saturn(g, 256, 100, farben) : scheibe(g, 256, 150, farben, 4); g.restore();
      g.fillStyle = '#1b1d20'; g.font = '700 46px system-ui, sans-serif'; g.fillText(name, 30, 78); g.font = '20px system-ui, sans-serif';
      [['Abstand zur Sonne', ae.toLocaleString('de') + ' AE'], ['Durchmesser', km.toLocaleString('de') + ' km'], ['Masse', masse], ['Umlaufzeit', jahr]].forEach(([a, w], i) => { g.fillStyle = '#666'; g.fillText(a, 30, 160 + i * 74); g.fillStyle = '#1b1d20'; g.font = '600 26px system-ui, sans-serif'; g.fillText(w, 30, 190 + i * 74); g.font = '20px system-ui, sans-serif'; });
      g.fillStyle = '#444'; let zeile = '', y = 482; for (const w of satz.split(' ')) { if (g.measureText(zeile + w).width > 350) { g.fillText(zeile, 30, y); zeile = ''; y += 27; } zeile += w + ' '; } g.fillText(zeile, 30, y);
    }), RAUM), name === 'Neptun' ? 9.47 : z, 1.65, 'O', WAND, .21, .297, .002);
  }
}
