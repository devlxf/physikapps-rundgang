// Sparsam mit dem Speicher: Eine VR-Brille ohne PC (Quest und ähnliche) teilt wenige Gigabyte zwischen Betriebssystem, Browser und
// Grafikkarte. Ist er voll, friert erst das Bild ein, dann startet die Brille neu. Darum gilt dort:
//   Bilder werden auf höchstens FLAECHE Bildpunkte verkleinert und im Arbeitsspeicher freigegeben, sobald die Grafikkarte sie hat,
//   Schränke anderer Räume werden erst gefüllt, wenn man dort ist (fachkoerper.js), und auf Vorrat kommt nichts auf die Grafikkarte
//   (sonden.js, einrichten.js). Was js/vr/buendel.js zusammengefasst hat, belegt sie nicht ein zweites Mal.
// Zum Ausprobieren am Rechner: Adresse mit ?sparsam öffnen
export const sparsam = { an: /OculusBrowser|Quest|PicoBrowser|Pico 4|Wolvic/i.test(navigator.userAgent) || /[?&]sparsam\b/.test(location.search), entlassen: 0 };
const FLAECHE = { gemalt: 480000, foto: 400000 }, MERKER = 'rundgang-laden' + location.pathname;
// Absturzschutz: Kam das letzte Laden nicht bis zum Ende, fängt das nächste mit kleineren Bildern und weniger Kantenglättung an
const merke = f => { try { return f(localStorage); } catch { return null; } };
sparsam.leicht = sparsam.an && !!merke(s => s.getItem(MERKER)); if (sparsam.an) merke(s => s.setItem(MERKER, '1')); if (sparsam.leicht) { FLAECHE.gemalt = 130000; FLAECHE.foto = 200000; }
export const geschafft = () => { if (sparsam.an) merke(s => s.removeItem(MERKER)); };
// Die Grafikkarte hat aufgegeben: neu laden, aber nicht endlos
export function neuLaden(melde) { const n = merke(() => +sessionStorage.getItem(MERKER) || 0) || 0; if (n >= 2) return melde('Die Grafik dieses Geräts ist überlastet. Bitte andere Seiten schließen und diese neu laden.'); merke(() => sessionStorage.setItem(MERKER, n + 1)); location.reload(); }

// Größe eines Bildes, auch wenn die Vorlage schon freigegeben ist
export const bildmasse = t => { const b = t?.image; return t?.userData?.masse || (b && (b.videoWidth || b.width) ? [b.videoWidth || b.width, b.videoHeight || b.height] : null); };
export const faktor = (b, h, art = 'foto') => sparsam.an ? Math.min(1, Math.sqrt(FLAECHE[art] / (b * h))) : 1;
// Eine Oberfläche, die sich nie mehr ändert: verkleinern und nach dem Hochladen freigeben
export function knapp(t) {
  if (!sparsam.an || !t?.image || t.userData.knapp) return t; t.userData.knapp = true; const c = t.image;
  if (c.getContext) { const k = faktor(c.width, c.height, 'gemalt'); if (k < .97) { const n = document.createElement('canvas'); n.width = Math.max(1, Math.round(c.width * k)); n.height = Math.max(1, Math.round(c.height * k)); const g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n.width, n.height); t.image = n; c.width = c.height = 0; } }
  return entlasse(t);
}
export function entlasse(t) {
  if (!sparsam.an || t.userData.entlasse) return t; t.userData.entlasse = true;
  t.onUpdate = () => { const b = t.image, v = t.version; if (b?.close || b?.getContext) setTimeout(() => { if (t.version !== v || t.image !== b || !b.width) return; t.userData.masse = [b.width, b.height]; sparsam.entlassen += b.width * b.height * 4; if (b.close) b.close(); else b.width = b.height = 0; }, 400); };
  return t;
}
// Das Bild wurde ausgetauscht (leerlauf.js)
export const neuesBild = t => { if (!sparsam.an) return; t.userData.masse = null; t.userData.knapp = false; knapp(t); };
// Formen, deren Ecken nur die Grafikkarte braucht
export const nurGrafik = a => a.onUpload(function () { this.array = null; });
