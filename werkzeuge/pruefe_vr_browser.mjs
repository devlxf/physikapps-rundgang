// Prüft die VR-Ansicht ohne Brille: Der Rundgang läuft in einem eingebetteten Fenster, in dem werkzeuge/vr_nachbildung.js die Brille spielt.
// In der Konsole des Rundgangs (localhost:8317):   (await import('./werkzeuge/pruefe_vr_browser.mjs')).pruefe()
const warte = ms => new Promise(r => setTimeout(r, ms));
const bis = async (f, was, ms = 90000) => { for (const t = performance.now(); performance.now() - t < ms; await warte(100)) { const w = f(); if (w) return w; } throw new Error('Wartet vergeblich auf: ' + was); };
const soll = (wahr, was) => { if (!wahr) throw new Error(was); };

// AR-Ansicht: Durch Wände und Decke sieht man das eigene Zimmer, durch Möbel nicht. Der Schieber stellt ein, wie stark, danach ist alles wie zuvor
async function ar(W, d, a, p) {
  const knopf = d().querySelector('#arstart'); soll(!knopf.hidden, 'Der Knopf „In AR ansehen“ fehlt.'); const welt = () => { const l = []; for (const c of a.welt.children) c.traverse(o => { if (o.isMesh && o.renderOrder < -400) l.push(o); }); return l.length; }, vorher = welt();
  knopf.click(); const V = await bis(() => a.vr, 'Start der AR-Ansicht'); soll(V.durch, 'Die Wände sind nicht durchsichtig.'); await bis(() => !V.anfang, 'Ende des Ausblendens', 15000); a.springe('A314'); await warte(1500); V.offeneTafel = null; V.durch.setze({ wand: .85, boden: false });
  const anteil = async (gier, neig) => { p.kopf.gier = gier; p.kopf.neig = neig; await p.naechstes(6); const c = await new Promise(ok => { const L = W.vrProbe.sitzung.renderState.baseLayer, g = L.gl; p.nachBild = () => { const q = new Uint8Array(4 * 60 * 60), alt = g.getParameter(g.FRAMEBUFFER_BINDING); g.bindFramebuffer(g.FRAMEBUFFER, L.framebuffer); g.readPixels(L.framebufferWidth / 4 - 30, L.framebufferHeight / 2 - 30, 60, 60, g.RGBA, g.UNSIGNED_BYTE, q); g.bindFramebuffer(g.FRAMEBUFFER, alt); let s = 0; for (let i = 3; i < q.length; i += 4) s += q[i]; ok(s / 3600 / 255); }; }); return c; };
  const decke = await anteil(0, 1.2); soll(Math.abs(decke - .15) < .06, `Die Decke deckt zu ${Math.round(decke * 100)} % statt zu 15 %.`); const boden = await anteil(0, -1.3); soll(boden > .97, 'Der Boden ist durchsichtig, obwohl er es nicht sein soll.');
  V.menue(true); await warte(500); const s = d().querySelector('#arblick'); soll(s && V.tafel('#vrmenue').da, 'Der Schieber für die Durchsicht fehlt.'); s.value = 0; s.dispatchEvent(new W.Event('input', { bubbles: true })); V.menue(false); await warte(300); soll(await anteil(0, 1.2) > .97, 'Bei 0 % ist die Decke noch durchsichtig.');
  p.kopf.gier = p.kopf.neig = 0; await V.sitzung.end(); await warte(800); soll(!a.vr && welt() === vorher, 'Nach der AR-Ansicht ist die Hülle nicht wiederhergestellt.');
}

export async function pruefe() {
  const rahmen = document.createElement('iframe'), merk = Object.fromEntries(Object.entries(localStorage)), fehler = [];
  rahmen.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:99999;background:#17203a';
  const seite = await (await fetch('index.html')).text(); rahmen.srcdoc = seite.replace(/<head[^>]*>/, m => `${m}<base href="${new URL('./', location.href).href}"><script src="werkzeuge/vr_nachbildung.js"></script>`); document.body.append(rahmen);
  try {
    const W = await bis(() => rahmen.contentWindow?.vrProbe && rahmen.contentWindow, 'Nachbildung'), d = () => rahmen.contentDocument; W.addEventListener('error', e => fehler.push(e.message));
    const a = await bis(() => W.rundgang?.gebaut && W.rundgang.versuchsliste && W.rundgang, 'Aufbau der Räume'); await bis(() => !d().querySelector('#vrstart').hidden, 'Knopf „In VR ansehen“');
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
    // Menü auf und zu, VR beenden
    V.menue(true); await warte(500); soll(V.tafel('#vrmenue').da, 'Das Menü erscheint nicht.'); V.menue(false); const ruhig = V.buendel.stand; await V.sitzung.end(); await warte(800); soll(!a.vr && !a.renderer.xr.enabled, 'Nach dem Ende läuft die VR-Ansicht weiter.');
    await ar(W, d, a, p); soll(!fehler.length, 'Fehler im Ablauf: ' + fehler[0]);
    return 'Start erst auf Knopfdruck, Springen, Schrank, Greifen und Abstellen, Regler auf der schwebenden Tafel, Menü und Ende geprüft, dazu die AR-Ansicht mit Schieber.' + (ruhig ? '' : ' (ohne Bündelung)');
  } finally { rahmen.remove(); localStorage.clear(); for (const [k, v] of Object.entries(merk)) localStorage.setItem(k, v); }
}
