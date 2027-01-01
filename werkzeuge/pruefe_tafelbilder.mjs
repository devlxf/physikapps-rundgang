// Prüft ohne Browser die Tafelbilder zu den Versuchen: Hat jeder Versuch eines, sind alle Zeichen vorhanden, bleibt alles auf dem Blatt,
// und überdecken Überschrift, Skizze, Formeln und Merksatz einander nicht?   node werkzeuge/pruefe_tafelbilder.mjs
import { registerHooks } from 'node:module';
import fs from 'node:fs';
const ORT = new URL('../', import.meta.url), drei = fs.readFileSync(new URL('index.html', ORT), 'utf8').match(/"three":\s*"([^"]+)"/)[1];
registerHooks({ resolve: (s, c, n) => s === 'three' ? { url: new URL(drei, ORT).href, shortCircuit: true } : n(s, c) });
const nichts = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'data' ? [] : nichts(), apply: () => nichts(), construct: () => nichts(), set: () => true });
globalThis.document ??= { createElement: nichts, createElementNS: nichts, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: nichts(), documentElement: nichts() }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.location ??= { hash: '', search: '', href: 'http://localhost/' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 768; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
let fehler = 0; const melde = t => { fehler++; console.log('FEHLER', t); }, fehlt = new Set(); console.warn = (...a) => fehlt.add(a.join(' '));
const { Anschrieb } = await import('../js/kreideschrift.js'), { vorne, hinten, TAFELN, BLATT } = await import('../js/tafelversuche.js');
// Kennungen und Texte stehen als Klartext in der Versuchsliste; Elektronik und Optik kommen aus ihren eigenen Listen
const text = fs.readFileSync(new URL('js/versuchsliste.js', ORT), 'utf8'), liste = [...text.matchAll(/\{ id: '([a-z0-9-]+)', gruppe: '([a-z0-9]+)'.*?titel: '([^']+)', frage: '([^']+)'/g)].map(m => ({ id: m[1], titel: m[3], frage: m[4] }));
for (const m of text.matchAll(/\['((?:cavendish|darda)[a-z]*)', '([^']+)', '([^']+)', \[/g)) liste.push({ id: m[1], titel: m[2], frage: m[3] }); // Reihen, die als kurze Liste dastehen
const { ELEKTRIK } = await import('../js/elektrikversuche.js'), { OPTIK } = await import('../js/optikversuche.js'); liste.push(...ELEKTRIK, ...OPTIK);
const { WE, LASERVERSUCHE, LICHTVERSUCHE } = await import('../js/schrankoptikversuche.js');
liste.push(...WE, ...LASERVERSUCHE, ...LICHTVERSUCHE);
const { LABOR } = await import('../js/laborauftraege.js');
liste.push(...Object.values(LABOR).flat());
const { GROSS } = await import('../js/grossauftraege.js');
liste.push(...GROSS);
const farben = new Set(['weiss', 'gelb', 'rot', 'blau', 'gruen']); let blaetter = 0, enger = 0;
for (const { id, titel, frage } of liste) {
  const T = TAFELN[id]; if (!T) { melde(`${id}: kein Tafelbild`); continue; } if (!T.f?.length && !T.l?.length) melde(`${id}: weder Formel noch Legende`); if (!T.m) melde(`${id}: kein Merksatz`); for (const z of T.l || []) if (!farben.has(z.split('|')[0])) melde(`${id}: Farbe in „${z}“`);
  for (const [name, male] of [['vorne', vorne], ['hinten', hinten]]) {
    const K = new Anschrieb(); try { male(K, id, titel, frage); } catch (e) { melde(`${id} ${name}: ${e.message}`); continue; } blaetter++;
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const s of K.s) { if (!farben.has(s.farbe)) melde(`${id} ${name}: Kreide ${s.farbe}`); for (const [x, y] of s.p) { if (!(x === x && y === y)) { melde(`${id} ${name}: NaN`); break; } x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    if (x0 < .005 || y0 < .005 || x1 > BLATT[0] - .005 || y1 > BLATT[1] - .003) melde(`${id} ${name}: ragt über das Blatt (${[x0, y0, x1, y1].map(v => v.toFixed(2))})`);
  }
  { const K = new Anschrieb(); T.s(new (await import('../js/kreideskizze.js')).Skizze(K, .08, .22)); for (const s of K.s) for (const [x, y] of s.p) if (y < .172 || y > .885 || x > 1.36) { enger++; melde(`${id}: Skizze ragt in ${x > 1.36 ? 'die Formeln' : y < .3 ? 'die Überschrift' : 'den Merksatz'} (${x.toFixed(2)}|${y.toFixed(2)})`); break; } }
}
for (const id in TAFELN) if (!liste.some(e => e.id === id)) melde(`${id}: Tafelbild ohne Versuch`); for (const t of fehlt) melde(t);
console.log(`${liste.length} Versuche, ${blaetter} Blätter gezeichnet, ${fehler} Fehler`); process.exit(fehler ? 1 : 0);
