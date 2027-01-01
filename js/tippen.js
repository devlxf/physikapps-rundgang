// Direktes Antippen mit dem Finger: Was man berührt, wird benutzt, egal wo es im Bild liegt. Der Finger darf ein wenig danebenliegen,
// und was zu weit weg ist, holt man sich mit demselben Tipp heran: Man geht von selbst hin und benutzt es dort.
// Gedrückt halten wählt nur aus. Die Knöpfe unten gelten dann für das Angetippte statt für die Bildmitte.
import { begehbar } from './steuerung.js';
import { schiebt } from './beweglich.js';
import * as lehr from './lehrmittel.js';

const { hypot, atan2, sin, cos, abs, min, max, PI, round } = Math, NAH = [14, 26], RUND = 8, WEIT = 11, S = .14;
let app = null, gang = null, wahl = null;
// Was liegt unter dem Finger oder knapp daneben? gut: nur solche Ziele zählen
export function zielUm(x, y, gut = z => !!z, weit = 0) {
  const z = app.zielAt(x, y, weit); if (gut(z)) return z;
  for (const r of NAH) for (let i = 0; i < RUND; i++) { const w = i * 2 * PI / RUND, q = app.zielAt(x + r * cos(w), y + r * sin(w), weit); if (gut(q)) return q; } return null;
}
const moebel = z => !!z?.rollt && !z.geraet, still = { tun() {} };
// Ein Versuch oder Gerät neben dem Finger zählt mehr als der Tisch, auf dem es steht
function suche(x, y) {
  const da = z => !!z && !moebel(z); if (lehr.hand || schiebt) return app.zielAt(x, y);
  return zielUm(x, y, z => da(z) && !z.fach) || zielUm(x, y, da) || app.zielAt(x, y) || zielUm(x, y, da, WEIT);
}
// ------------------------------------------------------------ Hingehen
// Weg über freie Stellen des Bodens (Rastersuche): zum nächsten Punkt, von dem aus man bequem an P kommt
function weg(P, nah, vorn) {
  const s = app.steuerung, raum = s.raum, K = (i, j) => i * 4096 + j, von = new Map([[K(0, 0), null]]), L = [[0, 0, 0]], kosten = new Map([[K(0, 0), 0]]); let ende = null, n = 0;
  const passt = (x, z) => { const dx = x - P.x, dz = z - P.z, d = hypot(dx, dz); return d <= nah && d > .5 && (!vorn || (dx * vorn[0] + dz * vorn[1]) / d > .93); };
  while (L.length && n++ < 5200) {
    let b = 0; for (let i = 1; i < L.length; i++) if (L[i][0] < L[b][0]) b = i; const [c, i, j] = L.splice(b, 1)[0], x = s.x + i * S, z = s.z + j * S; if (c > kosten.get(K(i, j)) + 1e-9) continue; if (passt(x, z)) { ende = [i, j]; break; }
    for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) { if (!a && !e) continue; const I = i + a, J = j + e, k = K(I, J), C = c + hypot(a, e); if (C >= (kosten.get(k) ?? 1e9) - 1e-9) continue; const X = s.x + I * S, Z = s.z + J * S; if (!begehbar(X, Z) || app.raumBei(X, Z) !== raum) continue; kosten.set(k, C); von.set(k, [i, j]); L.push([C, I, J]); }
  }
  if (!ende) return null; const W = []; for (let q = ende; q; q = von.get(K(...q))) W.unshift([s.x + q[0] * S, s.z + q[1] * S]); return W;
}
// z: Ziel mit ort (Vector3, wo der Finger es getroffen hat); danach wird es benutzt
function gehe(z, danach) {
  const k = z.schrank, P = k && !z.imSchrank ? { x: k.mitte.x, y: k.plan.y + (k.plan.y > 1.5 ? .4 : 1.15), z: k.mitte.z } : z.ort, reich = z.imSchrank ? 1.25 : k ? innerWidth < innerHeight ? 1.75 : 1.4 : max(.9, min(1.7, (z.reichweite || 2.4) - .6)), q = k && { N: [0, -1], S: [0, 1], O: [1, 0], W: [-1, 0] }[k.plan.blick], W = weg(P, reich, q); if (!W) return false;
  const s = app.steuerung; s.buecke?.(false); let l = 0; const L = W.map((p, i) => l += i ? hypot(p[0] - W[i - 1][0], p[1] - W[i - 1][1]) : 0); gang = { W, L, lang: l, s: 0, v: 0, P, gier: s.gier, neig: s.neig, danach }; app.unruhe(300); return true;
}
const dreh = (a, b) => atan2(sin(b - a), cos(b - a));
export function gehSchritt(dt) { // vor steuerung.schritt
  if (!gang) return; const s = app.steuerung, G = gang; if (!s.aktiv || s.pause || s.halt || s.knueppel || s.taste.v || s.taste.r || s.taste.l || s.taste.e) { gang = null; return; }
  const rest = G.lang - G.s; G.v = min(3.4, G.v + 7 * dt, .35 + rest * 3.2); G.s = min(G.lang, G.s + G.v * dt); let i = 1; while (i < G.L.length - 1 && G.L[i] < G.s) i++; if (G.W.length > 1) { const u = (G.s - G.L[i - 1]) / (G.L[i] - G.L[i - 1] || 1), X = G.W[i - 1][0] + (G.W[i][0] - G.W[i - 1][0]) * u, Z = G.W[i - 1][1] + (G.W[i][1] - G.W[i - 1][1]) * u, k = 1 - Math.exp(-dt * 14); s.x += (X - s.x) * k; s.z += (Z - s.z) * k; s.vx = s.vz = 0; }
  const k = 1 - Math.exp(-dt * 5), dx = G.P.x - s.x, dz = G.P.z - s.z, soll = atan2(-dx, -dz), n = max(-.85, min(.35, atan2(G.P.y - 1.65, hypot(dx, dz)))); s.gier += dreh(s.gier, soll) * k; s.neig += (n - s.neig) * k; app.unruhe(200);
  if (G.s >= G.lang - .004 && abs(dreh(s.gier, soll)) < .05) { gang = null; G.danach(); }
}
export const geht = () => !!gang;
// ------------------------------------------------------------ Rückmeldung: Ring unter dem Finger, daneben, was geschieht
let blase = null, uhr = 0;
function zeige(x, y, text, leer) {
  if (!blase) { blase = document.createElement('div'); blase.id = 'tippring'; blase.append(document.createElement('i'), document.createElement('span')); blase.setAttribute('aria-hidden', 'true'); document.body.append(blase); }
  blase.className = ''; void blase.offsetWidth; blase.style.left = x + 'px'; blase.style.top = y + 'px'; const s = blase.lastChild; s.textContent = text ? text[0].toUpperCase() + text.slice(1) : ''; s.hidden = !text; s.classList.toggle('links', x > innerWidth * .6); blase.className = leer ? 'an leer' : 'an'; clearTimeout(uhr); uhr = setTimeout(() => { blase.className = ''; }, 1500);
}
// ------------------------------------------------------------ Tipp und Halten
export function tipp(x, y) {
  if (gang) { gang = null; return; } const z = suche(x, y); if (!z) { zeige(x, y, '', true); wahl = null; return; }
  const text = z.text?.() || ''; if (!z.fern) { if (z.fach) { merke(z); zeige(x, y, 'Hier liegt nichts', true); return; } /* zu geht der Schrank an der Tür oder mit dem Knopf */ merke(z); zeige(x, y, text); z.tun(); app.unruhe(); return; }
  if (moebel(z)) { zeige(x, y, '', true); return; } if (z.fach) { zeige(x, y, '', true); if (gehe(z, () => {})) return; }
  if (z.geraet?.t?.fest && z.geraet.hole && z.geraet.t.draussen) { zeige(x, y, text); z.geraet.hole(); app.unruhe(); return; } // ein aufgebauter Versuch öffnet sich auch von weitem
  zeige(x, y, text); if (!gehe(z, () => { merke(z); if (z.schrank && !z.imSchrank && z.schrank.soll) { app.unruhe(); return; } /* offener Schrank: nur hingehen, nicht zumachen */ z.tun(); app.unruhe(); })) app.melde('Dorthin führt gerade kein Weg. Geh ein Stück näher heran.', 2500);
}
export function halte(x, y) { const z = suche(x, y); if (!z || z.fern) return; merke(z); zeige(x, y, z.text?.() || ''); navigator.vibrate?.(12); app.unruhe(); }
const merke = z => { const s = app.steuerung; wahl = moebel(z) && schiebt ? null : { z, x: s.x, zz: s.z, gier: s.gier, t: performance.now() }; };
// Worauf sich die Knöpfe unten beziehen: das zuletzt Angetippte, solange man noch davor steht
export function gewaehlt() {
  if (!wahl) return null; const s = app.steuerung; if (lehr.hand || schiebt || performance.now() - wahl.t > 15000 || hypot(s.x - wahl.x, s.z - wahl.zz) > .5 || abs(dreh(wahl.gier, s.gier)) > .5 || wahl.z.raeume && !wahl.z.raeume.includes(s.raum)) { wahl = null; return null; } return wahl.z;
}
export function richteTippenEin(a) { app = a; app.zielUm = zielUm; app.tippen = { tipp, halte, geht, gewaehlt, gehe }; }
