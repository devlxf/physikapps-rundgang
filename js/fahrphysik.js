// Rechenkern des Fahrbahnversuchs, ganz ohne Grafik. Geprüft mit
// werkzeuge/pruefe_fahrbahn.mjs. Alle Größen in m, kg, s; x = Wagenmitte auf der
// Bahn, Null in der Bahnmitte, der Wagen fährt nach +x.
export const G = 9.81;
export const MASSE = { wagen: .4, klotz: .4, teller: .01, stueck: .01, stuecke: 5 };
export const BAHN = { start: -.58, ende: .635, links: -.66, blende: .05, skala: -.73 };   // Blende: halbe Länge
export const STOSS = [0, .0115, .041, .1];                  // Energie der Startvorrichtung je Raststellung in J
const MU = .0022, ZAEH = .003, HAFT = 1.25, ROLLE = .001, RAEDER = .004, H = 5e-4;        // Reibung im Saphirlager, Trägheit von Rolle und Rädern
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export const vorne = BAHN.start + BAHN.blende;              // Vorderkante der Blende in der Startstellung

export class Fahrt {
  constructor() {
    Object.assign(this, { x: BAHN.start, v: 0, uhr: 0, fest: true, hand: false, klotz: 0, stueck: 1, faden: true, winkel: 0, stoss: 0, fall: .72, haken: true, mu: MU, start0: 0, schranken: [vorne + .3, vorne + .6], dunkel: [false, false], beiSchranke: null });
  }
  get mAntrieb() { return this.faden ? MASSE.teller + this.stueck * MASSE.stueck : 0; }
  get mWagen() { return MASSE.wagen + this.klotz * MASSE.klotz + (MASSE.stuecke - (this.faden ? this.stueck : 0)) * MASSE.stueck; }   // was nicht am Faden hängt, steckt auf dem Wagen
  get gesamt() { return this.mWagen + this.mAntrieb; }
  get laeuft() { return !this.fest && !this.hand && (this.v !== 0 || this.beschleunigung() !== 0); }
  get aufgesetzt() { return this.x >= BAHN.start + this.fall; }                              // Gewichtsteller steht auf dem Boden
  beschleunigung() {
    const zieht = this.faden && !this.aufgesetzt, M = this.mWagen, F = M * G * Math.sin(this.winkel) + (zieht ? this.mAntrieb * G : 0), N = this.mu * M * G * Math.cos(this.winkel), m = M + RAEDER + (zieht ? this.mAntrieb + ROLLE : 0);
    if (!this.v) { if (Math.abs(F) <= HAFT * N || (F > 0 && this.x >= BAHN.ende) || (F < 0 && this.x <= this.anschlag)) return 0; return (F - Math.sign(F) * N) / m; }
    return (F - Math.sign(this.v) * (N + ZAEH * Math.abs(this.v))) / m;
  }
  get anschlag() { return this.haken ? BAHN.start : BAHN.links; }                            // haken: Startvorrichtung ist montiert
  loese() { // Auslöser gedrückt; kleine Streuung wie im echten Versuch
    if (!this.fest) return false; this.fest = false; this.mu = MU * Math.max(.3, 1 + .08 * gauss()); this.x = BAHN.start + 2e-4 * gauss(); this.start0 = this.uhr + 4e-4 * gauss(); this.v = Math.sqrt(2 * STOSS[this.stoss] / this.mWagen) * (1 + .004 * gauss()); return true;
  }
  setze(x) { const a = this.x; this.x = Math.min(BAHN.ende, Math.max(this.anschlag, x)); this.v = 0; this.fest = false; this.pruefe(a, this.uhr, 0); }
  raste() { this.v = 0; this.x = BAHN.start; this.fest = true; this.pruefe(this.x, this.uhr, 0); }
  // Blende in der Lichtschranke? Zeitpunkt zwischen zwei Rechenschritten anteilig bestimmt
  pruefe(alt, zeit, h) {
    for (let i = 0; i < 2; i++) { const X = this.schranken[i], jetzt = Math.abs(this.x - X) < BAHN.blende; if (jetzt === this.dunkel[i]) continue; const p = Math.abs(alt - X), q = Math.abs(this.x - X), a = p === q ? 1 : Math.min(1, Math.max(0, (p - BAHN.blende) / (p - q))); this.dunkel[i] = jetzt; this.beiSchranke?.(i, jetzt, zeit + a * h); }
  }
  schritt(dt) { // gibt zurück, ob sich der Wagen bewegt hat
    if (this.fest || this.hand) { this.uhr += dt; return false; } const x0 = this.x; let rest = dt;
    while (rest > 1e-9) {
      const h = Math.min(H, rest), a = this.beschleunigung(), alt = this.x, v = this.v; rest -= h; let w = v + a * h; if (v && Math.sign(w) !== Math.sign(v)) w = 0; this.x += (v + w) / 2 * h; this.v = w;
      if (this.x >= BAHN.ende) { this.x = BAHN.ende; if (this.v > 0) this.v = 0; } else if (this.x <= this.anschlag && this.v < 0) { this.x = this.anschlag; this.v = 0; if (this.haken) this.fest = true; }
      this.pruefe(alt, this.uhr, h); this.uhr += h; if (this.fest) { this.uhr += rest; break; }
    }
    return this.x !== x0;
  }
}

// ---------------------------------------------------------------- Timer 2-1
// Laufzeit: vom Auslösen bis zur Lichtschranke. Dunkelzeit: so lange unterbricht
// die 100 mm lange Blende den Lichtstrahl.
export class Timer {
  constructor(fahrt) { Object.assign(this, { fahrt, art: 'lauf', beginn: null, wert: 0, zaehlt: false, seit: [null, null], fertig: [false, false], beiWert: null }); }
  stelle(art) { this.art = art; this.reset(); }
  reset() { Object.assign(this, { beginn: null, wert: 0, zaehlt: false, seit: [null, null], fertig: [false, false] }); }
  start() { this.reset(); if (this.art === 'lauf') { this.beginn = this.fahrt.start0; this.zaehlt = true; } }
  schranke(i, dunkel, zeit) {
    if (this.art === 'lauf') { if (!dunkel || this.beginn === null || this.fertig[i]) return; this.fertig[i] = true; this.wert = zeit - this.beginn; this.zaehlt = !this.fertig.every(Boolean); this.beiWert?.(i, this.wert); return; }
    if (dunkel) { this.seit[i] = zeit; this.zaehlt = true; } else if (this.seit[i] !== null) { this.wert = zeit - this.seit[i]; this.seit[i] = null; this.zaehlt = this.seit.some(z => z !== null); this.beiWert?.(i, this.wert); }
  }
  // Die Anzeige läuft mit; in der Betriebsart Laufzeit bleibt der erste Wert bis zum zweiten stehen
  get anzeige() { const u = this.fahrt.uhr; const s = this.seit.find(z => z !== null); return Math.max(0, s !== undefined ? u - s : this.zaehlt && this.beginn !== null && !this.fertig[0] && !this.fertig[1] ? u - this.beginn : this.wert); }
}

// ---------------------------------------------------------------- Ausgleich
// Kleinste Quadrate: y = b·x durch den Ursprung bzw. y = a + b·x
export function ausgleich(p, ursprung) {
  const n = p.length; if (n < (ursprung ? 1 : 2)) return null; let sx = 0, sy = 0, xx = 0, xy = 0; for (const [x, y] of p) { sx += x; sy += y; xx += x * x; xy += x * y; }
  if (ursprung) return xx ? { a: 0, b: xy / xx } : null; const d = n * xx - sx * sx; if (Math.abs(d) < 1e-12) return null; const b = (n * xy - sx * sy) / d; return { a: (sy - b * sx) / n, b };
}
