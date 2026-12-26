// Rechenkern der Luftkissenbahn, ganz ohne Grafik. Geprüft mit werkzeuge/pruefe_stoss.mjs.
// Alle Größen in m, kg, s; x = Mitte eines Schlittens, Null in der Bahnmitte.
// Zwischen den Schlitten und an den Bahnenden wirkt ein Gummiband wie eine Feder. Den
// genauen Wert nach dem Stoß liefern die Stoßgesetze, damit sich bei stundenlangem
// Gleiten kein Rechenfehler ansammelt.
export const G = 9.81, BLENDE = .1;                         // Länge der Blende
export const BAHN = { links: -.87, rechts: .88 };           // Schlittenmitte, wenn das Gummiband am Ende gerade berührt wird
export const MASSEN = [.2, .3, .4], STAERKE = [.25, .4, .55]; // Schlitten samt Blende und Steckern; Tempo des Schlittens mit 200 g je Nutpaar
export const [LAUF, ELASTISCH, UNELASTISCH, EXPLOSION] = [0, 1, 2, 3];
export const ABSTAND = [.1655, .1655, .182, .1655];         // Mittenabstand bei der ersten Berührung
const K = 450, KNETE = .02, RUTSCH = .2, TAU = 70, E_REAL = { stoss: .95, ende: .97 }, SPANNUNG = .012, H = 2.5e-4;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export class Stossbahn {
  constructor() { this.g = [0, 1].map(() => ({ x: 0, v: 0, m: .2, da: true, halt: true, hand: null })); Object.assign(this, { art: ELASTISCH, ideal: true, luft: true, uhr: 0, schranken: [-.42, .42], dunkel: [null, null], beiDurchgang: null, beiSchranke: null, beiStoss: null, streuung: .008 }); this.loese(); }
  loese() { this.gekoppelt = false; this.kontakt = {}; }
  get impuls() { return this.g.reduce((s, q) => s + (q.da ? q.m * q.v : 0), 0); }
  get energie() { return this.g.reduce((s, q) => s + (q.da ? q.m * q.v * q.v / 2 : 0), 0); }
  get federt() { return Object.keys(this.kontakt).length > 0; }
  get bewegt() { return this.g.some(q => q.da && (q.v !== 0 || q.hand !== null)); }
  // Versuch aufstellen: Schlitten 1 hängt am Haltemagneten, 2 ruht in der Mitte oder kommt von rechts entgegen
  stelle(art, staerke = 1, entgegen = false) {
    const [a, b] = this.g; this.art = art; this.staerke = staerke; this.entgegen = entgegen; this.loese(); this.dunkel = [null, null]; const c = STAERKE[staerke] * Math.sqrt(.2 / K);
    Object.assign(a, { da: true, v: 0, halt: true, hand: null, x: BAHN.links - c }); Object.assign(b, { da: art !== LAUF, v: 0, halt: true, hand: null, x: entgegen && art !== EXPLOSION ? BAHN.rechts + c : .05 });
    if (art === EXPLOSION) { const d = ABSTAND[art] - SPANNUNG; a.x = -d * b.m / (a.m + b.m); b.x = a.x + d; }
  }
  start() { // Haltestrom aus oder Faden durchbrennen
    const [a, b] = this.g, z = () => 1 + this.streuung * gauss(), v = q => STAERKE[this.staerke] * Math.sqrt(.2 / q.m) * z(); if (!a.halt) return; const amEnde = b.halt; a.halt = b.halt = false;
    if (this.art === EXPLOSION) { const mu = a.m * b.m / (a.m + b.m); this.kontakt.mitte = { aus: SPANNUNG * Math.sqrt(K / mu) * z(), V: 0 }; return; }
    this.kontakt.links = { aus: v(a) }; if (b.da && amEnde && this.entgegen) this.kontakt.rechts = { aus: v(b) };
  }
  halteAn() { for (const q of this.g) { q.v = 0; q.hand = null; } this.kontakt = {}; }

  schritt(dt) { const n = Math.max(1, Math.ceil(dt / H - 1e-9)); for (let i = 0; i < n; i++) this.teil(dt / n); }
  teil(h) {
    const [a, b] = this.g, zwei = b.da, M = a.m + b.m, K0 = this.kontakt, d = ABSTAND[this.art], e = this.ideal ? 1 : E_REAL.stoss, eE = this.ideal ? 1 : E_REAL.ende, vor = [a.x, b.x], unrein = () => { if (Object.keys(K0).length > 1) for (const k in K0) K0[k].unrein = true; };
    let Fa = 0, Fb = 0; const letzter = zwei ? b : a;
    // Gummibänder an den Enden
    const cl = BAHN.links - a.x, cr = letzter.x - BAHN.rechts;
    if (cl > 0 && !a.halt) { K0.links ||= { aus: Math.max(0, -this.tempo(a)) * eE }; Fa += K * cl * (this.tempo(a) > 0 && !this.ideal ? eE * eE : 1); }
    if (cr > 0 && !letzter.halt) { K0.rechts ||= { aus: Math.max(0, this.tempo(letzter)) * eE }; const F = K * cr * (this.tempo(letzter) < 0 && !this.ideal ? eE * eE : 1); if (zwei) Fb -= F; else Fa -= F; }
    // Zwischen den Schlitten
    if (zwei && !this.gekoppelt) {
      const c = d - (b.x - a.x);
      if (c > 0 && !(a.halt && b.halt)) {
        a.halt = b.halt = false; // Ein Stoß reißt auch den Schlitten los, der bis dahin nur dastand oder am Magneten hing
        if (this.art === UNELASTISCH) { // Nadel dringt in die Knetmasse ein
          const vr = a.v - b.v; if (!K0.mitte) { K0.mitte = { v: vr }; this.beiStoss?.(Math.abs(vr)); }
          if (Math.abs(vr) < .004) { const V = (a.m * a.v + b.m * b.v) / M; a.v = b.v = V; this.gekoppelt = true; delete K0.mitte; } else { const F = a.m * b.m / M * vr / KNETE; Fa -= F; Fb += F; }
        } else { if (!K0.mitte) { K0.mitte = { aus: Math.abs(a.v - b.v) * e, V: (a.m * a.v + b.m * b.v) / M }; this.beiStoss?.(Math.abs(a.v - b.v)); } const F = K * c * (b.v > a.v && !this.ideal && this.art !== EXPLOSION ? e * e : 1); Fa -= F; Fb += F; }
      }
    }
    unrein(); if (a.halt && b.halt) Fa = Fb = 0; else if (!zwei) Fb = 0;
    // Bewegung: halbimplizit, gekoppelte Schlitten als ein Körper; ohne Luft rutschen sie auf dem Rohr
    if (this.gekoppelt) { const F = (Fa + Fb) / M; Fa = F * a.m; Fb = F * b.m; }
    for (const [q, F] of [[a, Fa], [b, Fb]]) {
      if (!q.da || q.halt) continue; if (q.hand !== null) { const z = (q.hand - q.x) * 22; q.v += (Math.min(.9, Math.max(-.9, z)) - q.v) * Math.min(1, h * 90); continue; }
      q.v += F / q.m * h; if (!this.luft) { const r = RUTSCH * G * h; q.v = Math.abs(q.v) <= r && Math.abs(F) < RUTSCH * G * q.m ? 0 : q.v - Math.sign(q.v) * r; } else if (!this.ideal) q.v *= 1 - h / TAU;
    }
    if (this.gekoppelt) { const V = a.hand !== null ? a.v : b.hand !== null ? b.v : (a.m * a.v + b.m * b.v) / M; a.v = b.v = V; }
    for (const q of this.g) if (q.da && !q.halt) q.x += q.v * h;
    // Wer gerade mit der Hand geführt wird, bleibt vor dem Ende und vor dem anderen Schlitten
    if (a.hand !== null) { a.x = Math.max(a.x, BAHN.links - .012); if (!zwei) a.x = Math.min(a.x, BAHN.rechts + .012); else if (!this.gekoppelt) a.x = Math.min(a.x, b.x - d + .018); } if (b.hand !== null) { b.x = Math.min(b.x, BAHN.rechts + .012); if (!this.gekoppelt) b.x = Math.max(b.x, a.x + d - .018); }
    this.beende(cl, cr, d, eE, letzter); this.uhr += h; this.pruefe(vor, h);
  }
  tempo(q) { return this.gekoppelt ? (this.g[0].m * this.g[0].v + this.g[1].m * this.g[1].v) / (this.g[0].m + this.g[1].m) : q.v; }
  // Berührung vorbei: genaue Geschwindigkeit einsetzen, falls sonst nichts mitgewirkt hat
  beende(cl, cr, d, eE, letzter) {
    const K0 = this.kontakt, [a, b] = this.g, frei = k => this.luft && !k.unrein && a.hand === null && b.hand === null, setze = (q, v) => { q.v = v; if (this.gekoppelt) a.v = b.v = v; };
    if (K0.links && a.x >= BAHN.links) { if (frei(K0.links) && K0.links.aus > 0) setze(a, K0.links.aus); delete K0.links; }
    if (K0.rechts && letzter.x <= BAHN.rechts) { if (frei(K0.rechts) && K0.rechts.aus > 0) setze(letzter, -K0.rechts.aus); delete K0.rechts; }
    if (K0.mitte && this.art !== UNELASTISCH && b.x - a.x >= d) { const k = K0.mitte, M = a.m + b.m; if (frei(k) && k.aus > 0) { a.v = k.V - b.m / M * k.aus; b.v = k.V + a.m / M * k.aus; for (const q of [a, b]) if (Math.abs(q.v) < 1e-9) q.v = 0; } delete K0.mitte; }
    if (K0.mitte && this.art === UNELASTISCH && b.x - a.x >= d) delete K0.mitte;
  }
  // Lichtschranken: Zeitpunkt innerhalb des Rechenschritts genau bestimmen
  pruefe(vor, h) {
    this.schranken.forEach((s, j) => { const D = this.dunkel[j];
      if (D) { const q = this.g[D.i], u = Math.abs(vor[D.i] - s), n = Math.abs(q.x - s); if (n >= BLENDE / 2 || !q.da) { const t = this.uhr - h + h * (n > u ? Math.min(1, Math.max(0, (BLENDE / 2 - u) / (n - u))) : 1); this.dunkel[j] = null; this.beiSchranke?.(j, false, t); this.beiDurchgang?.({ schranke: j, schlitten: D.i, dt: t - D.t, richtung: Math.sign(q.x - s) === D.von ? 0 : Math.sign(q.x - s), t }); } return; }
      this.g.forEach((q, i) => { if (!q.da || this.dunkel[j]) return; const u = Math.abs(vor[i] - s), n = Math.abs(q.x - s); if (n < BLENDE / 2) { const t = this.uhr - h + h * (u > n && u > BLENDE / 2 ? (u - BLENDE / 2) / (u - n) : 0); this.dunkel[j] = { i, t, von: Math.sign(vor[i] - s) || 1 }; this.beiSchranke?.(j, true, t); } });
    });
  }
}
