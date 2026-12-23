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
// Anhaltendes Brummen eines Motors, jeder unter seinem Namen; laut = 0 schaltet es ab
const motoren = {};
export function summen(laut, f = 60, name = 'scheibe') {
  let m = motoren[name]; if (!laut || !an) { if (m) { m.g.gain.setTargetAtTime(0, K.currentTime, .06); m.o.stop(K.currentTime + .5); delete motoren[name]; } return; } if (!bereit()) return;
  if (!m) { const o = K.createOscillator(), F = K.createBiquadFilter(), g = K.createGain(); o.type = 'sawtooth'; o.frequency.value = f; F.type = 'lowpass'; F.frequency.value = 420; g.gain.value = 0; o.connect(F); F.connect(g); g.connect(aus); o.start(); m = motoren[name] = { o, g }; } m.o.frequency.setTargetAtTime(f, K.currentTime, .05); m.g.gain.setTargetAtTime(laut, K.currentTime, .08);
}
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
  plopp(laut = 1) { klang(0, .07, .3 * laut, 260, 120); rauschen(0, .03, .12 * laut, 900); },
  rutscht() { rauschen(0, .16, .1, 1500, { nach: 700, q: 2 }); },
  zischt(dauer = 1.5, laut = .4) { rauschen(0, dauer, laut, 4200, { nach: 1700, q: .6, an: .03 }); },
  glocke(laut = .1) { klang(0, .34, laut, 2350, 2340, 'triangle', .002); klang(0, .2, laut * .4, 5120, 5100, 'sine', .002); rauschen(0, .012, laut * .5, 4200); },
  funke(w = 0, laut = 1) { rauschen(w, .03, .6 * laut, 5200, { art: 'highpass' }); rauschen(w, .09, .2 * laut, 1500); },
};
