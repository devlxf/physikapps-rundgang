// Das Sonnensystem an der Betonwand von A314 (Fotos 121420, 121438), dazu die
// kleinen Blätter unter den äußeren Planeten. Abstände und Durchmesser der
// Planeten sind maßstäblich, wie im Raum: 1 Astronomische Einheit = 28,2 cm,
// Jupiter = 34 cm. Die Sonne wäre 3,3 m groß; an der Wand ist deshalb nur ihr Rand
// als gebogener gelber Streifen über der Tür angedeutet, hier im richtigen Maßstab.
import { texturMat, zufall } from './material.js';
import { maleSpaeter } from './leerlauf.js';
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
// Der Sonnenrand: außen rötlich und dunkler, nach innen heller (Randverdunklung), dazu
// Körnung, zwei Flecken, Protuberanzen und ein zarter Schein. Nach innen läuft er aus.
const RAND = { z: .35, y: 3.17, b: .56, h: 1.03, R: 1392700 * JUPITER / 2 };
function sonnenrand() {
  const B = 420, H = Math.round(420 * RAND.h / RAND.b), S = B / RAND.b, r = zufall(21), kz = SONNE - RAND.R, ky = HOEHE, glatt = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const Z = .0105, NZ = Math.ceil(RAND.b / Z) + 3, NY = Math.ceil(RAND.h / Z) + 3, kern = Array.from({ length: NZ * NY }, () => [r(), r(), r()]);
  const korn = (z, y) => { const u = (z - RAND.z) / Z + 1, v = (RAND.y - y) / Z + 1, a = u | 0, b = v | 0; let d1 = 9, d2 = 9, w = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = kern[Math.min(NY - 1, Math.max(0, b + j)) * NZ + Math.min(NZ - 1, Math.max(0, a + i))], d = Math.hypot(a + i + k[0] - u, b + j + k[1] - v); if (d < d1) { d2 = d1; d1 = d; w = k[2]; } else if (d < d2) d2 = d; } return glatt(d2 - d1, -.1, .6) * .7 + w * .3; };
  const farben = [[0, 214, 70, 14], [.15, 246, 124, 20], [.32, 255, 186, 36], [.52, 255, 224, 84], [1, 255, 244, 160]], ton = m => { let i = 1; while (i < farben.length - 1 && farben[i][0] < m) i++; const [a, b] = [farben[i - 1], farben[i]], t = Math.min(1, Math.max(0, (m - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); }, flecken = [[.565, 2.77, .016], [.602, 2.735, .008]];
  return maleSpaeter(B, H, function* (g) {
    const bild = g.createImageData(B, H), D = bild.data;
    for (let j = 0; j < H; j++) { if (j % 24 === 23) yield; for (let i = 0; i < B; i++) {
      const z = RAND.z + (i + .5) / S, y = RAND.y - (j + .5) / S, q = Math.hypot(z - kz, y - ky), d = RAND.R - q, w = Math.atan2(y - ky, z - kz), unten = glatt(y, 2.17, 2.42), n = (j * B + i) * 4; let f, a;
      if (d > 0) { const m = Math.sqrt(1 - (q / RAND.R) ** 2), k = korn(z, y); f = ton(m * 1.15); let h = .97 + .1 * k; for (const [fz, fy, fr] of flecken) { const e = Math.hypot((z - fz) / .62, y - fy) / fr; h *= .35 + .65 * glatt(e, .45, 1.25); } f = f.map(c => c * h); a = 1 - glatt(d + .03 * (k - .5), .15, .33); }
      else { const l = .018 + .012 * Math.sin(w * 61) * Math.sin(w * 23 + 1); f = [255, 176, 84]; a = .62 * Math.exp(d / l); }
      D[n] = f[0]; D[n + 1] = f[1]; D[n + 2] = f[2]; D[n + 3] = 255 * a * unten;
    } }
    g.putImageData(bild, 0, 0); g.lineCap = 'round'; // Protuberanzen: Bögen am Rand
    for (const [y, R, dick, a] of [[2.93, .021, 5, .8], [2.915, .012, 4, .9], [2.62, .015, 4, .75], [2.5, .026, 3, .55]]) { const z = kz + Math.sqrt(RAND.R ** 2 - (y - ky) ** 2), w = -Math.atan2(y - ky, z - kz), X = (z - RAND.z) * S, V = (RAND.y - y) * S; for (const [b, f] of [[dick * 2.4, `rgba(255,120,60,${a * .35})`], [dick, `rgba(238,74,28,${a})`], [dick * .4, `rgba(255,170,110,${a})`]]) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); g.ellipse(X, V, R * S, R * S * .72, w, -1.5, 1.5); g.stroke(); } }
  });
}
export function baueSonnensystem(welt) {
  const klebe = (bild, z, y, b) => haengen(welt, RAUM, texturMat(bild, RAUM, { transparent: true, alphaTest: .4, roughness: .7 }), z, y, 'O', WAND, b, b, .0025);
  haengen(welt, RAUM, texturMat(sonnenrand(), RAUM, { transparent: true, alphaTest: .02, depthWrite: false, roughness: .75 }), RAND.z + RAND.b / 2, RAND.y - RAND.h / 2, 'O', WAND, RAND.b, RAND.h, .0025);
  for (const [name, ae, km, farben, masse, jahr, satz] of PLANETEN) {
    const z = SONNE + AE * ae, d = km * JUPITER, ring = name === 'Saturn', px = d > .2 ? 512 : d > .1 ? 256 : 64, k = ring ? 2.4 : 1.04;
    klebe(maleSpaeter(px * (ring ? 2 : 1), px * (ring ? 2 : 1), (g, b) => ring ? saturn(g, b / 2, b / 2 / k, farben) : scheibe(g, b / 2, b / 2 / k, farben, km % 97 + 3)), z, HOEHE, d * k);
    // Blatt darunter
    if (masse) haengen(welt, RAUM, texturMat(maleSpaeter(420, 594, (g, b, h) => {
      g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, b, h); g.save(); g.translate(300, 28); g.scale(.19, .19); g.fillStyle = '#15171c'; g.fillRect(0, 0, 512, 380); g.translate(0, -66); ring ? saturn(g, 256, 100, farben) : scheibe(g, 256, 150, farben, 4); g.restore();
      g.fillStyle = '#1b1d20'; g.font = '700 46px Arial, Helvetica, sans-serif'; g.fillText(name, 30, 78); g.font = '20px Arial, Helvetica, sans-serif';
      [['Abstand zur Sonne', ae.toLocaleString('de') + ' AE'], ['Durchmesser', km.toLocaleString('de') + ' km'], ['Masse', masse], ['Umlaufzeit', jahr]].forEach(([a, w], i) => { g.fillStyle = '#666'; g.fillText(a, 30, 160 + i * 74); g.fillStyle = '#1b1d20'; g.font = '600 26px Arial, Helvetica, sans-serif'; g.fillText(w, 30, 190 + i * 74); g.font = '20px Arial, Helvetica, sans-serif'; });
      g.fillStyle = '#444'; let zeile = '', y = 482; for (const w of satz.split(' ')) { if (g.measureText(zeile + w).width > 350) { g.fillText(zeile, 30, y); zeile = ''; y += 27; } zeile += w + ' '; } g.fillText(zeile, 30, y);
    }), RAUM), name === 'Neptun' ? 9.47 : z, 1.65, 'O', WAND, .21, .297, .002);
  }
}
