// Einrichten nach dem Laden: Rundumbilder, gemalte Oberflächen, Schrankinhalte und die fertig aufgebauten Versuche. Das passiert,
// solange das Startbild zu sehen ist, und zwar mit fast der ganzen Rechenzeit: Dort steht das Bild still, niemand merkt etwas davon.
// Wer früher losgeht, bekommt den Rest in kleinen Häppchen. Größere Stücke warten, bis die Kamera kurz ruht (leerlauf.js).
import { spaeter, leerlaufSchritt, eingerichtet, wartet, waermeRaum, beiWaerme } from './leerlauf.js';
import { fachSchritt, rueckstand } from './fachkoerper.js';
import { stelleFreiBereit } from './grundzustand.js';
import { gleite } from './schulansicht.js';
import { vorab } from './lehrmittel.js';
import { geschafft } from './sparsam.js';

const VERSUCHE = 26; // so viele stehen nach dem Einrichten da (freiaufbau.js, grundzustand.js), nur für den Balken
let app, ui, renderer, kosten = 0, versuche = 'offen', fertig = false, ungesehen = 0, bewegtBis = 0, gehtBis = 0, letzte = 0, aufgebaut = 0, gemeldet = 0;
export const einrichten = {
  get fertig() { return fertig; },
  ohne: 0, // Dauer des letzten Bildes in ms ohne das, was hier nebenher gebaut wurde
  starte(a, oberflaeche, r) {
    app = a; ui = oberflaeche; renderer = r; app.einrichten = einrichten; beiWaerme(app.welt, () => app.unruhe(60));
    vorab.koerper = k => { aufgebaut++; spaeter(() => waermeRaum(renderer, k), { vorrang: 5.5, schwer: true }); };
  },
  // Tische umstellen und Versuche hinstellen, einer nach dem anderen. Bei der Führung nicht, sie beginnt mit leeren Tischen
  versuche() { if (versuche !== 'offen' || app.tour?.laeuft || app.escape?.laeuft) return; versuche = 'laeuft'; app.freiaufbau.stelleUm(true); stelleFreiBereit(app).finally(() => { versuche = 'fertig'; }); },
  // Läuft am Ende jedes Bildes. bewegt: Im Bild hat sich gerade etwas geändert, geht: auch die Kamera; roh: Dauer des letzten Bildes in ms
  bewegt(t, geht) { bewegtBis = t + 140; if (geht) gehtBis = t + 140; },
  schritt(dt, t, roh, { laeuft, grob, vr }) {
    this.ohne = roh - kosten; const still = !laeuft || t > bewegtBis, knapp = roh > 24, gern = knapp && t - letzte < 450; // auf einem ausgelasteten Rechner nur ab und zu
    const frei = vr ? (laeuft ? 2.5 : 16) : !laeuft ? 42 : still ? (grob ? 6 : 10) : gern ? 0 : grob ? 2 : 4, blick = { raum: app.steuerung.raum, ort: app.kamera.position, frei, still, steht: still || t > gehtBis && t - ungesehen > 100, sparsam: grob || !!vr, alles: app.brille && !laeuft, renderer }, t0 = performance.now();
    const neu = fachSchritt(dt, blick); if (blick.steht) ungesehen = t; if (frei) { letzte = t; leerlaufSchritt(Math.max(1, frei - (performance.now() - t0)), still, t > gehtBis); }
    if (!fertig && t - gemeldet > 120) {
      gemeldet = t; const rest = rueckstand(blick) / 4; if (!laeuft && !rest && !wartet()) einrichten.versuche();
      const e = eingerichtet(rest + (versuche === 'fertig' ? 0 : Math.max(0, VERSUCHE - aufgebaut) * 3)); fertig = !rest && !wartet() && versuche !== 'laeuft' && (versuche === 'fertig' || laeuft); if (fertig) { gleite(); geschafft(); } ui.einrichten(fertig ? 1 : e);
    }
    kosten = performance.now() - t0; return neu;
  },
};
