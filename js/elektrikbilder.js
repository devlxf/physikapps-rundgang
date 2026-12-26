// Gezeichnete Oberflächen für das Zubehör des Elektronikkoffers: Skale des Galvanometers, Modellmensch, Windrose
import { leinwand } from './material.js';
import { schrift, strich } from './nachbau.js';
const { PI, sin, cos } = Math;
const BILD = {
  galvo: () => leinwand(512, 512, g => { // 114 mm breit und hoch, Drehpunkt unten in der Mitte
    g.fillStyle = '#f6f4ec'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#1f2326'; const R = (r, a) => [256 + r * sin(a), 512 - r * cos(a)]; for (let i = -10; i <= 10; i++) { const a = i * .062, k = i % 5 === 0; g.lineWidth = k ? 4 : 2.5; strich(g, ...R(k ? 372 : 388, a), ...R(412, a)); } g.lineWidth = 3; g.beginPath(); g.arc(256, 512, 412, -PI / 2 - .62, -PI / 2 + .62); g.stroke(); for (const [t, a] of [['5', -.62], ['0', 0], ['5', .62]]) { const [x, y] = R(346, a); schrift(g, t, x, y, 34, '#1f2326', 700); } }),
  mensch: () => leinwand(384, 512, g => {
    g.fillStyle = '#eef0ee'; g.fillRect(0, 0, 384, 512); g.fillStyle = '#e3b48f'; g.strokeStyle = '#3a3f44'; g.lineWidth = 4; const K = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke(); };
    K([[150, 110], [234, 110], [262, 150], [345, 235], [328, 256], [250, 196], [244, 285], [262, 440], [212, 440], [192, 320], [172, 440], [122, 440], [140, 285], [134, 196], [56, 256], [39, 235], [122, 150]]); g.beginPath(); g.arc(192, 64, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c4202f'; g.beginPath(); g.moveTo(192, 186); g.bezierCurveTo(150, 158, 160, 126, 180, 130); g.quadraticCurveTo(190, 132, 192, 144); g.quadraticCurveTo(194, 132, 204, 130); g.bezierCurveTo(224, 126, 234, 158, 192, 186); g.fill(); g.strokeStyle = '#3a3f44'; g.lineWidth = 5; strich(g, 30, 470, 354, 470); for (let i = 0; i < 12; i++) strich(g, 40 + i * 27, 492, 58 + i * 27, 472); }),
  rose: () => leinwand(256, 256, g => { g.fillStyle = '#f6f4ec'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#30363b'; g.lineWidth = 2; for (let i = 0; i < 36; i++) { const a = i * PI / 18, r = i % 9 ? 104 : 92; strich(g, 128 + r * sin(a), 128 - r * cos(a), 128 + 118 * sin(a), 128 - 118 * cos(a)); } [['N', 0, '#c22a22'], ['O', 1], ['S', 2], ['W', 3]].forEach(([t, i, f]) => schrift(g, t, 128 + 74 * sin(i * PI / 2), 128 - 74 * cos(i * PI / 2), 34, f || '#30363b', 800)); }),
};
export const netzbild = n => ({ map: BILD[n], roughness: .7 });
