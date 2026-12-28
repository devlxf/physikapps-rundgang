// Schulgong: läutet nach der Uhr des Rechners zu Beginn und am Ende jeder Stunde, an jedem Wochentag. Wie laut, bestimmt
// der Tonregler; Schalter, Stundenzeiten und ein Knopf zum Probieren stehen in der Hilfe unter „Schulgong und Stundenzeiten“.
import { GERAEUSCH as Ton, ton } from './ton.js';

// ---------------------------------------------------------------- Stundenplan (auch von werkzeuge/pruefe_schulgong.mjs benutzt)
const minuten = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
export const STUNDEN = ['07:45–08:30', '08:30–09:15', '09:35–10:20', '10:25–11:10', '11:15–12:00', '12:05–12:50', '12:55–13:40', '13:45–14:30', '14:35–15:20', '15:25–16:10', '16:15–17:00'].map(t => t.split('–').map(minuten));
export const uhrzeit = m => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
// Was der Gong zu dieser Minute (seit Mitternacht) bedeutet; '' = es läutet nicht
export function anlass(m) {
  const i = STUNDEN.findIndex(s => s[0] === m), j = STUNDEN.findIndex(s => s[1] === m); if (i >= 0) return `Es gongt: Die ${i + 1}. Stunde beginnt.`; if (j < 0) return '';
  const pause = STUNDEN[j + 1] ? STUNDEN[j + 1][0] - m : 0; return `Es gongt: Die ${j + 1}. Stunde ist zu Ende.` + (pause > 5 ? ` ${pause} Minuten Pause.` : pause ? '' : ' Schulschluss.');
}
export const jetztStunde = m => STUNDEN.findIndex(s => m >= s[0] && m < s[1]); // läuft gerade eine Stunde?

// ---------------------------------------------------------------- Läuten
let app = null, zuletzt = null, takt = 0; const $ = s => document.querySelector(s);
const jetzt = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const gong = { an: true };
export function schulgongSchritt(dt) { // einmal je Sekunde auf die Uhr sehen; gongt nur im Wechsel der Minute, nicht beim Öffnen der Seite
  if ((takt += dt) < 1) return; takt = 0; const m = jetzt(); if (zuletzt === null || m === zuletzt) { zuletzt = m; return; } zuletzt = m; const t = anlass(m); if (!t || !gong.an) return;
  Ton.gong(); if (!app.tour?.laeuft && !app.escape?.laeuft) app.melde(`${uhrzeit(m)} Uhr · ${t}`, 6000);
}
function maleZeiten() { const n = jetztStunde(jetzt()); $('#gongzeiten').replaceChildren(...STUNDEN.map(([a, b], i) => Object.assign(document.createElement('li'), { textContent: `${uhrzeit(a)} – ${uhrzeit(b)}`, className: i === n ? 'laeuft' : '' }))); }
export function richteSchulgongEin(a, lies, merk) {
  app = a; const s = document.createElement('details'); s.name = 'orte'; s.innerHTML = '<summary>Schulgong und Stundenzeiten<span class="info" aria-hidden="true">i</span></summary><p>Der Gong läutet nach der Uhr deines Rechners zu Beginn und am Ende jeder Stunde.</p><ol id="gongzeiten"></ol><label>Schulgong <input id="gong" type="checkbox"></label><button type="button" id="gongprobe">Gong anhören</button>';
  $('#orte').append(s); s.ontoggle = maleZeiten; gong.an = lies('gong', 'an') !== 'aus'; $('#gong').checked = gong.an; $('#gong').onchange = e => { gong.an = e.target.checked; merk('gong', gong.an ? 'an' : 'aus'); };
  $('#gongprobe').onclick = () => { if (ton.wirkt) Ton.gong(); else app.melde('Der Ton ist ausgeschaltet. Setze unten den Haken bei „Ton und Geräusche“.', 4500); };
}
