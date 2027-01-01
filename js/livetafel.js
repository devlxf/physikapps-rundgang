// Ein Blatt der Tafel wächst während des Versuchs mit (laborwagen.js). Was darauf steht, malt eine Zeichenfunktion, etwa
// messblatt() aus messblatt.js. Sie malt immer alles, an der Tafel kommen aber nur die neuen Striche dazu.
import { Anschrieb } from './kreideschrift.js';
import { tafeln } from './tafel.js';
import { passeAn, schreibeMit } from './tafelbild.js';

// Ein Blatt in einem Raum, auf dem ein Versuch mitschreibt. nr: 0 vorderes, 1 hinteres Blatt
export class Livetafel {
  constructor(app, raum, versuch, nr = 1) { Object.assign(this, { app, raum, versuch, nr, n: 0, stufe: 0, neu: true, fassung: -1 }); }
  get blatt() { return tafeln.find(t => t.raum === this.raum)?.blaetter[this.nr]; }
  // Erst schreiben, wenn das Tafelbild dieses Versuchs an der Tafel steht
  get da() { const s = this.app.tafelfolge?.stand[this.raum]; return !!s && s.G === this.versuch && !s.neu && !!this.blatt; }
  frisch() { this.stufe++; this.neu = true; }                         // beim nächsten Mal wischen und alles neu anschreiben
  dazu() { this.neu = true; }                                         // es gibt neue Messwerte
  schritt(zeichne) {
    if (!this.da) return; const B = this.blatt, alles = B.fassung !== this.fassung || this.stufe !== this.stand; if (!this.neu && !alles) return;
    const K = new Anschrieb(); zeichne(K); const S = passeAn(B, K); this.fassung = schreibeMit(B, alles ? S : S.slice(this.n), alles); this.n = S.length; this.stand = this.stufe; this.neu = false; this.app.unruhe(900);
  }
}
