// Geräusche, alle im Browser erzeugt: Rauschen, Klopfen, Summen. Keine Dateien.
let K = null, aus = null, rausch = null, an = true;
export const ton = { get an() { return an; }, set an(w) { an = w; if (aus) aus.gain.value = w ? .6 : 0; } };
function bereit() {
  if (!an) return null; try { K ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  if (!aus) { const d = K.createDynamicsCompressor(); aus = K.createGain(); aus.gain.value = .6; aus.connect(d); d.connect(K.destination); const b = K.createBuffer(1, K.sampleRate * 2, K.sampleRate), w = b.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1; rausch = b; } if (K.state === 'suspended') K.resume(); return K;
}
const huelle = (t, laut, an, dauer) => { const g = K.createGain(); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(laut, t + an); g.gain.exponentialRampToValueAtTime(1e-4, t + dauer); g.connect(aus); return g; };
function rauschen(warte, dauer, laut, f, { q = .8, art = 'bandpass', nach = f, an = .004, takt = 0 } = {}) { if (!bereit()) return; const t = K.currentTime + warte, s = K.createBufferSource(), F = K.createBiquadFilter(); s.buffer = rausch; s.loop = true; F.type = art; F.Q.value = q; F.frequency.setValueAtTime(f, t); F.frequency.exponentialRampToValueAtTime(nach, t + dauer); let g = huelle(t, laut, an, dauer); s.connect(F); if (takt) { const m = K.createGain(), o = K.createOscillator(), h = K.createGain(); m.gain.value = .5; o.type = 'square'; o.frequency.value = takt; h.gain.value = .5; o.connect(h); h.connect(m.gain); m.connect(g); g = m; o.start(t); o.stop(t + dauer); } F.connect(g); s.start(t, Math.random()); s.stop(t + dauer); }
function klang(warte, dauer, laut, f, nach = f, art = 'sine', an = .004) { if (!bereit()) return; const t = K.currentTime + warte, o = K.createOscillator(); o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(nach, t + dauer); o.connect(huelle(t, laut, an, dauer)); o.start(t); o.stop(t + dauer); }
export const GERAEUSCH = {
  tuer(w = 0) { klang(w, .32, .9, 95, 38); rauschen(w, .2, .5, 420, { nach: 120 }); rauschen(w + .03, .08, .22, 2400); },
  riegel(w = 0) { rauschen(w, .05, .3, 2800, { q: 3 }); klang(w + .02, .09, .3, 210, 120, 'triangle'); },
  rollo(dauer) { rauschen(0, dauer, .2, 900, { nach: 500, an: .05, takt: 34 }); klang(0, dauer, .1, 90, 62, 'sawtooth', .05); klang(dauer - .04, .22, .6, 80, 40); },
  strom() { klang(0, .9, .22, 120, 28, 'sawtooth'); rauschen(0, .06, .4, 3000); },
  lampe(w = 0) { rauschen(w, .035, .55, 1900, { q: 2 }); klang(w, .1, .3, 170, 90); klang(w + .02, .55, .035, 100, 100, 'sawtooth'); },
  rad() { rauschen(0, .022, .16, 3400, { q: 4 }); },
  falsch() { klang(0, .13, .4, 130, 85, 'triangle'); klang(.16, .2, .4, 105, 65, 'triangle'); },
  truhe() { GERAEUSCH.riegel(); for (let i = 0; i < 9; i++) klang(.18 + i * .055, .06, .07, 260 + 34 * i + Math.random() * 60, 300 + 30 * i, 'sawtooth'); },
  schluessel() { for (const [w, f] of [[0, 3100], [.05, 4200], [.12, 3600], [.2, 4700]]) klang(w, .16, .07, f, f * .97, 'triangle'); },
  geschafft() { [523, 659, 784, 1047].forEach((f, i) => klang(i * .11, .5, .16, f, f, 'triangle')); },
  funke(w = 0, laut = 1) { rauschen(w, .03, .6 * laut, 5200, { art: 'highpass' }); rauschen(w, .09, .2 * laut, 1500); },
};
