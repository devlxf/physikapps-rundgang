// Trägt in index.html ein, was der Browser sofort holen soll: alle Module, die vom Start an gebraucht werden, und
// die ersten Daten und Oberflächen. Ohne die Liste entdeckt er sie erst nacheinander, Ebene für Ebene.
// Jedes Modul bekommt eine Kennung aus seinem Inhalt (?v=…, über die import map). Sonst mischt der Browser nach einer Änderung alte Module
// aus dem Zwischenspeicher mit neuen, und ein Versuch findet zum Beispiel sein Tafelbild nicht.
// Aufruf nach jeder Änderung an Modulen:  node werkzeuge/ladeliste.mjs        nur prüfen:  node werkzeuge/ladeliste.mjs pruefe
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const W = new URL('../', import.meta.url), lies = p => readFileSync(new URL(p, W), 'utf8'), VON = '<!-- Ladeliste: werkzeuge/ladeliste.mjs -->', BIS = '<!-- Ende der Ladeliste -->';
const DATEN = ['assets/licht/licht.json', 'assets/licht/gitter.bin', 'assets/licht/licht.png', 'assets/licht/anteil_a.png', 'assets/licht/anteil_b.png', 'daten/fotos.json', 'daten/tour.json', 'daten/sprecher.json', 'assets/bilder/holz.webp', 'assets/bilder/beton.webp'];
const spaeter = new Set(), da = new Set(['js/main.js']), offen = ['js/main.js'];
while (offen.length) {
  const p = offen.pop(); for (const [, z] of lies(p).matchAll(/^\s*(?:import|export)\s[^;]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm).map(m => [m[0], m[1] || m[2]])) {
    const q = z === 'three' ? 'vendor/three.module.js' : z.startsWith('.') ? new URL(z, new URL(p, 'http://x/')).pathname.slice(1) : null; if (q && !da.has(q)) { da.add(q); offen.push(q); }
  }
}
const mit = p => p + '?v=' + createHash('sha1').update(lies(p)).digest('hex').slice(0, 7);
// Auch Module, die erst später geladen werden (import()), sollen in der Karte stehen
for (const p of [...da]) for (const [, z] of lies(p).matchAll(/import\(\s*['"](\.[^'"]+\.js)['"]\s*\)/g)) { const q = new URL(z, new URL(p, 'http://x/')).pathname.slice(1); if (!da.has(q)) spaeter.add(q); }
for (const p of spaeter) for (const [, z] of lies(p).matchAll(/^\s*import\s[^;]*?from\s*['"](\.[^'"]+)['"]/gm)) { const q = new URL(z, new URL(p, 'http://x/')).pathname.slice(1); if (!da.has(q)) spaeter.add(q); } // und was diese selbst einbinden
const alle = [...new Set([...da, ...spaeter])].sort(), karte = { three: './' + mit('vendor/three.module.js'), ...Object.fromEntries(alle.map(p => ['./' + p, './' + mit(p)])) };
const block = [VON, `<script type="importmap">${JSON.stringify({ imports: karte })}</script>`, `<script type="module" src="${mit('js/main.js')}"></script>`, ...DATEN.map(p => `<link rel="preload" as="fetch" crossorigin href="${p}">`), ...[...da].sort().map(p => `<link rel="modulepreload" href="${mit(p)}">`), BIS].join('\n');
let html = lies('index.html'); const a = html.indexOf(VON), b = html.indexOf(BIS), jetzt = a < 0 ? '' : html.slice(a, b + BIS.length);
if (process.argv[2] === 'pruefe') { if (jetzt !== block) { console.log('Die Ladeliste in index.html ist veraltet: node werkzeuge/ladeliste.mjs'); process.exit(1); } console.log(`ok  Ladeliste: ${da.size} Module, ${DATEN.length} Dateien`); process.exit(0); }
if (a < 0) throw new Error('In index.html fehlt die Stelle für die Ladeliste.'); html = html.slice(0, a) + block + html.slice(b + BIS.length);
writeFileSync(new URL('index.html', W), html); console.log(`${da.size} Module und ${DATEN.length} Dateien eingetragen`);
