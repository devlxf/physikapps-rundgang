// Trägt in index.html ein, was der Browser sofort holen soll: alle Module, die vom Start an gebraucht werden, und
// die ersten Daten und Oberflächen. Ohne die Liste entdeckt er sie erst nacheinander, Ebene für Ebene.
// Aufruf nach neuen Modulen:  node werkzeuge/ladeliste.mjs        nur prüfen:  node werkzeuge/ladeliste.mjs pruefe
import { readFileSync, writeFileSync } from 'node:fs';
const W = new URL('../', import.meta.url), lies = p => readFileSync(new URL(p, W), 'utf8'), VON = '<!-- Ladeliste: werkzeuge/ladeliste.mjs -->', BIS = '<!-- Ende der Ladeliste -->';
const DATEN = ['assets/licht/licht.json', 'assets/licht/gitter.bin', 'assets/licht/licht.png', 'assets/licht/anteil_a.png', 'assets/licht/anteil_b.png', 'daten/fotos.json', 'daten/tour.json', 'daten/sprecher.json', 'assets/bilder/holz.webp', 'assets/bilder/beton.webp'];
const da = new Set(['js/main.js']), offen = ['js/main.js'];
while (offen.length) {
  const p = offen.pop(); for (const [, z] of lies(p).matchAll(/^\s*(?:import|export)\s[^;]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm).map(m => [m[0], m[1] || m[2]])) {
    const q = z === 'three' ? 'vendor/three.module.js' : z.startsWith('.') ? new URL(z, new URL(p, 'http://x/')).pathname.slice(1) : null; if (q && !da.has(q)) { da.add(q); offen.push(q); }
  }
}
const block = [VON, ...DATEN.map(p => `<link rel="preload" as="fetch" crossorigin href="${p}">`), ...[...da].sort().map(p => `<link rel="modulepreload" href="${p}">`), BIS].join('\n');
let html = lies('index.html'); const a = html.indexOf(VON), b = html.indexOf(BIS), jetzt = a < 0 ? '' : html.slice(a, b + BIS.length);
if (process.argv[2] === 'pruefe') { if (jetzt !== block) { console.log('Die Ladeliste in index.html ist veraltet: node werkzeuge/ladeliste.mjs'); process.exit(1); } console.log(`ok  Ladeliste: ${da.size} Module, ${DATEN.length} Dateien`); process.exit(0); }
html = a < 0 ? html.replace('<script type="module" src="js/main.js"></script>', '<script type="module" src="js/main.js"></script>\n' + block) : html.slice(0, a) + block + html.slice(b + BIS.length);
writeFileSync(new URL('index.html', W), html); console.log(`${da.size} Module und ${DATEN.length} Dateien eingetragen`);
