// Bedienoberfläche: Hinweise, Karte, Hilfe, Fotoansicht.
import { RAEUME, OEFFNUNGEN, koerper, TREPPENLOCH } from './plan.js';
import { tueren } from './bau.js';
import { begehbar } from './steuerung.js';
import { moebel, hochstellen, alleHoch, stelleAlle, unordnung, ordne } from './beweglich.js';
import * as lehr from './lehrmittel.js';
import { kannAufbauen, baueAuf } from './versuch.js';
import { ton } from './ton.js';

const $ = s => document.querySelector(s), touch = matchMedia('(pointer: coarse)').matches;
const REGELN = touch
  ? [['Links', 'Finger auflegen und schieben: gehen'], ['Rechts', 'wischen: umsehen'], ['Antippen', 'Türen, Schränke, Licht- und Rolloschalter, Terminals, Drehscheibe in A315, Vakuumpumpe und Elektronenstrahlröhre in A313; Lehrmittel nehmen, Tische und Stühle greifen und loslassen, Pulte und Tafeln verstellen'], ['In der Hand', 'Tisch oder Boden antippen: abstellen. „Ansehen“ holt es groß heran, wischen dreht es'], ['Knöpfe', '„Fotos ansehen“ zeigt den Schrankinhalt groß, „Unterlagen“ die Anleitungen zum Gerät, „Versuch aufbauen“ gibt es an einer abgestellten Rollenfahrbahn, „Aufbauen“ am Wellenkanal auf dem Hängeschrank in A315, „Versuchsplatz“ an der Drehscheibe daneben. Auch Vakuumpumpe und Elektronenstrahlröhre in A313 und der Motor auf dem Schrank in A314 haben einen Knopf zum Experimentieren. Der Hallwachs-Versuch lässt sich am Tisch neben dem Drehteller in A315 aufbauen, das Fadenstrahlrohr am Tisch hinten neben der Tür in A316 oder in A313 am Schrank, der Kondensatorversuch am geöffneten Elektronikkoffer'], ['Oben rechts', 'geführte Tour, in A314 und A316 der Escape-Room (Schloss), Karte, Hilfe']]
  : [['<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>', 'gehen, mit <kbd>Umschalt</kbd> schneller'], ['Maus', 'umsehen (Pfeiltasten gehen auch)'], ['<kbd>E</kbd> oder Klick', 'Türen, Schränke, Licht- und Rolloschalter, Terminals, Drehscheibe in A315, Vakuumpumpe und Elektronenstrahlröhre in A313; Lehrmittel nehmen und abstellen; Tische, Stühle und Tafeln verschieben, Pulte verstellen'], ['<kbd>F</kbd>', 'Lehrmittel in der Hand ansehen, sonst Fotos des Schrankinhalts oder Steckbriefe an der Tür'], ['<kbd>U</kbd>', 'Unterlagen zum Gerät: Anleitungen und Versuche'], ['<kbd>T</kbd>', 'Gerät umbauen: Fahrbahn schräg stellen, Koffer öffnen, Influenzmaschine kurbeln …; Stuhl auf den Tisch stellen'], ['<kbd>G</kbd>', 'im Physiksaal: alle Stühle hoch- oder herunterstellen'], ['<kbd>V</kbd>', 'an einer abgestellten Rollenfahrbahn: Versuch aufbauen und messen; am Wellenkanal auf dem Hängeschrank in A315: aufbauen, füllen, messen; an der Drehscheibe in A315: Spannung einstellen; an Vakuumpumpe und Elektronenstrahlröhre in A313: experimentieren; am Motor auf dem Schrank in A314: herunterholen und kurbeln; am geöffneten Elektronikkoffer: Kondensator laden; am Tisch neben dem Drehteller in A315: Hallwachs-Versuch aufbauen; am Tisch hinten neben der Tür in A316 oder am Fadenstrahlrohr in A313: <i>e/m</i> bestimmen; an einer Tafel: mit Kreide schreiben'], ['<kbd>R</kbd> oder Mausrad', 'Lehrmittel drehen'], ['<kbd>Q</kbd>', 'Lehrmittel in den Schrank zurücklegen'], ['<kbd>M</kbd>', 'Karte: direkt in einen Raum springen'], ['<kbd>Esc</kbd>', 'Pause: Maus freigeben, ein Klick ins Bild setzt fort'], ['Oben rechts', 'geführte Tour, in A314 und A316 der Escape-Room; dort <kbd>I</kbd> Tipp, <kbd>N</kbd> Notausgang']];
const tabelle = REGELN.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('');

export function baueOberflaeche(app) {
  $('#tasten').innerHTML = tabelle; $('#hilfe .tabelle').innerHTML = tabelle; $('#escwahl').hidden = true; $('#escapestart').onclick = () => { const w = $('#escwahl'); w.hidden = !w.hidden; };
  const st = app.steuerung, offen = () => document.querySelector('dialog[open]');
  const zeige = d => { lehr.beendeAnsicht(); st.taste = {}; st.aktiv = false; st.setzePause(false); document.exitPointerLock?.(); d.showModal(); };
  for (const d of document.querySelectorAll('dialog')) { d.addEventListener('close', () => app.weiter()); d.querySelector('.zu').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }

  app.zeige = zeige; let meldeuhr = 0; app.melde = (t, ms = 2600) => { const m = $('#meldung'); m.textContent = t; m.hidden = false; clearTimeout(meldeuhr); meldeuhr = setTimeout(() => { m.hidden = true; }, ms); };
  // Zurück ins Bild: nach einem Fenster, dem Versuchsplatz oder der Tafel
  app.weiter = () => { app.flaeche.focus(); app.unruhe(); if (app.messplatz?.offen || app.wellenplatz?.offen || app.drehplatz?.offen || app.geraeteplatz?.offen || app.tafelplatz?.offen || app.tour?.laeuft || offen()) return; st.aktiv = true; st.fange(); };
  st.beiPause = an => { $('#pause').hidden = !an; $('#hinweis').style.visibility = kreuz.style.visibility = an ? 'hidden' : ''; app.traege?.(); app.unruhe(); };

  // ------------------------------------------------------------ Karte
  const plan = $('#plan'), X0 = -.6, X1 = 35.6, Z0 = -.6, Z1 = RAEUME.A316.z1 + .8, umriss = koerper().filter(k => k.y0 < 1.2 && k.y1 > .3 && !k.frei);
  function male() {
    const b = plan.clientWidth, m = b / (X1 - X0), h = (Z1 - Z0) * m, d = devicePixelRatio || 1; plan.style.height = h + 'px'; plan.width = b * d; plan.height = h * d; const g = plan.getContext('2d'); g.setTransform(m * d, 0, 0, m * d, -X0 * m * d, -Z0 * m * d);
    g.fillStyle = '#4b5157'; for (const n in RAEUME) { const r = RAEUME[n]; g.fillRect(r.x0 - .13, r.z0 - .13, r.x1 - r.x0 + .26, r.z1 - r.z0 + .26); }
    for (const n in RAEUME) { const r = RAEUME[n]; g.fillStyle = r.boden === 'gelb' ? '#e8c48d' : '#cf9078'; g.fillRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0); }
    for (const o of OEFFNUNGEN) { g.fillStyle = o.typ === 'fenster' ? '#a9cbd8' : o.typ === 'glaswand' ? '#4b5157' : '#cf9078'; const v = Math.min(o.von, o.bis) - (o.typ === 'glaswand' ? .05 : 0), t = Math.max(.1, o.bis - o.von), a = o.a, l = (o.id === 'GW' ? 10.9 : o.b) - o.a; o.wand === 'x' ? g.fillRect(v, a, t, l) : g.fillRect(a, v, l, t); }
    for (const k of umriss) { g.fillStyle = k.schrank ? '#fff' : 'rgba(255,255,255,.62)'; g.fillRect(k.x0, k.z0, k.x1 - k.x0, k.z1 - k.z0); g.strokeStyle = 'rgba(40,44,48,.55)'; g.lineWidth = .04; g.strokeRect(k.x0, k.z0, k.x1 - k.x0, k.z1 - k.z0); }
    for (const r of moebel) { if (r.auf) continue; g.save(); g.translate(r.x, r.z); g.rotate(-r.w); g.fillStyle = r.geist ? 'rgba(190,140,80,.45)' : 'rgba(255,255,255,.62)'; g.fillRect(-r.b / 2, -r.t / 2, r.b, r.t); g.strokeStyle = 'rgba(40,44,48,.55)'; g.lineWidth = .04; g.strokeRect(-r.b / 2, -r.t / 2, r.b, r.t); g.restore(); }
    const t = TREPPENLOCH; g.fillStyle = '#7c3a26'; g.fillRect(t.x0, t.z0, t.x1 - t.x0, t.z1 - t.z0); g.fillStyle = '#22262a'; g.textAlign = 'center'; g.font = '600 .85px system-ui, sans-serif';
    for (const n in RAEUME) { const r = RAEUME[n]; if (n === 'GANGS' || n === 'WC' || n === 'GANGO') continue; g.fillText(r.titel, (r.x0 + (n === 'TREPPE' ? 20.4 : r.x1)) / 2 + (n[1] === '3' && n !== 'A313' ? 0 : 0), n === 'TREPPE' ? 12.2 : (r.z0 + r.z1) / 2 + .3); }
    g.save(); g.translate(st.x, st.z); g.rotate(-st.gier); g.fillStyle = 'rgba(164,80,47,.3)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2.6, -Math.PI / 2 - .5, -Math.PI / 2 + .5); g.fill(); g.fillStyle = '#a4502f'; g.beginPath(); g.arc(0, 0, .38, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .1; g.stroke(); g.restore();
  }
  plan.addEventListener('click', e => {
    const r = plan.getBoundingClientRect(), x = X0 + (e.clientX - r.left) / r.width * (X1 - X0), z = Z0 + (e.clientY - r.top) / r.height * (Z1 - Z0); let best = null;
    for (let d = 0; d < 1.8 && !best; d += .1) for (let w = 0; w < 6.28; w += .39) { const a = x + Math.cos(w) * d, b = z + Math.sin(w) * d; if (begehbar(a, b)) { best = [a, b]; break; } }
    if (best) { st.setze(best[0], best[1], Math.hypot(best[0] - x, best[1] - z) > .3 ? Math.atan2(best[0] - x, best[1] - z) : st.gier); $('#karte').close(); }
  });
  for (const n in RAEUME) if (RAEUME[n].start) { const b = document.createElement('button'); b.textContent = RAEUME[n].name; b.onclick = () => { app.springe(n); $('#karte').close(); }; $('#raeume').append(b); }
  const karte = () => { if (app.escape?.laeuft) { app.melde('Im Escape-Room gibt es keine Karte. Der Notausgang geht immer.'); return; } zeige($('#karte')); male(); }; addEventListener('resize', () => { if ($('#karte').open) male(); });

  // ------------------------------------------------------------ Fotoansicht
  let bilder = [], nr = 0; const img = $('#galerie img'), blatt = w => { nr = (nr + w + bilder.length) % bilder.length; img.src = bilder[nr]; $('#galerie figure').classList.remove('gross'); $('#galerie footer span').textContent = `${nr + 1} von ${bilder.length}`; };
  const galerie = s => { // offen: Fotos vom Inhalt, geschlossen: Steckbriefe an der Tür
    bilder = s.soll ? [...new Set(s.fotos)].map(n => `assets/schrank/${n}.webp`).concat((app.mehrFotos[s.id] || []).map(n => `assets/fotos/${n}.webp`)) : s.plan.plakate.map(n => `assets/bilder/${n}.webp`); nr = 0; $('#galerie h2').textContent = `${s.titel} · ${RAEUME[s.plan.raum].titel}`; img.alt = (s.soll ? 'Inhalt: ' : 'Steckbrief: ') + s.titel; $('#galerie footer').style.visibility = bilder.length > 1 ? '' : 'hidden'; blatt(0); zeige($('#galerie')); };
  img.onclick = () => $('#galerie figure').classList.toggle('gross'); for (const b of document.querySelectorAll('#galerie footer button')) b.onclick = () => blatt(+b.dataset.w);

  // ------------------------------------------------------------ Unterlagen zum Gerät
  const akte = $('#akte'), wahl = $('#akte select'), schieber = $('#akte input'), blattbild = $('#akte img'), gemerkt = {}; let kuerzel = '', seite = 1; const pfad = n => `unterlagen/${kuerzel}/${n}.webp`;
  function zeigeSeite(n) {
    const max = lehr.unterlagen[kuerzel][1]; seite = gemerkt[kuerzel] = Math.min(max, Math.max(1, n)); blattbild.classList.add('laedt'); blattbild.src = pfad(seite); blattbild.alt = `${lehr.unterlagen[kuerzel][0]}, Seite ${seite}`; schieber.value = seite; $('#akte footer span').textContent = `Seite ${seite} von ${max}`; $('#akte figure').scrollTo(0, 0);
    for (const b of document.querySelectorAll('#akte footer button')) b.disabled = seite + +b.dataset.w < 1 || seite + +b.dataset.w > max; if (seite < max) new Image().src = pfad(seite + 1);
  }
  const zeigeAkte = k => { kuerzel = k; const max = lehr.unterlagen[k][1]; schieber.max = max; $('#akte footer').style.visibility = max > 1 ? '' : 'hidden'; $('#akte figure').classList.remove('gross'); zeigeSeite(gemerkt[k] || 1); };
  const unterlagenZu = z => lehr.hand ? lehr.hand.u : (z?.teil?.u || z?.u || []).filter(k => lehr.unterlagen[k]);
  const oeffneAkte = z => { const u = unterlagenZu(z); if (!u.length) return; $('#akte h2').textContent = lehr.hand?.n || z.teil?.n || 'Unterlagen'; wahl.replaceChildren(...u.map(k => new Option(`${lehr.unterlagen[k][0]} (${lehr.unterlagen[k][1]} S.)`, k))); wahl.disabled = u.length < 2; zeigeAkte(u[0]); zeige(akte); $('#akte figure').focus(); };
  app.oeffneAkte = oeffneAkte; wahl.onchange = () => zeigeAkte(wahl.value); schieber.oninput = () => zeigeSeite(+schieber.value); blattbild.onload = () => blattbild.classList.remove('laedt'); blattbild.onclick = () => $('#akte figure').classList.toggle('gross'); for (const b of document.querySelectorAll('#akte footer button')) b.onclick = () => zeigeSeite(seite + +b.dataset.w);

  // ------------------------------------------------------------ Hinweis und Tasten
  let ziel = null; const hinweis = $('#hinweis'), text = $('#tun span'), kreuz = $('#kreuz');
  const tu = z => { if (z) { z.tun(); app.unruhe(); } }, fotos = z => { if (z?.schrank && (z.schrank.soll || z.schrank.plan.plakate)) galerie(z.schrank); }, umbau = z => { if (!lehr.hand && z?.stuhl && !z.stuhl.auf) { hochstellen(z.stuhl); app.unruhe(); } else lehr.baueUm(lehr.hand || z?.teil || z?.fahrbahn); }, alle = () => { stelleAlle(st.raum); app.unruhe(); }, versuch = z => { if (z?.tafel && !lehr.hand) { app.tafelplatz.oeffne(z.tafel); return; } if (z?.statt?.()) { z.statt().tun(); return; } if (z?.kanal && !lehr.hand) { z.kanal.steht ? app.wellenplatz.oeffne() : z.tun(); return; } if (z?.dreh && !lehr.hand) { app.drehplatz.oeffne(); return; } if (z?.geraet && !lehr.hand) { z.geraet.hole ? z.geraet.hole() : app.geraeteplatz.oeffne(z.geraet); return; } if (lehr.hand || !kannAufbauen(z)) return; const neu = !kannAufbauen(z).versuch, v = baueAuf(z); if (neu) v.alles(); app.messplatz.oeffne(v); };
  $('#tun').onclick = () => tu(ziel); $('#fotos').onclick = () => fotos(ziel); $('#ansehen').onclick = lehr.ansehen; $('#akten').onclick = () => oeffneAkte(ziel); $('#umbauen').onclick = () => umbau(ziel); $('#versuch').onclick = () => versuch(ziel); $('#alle').onclick = alle; $('#drehen').onclick = () => lehr.drehe(); $('#zurueck').onclick = () => lehr.legeZurueck();
  // Anzeige zu dem, was man trägt
  app.beiHand = () => {
    const h = lehr.hand, s = lehr.siehtAn(), n = lehr.draussen().filter(t => t !== h && t.raum).length + (app.kanal?.steht ? 1 : 0), auf = $('[data-tun=aufraeumen]'); $('#traegt').hidden = !h; $('#traegt').textContent = h ? h.n + (s ? (touch ? ' · wischen dreht' : ' · Maus dreht, Mausrad vergrößert') : '') : '';
    $('#ansehen').hidden = $('#zurueck').hidden = !h; $('#drehen').hidden = !h || s; $('#ansehen span').textContent = s ? 'Fertig' : 'Ansehen'; kreuz.hidden = s; auf.hidden = (!n && !unordnung()) || !!app.escape?.laeuft; auf.querySelector('b').hidden = !n; auf.querySelector('b').textContent = n; auf.querySelector('span').textContent = n ? 'Aufräumen' : 'Möbel ordnen'; auf.title = n ? 'Alle herausgenommenen Lehrmittel zurücklegen' : 'Tische und Stühle an ihren Platz stellen'; app.unruhe();
  };
  app.flaeche.addEventListener('wheel', e => { if (lehr.hand && !lehr.siehtAn() && st.aktiv) lehr.drehe(Math.sign(e.deltaY) * Math.PI / 12); }, { passive: true });
  st.beiTipp = (x, y, art) => { if (st.pause || (art !== 'touch' && !st.gefangen && !st.ohneFang)) { art === 'touch' ? st.setzePause(false) : st.fange(); return; } if (lehr.siehtAn()) { lehr.beendeAnsicht(); return; }
     tu(st.gefangen ? app.zielAt(innerWidth / 2, innerHeight / 2) : app.zielAt(x, y)); };
  const vollbild = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
  const TUN = { tour: () => app.tour.starte(), escape: () => app.escape.starte(st.raum), stuehle: () => { alle(); app.weiter(); }, aufraeumen: () => { app.escape.raeumeAuf(); app.tour.raeumeAuf(); const k = app.kanal.steht; if (k) app.kanal.abbauen(); app.drehscheibe?.setzeAuf(); if (lehr.draussen().length) lehr.alleZurueck(); else if (!k) ordne(); app.beiHand(); app.weiter(); }, karte, hilfe: () => zeige($('#hilfe')), vollbild }; for (const b of document.querySelectorAll('#leiste button')) b.onclick = () => { TUN[b.dataset.tun](); if (b.dataset.tun === 'vollbild') app.weiter(); };
  if (!document.documentElement.requestFullscreen) $('[data-tun=vollbild]').hidden = true;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const d = offen();
    if (d) { if (d.id === 'galerie' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) blatt(e.key === 'ArrowLeft' ? -1 : 1); else if (d === akte && e.target !== schieber && e.target !== wahl && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) zeigeSeite({ ArrowLeft: seite - 1, ArrowRight: seite + 1, Home: 1, End: 1e9 }[e.key]); else if ((e.code === 'KeyM' && d.id === 'karte') || (e.code === 'KeyF' && d.id === 'galerie') || (e.code === 'KeyU' && d === akte && e.target !== wahl) || (e.code === 'KeyH' && d.id === 'hilfe')) d.close(); return; }
    if (!st.aktiv) return; if (st.pause) { if (['KeyE', 'Space', 'Enter'].includes(e.code) && e.target.tagName !== 'BUTTON') { e.preventDefault(); st.fange(); } else if (e.code === 'KeyM') karte(); else if (e.code === 'KeyH') TUN.hilfe(); return; } if (e.code === 'KeyE' || (e.code === 'Space' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); lehr.siehtAn() ? lehr.beendeAnsicht() : tu(ziel); } else if (e.code === 'KeyF') lehr.hand ? lehr.ansehen() : fotos(ziel); else if (e.code === 'KeyR') lehr.drehe(e.shiftKey ? -Math.PI / 4 : Math.PI / 4); else if (e.code === 'KeyQ') lehr.legeZurueck(); else if (e.code === 'KeyU') oeffneAkte(ziel); else if (e.code === 'KeyT') umbau(ziel); else if (e.code === 'KeyG') alle(); else if (e.code === 'KeyV') { e.stopImmediatePropagation(); versuch(ziel); } else if (e.code === 'Escape') lehr.beendeAnsicht(); else if (e.code === 'KeyM') karte(); else if (e.code === 'KeyH') TUN.hilfe();
  });
  const kn = $('#knueppel'); st.beiKnueppel = (p, a, b) => { kn.hidden = !p; if (p) { kn.style.left = p.x0 + 'px'; kn.style.top = p.y0 + 'px'; kn.firstChild.style.transform = `translate(${a * 40}px, ${b * 40}px)`; } };
  // Einstellungen merken
  const lies = (k, v) => { try { return localStorage.getItem('rundgang.' + k) ?? v; } catch { return v; } }, merk = (k, v) => { try { localStorage.setItem('rundgang.' + k, v); } catch { /* egal */ } };
  $('#empf').value = st.empf = +lies('empf', 1); $('#empf').oninput = e => { st.empf = +e.target.value; merk('empf', st.empf); };
  ton.an = lies('ton', 'an') !== 'aus'; $('#ton').checked = ton.an; $('#ton').onchange = e => { ton.an = e.target.checked; merk('ton', ton.an ? 'an' : 'aus'); };
  $('#guete').value = lies('guete', 'auto'); app.setzeGuete($('#guete').value); $('#guete').onchange = e => { app.setzeGuete(e.target.value); merk('guete', e.target.value); };

  let ortAlt = '';
  return {
    laden(teil, text) { $('#laden i').style.setProperty('--teil', Math.round(teil * 100) + '%'); if (text) $('#laden span').textContent = text; },
    fehler(t) { $('#laden span').textContent = t; },
    bereit() { $('#laden').hidden = true; $('#los').hidden = $('#wege').hidden = false; $('#los').focus(); },
    los() { $('#start').classList.add('weg'); $('#start').inert = true; $('#hud').hidden = false; },
    schritt() {
      const h = lehr.hand, p = [app.wellenplatz, app.drehplatz, app.geraeteplatz].find(p => p.offen) || app.messplatz, z = p.offen ? p.ziel() : lehr.siehtAn() || app.tafelplatz.offen || app.tour.laeuft ? null : app.zielAt(innerWidth / 2, innerHeight / 2); lehr.zeigeZiel(z); if (z !== ziel || z || h) { const t = z ? z.text() : ''; if (text.textContent !== t) { text.textContent = t[0]?.toUpperCase() + t.slice(1); } hinweis.hidden = !z && !h; $('#tun').hidden = !z || z === lehr.zurueck; kreuz.classList.toggle('an', !!z && z.frei !== false); const s = z?.schrank; $('#fotos').hidden = !!h || !(s && (s.soll || s.plan.plakate)); $('#fotos span').textContent = s?.soll ? 'Fotos ansehen' : 'Steckbriefe lesen'; const stuhl = !h && z?.stuhl, bau = stuhl && !stuhl.auf && !stuhl.fliegt ? 'hochstellen' : lehr.umbau(h || z?.teil || z?.fahrbahn), bahn = !h && kannAufbauen(z); const brett = !h && z?.tafel, kanal = !h && !z?.kanal?.spiel && z?.kanal; const scheibe = !h && !app.drehplatz.offen && z?.dreh, geraet = !h && !app.geraeteplatz.offen && !z?.oben && !(app.escape?.laeuft && z?.geraet?.hole) && z?.geraet; $('#versuch').hidden = !bahn && !brett && !kanal && !scheibe && !geraet; $('#versuch span').textContent = brett ? 'An die Tafel schreiben' : kanal ? (kanal.steht ? 'Versuchsplatz' : 'Aufbauen') : geraet ? geraet.knopf : scheibe || bahn?.versuch ? 'Versuchsplatz' : 'Versuch aufbauen'; $('#alle').hidden = !stuhl; if (stuhl) $('#alle span').textContent = alleHoch(st.raum) ? 'Alle hochstellen' : 'Alle herunterstellen'; $('#umbauen').hidden = !bau; $('#umbauen span').textContent = bau[0]?.toUpperCase() + bau.slice(1); $('#akten').hidden = !unterlagenZu(z).length; } else hinweis.hidden = true; ziel = z;
      const o = RAEUME[st.raum]?.name || 'Aufzug'; if (o !== ortAlt) $('#ort').textContent = ortAlt = o; const esc = $('[data-tun=escape]'), kann = app.escape.kann(st.raum); if (esc.hidden === kann) esc.hidden = !kann; const hoch = alleHoch(st.raum), k = $('[data-tun=stuehle]'); k.hidden = hoch === null; if (hoch !== null && k.value !== '' + hoch) { k.value = hoch; k.lastElementChild.textContent = hoch ? 'Stühle hoch' : 'Stühle runter'; k.title = (hoch ? 'Alle Stühle auf die Tische stellen' : 'Alle Stühle herunterstellen') + ' (G)'; }
    },
  };
}
export const losKnopf = () => $('#los');
