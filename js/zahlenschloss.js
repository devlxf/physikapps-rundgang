// Zahlenschloss mit vier Rädchen am Strahlenschutzschrank in A315: Der Schrank geht nur mit dem richtigen Code auf und schnappt beim
// Zumachen wieder ein, dabei verdrehen sich die Rädchen. Auch wer den Funkenzähler aus der Versuchsliste startet, braucht den Code,
// einmal aufgeschlossen genügt für diesen Besuch. Im Programm steht nur eine Prüfzahl, keine Ziffern. Das hält Neugierige auf, ist aber
// kein echter Schutz: Vier Ziffern lassen sich durchprobieren.
import * as THREE from 'three';
import { neueMaterialien, leinwand, mat } from './material.js';
import { schrift, tief, reihe, seiten } from './nachbau.js';
import { Sammler } from './bau.js';
import { rundkasten } from './moebel.js';
import { schraenke, schalte } from './schrank.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, floor, random } = Math, RR = .0135, RB = .0125, TEILER = .0168; // Rädchen: Halbmesser, Breite, Abstand
const pruefzahl = z => { let h = 2166136261; for (let r = 0; r < 4000; r++) for (const c of z + 'Fach') { h ^= c.charCodeAt(0) + r; h = Math.imul(h, 16777619) >>> 0; } return h; }, RICHTIG = 526768965;
neueMaterialien({
  zsgehaeuse: { color: '#26292d', roughness: .42, metalness: .3 }, zsrand: { color: '#a9adb0', roughness: .3, metalness: .85 },
  zsziffern: { map: () => leinwand(1280, 128, (g, b, h) => { g.fillStyle = '#e9e7df'; g.fillRect(0, 0, b, h); for (let i = 0; i < 10; i++) { const x = ((10 - i) % 10 + .5) * b / 10; g.save(); g.translate(x, h / 2); g.rotate(-PI / 2); schrift(g, i, 0, 4, 104, '#17191c', 800); g.restore(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(i * b / 10 - 2, 0, 4, h); } }), roughness: .5 },
});

let app, S = null, dialog, stelle = 0, danach = null; const stand = [0, 0, 0, 0], raedchen = [];
const setze = () => { raedchen.forEach((r, i) => { r.rotation.x = stand[i] * PI / 5; }); app?.unruhe(200); };
const verdrehe = () => { do for (const i of reihe(4)) stand[i] = floor(random() * 10); while (pruefzahl(stand.join('')) === RICHTIG); setze(); };
function male() { dialog.querySelectorAll('output').forEach((o, i) => { o.textContent = stand[i]; o.dataset.vor = (stand[i] + 1) % 10; o.dataset.nach = (stand[i] + 9) % 10; o.parentNode.classList.toggle('dran', i === stelle); }); setze(); }
function drehe(i, d) { stelle = i; stand[i] = (stand[i] + d + 10) % 10; Ton.rad(); dialog.querySelector('.meldung').textContent = ''; male(); }
function versuche() {
  if (pruefzahl(stand.join('')) === RICHTIG) { S.schloss.bekannt = true; const f = danach; danach = null; dialog.close(); Ton.riegel(); f?.(true); return; }
  Ton.falsch(); dialog.querySelector('.meldung').textContent = 'Das Schloss bleibt zu. Der Code stimmt nicht.'; const r = dialog.querySelector('.raeder'); r.classList.remove('falsch'); void r.offsetWidth; r.classList.add('falsch');
}
function frage(f) { danach = f; stelle = 0; dialog.querySelector('.meldung').textContent = ''; male(); app.zeige(dialog); dialog.querySelector('.auf').focus(); }

export function richteZahlenschlossEin(a) {
  app = a; S = schraenke.find(s => s.id === 'A315-S'); dialog = document.querySelector('#zahlenschloss'); if (!S || !dialog) return;
  // Schrank: ohne Code geht nichts auf, siehe schalte() in schrank.js
  S.schloss = { bekannt: false, frage: () => frage(gut => { if (gut) { S.schloss.auf = true; schalte(S, 1); S.schloss.auf = false; app.unruhe(1500); } }), zu: () => { Ton.riegel(); verdrehe(); } };
  // true, sobald das Schloss in diesem Besuch einmal offen war; sonst wird gefragt
  app.zahlenschloss = { erfrage: () => S.schloss.bekannt ? Promise.resolve(true) : new Promise(ok => frage(ok)) };
  dialog.querySelectorAll('.rad').forEach((r, i) => {
    const [auf, ab] = r.querySelectorAll('button'), o = r.querySelector('output'); auf.onclick = () => drehe(i, 1); ab.onclick = () => drehe(i, -1); r.addEventListener('wheel', e => { e.preventDefault(); drehe(i, e.deltaY < 0 ? 1 : -1); }, { passive: false });
    let y = null; o.addEventListener('pointerdown', e => { y = e.clientY; stelle = i; o.setPointerCapture(e.pointerId); male(); }); o.addEventListener('pointermove', e => { if (y === null) return; const n = Math.trunc((e.clientY - y) / 26); if (n) { y += n * 26; for (let k = 0; k < Math.abs(n); k++) drehe(i, n > 0 ? 1 : -1); } }); for (const n of ['pointerup', 'pointercancel']) o.addEventListener(n, () => { y = null; });
  });
  dialog.querySelector('.auf').onclick = versuche; dialog.addEventListener('close', () => { const f = danach; danach = null; f?.(false); });
  dialog.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (/^\d$/.test(k)) { stand[stelle] = +k; Ton.rad(); stelle = Math.min(3, stelle + 1); dialog.querySelector('.meldung').textContent = ''; male(); } else if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'Backspace') { stelle = (stelle + (k === 'ArrowRight' ? 1 : 3)) % 4; male(); } else if (k === 'ArrowUp') drehe(stelle, 1); else if (k === 'ArrowDown') drehe(stelle, -1); else if (k === 'Enter' && !e.target.closest('.rad, .zu')) versuche(); else return; e.preventDefault(); });
  // Körper auf der Tür, unter dem Griff
  const { g: tuer, v } = S.blaetter[0], raum = S.plan.raum, G = new THREE.Group(), q = new Sammler(raum), B = 4 * TEILER + .02; G.position.set(-v * (S.plan.b / 2 + .012), .118, .0212); tuer.add(G);
  q.dazu('zsrand', rundkasten(B + .006, .046, .004, .0018), 0, 0, .001).dazu('zsgehaeuse', rundkasten(B, .04, .02, .004), 0, 0, .0095); for (const i of reihe(4)) q.kasten('schwarz', RB + .0014, .024, .001, (i - 1.5) * TEILER, 0, .0195); for (const w of seiten) q.kasten('zsrand', .004, .0012, .0008, w * (2 * TEILER + .0035), 0, .0197).zyl('zsrand', .0022, .001, w * (B / 2 - .0045), .0145, .0196, { ...tief, n: 14 }); q.fertig(G);
  for (const i of reihe(4)) { const n = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, RB, 40, 1, true).rotateZ(-PI / 2), mat('zsziffern', raum)), h = new THREE.Group(), w = new THREE.Mesh(n.geometry.clone().scale(1, .9, .9), mat('schwarz', raum)); n.geometry.rotateX(-PI / 10); h.position.set((i - 1.5) * TEILER, 0, .0095); h.add(n, w); G.add(h); raedchen.push(h); }
  for (const n of [...G.children].flatMap(n => n.isGroup ? n.children : [n])) n.raycast = () => {};
  const griff = new THREE.Mesh(new THREE.BoxGeometry(B + .02, .07, .04)); griff.visible = false; griff.position.z = .012; griff.userData.aktion = { raeume: [raum], reichweite: 3.2, schrank: S, text: () => S.soll ? 'schließen · ' + S.titel : 'Zahlenschloss einstellen', tun: () => schalte(S) }; G.add(griff); verdrehe();
}
