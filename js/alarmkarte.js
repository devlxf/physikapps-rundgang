// Karte für den Feueralarm an den Spülen in A314 und A316: eine Seite grün, die andere rot. Am Sammelplatz zeigt
// die Lehrkraft der Aufsicht damit, ob die Klasse vollzählig draußen ist.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { MOEBEL } from './plan.js';
import { mat, neueMaterialien } from './material.js';
import { schrift } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { klemm, weich } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, min, floor, random } = Math, B = .21, H = .2;
const folie = color => ({ color, roughness: .32, side: THREE.DoubleSide });
neueMaterialien({ kartegruen: folie('#43b72c'), karterot: folie('#cc2017') });
export const urteil = (klasse, gezaehlt, rot) => gezaehlt === null ? 'offen' : (gezaehlt === klasse) !== rot ? 'richtig' : 'falsch';

class Alarmkarte {
  titel = 'Karte für den Feueralarm'; knopf = 'Karte nehmen';
  wissen = '<li><b>Wozu?</b> · Die Aufsicht muss auf einen Blick sehen, ob noch jemand im Gebäude ist. Rufen hilft auf einem vollen Hof wenig.</li><li><b>Grün</b> · Alle Schülerinnen und Schüler haben das Klassenzimmer verlassen und sind da.</li><li><b>Rot</b> · Es fehlt jemand. Die Aufsicht gibt das sofort an die Feuerwehr weiter. Niemand geht zurück und sucht selbst.</li><li><b>Vor dem Hinausgehen</b> · Fenster und Tür schließen, aber nicht abschließen. Licht an lassen, Taschen bleiben liegen.</li><li><b>Auf dem Weg</b> · Nie mit dem Aufzug. Folge den grünen Schildern über den Türen.</li>';
  constructor(app, m) {
    Object.assign(this, { app, raum: m.raum, hand: 0, seite: 0, rot: false, klasse: 24, gezaehlt: null, zaehlt: 0 }); const d = m.dreh ? 1 : -1, H0 = this.heim = new THREE.Group(); H0.position.set(m.x - d * .1, .9405, m.z + d * .052); this.w = H0.rotation.y = m.dreh ? 0 : PI; gruppe(app.welt, m.raum).add(H0);
    const s = new Sammler(m.raum), K = this.karte = new THREE.Group(); s.kasten('kartegruen', B, H, .0008, 0, H / 2, .0004).kasten('karterot', B, H, .0008, 0, H / 2, -.0004); s.fertig(K); for (const c of K.children) c.raycast = () => {}; H0.add(K);
    const g = new THREE.Mesh(new THREE.BoxGeometry(B, H, .03)); g.visible = false; g.position.y = H / 2; g.userData.aktion = { raeume: [m.raum], reichweite: 2.6, geraet: this, text: () => this.dran ? 'Karte umdrehen' : 'Karte für den Feueralarm ansehen', tun: () => this.dran ? this.wende() : app.geraeteplatz.oeffne(this) }; K.add(g);
    this.felder = [
      tasten(knopf(() => this.rot ? 'Grüne Seite zeigen' : 'Rote Seite zeigen', () => this.wende(), true), knopf(() => this.zaehlt ? 'zählt …' : this.gezaehlt === null ? 'Klasse durchzählen' : 'Noch einmal üben', () => this.zaehle(), false, () => !!this.zaehlt)),
      { art: 'werte', liste: [['Im Klassenbuch stehen', () => this.klasse + ' Personen'], ['Am Sammelplatz gezählt', () => this.zaehlt ? floor(this.zaehlt) + ' …' : this.gezaehlt === null ? '–' : this.gezaehlt + ' Personen']] },
      { art: 'bild', name: 'Ablauf bei Feueralarm', b: 340, h: 176, zeichne: (g, b, h) => this.ablauf(g, b, h) },
    ]; this.zeige();
  }
  get dran() { return this.app.geraeteplatz.geraet === this; }
  get urteil() { return urteil(this.klasse, this.zaehlt ? null : this.gezaehlt, this.rot); }
  wende() { this.rot = !this.rot; Ton.rutscht(); this.app.unruhe(1500); }
  zaehle() { this.klasse = 18 + floor(random() * 12); this.gezaehlt = random() < .5 ? this.klasse : this.klasse - 1 - floor(random() * 2); this.zaehlt = .01; this.app.unruhe(3000); }
  leer(an) { if (an) this.wende(); }
  geoeffnet() { this.gezaehlt = null; this.zaehlt = 0; Ton.plopp(.2); this.app.unruhe(1500); }
  geschlossen() { this.rot = false; this.app.unruhe(2500); }
  tipp() {
    const u = this.urteil, fehlt = this.klasse - this.gezaehlt; if (this.zaehlt) return 'Zähle mit.'; if (u === 'offen') return this.rot ? 'Rot heißt: Es sind nicht alle da. Übe es: Zähle die Klasse durch.' : 'Grün heißt: Alle haben das Klassenzimmer verlassen. Übe es: Zähle die Klasse durch.';
    if (u === 'richtig') return this.rot ? `Richtig: ${fehlt === 1 ? 'Eine Person fehlt' : fehlt + ' Personen fehlen'}. Die Aufsicht sieht Rot und meldet es der Feuerwehr.` : 'Richtig: Alle sind da. Die Aufsicht sieht Grün.'; return this.rot ? 'Die Klasse ist vollzählig. Welche Seite zeigst du?' : 'Vergleiche die beiden Zahlen. Welche Seite zeigst du?';
  }
  ablauf(g, b, h) { const S = ['Fenster und Tür schließen, Karte mitnehmen', 'Gemeinsam auf dem Fluchtweg hinausgehen', 'Am Sammelplatz durchzählen', 'Mit dem Klassenbuch vergleichen', 'Karte hochhalten: Grün oder Rot'], bis = this.gezaehlt === null ? 1 : this.zaehlt ? 2 : this.urteil === 'richtig' ? 5 : 4; g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, b, h); g.fillStyle = this.rot ? '#cc2017' : '#43b72c'; g.fillRect(0, 0, 5, h); S.forEach((t, i) => { const y = 24 + i * 32, an = i < bis; g.fillStyle = an ? '#2f8a22' : '#c9d2cc'; g.beginPath(); g.arc(28, y, 11, 0, 7); g.fill(); schrift(g, an ? '✓' : '' + (i + 1), 28, y + .5, 13, an ? '#fff' : '#3a4a41', 800); schrift(g, t, 48, y, 13, '#1f2a33', 600, 'left'); }); }
  blick() { return { mitte: this.heim.localToWorld(new THREE.Vector3(.03, .2, .15)), w: this.w, a: .18, b: .22, breite: .62, hoch: .5, von: .45, bis: 1.4 }; }
  zeige() { const e = weich(this.hand), K = this.karte, w = PI * weich(this.seite); K.position.set(.05 * e, .1 * e, .2 * e); K.rotation.set(-.2 * (1 - e) - .08 * e, w, 0); }
  schritt(dt) {
    dt = min(dt, .1); let regt = false; const zu = (k, ziel, v) => { const a = this[k]; if (a !== ziel) { this[k] = klemm(a + (ziel > a ? 1 : -1) * v * dt, min(a, ziel), Math.max(a, ziel)); regt = true; } };
    zu('hand', +this.dran, 1.8); zu('seite', +this.rot, 2.4); if (this.zaehlt) { this.zaehlt += dt * 14; if (this.zaehlt >= this.gezaehlt) this.zaehlt = 0; regt = true; } if (regt) this.zeige(); return regt;
  }
}
export const richteAlarmkartenEin = app => app.alarmkarten = MOEBEL.filter(m => m.art === 'medien').map(m => new Alarmkarte(app, m));
