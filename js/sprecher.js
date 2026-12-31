// Sprecher der Führung: Er liest den Text der Station vor. Gibt es dazu eine Aufnahme (daten/tour.json, assets/ton/tour),
// läuft sie; sonst spricht die beste deutsche Stimme, die der Browser mitbringt. Ist der Ton aus oder keine Stimme da,
// zählt nur die Zeit, die man zum Mitlesen braucht. So wartet die Führung in jedem Fall, bis der Text zu Ende ist.
import { ton, sprachraum } from './ton.js';

const rede = typeof speechSynthesis === 'undefined' ? null : speechSynthesis, ZEICHEN = 14.5, ATEM = .45; // gelesene Zeichen je Sekunde; Pause nach jedem Text
export const tour = { texte: {}, sprich: {}, ton: {} };
export const ladeSprecher = () => fetch('daten/tour.json').then(r => r.json()).then(d => { Object.assign(tour, d); });
export const klartext = id => tour.sprich[id] || (tour.texte[id] || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
export const saetze = t => t.match(/[^.!?]+[.!?]+/g)?.map(s => s.trim()) || (t.trim() ? [t.trim()] : []);
export const lesezeit = t => .5 + t.length / ZEICHEN;

// Die beste deutsche Stimme: natürlich klingende zuerst, blecherne zuletzt
const GUT = [/natural|neural|premium|enhanced|erweitert/i, /siri/i, /google/i, /online/i, /anna|petra|markus|viktor|yannick|katja|conrad|seraphina|florian/i], SCHLECHT = /espeak|mbrola|speechd|rocko|sandy|shelley|grandma|grandpa|flo\b|eddy|reed/i;
export function besteStimme(l) { const wert = v => (v.lang?.replace('_', '-') === 'de-DE' ? 2 : 0) + (SCHLECHT.test(v.name + v.voiceURI) ? -20 : 0) + (i => i < 0 ? 0 : 12 - 2 * i)(GUT.findIndex(r => r.test(v.name))); return l.filter(v => /^de/i.test(v.lang)).sort((a, b) => wert(b) - wert(a))[0] || null; }
let stimme = null, gesperrt = false; const suche = () => { stimme = besteStimme(rede.getVoices()); }; if (rede) { suche(); rede.addEventListener?.('voiceschanged', suche); }

// ---------------------------------------------------------------- Aufnahmen
const spulen = new Map(); // Name → Versprechen auf den fertigen Ton
const hole = id => { const d = tour.ton[id], K = d && sprachraum(); if (!K) return null; if (!spulen.has(id)) spulen.set(id, fetch('assets/ton/tour/' + d).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => K.decodeAudioData(b)).catch(() => { delete tour.ton[id]; return null; })); return spulen.get(id); };

// ---------------------------------------------------------------- Ablauf
let L = null, pause = false, nr = 0; // L: { id, saetze, i, rest, art, … } der laufende Text
function stoppe() { nr++; if (L?.quelle) { L.quelle.onended = null; try { L.quelle.stop(); } catch { /* lief noch nicht */ } L.quelle = null; } if (rede && L?.art === 'stimme') rede.cancel(); }
function fertig() { stoppe(); L = null; ton.leiser = false; }
function satz() { // den nächsten Satz beginnen
  if (L.i >= L.saetze.length) { L.art = 'atem'; L.rest = ATEM; return; } const t = L.saetze[L.i], meins = ++nr; L.rest = lesezeit(t) - .5; L.art = 'still';
  if (!rede || !stimme || gesperrt || !ton.sprache || tour.ton[L.id]) return;
  const u = new SpeechSynthesisUtterance(t); u.voice = stimme; u.lang = stimme.lang; u.rate = 1; u.volume = ton.laut; L.art = 'stimme'; L.rest = 6 + 2.2 * L.rest; L.u = u; // rest: Notbremse, falls die Stimme hängen bleibt
  u.onend = () => { if (meins === nr && L) { L.i++; satz(); } }; u.onerror = e => { if (meins !== nr || !L) return; if (e.error === 'not-allowed') gesperrt = true; else if (e.error !== 'interrupted' && e.error !== 'canceled') stimme = null; L.art = 'still'; L.rest = lesezeit(t); }; rede.speak(u);
}
function spiele(ab = 0) { // Aufnahme ab dieser Sekunde
  const l = L, meins = ++nr; l.art = 'laedt'; l.rest = 4; hole(l.id)?.then(b => {
    if (meins !== nr || L !== l) return; const K = b && sprachraum(); if (!K || K.state !== 'running') { l.art = 'still'; l.i = 0; if (!b) satz(); else { l.lang = b.duration; l.rest = b.duration - ab; l.ganz = true; } return; }
    const q = l.quelle = K.createBufferSource(), g = l.pegel = K.createGain(); q.buffer = b; g.gain.value = ton.laut; q.connect(g); g.connect(K.destination); q.start(0, ab); l.art = 'band'; l.rest = b.duration - ab + 1; l.lang = b.duration; q.onended = () => { if (meins === nr && L === l) { l.quelle = null; l.art = 'atem'; l.rest = ATEM; } };
  });
}
function los() { if (!L) return; ton.leiser = ton.sprache > 0; if (tour.ton[L.id] && sprachraum()) spiele(L.ab || 0); else satz(); }

export const sprecher = {
  get spricht() { return !!L; }, get id() { return L?.id; }, get art() { return L?.art; }, get stimme() { return stimme?.name || ''; },
  get satz() { // Nummer des laufenden Satzes; bei Aufnahmen nach den Satzanfängen in tour.json (beginn), sonst nach der Länge geschätzt
    if (!L) return Infinity; if (L.art === 'laedt') return 0; if (L.art === 'atem') return L.saetze.length; if (!L.lang) return L.i;
    const t = L.lang - L.rest + (L.ganz ? 0 : 1), S = tour.beginn?.[L.id]; if (S) return S.filter(s => s <= t).length - 1;
    const alle = L.saetze.join('').length; let n = 0, z = 0; for (; n < L.saetze.length - 1; n++) { z += L.saetze[n].length; if (z / alle * L.lang > t) break; } return n;
  },
  sage(id) { fertig(); const s = saetze(klartext(id)); if (!s.length) return; L = { id, saetze: s, i: 0, rest: 0, art: '', ab: 0 }; if (!pause) los(); },
  halt(an) { if (an === pause) return; pause = an; if (!L) return; if (an) { if (L.art === 'band') L.ab = Math.max(0, L.lang - L.rest + 1 - .15); stoppe(); ton.leiser = false; } else los(); },
  schweige() { fertig(); pause = false; },
  bereite(ids) { for (const id of ids) hole(id); }, // Aufnahmen vorab laden
  schritt(dt) { if (!L || pause) return; L.rest -= dt; if (L.rest > 0) return; if (L.art === 'still' && !L.ganz) { L.i++; satz(); } else if (L.art === 'stimme') { stoppe(); L.i++; satz(); } else if (L.art === 'laedt') { nr++; satz(); } else fertig(); },
};
// Regler bewegt: Eine Aufnahme folgt sofort. Eine Browserstimme kann mitten im Satz nur verstummen, die neue Lautstärke gilt ab dem nächsten
ton.beiWechsel.push(() => {
  gesperrt = false; if (!L || pause) return; if (L.pegel) L.pegel.gain.value = ton.sprache; ton.leiser = ton.sprache > 0;
  if (L.art === 'stimme' && !ton.sprache) { stoppe(); L.art = 'still'; L.rest = lesezeit(L.saetze[L.i]) * .6; } else if (L.art === 'still' && ton.sprache) { if (tour.ton[L.id]) spiele(0); else satz(); }
});
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (L && !pause && document.hidden) { sprecher.halt(true); document.addEventListener('visibilitychange', () => sprecher.halt(false), { once: true }); } });
