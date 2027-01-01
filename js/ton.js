// Das kurze Knacken liegt lokal vor. AudioContext beim ersten Bedienvorgang starten.
let knack, gongdaten, gongquelle;
if(typeof window!=='undefined'){
  const daten=fetch(new URL('../assets/ton/funke.wav',import.meta.url)).then(r=>r.arrayBuffer()).catch(()=>null);
  const starten=()=>{
    if(!bereit())return;
    window.removeEventListener('pointerdown',starten); window.removeEventListener('keydown',starten);
    daten.then(b=>b&&K.decodeAudioData(b)).then(p=>knack=p).catch(()=>{});
  };
  window.addEventListener('pointerdown',starten);window.addEventListener('keydown',starten);
}
let K = null, aus = null, rausch = null, an = true, stimme = true, laut = 1, leiser = false;
// an: Geräusche (Knopf mit dem Lautsprecher). stimme: gesprochene Texte (Knopf mit dem Gesicht). Beide sind voneinander unabhängig.
// laut: Regler in der Führung für beides, 0 bis 1. leiser: Solange jemand spricht, treten die Geräusche zurück
export const ton = {
  beiWechsel: [], get an() { return an; }, set an(w) { an = w; stelle(); }, get laut() { return laut; }, set laut(w) { laut = w; stelle(); },
  get stimme() { return stimme; }, set stimme(w) { stimme = w; stelle(); }, get sprache() { return stimme ? laut : 0; }, // Lautstärke der gesprochenen Texte
  get wirkt() { return an ? laut : 0; }, // Lautstärke der Geräusche
  set leiser(w) { if (w !== leiser) { leiser = w; if (aus) aus.gain.setTargetAtTime(pegel(), K.currentTime, .12); } },
};
const pegel = () => .6 * ton.wirkt * (leiser ? .4 : 1), stelle = () => { if (aus) { aus.gain.cancelScheduledValues(K.currentTime); aus.gain.value = pegel(); } for (const f of ton.beiWechsel) f(); };
export const tonraum = () => bereit() ? K : null, sprachraum = () => stimme && oeffne() ? K : null; // sprachraum: für die Aufnahmen des Sprechers
const bereit = () => an ? oeffne() : null;
function oeffne() {
  try { K ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  if (!aus) { const d = K.createDynamicsCompressor(); aus = K.createGain(); aus.gain.value = pegel(); aus.connect(d); d.connect(K.destination); const b = K.createBuffer(1, K.sampleRate * 2, K.sampleRate), w = b.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1; rausch = b; } if (K.state === 'suspended') K.resume(); return K;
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
// Anhaltendes Rauschen von fließendem Wasser, je Hahn unter seinem Namen; laut = 0 schaltet es ab
const wasser = {};
export function fliessen(laut, name = 'hahn') {
  let w = wasser[name]; if (!laut || !an) { if (w) { w.g.gain.setTargetAtTime(0, K.currentTime, .05); w.s.stop(K.currentTime + .4); delete wasser[name]; } return; } if (!bereit()) return;
  if (!w) { const s = K.createBufferSource(), F = K.createBiquadFilter(), g = K.createGain(); s.buffer = rausch; s.loop = true; F.type = 'bandpass'; F.frequency.value = 1900; F.Q.value = .45; g.gain.value = 0; s.connect(F); F.connect(g); g.connect(aus); s.start(0, Math.random()); w = wasser[name] = { s, g }; } w.g.gain.setTargetAtTime(laut, K.currentTime, .08);
}
// Reiner Dauerton (Tongenerator, Zahnradsirene): laut = 0 schaltet ihn ab. art: Wellenform oder Liste der Obertonstärken
const toene = {}, wellen = {};
const form = art => wellen[art] ||= K.createPeriodicWave(new Float32Array(art.length + 1), new Float32Array([0, ...art]));
export function dauerton(laut, f, name = 'ton', art = 'sine') {
  let m = toene[name]; if (!laut || !an) { if (m) { m.g.gain.setTargetAtTime(0, K.currentTime, .03); m.o.stop(K.currentTime + .3); delete toene[name]; } return; } if (!bereit()) return;
  if (!m) { const o = K.createOscillator(), g = K.createGain(); if (Array.isArray(art)) o.setPeriodicWave(form(art)); else o.type = art; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(aus); o.start(); m = toene[name] = { o, g }; } m.o.frequency.setTargetAtTime(f, K.currentTime, .015); m.g.gain.setTargetAtTime(laut, K.currentTime, .03);
}
// Originalaufnahme aus saal2.mp3. Für Ton und Kurvendarstellung
// dieselben Abtastwerte nutzen. Der Detektor bildet |1 + u(t)| − 1.
let durchsage;
export function sprachkanal(){
  const k=tonraum();
  if(!k)return null;
  const g=k.createGain(),detektor=k.createWaveShaper(),vor=k.createGain();
  const kurve=new Float32Array(4097);
  for(let i=0;i<kurve.length;i++)kurve[i]=Math.abs(1+i/1024-2)-1;
  detektor.curve=kurve;g.gain.value=0;
  vor.connect(detektor);detektor.connect(g);g.connect(aus);
  let quelle,start,ende=false;
  durchsage??=fetch(new URL('../assets/ton/mikrowelle.wav',import.meta.url))
    .then(r=>r.arrayBuffer()).then(b=>k.decodeAudioData(b));
  const kanal={
    setze(m,an){
      vor.gain.setTargetAtTime(m/2,k.currentTime,.015);
      g.gain.setTargetAtTime(an?.36:0,k.currentTime,.015);
    },
    ausschnitt(){
      if(!quelle)return ()=>0;
      const b=quelle.buffer,werte=b.getChannelData(0),i=Math.floor((k.currentTime-start)*b.sampleRate);
      return t=>werte[(i+Math.floor(t*b.sampleRate))%werte.length];
    },
    stop(){
      ende=true;g.gain.setTargetAtTime(0,k.currentTime,.01);
      quelle?.stop(k.currentTime+.08);
    }
  };
  durchsage.then(b=>{
    if(ende)return;
    quelle=k.createBufferSource();quelle.loop=true;quelle.buffer=b;quelle.connect(vor);
    start=k.currentTime;quelle.start(start);
  }).catch(()=>{durchsage=null;kanal.fehler=true;});
  return kanal;
}

// Gezupfte Saite: Obertöne nach der Zupfstelle (Anteil der Länge), hohe klingen schneller ab
export function zupfe(f, laut = .3, stelle = .2, dauer = 3.2) { if (!bereit()) return; for (let n = 1; n < 11 && f * n < 9000; n++) { const a = Math.abs(Math.sin(n * Math.PI * stelle)) / n ** 1.25; if (a > .012) klang(0, dauer / (1 + .28 * (n - 1)), laut * a, f * n, f * n, 'sine', .002); } rauschen(0, .02, laut * .15, 2400); }
let sauber;
export const GERAEUSCH = {
  fegen() {
    if (!bereit()) return;
    for (const t of [0,.38]) rauschen(t,.31,.16,2800,{nach:860,an:.1});
    sauber ??= fetch(new URL('../assets/ton/sauber.mp3', import.meta.url))
      .then(r=>r.arrayBuffer()).then(b=>K.decodeAudioData(b));
    const ab=K.currentTime+.85;
    sauber.then(b=>{
      if(!an)return;
      const s=K.createBufferSource();s.buffer=b;s.connect(aus);s.start(Math.max(ab,K.currentTime));
    }).catch(()=>{sauber=null;});
  },
  tuer(w = 0) { klang(w, .32, .9, 95, 38); rauschen(w, .2, .5, 420, { nach: 120 }); rauschen(w + .03, .08, .22, 2400); },
  riegel(w = 0) { rauschen(w, .05, .3, 2800, { q: 3 }); klang(w + .02, .09, .3, 210, 120, 'triangle'); },
  rollo(dauer) { rauschen(0, dauer, .2, 900, { nach: 500, an: .05, takt: 34 }); klang(0, dauer, .1, 90, 62, 'sawtooth', .05); klang(dauer - .04, .22, .6, 80, 40); },
  strom() { klang(0, .9, .22, 120, 28, 'sawtooth'); rauschen(0, .06, .4, 3000); },
  lampe(w = 0) { rauschen(w, .035, .55, 1900, { q: 2 }); klang(w, .1, .3, 170, 90); klang(w + .02, .55, .035, 100, 100, 'sawtooth'); },
  rad() { rauschen(0, .022, .16, 3400, { q: 4 }); },
  // Schlagartige Entladung eines Kondensators; laut wächst mit der Energie
  knall(laut = 1) { rauschen(0, .045, laut, 5200, { q: .5, an: .0005 }); rauschen(.004, .22, .8 * laut, 1500, { nach: 260, q: .5, an: .001 }); klang(0, .3, .9 * laut, 150, 34, 'sine', .001); rauschen(.09, .5, .12 * laut, 700, { nach: 200, q: .4 }); },
  // Ohrenbetäubend: Schlag, Druckwelle bis in den Bauch, Nachhall im Saal und danach ein leises Pfeifen im Ohr
  krach(laut = 1) {
    GERAEUSCH.knall(laut); rauschen(0, .09, laut, 7600, { q: .3, an: .0004 }); rauschen(0, .5, laut, 900, { nach: 90, q: .3, an: .0006 }); klang(0, .9, laut, 92, 21, 'sine', .001); klang(0, .16, .6 * laut, 420, 60, 'sawtooth', .0008);
    [.055, .1, .17, .26, .38, .55].forEach((w, i) => rauschen(w, .34 + i * .12, laut * .34 * .68 ** i, 1500 - i * 190, { nach: 180, q: .35, an: .004 })); rauschen(.12, 2.1, .16 * laut, 420, { nach: 90, q: .3, an: .05 }); if (laut > .7) klang(.3, 2.6, .014 * laut, 4150, 4130, 'sine', .25);
  },
  // Isolierung kurz vor dem Durchschlag: Knistern
  knistern(laut = .3) { for (let i = 0; i < 4; i++) rauschen(Math.random() * .12, .012, laut * (.3 + .7 * Math.random()), 3000 + 4000 * Math.random(), { q: 2, an: .0005 }); },
  falsch() { klang(0, .13, .4, 130, 85, 'triangle'); klang(.16, .2, .4, 105, 65, 'triangle'); },
  truhe() { GERAEUSCH.riegel(); for (let i = 0; i < 9; i++) klang(.18 + i * .055, .06, .07, 260 + 34 * i + Math.random() * 60, 300 + 30 * i, 'sawtooth'); },
  schluessel() { for (const [w, f] of [[0, 3100], [.05, 4200], [.12, 3600], [.2, 4700]]) klang(w, .16, .07, f, f * .97, 'triangle'); },
  geschafft() { [523, 659, 784, 1047].forEach((f, i) => klang(i * .11, .5, .16, f, f, 'triangle')); },
  // Harter Körper schlägt auf Boden, Tisch oder Brett; f: Klanghöhe
  aufprall(laut = 1, f = 900) { rauschen(0, .014, .7 * laut, 2400, { q: 1.4, an: .001 }); klang(0, .085, .55 * laut, f * .42, f * .24, 'triangle', .001); klang(0, .045, .32 * laut, f, f * .82, 'triangle', .001); klang(0, .02, .16 * laut, f * 2.7, f * 2.3, 'sine', .001); },
  tick(laut = 1) { rauschen(0, .016, .3 * laut, 3900, { q: 5 }); klang(0, .03, .05 * laut, 2100, 1700, 'triangle', .001); },
  brandung(laut = 1) { rauschen(0, .9, .2 * laut, 700, { q: .6 }); rauschen(.12, 1.5, .1 * laut, 2300, { q: .5 }); }, // eine Welle bricht und zischt den Strand hinauf
  ping(laut = 1) { klang(0, .5, .16 * laut, 1450, 1440, 'sine', .004); klang(.28, .5, .05 * laut, 1450, 1442, 'sine', .03); }, // Sonar mit Nachhall
  plopp(laut = 1) { klang(0, .07, .3 * laut, 260, 120); rauschen(0, .03, .12 * laut, 900); },
  reibt() { rauschen(0, .34, .1, 2300, { nach: 3300, q: .8, an: .09 }); rauschen(.37, .33, .09, 3100, { nach: 2000, q: .8, an: .08 }); }, // Fell auf dem Stab, hin und her
  rutscht() { rauschen(0, .16, .1, 1500, { nach: 700, q: 2 }); },
  zischt(dauer = 1.5, laut = .4) { rauschen(0, dauer, laut, 4200, { nach: 1700, q: .6, an: .03 }); },
  glocke(laut = .1) { klang(0, .34, laut, 2350, 2340, 'triangle', .002); klang(0, .2, laut * .4, 5120, 5100, 'sine', .002); rauschen(0, .012, laut * .5, 4200); },
  async gong(laut = .85) {
    if(!ton.wirkt||!bereit()||gongquelle)return;
    // Dieselbe Aufnahme für die Schuluhr und das Probehören. Erst beim ersten Läuten laden.
    try{
      gongdaten ||= fetch(new URL('../assets/ton/schulgong.wav',import.meta.url))
        .then(r=>r.arrayBuffer()).then(b=>K.decodeAudioData(b));
      const buffer=await gongdaten;
      if(gongquelle||!ton.wirkt)return;
      const s=K.createBufferSource(),g=K.createGain();
      s.buffer=buffer;g.gain.value=laut;s.connect(g);g.connect(aus);
      s.onended=()=>{s.disconnect();g.disconnect();gongquelle=null;};
      s.start();gongquelle=s;
    }catch(e){gongdaten=null;console.warn('Schulgong konnte nicht geladen werden',e);}
  },
  funke(w=0,laut=1) {
    if(!knack||!bereit()||K.state!=='running')return;
    const s=K.createBufferSource(),g=K.createGain();s.buffer=knack;g.gain.value=laut;
    s.connect(g);g.connect(aus);s.start(K.currentTime+w);
  },
};
