// Prüft die VR-Ansicht ohne Brille: Der Rundgang läuft in einem eingebetteten Fenster, in dem werkzeuge/vr_nachbildung.js die Brille spielt.
// In der Konsole des Rundgangs (localhost:8317):   (await import('./werkzeuge/pruefe_vr_browser.mjs')).pruefe()
const warte = ms => new Promise(r => setTimeout(r, ms));
const bis = async (f, was, ms = 90000) => { for (const t = performance.now(); performance.now() - t < ms; await warte(100)) { const w = f(); if (w) return w; } throw new Error('Wartet vergeblich auf: ' + was); };
const soll = (wahr, was) => { if (!wahr) throw new Error(was); };

// Ein Knopf für alles: Die Ansicht beginnt ganz deckend. Erst der Schieber im Menü macht Wände und Decke durchsichtig, Boden und Möbel bleiben
const huelle = a => { const l = []; for (const c of a.welt.children) c.traverse(o => { if (o.isMesh && o.renderOrder < -400) l.push(o); }); return l.length; };
async function zimmerblick(W, d, a, p, V) {
  soll(V.zimmer && V.durch, 'Die Ansicht kennt das eigene Zimmer nicht.'); soll(V.durch.wand === 0 && !V.durch.boden, 'Die Ansicht beginnt nicht bei 0 %.'); a.springe('A314'); await warte(1500); V.offeneTafel = null;
  const anteil = async (gier, neig) => { p.kopf.gier = gier; p.kopf.neig = neig; await p.naechstes(6); const c = await new Promise(ok => { const L = W.vrProbe.sitzung.renderState.baseLayer, g = L.gl; p.nachBild = () => { const q = new Uint8Array(4 * 60 * 60), alt = g.getParameter(g.FRAMEBUFFER_BINDING); g.bindFramebuffer(g.FRAMEBUFFER, L.framebuffer); g.readPixels(L.framebufferWidth / 4 - 30, L.framebufferHeight / 2 - 30, 60, 60, g.RGBA, g.UNSIGNED_BYTE, q); g.bindFramebuffer(g.FRAMEBUFFER, alt); let s = 0; for (let i = 3; i < q.length; i += 4) s += q[i]; ok(s / 3600 / 255); }; }); return c; };
  const stelle = async w => { V.menue(true); await warte(500); const s = d().querySelector('#arblick'); soll(s && V.tafel('#vrmenue').da, 'Der Schieber für die Durchsicht fehlt.'); s.value = w; s.dispatchEvent(new W.Event('input', { bubbles: true })); V.menue(false); await warte(300); };
  soll(await anteil(0, 1.2) > .97, 'Am Anfang ist die Decke schon durchsichtig.'); await stelle(85); const decke = await anteil(0, 1.2); soll(Math.abs(decke - .15) < .06, `Die Decke deckt zu ${Math.round(decke * 100)} % statt zu 15 %.`); soll(await anteil(0, -1.3) > .97, 'Der Boden ist durchsichtig, obwohl er es nicht sein soll.');
  await stelle(0); soll(await anteil(0, 1.2) > .97, 'Bei 0 % ist die Decke noch durchsichtig.'); p.kopf.gier = p.kopf.neig = 0; await p.naechstes(4);
}

// Großversuche: Das Bündel kennt alle Teile, auch nach dem Wechsel (sonst bewegt sich nur ein Teil davon). Beim Tauchgang bewegen die Steuersticks einen selbst
async function grosse(a, p, V) {
  const fremd = () => { const l = []; for (const T of V.buendel.tore.values()) for (const u of T.einheiten.values()) { if (!u.o.parent) continue; let n = 0; u.o.traverse(() => n++); if (n !== u.k.length) l.push(u.o.name || u.o.type); } return l; };
  for (const id of ['linac', 'newtonriesig']) { await a.versuchsliste.starte(id); await bis(() => a.grossprojektion.offen && a.grossprojektion.id === id, id, 20000); await warte(1500); await bis(() => !fremd().length, `vollständiges Bündel bei ${id}, es fehlen Teile von ${fremd()[0]}`, 5000); }
  const ruht = V.kopf.y; await a.versuchsliste.starte('tauchen'); await bis(() => V.taucht && !V.gang.warte && Math.abs(V.gang.tauch) > .01, 'Tauchgang', 20000); await warte(800); const z = a.grossprojektion.z, von = V.kopf.clone(), pos = [...z.pos]; soll(V.platz.offen, 'Beim Tauchgang fehlt das Bedienfeld.');
  p.kopf.gier = p.kopf.neig = 0; for (const [s, x] of [['left', -.22], ['right', .22]]) Object.assign(p.hand[s], { p: [p.kopf.p[0] + x, 1.1, p.kopf.p[2] - .35], gier: 0, neig: 0, q: null }); /* zeigt der Strahl auf die Tafel, rollt der Stick deren Text */ await p.naechstes(4); p.stick('left', 0, -1); await warte(1200); p.stick('left', 0, 0); await warte(500); const weit = Math.hypot(V.kopf.x - von.x, V.kopf.z - von.z); soll(weit > .3, `Der linke Stick schwimmt nicht, nur ${weit.toFixed(2)} m.`);
  const hoch = V.kopf.y; p.stick('right', 0, 1); await warte(1200); p.stick('right', 0, 0); await warte(500); soll(hoch - V.kopf.y > .3, 'Der rechte Stick führt nicht in die Tiefe.'); soll(Math.abs((z.pos[1] - pos[1]) - (V.kopf.y - von.y)) < .03, 'Die angezeigte Tiefe passt nicht zur Höhe des Kopfes.');
  a.geraeteplatz.schliesse(); await warte(1500); soll(Math.abs(V.kopf.y - ruht) < .03, 'Nach dem Tauchgang steht man nicht wieder auf dem Boden.');
}

export async function pruefe() {
  const rahmen = document.createElement('iframe'), merk = Object.fromEntries(Object.entries(localStorage)), fehler = [];
  rahmen.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:99999;background:#17203a';
  const seite = await (await fetch('index.html')).text(); rahmen.srcdoc = seite.replace(/<head[^>]*>/, m => `${m}<base href="${new URL('./', location.href).href}"><script src="werkzeuge/vr_nachbildung.js"></script>`); document.body.append(rahmen);
  try {
    const W = await bis(() => rahmen.contentWindow?.vrProbe && rahmen.contentWindow, 'Nachbildung'), d = () => rahmen.contentDocument; W.addEventListener('error', e => fehler.push(e.message));
    const a = await bis(() => W.rundgang?.gebaut && W.rundgang.versuchsliste && W.rundgang, 'Aufbau der Räume'); await bis(() => !d().querySelector('#vrstart').hidden, 'Knopf „In VR ansehen“'); soll(!d().querySelector('#arstart'), 'Es gibt noch einen zweiten Knopf für AR.'); const vorher = huelle(a);
    soll(!W.performance.getEntriesByType('resource').some(q => q.name.includes('/js/vr/')), 'Die VR-Dateien werden schon vor dem Knopfdruck geladen.');
    const p = W.vrProbe, lade = n => W.eval(`import('${new URL(`../js/${n}.js`, import.meta.url).href}')`); // die Module des eingebetteten Fensters
    d().querySelector('#vrstart').click(); const V = await bis(() => a.vr, 'Start der VR-Ansicht'); await bis(() => a.steuerung.raum === 'FLUR' && V.laeuft, 'Flur'); a.begruessung.beende?.(); V.offeneTafel = null; await warte(1500);
    const T3 = V.kopf.constructor, zimmer = (x, y, z) => { const g = V.gang, q = new T3(x, y, z).sub(g.t).applyAxisAngle(new T3(0, 1, 0), -g.w); return [q.x, q.y, q.z]; };
    const richte = (von, q) => { const r = [q[0] - von[0], q[1] - von[1], q[2] - von[2]], l = Math.hypot(...r); return { gier: Math.atan2(-r[0], -r[2]), neig: Math.asin(r[1] / l), q: null }; };
    const zeig = (x, y, z, tief = .45) => { const k = p.kopf, q = zimmer(x, y, z); Object.assign(k, richte(k.p, q)); const c = Math.cos(k.gier), s = Math.sin(k.gier), h = p.hand.right; h.p = [k.p[0] + c * .2 - s * .35, k.p[1] - tief, k.p[2] - s * .2 - c * .35]; Object.assign(h, richte(h.p, q)); };
    const klick = async (n = 0) => { await p.naechstes(3); p.taste('right', n, true); await p.naechstes(3); p.taste('right', n, false); await p.naechstes(4); };
    const hin = async (x, z, g) => { a.steuerung.setze(x, z, g); await warte(800); }, text = () => V.zeiger.ziel?.text?.() || '';
    const ziel = async (x, y, z, was, tief) => { for (let i = 0; i < 24; i++) { zeig(x + [0, .02, -.02][i % 3], y + [0, .02, .04, -.02][i >> 1 & 3], z, tief); await p.naechstes(6); if (text().includes(was)) return; } throw new Error(`Der Strahl trifft „${was}“ nicht, sondern „${text()}“.`); };
    const ort = g => g.getWorldPosition(new T3()), griff = was => a.griffe.filter(g => g.userData.aktion.raeume.includes(a.steuerung.raum) && g.userData.aktion.text().includes(was)).sort((x, y) => ort(x).distanceTo(V.kopf) - ort(y).distanceTo(V.kopf))[0];
    const tippe = async (T, el) => { const r = el.getBoundingClientRect(), R = T.el.getBoundingClientRect(), o = T.ort(r.left - R.left + r.width / 2, r.top - R.top + r.height / 2); zeig(o.x, o.y, o.z); await p.naechstes(4); await klick(); await warte(300); };
    // springen
    a.springe('A314'); await warte(800); await hin(4.2, 7.6, 0); const vor = V.kopf.clone(); zeig(4.2, 0, 5.4); p.stick('right', 0, -1); await p.naechstes(15); p.stick('right', 0, 0); await warte(900); soll(V.kopf.distanceTo(vor) > .8, 'Der Sprung bringt einen nicht weiter.');
    // Schrank öffnen, Gerät mit der Greiftaste nehmen und auf einen Tisch stellen
    const { schraenke } = await lade('schrank'), lehr = await lade('lehrmittel'), S = schraenke.find(s => s.id === 'A314-2'); S.soll = 0; await hin(S.mitte.x, S.mitte.z + 1.2, 0); await ziel(S.mitte.x + .15, 1, S.mitte.z + .05, 'öffnen'); await klick(); soll(S.soll, 'Der Schrank geht nicht auf.'); await warte(1600);
    const auto = ort(griff('Modellauto, rot')); /* gezielt wird von oben über das Fachbrett */ await ziel(auto.x, auto.y, auto.z, 'Modellauto, rot', .2); p.taste('right', 1, true); await p.naechstes(30); soll(lehr.hand?.n === 'Modellauto, rot', 'Das Modellauto kommt nicht in die Hand.');
    await hin(4, 3.9, Math.PI / 2); { const h = p.hand.right; h.p = zimmer(2.9, .95, 3.75); h.gier = p.kopf.gier; h.neig = -.3; h.q = null; } await p.naechstes(25); p.taste('right', 1, false); await p.naechstes(40); soll(!lehr.hand, 'Das Modellauto bleibt in der Hand.'); soll(lehr.teile.find(t => t.n === 'Modellauto, rot').ort, 'Das Modellauto steht nirgends.');
    // Versuch mit der schwebenden Tafel bedienen
    await a.versuchsliste.starte('riesenrad'); const P = await bis(() => V.platz.offen && V.platz.T?.da && V.platz.T, 'Bedienfeld des Versuchs', 15000); await warte(1500); const plus = [...P.el.querySelectorAll('button')].find(b => b.textContent.trim() === '+'), regler = P.el.querySelector('input[type=range]'), stand = +regler.value; await tippe(P, plus); soll(+regler.value > stand, 'Der Regler auf der schwebenden Tafel reagiert nicht.');
    await zimmerblick(W, d, a, p, V); await grosse(a, p, V);
    // Menü auf und zu, VR beenden
    V.menue(true); await warte(500); soll(V.tafel('#vrmenue').da, 'Das Menü erscheint nicht.'); V.menue(false); const ruhig = V.buendel.stand; await V.sitzung.end(); await warte(800); soll(!a.vr && !a.renderer.xr.enabled, 'Nach dem Ende läuft die VR-Ansicht weiter.'); soll(huelle(a) === vorher, 'Nach der Ansicht ist die Hülle nicht wiederhergestellt.');
    // Eine Brille, die das eigene Zimmer nicht zeigen kann, startet mit demselben Knopf, nur ohne Schieber
    { const X = W.navigator.xr, fordere = X.requestSession; X.requestSession = async (art, o) => { if (art === 'immersive-ar') throw new Error('geht nicht'); return fordere.call(X, art, o); }; d().querySelector('[data-tun=vr]').click(); const U = await bis(() => a.vr, 'Start ohne eigenes Zimmer'); await bis(() => !U.anfang, 'Ende des Ausblendens', 15000); soll(!U.zimmer && !d().querySelector('#arblick'), 'Ohne eigenes Zimmer darf es den Schieber nicht geben.'); await U.sitzung.end(); await warte(800); X.requestSession = fordere; }
    soll(!fehler.length, 'Fehler im Ablauf: ' + fehler[0]);
    return 'Start erst auf Knopfdruck, Springen, Schrank, Greifen und Abstellen, Regler auf der schwebenden Tafel, Menü, Ende, Schieber für das eigene Zimmer, Bündelung der Großversuche und Tauchgang mit den Steuersticks geprüft.' + (ruhig ? '' : ' (ohne Bündelung)');
  } finally { rahmen.remove(); localStorage.clear(); for (const [k, v] of Object.entries(merk)) localStorage.setItem(k, v); }
}
