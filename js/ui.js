'use strict';
{
const $ = s => document.querySelector(s), h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'seitenlinie93', D = DATEN;
let st = null, ort = 'buero', live = null, sel = null, tab = {}, neu = { verein: 23, liga: 2 }, stand = null, cloud = null, verh = null;
const c = () => E.mein(st), dm = E.dm, jahr = s => `${s}/${String(s + 1).slice(2)}`;
const kurz = n => Math.abs(n) >= 1e6 ? (n / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Mio' : Math.round(n / 1000).toLocaleString('de-DE') + ' Tsd';
const vn = id => h(st.vereine[id].n), shirt = v => G.trikot(v.c1, v.c2), knopf = (a, t, x = '') => `<button data-a="${a}" ${x}>${t}</button>`;
const stufe = v => v < 45 ? 's' : v < 68 ? 'm' : '', bar = (t, v, txt) => `<div class="bar"><span>${t}</span><span><i class="${stufe(v)}" style="width:${E.clamp(v, 0, 100)}%"></i></span><span>${txt ?? Math.round(v)}</span></div>`;
const toast = t => { const e = $('#toast'); e.textContent = t; e.className = 'an'; clearTimeout(toast.t); toast.t = setTimeout(() => e.className = '', 3200); };
function dlg(titel, html) { const d = $('#dlg'); d.innerHTML = `<h2>${titel}</h2><div>${html}</div>`; if (!d.open) d.showModal(); }
const zu = () => $('#dlg').open && $('#dlg').close();

// ---------- Speichern: im Browser und, falls vorhanden, im privaten Bereich des Artefakts ----------
const schmal = matchMedia('(max-width:900px)'), hochkant = matchMedia('(max-width:560px)');
const packe = s => JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);
let schreibt = false, offen = null;
async function wolke(t) { offen = t; if (!cloud || schreibt) return; schreibt = true; while (offen) { const x = offen; offen = null; try { x === 'weg' ? await cloud.delete() : await cloud.set({ stand: x.t, zeit: x.z }); } catch { cloud = null; break; } } schreibt = false; }
function sichere() { if (!st) return; st.zeit = Date.now(); const t = packe(st); try { localStorage.setItem(KEY, t); } catch { } wolke({ t, z: st.zeit }); }
function loesche() { try { localStorage.removeItem(KEY); } catch { } wolke('weg'); }
async function verbinde() {
  try {
    const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user'), id = await user?.id?.(); if (!db || !id) return;
    const ref = db.collection('data/users/' + id).doc('spielstand'), s = await ref.get(); cloud = ref;
    if (s.exists && s.data().zeit > (st?.zeit || stand?.zeit || 0) && !st) { stand = JSON.parse(s.data().stand); if (!st) start(); }
    else if (st) sichere();
  } catch { }
}

// ---------- Rahmen ----------
const NAV = [['buero', 'Büro'], ['mannschaft', 'Mannschaft'], ['training', 'Training'], ['transfers', 'Transfers'], ['stadion', 'Stadion'], ['finanzen', 'Finanzen'], ['tabellen', 'Tabellen'], ['zeitung', 'Zeitung']];
function rahmen() {
  const an = st && !live && !st.ende; $('#nav').hidden = !an; $('#kopf').hidden = !st || !!live;
  if (!st) return;
  const mehr = !['buero', 'mannschaft', 'transfers', 'tabellen'].includes(ort);
  if (hochkant.matches) $('#nav').innerHTML = [['buero', 'Büro'], ['mannschaft', 'Team'], ['transfers', 'Transfers'], ['tabellen', 'Tabellen']].map(([k, n]) => knopf('geh', n, `data-z="${k}" ${ort === k ? 'aria-current="page"' : ''}`)).join('') + knopf('mehr', 'Mehr', mehr ? 'aria-current="page"' : '');
  else $('#nav').innerHTML = NAV.map(([k, n]) => knopf('geh', n, `data-z="${k}" ${ort === k ? 'aria-current="page"' : ''}`)).join('');
  $('#kopf').innerHTML = `${shirt(c())}<div class="wer"><b>${h(c().n)}</b>${st.pokalDran ? 'Pokal' : hochkant.matches ? 'Tag ' + st.tag : st.tag + '. Spieltag'}, ${hochkant.matches ? 'Platz ' + E.platz(st) : `Saison ${Math.min(st.chronik.length + 1, D.balance.saisons)} von ${D.balance.saisons} (${jahr(st.saison)})`}</div><div class="zahl rang"><b>${E.platz(st)}.</b>${c().l}. Liga</div><div class="zahl"><b class="${st.konto < 0 ? 'minus' : ''}">${kurz(st.konto)}</b>DM</div>${an ? knopf('spiel', st.saisonEnde ? 'Saisonende' : 'Anstoß', 'class="rot"') : ''}`;
}
function zeige(o, oben) { if (o) { ort = o; sel = null; } rahmen(); $('#main').innerHTML = st.ende ? S.ende() : S[ort](); if (oben || o) scrollTo(0, 0); }

const S = {
  start() {
    const l = [...D.liga1, ...D.liga2].map((d, i) => ({ d, i })).filter(x => (x.i < 18 ? 1 : 2) === neu.liga), v = [...D.liga1, ...D.liga2][neu.verein], nm = neu.namen || {};
    return `<div class="titel"><div><h1>Seitenlinie 93</h1><p>Zwei Punkte pro Sieg, drei Ausländer pro Elf und das Gehalt in D-Mark. Übernehmen Sie einen Verein und führen Sie ihn in ${D.balance.saisons} Spielzeiten so weit nach oben, wie Sie können.</p>${stand ? knopf('weiter', `Weiterspielen: ${h(stand.vereine[stand.ich].n)}, ${stand.tag}. Spieltag ${jahr(stand.saison)}`, 'class="rot"') : ''}</div><canvas id="demo" role="img" aria-label="Torszene in Pixelgrafik"></canvas></div>
    <section class="pan"><h2>Neue Karriere</h2><label class="feld" style="max-width:420px">Ihr Name<input id="nname" maxlength="24" value="${h(neu.name || '')}" placeholder="Trainer" autocomplete="off"></label>
    <div class="kn">${knopf('nliga', '2. Liga', `data-i="2" aria-pressed="${neu.liga === 2}"`)}${knopf('nliga', '1. Liga', `data-i="1" aria-pressed="${neu.liga === 1}"`)}</div>
    <div class="wahl">${l.map(({ d, i }) => knopf('nverein', `${G.trikot(d[2], d[3])}<span>${h(nm[i] || d[0])}<small>Stärke ${d[4]}, ${d[5]} Tsd Fans</small></span>`, `data-i="${i}" aria-pressed="${neu.verein === i}"`)).join('')}</div>
    <div class="kn los">${knopf('nlos', `${h(nm[neu.verein] || v[0])} übernehmen`, 'class="rot"')}${knopf('nnamen', 'Umbenennen')}</div><p class="leise" style="margin:12px 0 0">Alle Vereine, Spieler und Sponsoren sind erfunden.${stand ? ' Eine neue Karriere überschreibt den alten Spielstand.' : ''}</p></section>`;
  },
  buero() {
    const n = E.naechstes(st), g = n && st.vereine[n.h === st.ich ? n.g : n.h], w = [], fehler = n && E.pruefeElf(st);
    if (!st.sponsor) w.push(['finanzen', 'Sie haben noch keinen Trikotsponsor.']);
    if (fehler) w.push(['mannschaft', fehler]); if (st.angebote.length) w.push(['transfers', `${st.angebote.length} Angebot${st.angebote.length > 1 ? 'e' : ''} für Ihre Spieler.`]);
    if (st.stadion.rasen < 50) w.push(['stadion', 'Der Rasen ist ein Acker. Das kostet Knochen.']); if (st.tag >= 20 && c().k.some(p => p.v <= 1)) w.push(['mannschaft', `${c().k.filter(p => p.v <= 1).length} Verträge laufen aus.`]);
    if (E.avg(c().k.map(p => p.fr)) < 65) w.push(['training', 'Die Mannschaft ist müde. Mehr Regeneration!']);
    return `${G.buero(c(), st.chronik.filter(x => x.t && !/Abstieg/.test(x.t)).length, hochkant.matches)}<div class="sp2"><div>
    <section class="pan"><h2>${st.saisonEnde ? 'Die Saison ist beendet' : n ? (n.pokal != null ? 'Pokal, ' + E.RUNDEN[n.pokal] : `${st.tag}. Spieltag, ${n.h === st.ich ? 'Heimspiel' : 'Auswärtsspiel'}`) : 'Pokalrunde ohne Sie'}</h2>
    ${n && !st.saisonEnde ? `<div class="duell"><div>${shirt(st.vereine[n.h])}<b>${vn(n.h)}</b></div><span class="vs">gegen</span><div>${shirt(st.vereine[n.g])}<b>${vn(n.g)}</b></div></div><p>${g.l === 3 ? 'Der Gegner spielt bei den Amateuren.' : `Der Gegner steht auf Platz ${E.platz(st, g.id)} der ${g.l}. Liga, Mannschaftsstärke ${Math.round(E.teamwert(g))} (Ihre: ${Math.round(E.teamwert(c()))}).`}</p><p class="serie">Letzte Spiele: ${E.formkurve(st, g.id).map(x => `<i class="${x}">${x}</i>`).join('') || 'noch keine'}</p>` : `<p>${st.saisonEnde ? 'Zeit für die Abrechnung.' : 'Sie sind ausgeschieden. Die anderen spielen trotzdem.'}</p>`}
    <div class="kn">${knopf('spiel', st.saisonEnde ? 'Saison abrechnen' : n ? 'Anstoß' : 'Runde ansehen', 'class="rot"')}</div></section>
    ${w.length ? `<section class="pan"><h2>Zu erledigen</h2><div class="kn">${w.map(([z, t]) => knopf('geh', h(t), `data-z="${z}"`)).join('')}</div></section>` : ''}
    <section class="pan"><h2>Stimmung</h2>${bar('Vorstand', st.vorstand)}${bar('Fans', st.fans)}${bar('Kabine', st.moral)}<p style="margin:8px 0 0">Saisonziel: ${st.ziel[0]}<br>Saison ${st.chronik.length + 1} von ${D.balance.saisons}, ${jahr(st.saison)}</p></section></div>
    <section class="pan"><h2>Neues</h2><ul class="news">${st.news.slice(0, 9).map(n => `<li class="${n.art}">${h(n.t)} <small>${n.tag}. Spieltag</small></li>`).join('')}</ul></section></div>`;
  },
  mannschaft() {
    const k = c().k, sl = E.slots(st.formation), elf = st.elf.map(id => k.find(p => p.id === id)), f = E.pruefeElf(st), reihe = { T: 88, A: 68, M: 42, S: 15 }, n = {}, z = {};
    sl.forEach(s => n[s] = (n[s] || 0) + 1);
    const feld = elf.map((p, i) => { const s = sl[i]; z[s] = (z[s] || 0) + 1; const x = (z[s] - .5) / n[s] * 96 + 2, y = reihe[s] + (n[s] > 2 && (z[s] === 1 || z[s] === n[s]) ? -3 : 1); return knopf('platz', `${shirt(s === 'T' ? { c1: '#f2c230', c2: '#17171a' } : c())}<span class="${p && p.p !== s ? 'fremd' : ''}">${p ? h(p.n.split(' ').pop()) : 'leer'}</span>`, `data-id="${p?.id}" class="${sel === p?.id ? 'sel' : ''}" style="left:${x}%;top:${y}%"`); }).join('');
    const zl = (p, slot) => `<div class="zl ${slot ? 'elf' : ''} ${sel === p.id ? 'sel' : ''} ${E.fit(p) ? '' : 'aus'}"><button class="haupt" data-a="waehle" data-id="${p.id}"><span class="pos ${p.p}">${p.p}</span><span>${h(p.n)}${p.nat === 'A' ? ' (A)' : ''}<small>${p.ve ? `verletzt, ${p.ve} Wo.` : p.sp ? `gesperrt, ${p.sp} Sp.` : `${p.a} J., K${Math.round(p.k)} T${Math.round(p.t)} F${Math.round(p.f)}`}${p.y % 4 === 3 ? ', 3 x Gelb' : ''}${p.v <= 1 ? ', Vertrag endet' : ''}</small></span><span class="st">${Math.round(E.staerke(p))}</span><span class="fr" title="Frische"><i class="${stufe(p.fr)}" style="width:${p.fr}%"></i></span></button>${knopf('info', '…', `data-id="${p.id}" class="info" aria-label="Akte ${h(p.n)}"`)}</div>`;
    const bank = k.filter(p => !st.elf.includes(p.id)).sort((a, b) => E.ORD[a.p] - E.ORD[b.p] || E.staerke(b) - E.staerke(a)), li = E.linien(elf.map((p, i) => ({ p: p || k[0], slot: sl[i] })));
    return `<div class="sp2 w"><div><section class="pan"><h2>Aufstellung</h2><div class="kn">${Object.keys(D.formationen).map(x => knopf('form', x, `data-f="${x}" aria-pressed="${st.formation === x}"`)).join('')}</div><div class="platz">${feld}</div>${f ? `<p class="minus">${h(f)}</p>` : ''}<div class="kn">${knopf('auto', 'Beste Elf aufstellen')}</div></section>
    <section class="pan"><h2>Taktik</h2>${tak(st)}${bar('Tor', li.t)}${bar('Abwehr', li.a)}${bar('Mittelfeld', li.m)}${bar('Sturm', li.s)}</section></div>
    <section class="pan"><h2>Kader (${k.length})</h2><p class="leise">Tauschen: erst den einen, dann den anderen Spieler antippen. K = Kondition, T = Technik, F = Form.</p><div class="pl"><span>Spieler</span><span>Stärke, Frische</span></div>${elf.map((p, i) => p ? zl(p, sl[i]) : '').join('')}<h3 style="margin:14px 0 6px">Bank</h3>${bank.map(p => zl(p)).join('')}</section></div>`;
  },
  training() {
    const pl = st.plan, T = D.training;
    return `<div class="sp2"><div><section class="pan"><h2>Wochenplan</h2><div class="wp">${['Mo', 'Di', 'Mi', 'Do', 'Fr'].map((t, i) => `<label>${t}<select data-c="plan" data-i="${i}" id="plan${i}">${Object.entries(T).map(([k, v]) => `<option value="${k}" ${pl[i] === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>`).join('')}</div>${Object.values(T).map(v => `<p><b>${v[0]}:</b> ${v[1]}</p>`).join('')}</section>
    <section class="pan"><h2>Einzeltraining</h2><p>Ein Spieler bekommt Sonderschichten und jede Woche einen Formschub.</p><select data-c="einzel" id="einzel" aria-label="Einzeltraining"><option value="">Niemand</option>${c().k.map(p => `<option value="${p.id}" ${st.einzel === p.id ? 'selected' : ''}>${p.p} ${h(p.n)} (Form ${Math.round(p.f)})</option>`).join('')}</select></section></div>
    <div><section class="pan"><h2>Zustand der Mannschaft</h2>${bar('Kondition', E.avg(c().k.map(p => p.k)))}${bar('Technik', E.avg(c().k.map(p => p.t)))}${bar('Form', E.avg(c().k.map(p => p.f)))}${bar('Frische', E.avg(c().k.map(p => p.fr)))}${bar('Spielzüge', st.zuege)}${bar('Standards', st.standards)}</section>
    <section class="pan"><h2>Trainingslager (${st.lager} von 3)</h2>${D.lager.map((l, i) => `<div class="karte"><div><span class="g">${l[0]}</span><br>Kabine +${l[2]}, Form und Frische +${l[3]}</div>${knopf('lager', dm(l[1]), `data-i="${i}"`)}</div>`).join('')}</section></div></div>`;
  },
  transfers() {
    const t = tab.t || 'markt', auf = E.transferOffen(st); let x = '';
    const karte = (p, unten, kn) => `<div class="karte"><span class="pos ${p.p}" style="font:400 26px/32px var(--t);width:32px;text-align:center;color:#fff">${p.p}</span><div><span class="g">${h(p.n)}${p.nat === 'A' ? ' (A)' : ''}</span><br>${p.a} Jahre, Stärke ${Math.round(E.staerke(p))}<br>K${Math.round(p.k)} T${Math.round(p.t)} F${Math.round(p.f)}<br><span class="leise">${unten}</span></div>${kn}</div>`;
    if (t === 'markt') x = !auf ? '<p>Der Transfermarkt ist bis zum Saisonende geschlossen.</p>' : st.liste.map((e, i) => [e, i, E.markt(st, e)]).filter(y => y[2]).sort((a, b) => E.ORD[a[2].p] - E.ORD[b[2].p] || E.koennen(b[2]) - E.koennen(a[2])).map(([e, i, p]) => karte(p, e.von != null ? vn(e.von) : 'aus dem Ausland', knopf('kauf', kurz(e.dm) + ' DM', `data-i="${i}"`))).join('') || '<p>Die Liste ist leer. Nach dem 6. und 12. Spieltag kommen neue Namen.</p>';
    if (t === 'eigene') x = (st.angebote.length ? '<h3>Angebote</h3>' + st.angebote.map((a, i) => karte(c().k.find(p => p.id === a.id), `${vn(a.von)} bietet ${dm(a.dm)}`, knopf('annehmen', 'Verkaufen', `data-i="${i}" class="rot"`) + knopf('ablehnen', 'Ablehnen', `data-i="${i}"`))).join('') : '') + '<h3>Auf der Verkaufsliste</h3>' + (st.verkauf.map(v => karte(c().k.find(p => p.id === v.id), `Forderung ${dm(v.preis)}`, knopf('liste0', 'Zurückziehen', `data-id="${v.id}"`))).join('') || '<p>Niemand. Einen Spieler setzen Sie über seine Akte (… im Kader) auf die Liste.</p>');
    if (t === 'vereine') { const v = st.vereine[tab.v ?? (tab.v = st.vereine.find(y => y.l === c().l && y !== c()).id)]; x = `<label class="feld">Verein<select data-c="verein" id="vwahl">${[1, 2].map(l => `<optgroup label="${l}. Liga">${st.vereine.filter(y => y.l === l && y !== c()).map(y => `<option value="${y.id}" ${y.id === v.id ? 'selected' : ''}>${h(y.n)}</option>`).join('')}</optgroup>`).join('')}</select></label><p>Wer nicht auf der Liste steht, kostet etwa das Doppelte.</p>` + v.k.slice().sort((a, b) => E.ORD[a.p] - E.ORD[b.p] || E.koennen(b) - E.koennen(a)).map(p => karte(p, `Marktwert ${dm(E.wert(p))}`, auf ? knopf('scout', 'Anfragen', `data-id="${p.id}" data-v="${v.id}"`) : '')).join(''); }
    return `<section class="pan"><h2>Transfers, Wechselfrist bis zum 17. Spieltag</h2><div class="kn tabs">${[['markt', 'Transferliste'], ['eigene', `Verkäufe${st.angebote.length ? ` (${st.angebote.length})` : ''}`], ['vereine', 'Andere Vereine']].map(([k, n]) => knopf('tab', n, `data-g="t" data-k="${k}" aria-pressed="${t === k}"`)).join('')}</div>${x}</section>`;
  },
  stadion() {
    const s = st.stadion;
    return `${G.stadion(s, c())}<div class="sp2"><div><section class="pan"><h2>${(s.steh + s.sitz).toLocaleString('de-DE')} Plätze</h2><dl><dt>Stehplätze</dt><dd>${s.steh.toLocaleString('de-DE')}</dd><dt>Sitzplätze</dt><dd>${s.sitz.toLocaleString('de-DE')}</dd></dl>${bar('Überdacht', s.dach, s.dach + ' %')}${bar('Rasen', s.rasen)}${bar('Flutlicht', s.licht * 33.4, s.licht + '/3')}${bar('Anzeigetafel', s.tafel * 50, s.tafel + '/2')}${bar('Komfort', s.komfort * 20, s.komfort + '/5')}<div class="kn">${knopf('rasen', 'Rasen pflegen, 20.000 DM', s.rasen > 92 ? 'disabled' : '')}</div></section>
    <section class="pan"><h2>Eintrittspreise</h2>${st3('Stehplatz', st.preis.steh + ' DM', 'preis', 'steh')}${st3('Sitzplatz', st.preis.sitz + ' DM', 'preis', 'sitz')}<p class="leise" style="margin:0">Üblich sind 15 und 25 DM. Günstige Karten freuen die Fans, teure die Kasse.</p></section></div>
    <section class="pan"><h2>Ausbau</h2>${s.bau ? `<p><b>${s.bau.name}</b> wird gebaut, noch ${s.bau.w} ${s.bau.w === 1 ? 'Woche' : 'Wochen'}.</p>` : E.bauten(st).map((b, i) => `<div class="karte"><div><span class="g">${b.name}</span><br>${b.w} Wochen Bauzeit</div>${knopf('bau', dm(b.dm), `data-i="${i}" ${st.konto < b.dm ? 'disabled' : ''}`)}</div>`).join('') || '<p>Mehr geht nicht. Die Nachbarn protestieren schon.</p>'}</section></div>`;
  },
  finanzen() {
    const b = Object.entries(st.buch).filter(x => x[1]).sort((a, z) => z[1] - a[1]), mx = Math.max(1, ...b.map(x => Math.abs(x[1])));
    const sp = st.sponsor ? `<p><b>${h(st.sponsor.n)}</b> zahlt ${dm(st.sponsor.fix)} pro Saison${st.sponsor.sieg ? `, ${dm(st.sponsor.sieg)} je Sieg` : ''}${st.sponsor.titel ? ` und ${dm(st.sponsor.titel)} bei Titel oder Aufstieg` : ''}.</p>` : `<p>Wählen Sie einen Partner für diese Saison.</p>` + st.sponsoren.map((s, i) => `<div class="karte"><div><span class="g">${h(s.n)}</span><br>${dm(s.fix)} fest, ${dm(s.sieg)} je Sieg${s.titel ? `, ${dm(s.titel)} bei Titel oder Aufstieg` : ''}</div>${s.v > 1 ? '' : knopf('spverh', 'Nachverhandeln', `data-i="${i}"`)}${knopf('sponsor', 'Unterschreiben', `data-i="${i}" class="rot"`)}</div>`).join('');
    return `<div class="sp2"><div><section class="pan"><h2>Trikotsponsor</h2>${sp}</section><section class="pan"><h2>Ausgaben steuern</h2>${st3('Siegprämie je Spieler', dm(st.praemie), 'praemie')}${st3('Jugendarbeit pro Woche', dm(st.jugend), 'jugend')}<p class="leise" style="margin:0">Prämien motivieren, gute Jugendarbeit bringt jeden Sommer bessere Talente.</p></section>
    <section class="pan"><h2>Bank</h2><dl><dt>Kredit</dt><dd>${dm(st.kredit)}</dd><dt>Rahmen</dt><dd>${dm(E.kreditMax(st))}</dd></dl><p>11 % Zinsen im Jahr. Bei ${dm(E.schuldGrenze(st))} auf dem Konto ist der Verein pleite.</p><div class="kn">${knopf('kredit', '500.000 aufnehmen', `data-n="1" ${st.kredit >= E.kreditMax(st) ? 'disabled' : ''}`)}${knopf('kredit', '500.000 tilgen', `data-n="-1" ${st.kredit && st.konto >= 500000 ? '' : 'disabled'}`)}</div></section></div>
    <section class="pan"><h2>Saison ${jahr(st.saison)}</h2><dl><dt>Kontostand</dt><dd class="${st.konto < 0 ? 'minus' : ''}">${dm(st.konto)}</dd><dt>Gehälter/Monat</dt><dd>${dm(c().k.reduce((a, p) => a + p.g, 0))}</dd></dl>${b.map(([n, v]) => `<div class="bar" style="grid-template-columns:8.5em minmax(0,1fr) 7em"><span>${n}</span><span><i class="${v < 0 ? 's' : ''}" style="width:${Math.abs(v) / mx * 100}%"></i></span><span style="text-align:right" class="${v < 0 ? 'minus' : 'plus'}">${v > 0 ? '+' : ''}${kurz(v)}</span></div>`).join('') || '<p>Noch keine Buchungen.</p>'}</section></div>`;
  },
  tabellen() {
    const t = tab.b || 'l' + c().l; let x = '';
    if (t === 'l1' || t === 'l2') x = tabelle(+t[1]);
    if (t === 'spt') { const l = tab.l || c().l, n = tab.n || Math.min(34, Math.max(1, st.tag - (st.saisonEnde || st.tag === 1 ? 0 : 1))); x = `<div class="st3"><button data-a="spt" data-n="${Math.max(1, n - 1)}" aria-label="Zurück">◀</button><b>${n}. Spieltag, ${l}. Liga</b><button data-a="spt" data-n="${Math.min(34, n + 1)}" aria-label="Weiter">▶</button></div>${st.fix[l][n - 1].map(([a, b, y, z]) => erg(a, b, y >= 0 ? `${y}:${z}` : '-:-')).join('')}<div class="kn" style="margin-top:12px">${knopf('sptl', `Zur ${3 - l}. Liga`, `data-l="${3 - l}"`)}</div>`; }
    if (t === 'pokal') { const r = Math.min(tab.r ?? st.pokal.length - 1, st.pokal.length - 1); x = `<div class="kn">${st.pokal.map((_, i) => knopf('pokr', E.RUNDEN[i], `data-n="${i}" aria-pressed="${r === i}"`)).join('')}</div>` + st.pokal[r].map(m => erg(m.h, m.g, m.a == null ? '-:-' : `${m.a}:${m.b}${m.e ? ' i. E.' : m.v ? ' n. V.' : ''}`)).join('') + (st.pokalsieger != null && r === 5 ? `<p style="margin-top:12px">Pokalsieger: <b>${vn(st.pokalsieger)}</b></p>` : ''); }
    if (t === 'tore') { const l = tab.l || c().l; x = `<table><tr><th></th><th>${l}. Liga</th><th>Tore</th></tr>${st.vereine.filter(v => v.l === l).flatMap(v => v.k.map(p => [p, v])).filter(y => y[0].tore).sort((a, b) => b[0].tore - a[0].tore).slice(0, 15).map(([p, v], i) => `<tr class="${v === c() ? 'ich' : ''}"><td>${i + 1}</td><td>${h(p.n)}, ${h(v.n)}</td><td>${p.tore}</td></tr>`).join('')}</table><div class="kn" style="margin-top:12px">${knopf('sptl', `Zur ${3 - l}. Liga`, `data-l="${3 - l}"`)}</div>`; }
    if (t === 'chronik') x = `<p>Trainer ${h(st.name)}, ${st.punkte} Karrierepunkte, Saison ${Math.min(st.chronik.length + 1, D.balance.saisons)} von ${D.balance.saisons}</p>` + (st.chronik.length ? `<table><tr><th>Saison</th><th>Ergebnis</th><th>Meister</th></tr>${st.chronik.map(y => `<tr><td>${jahr(y.s)}</td><td>${y.p}. der ${y.l}. Liga${y.t ? ', ' + h(y.t) : ''}</td><td>${h(y.m)}</td></tr>`).join('')}</table>` : '<p>Hier stehen Ihre Erfolge, sobald eine Saison vorbei ist.</p>') + `<div class="kn" style="margin-top:14px">${knopf('neustart', 'Karriere aufgeben und neu beginnen')}</div>`;
    return `<section class="pan"><h2>Tabellen und Statistik</h2><div class="kn tabs">${[['l1', '1. Liga'], ['l2', '2. Liga'], ['spt', 'Spielplan'], ['pokal', 'Pokal'], ['tore', 'Torjäger'], ['chronik', 'Karriere']].map(([k, n]) => knopf('tab', n, `data-g="b" data-k="${k}" aria-pressed="${t === k}"`)).join('')}</div>${x}</section>`;
  },
  zeitung() {
    const b = st.bericht, m = b?.m; if (!m) return `<section class="zeit"><div class="name">Sport am Montag<span>90 Pfennig</span></div><h1>${h(c().n)} startet mit neuem Mann auf der Bank</h1><p>${h(st.name)} soll es richten. Das Ziel des Vorstands: ${st.ziel[0]}.</p></section>`;
    const sch = l => l.map(t => `${h(t.n)} (${t.min}.${t.e ? ', Elfm.' : ''})`).join(', ') || 'keine Tore';
    return `<section class="zeit"><div class="name">Sport am Montag<span>90 Pfennig</span></div><h1>${h(b.titel)}</h1><div class="duell"><div>${shirt(st.vereine[m.h])}<b>${vn(m.h)}</b></div><span class="vs">${m.a}:${m.b}${m.e ? `<br><small>${m.e[0]}:${m.e[1]} i. E.</small>` : ''}</span><div>${shirt(st.vereine[m.g])}<b>${vn(m.g)}</b></div></div>
    <p>Tore für ${vn(m.h)}: ${sch(m.sh)}. Tore für ${vn(m.g)}: ${sch(m.sg)}. ${m.zu.ges.toLocaleString('de-DE')} Zuschauer, ${m.ch}:${m.cg} Torchancen.${m.zu.geld ? ` Einnahmen: ${dm(m.zu.geld)}${b.pokal != null ? ', 60 % davon für den Gastgeber' : ''}.` : ''}</p><h3 style="margin:14px 0 6px">Noten für ${h(c().n)}</h3><div class="nt">${b.noten.sort((x, y) => E.ORD[x[2]] - E.ORD[y[2]]).map(n => `<div><span class="leise">${n[2]}</span><span>${h(n[1])}${n[4] ? `, ${n[4]} Tor${n[4] > 1 ? 'e' : ''}` : ''}${n[5] === 1 ? ', Gelb' : n[5] ? ', Rot' : ''}</span><b class="${n[3] <= 2 ? 'plus' : n[3] >= 5 ? 'minus' : ''}">${n[3].toLocaleString('de-DE', { minimumFractionDigits: 1 })}</b></div>`).join('')}</div></section>
    <div class="sp2"><section class="pan"><h2>Spielverlauf</h2><ul class="news">${m.log.map(l => `<li><small>${l[0]}.</small> ${h(l[3])}</li>`).join('')}</ul></section><section class="pan"><h2>${b.pokal != null ? E.RUNDEN[b.pokal] : c().l + '. Liga'}</h2>${b.pokal != null ? st.pokal[b.pokal].map(m => erg(m.h, m.g, `${m.a}:${m.b}`)).join('') : tabelle(c().l)}</section></div>`;
  },
  ende() { return `<section class="zeit"><div class="name">Sport am Montag<span>90 Pfennig</span></div><h1>${h(st.name)} räumt das Büro</h1><p>${h(st.ende)}</p>${bilanz()}<div class="kn">${knopf('neustart2', 'Neue Karriere beginnen', 'class="rot"')}</div></section>`; }
};
const st3 = (t, w, a, k = '') => `<div class="st3"><button data-a="${a}" data-k="${k}" data-n="-1" aria-label="${t} senken">◀</button><span>${t}<b>${w}</b></span><button data-a="${a}" data-k="${k}" data-n="1" aria-label="${t} erhöhen">▶</button></div>`;
const tak = s => st3('Spielweise', D.taktik[s.taktik ?? s.tak], 'taktik') + st3('Einsatz', D.einsatz[s.einsatz ?? s.ein], 'einsatz');
function bilanz() {
  const k = st.chronik, n = r => k.filter(y => r.test(y.t)).length, best = k.slice().sort((a, b) => a.l - b.l || a.p - b.p)[0];
  const rang = st.punkte >= 2400 ? 'Trainerlegende' : st.punkte >= 1700 ? 'Meistermacher' : st.punkte >= 1200 ? 'Erstligatrainer' : st.punkte >= 800 ? 'Solider Handwerker' : 'Lehrling an der Linie';
  return `<h3>${rang}, ${st.punkte} Karrierepunkte</h3><dl class="bil"><dt>Spielzeiten</dt><dd>${k.length} von ${D.balance.saisons}</dd><dt>Meisterschaften</dt><dd>${n(/Meister/)}</dd><dt>Pokalsiege</dt><dd>${k.filter(y => y.pk || y.t === 'Pokalsieger').length}</dd><dt>Aufstiege</dt><dd>${n(/Aufstieg/)}</dd>${best ? `<dt>Beste Saison</dt><dd>${best.p}. der ${best.l}. Liga, ${jahr(best.s)}</dd>` : ''}</dl>${k.length ? `<table><tr><th>Saison</th><th>Ergebnis</th></tr>${k.map(y => `<tr><td>${jahr(y.s)}</td><td>${y.p}. der ${y.l}. Liga${y.t ? ', ' + h(y.t) : ''}</td></tr>`).join('')}</table>` : ''}<br>`;
}
const erg = (a, b, t) => `<div class="erg ${a === st.ich || b === st.ich ? 'ich' : ''}"><span>${vn(a)}</span><b>${t}</b><span>${vn(b)}</span></div>`;
function tabelle(l, lv) { const t = E.tabelle(st, l, 34, lv); return `<table><tr><th></th><th>Verein</th><th>Sp</th><th class="weg">S</th><th class="weg">U</th><th class="weg">N</th><th>Tore</th><th>Punkte</th></tr>${t.map((r, i) => `<tr class="${r.id === st.ich ? 'ich' : ''} ${l === 1 ? (i < 1 ? 'auf' : i > 14 ? 'ab' : '') : i < 3 ? 'auf' : i > 14 ? 'ab' : ''}"><td>${i + 1}</td><td>${vn(r.id)}</td><td>${r.sp}</td><td class="weg">${r.s}</td><td class="weg">${r.u}</td><td class="weg">${r.n}</td><td>${r.gt}:${r.gg}</td><td>${r.p}:${r.sp * 2 - r.p}</td></tr>`).join('')}</table>`; }

// ---------- Spieltag ----------
function anpfiff() {
  if (st.saisonEnde) { const b = E.saisonEnde(st); sichere(); return saison(b); }
  const n = E.naechstes(st);
  if (n) { if (!st.sponsor) { zeige('finanzen'); return toast('Erst brauchen Sie einen Trikotsponsor.'); } const f = E.pruefeElf(st); if (f) { zeige('mannschaft'); return toast(f); } }
  const sp = E.spieltag(st);
  if (!sp.ich) { E.abschluss(st, sp); sichere(); tab.b = 'pokal'; tab.r = sp.pokal; return zeige(st.ende ? 'buero' : 'tabellen'); }
  const m = sp.ich, a = m.h, b = m.g; a.farb = [a.c.c1, a.c.c2]; b.farb = [b.c.c1, b.c.c2]; if (nah(a.c.c1, b.c.c1)) b.farb = nah(b.c.c2, a.c.c1) ? ['#58c0e0', '#17171a'] : [b.c.c2, b.c.c1];
  live = { sp, m, ich: a.ich ? a : b, tempo: tempo(), pause: false, tick: 0, seite: 'erg', blitz: [] };
  rahmen(); scrollTo(0, 0);
  $('#main').innerHTML = `<div class="tafel"><div>${h(a.c.n)}</div><div class="st" id="lst">0:0</div><div>${h(b.c.n)}</div><small style="grid-column:1/-1" id="lmin"></small></div><div class="spiel"><div><canvas id="szene" role="img" aria-label="Spielfeld"></canvas><div class="ticker" id="tick" role="log" tabindex="0"></div></div><div><section class="pan" id="lbed"></section><section class="pan" id="lneb"></section></div></div>`;
  G.setze($('#szene')); G.feld(m, .5); schreib({ min: 0, art: 'info', text: `${m.zu.ges.toLocaleString('de-DE')} Zuschauer, Wetter: ${m.zu.wetter}. Anpfiff!` }); bedien(); neben(); uhr(); lauf();
}
const nah = (a, b) => { const f = x => [1, 3, 5].map(i => parseInt((x.length === 4 ? '#' + [...x.slice(1)].map(y => y + y).join('') : x).slice(i, i + 2), 16)); const [p, q] = [f(a), f(b)]; return p.reduce((s, v, i) => s + Math.abs(v - q[i]), 0) < 130; };
const tempo = () => { try { return +(localStorage.getItem(KEY + 't') || 1); } catch { return 1; } };
function schreib(e, kl) { const p = document.createElement('p'); p.className = kl || e.art; p.textContent = `${e.min ? e.min + '. ' : ''}${e.text}${e.stand ? ` ${e.stand}` : ''}`; $('#tick').prepend(p); }
function uhr() { const m = live.m; $('#lst').textContent = `${m.h.tore}:${m.g.tore}`; $('#lmin').textContent = m.ende ? 'Abpfiff' : `${m.min}. Minute`; }
function neben() {
  const lg = live.m.liga, ls = live.sp.liste.filter(x => lg ? x.liga === lg : true);
  $('#lneb').innerHTML = `<h2>${lg ? 'Auf den anderen Plätzen' : E.RUNDEN[live.sp.pokal]}</h2>${lg ? `<div class="kn">${knopf('lseite', 'Ergebnisse', `data-k="erg" aria-pressed="${live.seite === 'erg'}"`)}${knopf('lseite', 'Live-Tabelle', `data-k="tab" aria-pressed="${live.seite === 'tab'}"`)}</div>` : ''}${live.seite === 'tab' && lg ? tabelle(lg, ls) : ls.map(x => erg(x.h.c.id, x.g.c.id, `${x.h.tore}:${x.g.tore}`)).join('')}`;
}
function bedien() {
  const m = live.m, s = live.ich;
  $('#lbed').innerHTML = m.ende ? `<h2>Abpfiff</h2><p>${m.elf ? `${m.elf[0]}:${m.elf[1]} im Elfmeterschießen. ` : ''}Die Presse wartet schon.</p>${knopf('fertig', 'Zur Zeitung', 'class="rot"')}`
    : m.warte ? wechselHtml(m.warte) : `<h2>Trainerbank</h2>${tak(s)}<div class="kn">${knopf('lpause', live.pause ? 'Weiter' : 'Pause', live.pause ? 'class="rot"' : '')}${knopf('lwechsel', `Wechseln (${s.wechsel})`, s.wechsel && s.bank.length ? '' : 'disabled')}</div><div class="kn">${['Langsam', 'Schnell', 'Sofort'].map((t, i) => knopf('ltempo', t, `data-i="${i + 1}" aria-pressed="${live.tempo === i + 1}"`)).join('')}</div>`;
}
function wechselHtml(raus) {
  const s = live.ich, x = s.elf.find(x => x.p.id === raus), verl = live.m.warte;
  const z = (p, a, slot) => `<button data-a="${a}" data-id="${p.id}" style="text-align:left;width:100%;margin-bottom:4px;font-size:22px">${slot || p.p} ${h(p.n)}, ${Math.round(E.staerke(p))}, Frische ${Math.round(p.fr)}${s.gelb[p.id] ? ', Gelb' : ''}</button>`;
  if (!x) return `<h2>Wer geht raus?</h2>${s.elf.map(y => z(y.p, 'raus', y.slot)).join('')}${knopf('lzurueck', 'Doch nicht')}`;
  return `<h2>${verl ? `${h(x.p.n)} ist verletzt` : `Für ${h(x.p.n)} kommt`}</h2>${s.wechsel ? s.bank.map(p => z(p, 'rein')).join('') : '<p>Ihr Wechselkontingent ist erschöpft.</p>'}${verl ? knopf('ohne', 'Ohne ihn weiterspielen') : knopf('lzurueck', 'Doch nicht')}`;
}
async function lauf() {
  const l = live, my = ++l.tick;
  while (live === l && my === l.tick && !l.m.ende) {
    if (l.pause || l.m.warte) return;
    const m = l.m; if (l.tempo === 3) m.auto = true;
    const ev = E.minute(m), and = []; let nebenNeu = false;
    l.sp.liste.forEach(x => { if (x !== m) { const e = E.minute(x); if (e.some(y => y.art === 'tor')) { nebenNeu = true; if (x.liga === m.liga) and.push(x); } } });
    if (l.tempo < 3) {
      for (const e of ev) {
        if (e.chance && (l.tempo === 1 || e.art === 'tor')) { const s = e.s === 'h' ? m.h : m.g, o = s === m.h ? m.g : m.h; $('#lmin').textContent = `${m.min}. Minute, Chance für ${s.c.n}`; await G.szene(e, s.farb, o.farb, l.tempo === 1 ? 2900 : 1500); if (live !== l || my !== l.tick && l.tempo === 3) { if (live !== l) return; } }
        schreib(e); if (e.art === 'tor') uhr();
      }
      and.forEach(x => { const t = [...x.log].reverse().find(y => y.art === 'tor'); schreib({ min: m.min, text: `Tor: ${x.h.c.n} gegen ${x.g.c.n}`, stand: t.stand }, 'andere'); });
      uhr(); G.feld(m, .5 + ((m.ballbesitz || 50) - 50) / 90 + (Math.random() - .5) * .3); if (ev.some(e => e.art === 'tor') || nebenNeu) neben(); if (m.warte || ev.some(e => e.art === 'gelb' || e.art === 'rot')) bedien();
      if (m.min === 45 && l.tempo === 1) { l.pause = true; bedien(); return; }
      await new Promise(r => setTimeout(r, l.tempo === 1 ? 260 : 70));
    } else ev.forEach(e => schreib(e));
  }
  if (live !== l || my !== l.tick) return;
  l.sp.liste.forEach(x => { x.auto = true; while (!x.ende) E.minute(x); }); uhr(); neben(); G.feld(l.m, .5); bedien();
}
function weiter() { live.pause = false; bedien(); lauf(); }
function saison(b) {
  if (st.ende) return zeige('buero');
  const v = i => vn(i), ein = Object.values(b.abschluss).filter(x => x > 0).reduce((a, x) => a + x, 0), aus = Object.values(b.abschluss).filter(x => x < 0).reduce((a, x) => a + x, 0);
  zeige('buero');
  dlg(b.titel ? h(b.titel) : `Saison ${jahr(b.saison)} beendet`, `<p><b>Platz ${b.platz} in der ${b.liga}. Liga.</b> ${b.pokalIch ? 'Und den Pokal haben Sie auch gewonnen! ' : ''}Saisonziel „${b.ziel}“ ${b.zielOk ? 'erreicht' : 'verfehlt'}.</p><p>Meister: ${v(b.meister)}. Pokalsieger: ${v(b.pokal)}.<br>Torschützenkönig: ${h(b.kanone[0])} (${h(b.kanone[1])}) mit ${b.kanone[2]} Toren.<br>Aufsteiger: ${b.auf.map(v).join(', ')}.<br>Absteiger: ${b.ab.map(v).join(', ')}.</p><p>Einnahmen ${dm(ein)}, Ausgaben ${dm(-aus)}.</p><ul class="news">${b.zeilen.map(z => `<li>${h(z)}</li>`).join('')}</ul><p style="margin-top:12px">Neues Saisonziel: <b>${st.ziel[0]}</b></p>${knopf('zu', 'Auf in die neue Saison', 'class="rot"')}`);
}

// ---------- Verhandlungen ----------
function akte(id) {
  const p = c().k.find(p => p.id === id), ls = st.verkauf.some(v => v.id === id), n = p.ein ? (p.ns / p.ein).toLocaleString('de-DE', { maximumFractionDigits: 1 }) : '-';
  dlg(h(p.n), `<dl><dt>Position</dt><dd>${{ T: 'Tor', A: 'Abwehr', M: 'Mittelfeld', S: 'Sturm' }[p.p]}</dd><dt>Alter</dt><dd>${p.a}</dd><dt>Stärke</dt><dd>${Math.round(E.staerke(p))}</dd><dt>Talent</dt><dd>${['gering', 'mäßig', 'normal', 'gut', 'groß'][p.tal + 2]}</dd><dt>Einsätze</dt><dd>${p.ein}</dd><dt>Tore</dt><dd>${p.tore}</dd><dt>Note</dt><dd>${n}</dd><dt>Gelb</dt><dd>${p.y}</dd><dt>Vertrag</dt><dd>${p.v} ${p.v === 1 ? 'Jahr' : 'Jahre'}</dd><dt>Gehalt</dt><dd>${dm(p.g)}</dd><dt>Marktwert</dt><dd>${dm(E.wert(p))}</dd></dl>${bar('Kondition', p.k)}${bar('Technik', p.t)}${bar('Form', p.f)}${bar('Frische', p.fr)}
  <div class="kn" style="margin-top:14px">${p.v < 4 ? knopf('verl', 'Vertrag verlängern', `data-id="${id}"`) : ''}${ls ? knopf('liste0', 'Von der Liste nehmen', `data-id="${id}"`) : knopf('liste1', 'Auf die Verkaufsliste', `data-id="${id}"`)}${knopf('elfer', st.elfer === id ? 'Schießt die Elfmeter' : 'Elfmeterschütze', `data-id="${id}" aria-pressed="${st.elfer === id}"`)}${knopf('raus0', 'Entlassen', `data-id="${id}"`)}${knopf('zu', 'Schließen', 'class="rot"')}</div>`);
}
function abloese(e) { verh = { e, p: E.markt(st, e), vh: {}, neu: true, j: 3 }; ablDlg(); }
function ablDlg(t = '') { const { e, p } = verh; dlg(`Ablöse für ${h(p.n)}`, `<p>${p.p}, ${p.a} Jahre, Stärke ${Math.round(E.staerke(p))}. ${e.von != null ? vn(e.von) : 'Sein Berater'} verlangt <b>${dm(e.dm)}</b>. Sie haben ${dm(st.konto)}.</p>${t ? `<p class="minus">${t}</p>` : ''}<label class="feld">Ihr Angebot in DM<input id="geb" type="number" step="10000" min="0" value="${e.dm}"></label><div class="kn">${knopf('gebot', 'Bieten', 'class="rot"')}${knopf('zu', 'Auflegen')}</div>`); }
function gehDlg(t = '') { const { p, j, neu } = verh, f = E.forderung(st, p, j, neu); dlg(`Vertrag mit ${h(p.n)}`, `<p>Er möchte <b>${dm(f)}</b> im Monat${neu ? '' : `, bisher sind es ${dm(p.g)}`}. Längere Verträge machen ihn etwas günstiger.</p>${t ? `<p class="minus">${t}</p>` : ''}<div class="feld">Laufzeit<div class="kn">${[1, 2, 3, 4].map(i => knopf('jahre', i === 1 ? '1 Jahr' : i + ' Jahre', `data-i="${i}" aria-pressed="${j === i}"`)).join('')}</div></div><label class="feld">Monatsgehalt in DM<input id="geh" type="number" step="500" min="0" value="${f}"></label><div class="kn">${knopf('gehalt', 'Vorschlagen', 'class="rot"')}${knopf('zu', 'Abbrechen')}</div>`); }

// ---------- Aktionen ----------
const A = {
  geh: d => { zu(); zeige(d.z); },
  mehr: () => dlg('Wohin?', `<div class="mehr">${NAV.filter(x => ['training', 'stadion', 'finanzen', 'zeitung'].includes(x[0])).map(([k, n]) => knopf('geh', n, `data-z="${k}"`)).join('')}</div>${knopf('zu', 'Schließen')}`),
  platz: d => { // auf kleinen Schirmen gleich die Ersatzleute anbieten
    const id = +d.id; if (!schmal.matches || !id) return A.waehle(d);
    const i = st.elf.indexOf(id), s = E.slots(st.formation)[i], k = c().k, p = k.find(p => p.id === id), rest = k.filter(q => q !== p && E.fit(q)).sort((a, b) => st.elf.includes(a.id) - st.elf.includes(b.id) || E.wirk(b, s) - E.wirk(a, s));
    sel = null; dlg(`${h(p.n)} ersetzen`, `<p>Position: ${{ T: 'Tor', A: 'Abwehr', M: 'Mittelfeld', S: 'Sturm' }[s]}. Er selbst: Stärke ${Math.round(E.staerke(p))}, Frische ${Math.round(p.fr)}.</p>${rest.map(q => `<div class="zl ${st.elf.includes(q.id) ? 'elf' : ''}"><button class="haupt" data-a="ersetze" data-raus="${id}" data-id="${q.id}"><span class="pos ${q.p}">${q.p}</span><span>${h(q.n)}${q.nat === 'A' ? ' (A)' : ''}<small>${st.elf.includes(q.id) ? 'spielt schon, Plätze tauschen' : `K${Math.round(q.k)} T${Math.round(q.t)} F${Math.round(q.f)}`}</small></span><span class="st">${Math.round(E.staerke(q))}</span><span class="fr"><i class="${stufe(q.fr)}" style="width:${q.fr}%"></i></span></button></div>`).join('')}<div class="kn" style="margin-top:12px">${knopf('info', 'Spielerakte', `data-id="${id}"`)}${knopf('zu', 'Abbrechen')}</div>`); },
  ersetze: d => { sel = +d.raus; zu(); A.waehle(d); }, tab: d => { tab[d.g] = d.k; zeige(); }, zu,
  nliga: d => { neu.liga = +d.i; neu.verein = neu.liga === 1 ? 8 : 23; start(); }, nverein: d => { neu.verein = +d.i; start(); },
  nnamen: () => dlg('Vereine umbenennen', `<p>Tragen Sie ein, was Ihnen gefällt.</p>${[...D.liga1, ...D.liga2].map((d, i) => `<label class="feld">${d[0]}<input class="nn" id="nn${i}" maxlength="26" value="${h(neu.namen?.[i] || d[0])}"></label>`).join('')}${knopf('nnsave', 'Übernehmen', 'class="rot"')}`),
  nnsave: () => { neu.namen = [...document.querySelectorAll('.nn')].map((e, i) => e.value.trim() || [...D.liga1, ...D.liga2][i][0]); zu(); start(); },
  nlos: () => { st = E.neu({ name: ($('#nname').value.trim() || 'Trainer'), verein: neu.verein, namen: neu.namen }); tab = {}; sichere(); zeige('buero'); },
  weiter: () => { st = stand; tab = {}; zeige('buero'); },
  spiel: anpfiff,
  waehle: d => { const id = +d.id; if (!id) return; if (sel == null || sel === id) { sel = sel === id ? null : id; return zeige(); }
    const k = c().k, i = st.elf.indexOf(sel), j = st.elf.indexOf(id); if (i < 0 && j < 0) { sel = id; return zeige(); }
    const rein = i < 0 ? sel : j < 0 ? id : null; if (rein && !E.fit(k.find(p => p.id === rein))) { sel = null; zeige(); return toast('Der Spieler steht nicht zur Verfügung.'); }
    if (i >= 0 && j >= 0) [st.elf[i], st.elf[j]] = [st.elf[j], st.elf[i]]; else st.elf[i >= 0 ? i : j] = rein; sel = null; sichere(); zeige(); },
  form: d => { const k = c().k, alt = st.elf.map(id => k.find(p => p.id === id)).filter(p => p && E.fit(p)); st.formation = d.f; st.elf = E.autoElf(alt.length === 11 ? alt : k, d.f).map(p => p.id); E.bereinigeElf(st); sichere(); zeige(); },
  auto: () => { st.elf = E.autoElf(c().k, st.formation).map(p => p.id); sichere(); zeige(); },
  taktik: d => { const n = +d.n; if (live) { live.ich.tak = E.clamp(live.ich.tak + n, 0, 5); return bedien(); } st.taktik = E.clamp(st.taktik + n, 0, 5); sichere(); zeige(); },
  einsatz: d => { const n = +d.n; if (live) { live.ich.ein = E.clamp(live.ich.ein + n, 0, 4); return bedien(); } st.einsatz = E.clamp(st.einsatz + n, 0, 4); sichere(); zeige(); },
  lager: d => { const f = E.trainingslager(st, +d.i); if (f) return toast(f); sichere(); zeige(); toast('Die Mannschaft kommt gestärkt zurück.'); },
  rasen: () => { if (st.konto < 20000) return toast('Dafür reicht das Geld nicht.'); E.buche(st, 'Rasenpflege', -20000); st.stadion.rasen = Math.min(100, st.stadion.rasen + 35); sichere(); zeige(); },
  bau: d => { const f = E.baue(st, E.bauten(st)[+d.i]); if (f) return toast(f); sichere(); zeige(); },
  preis: d => { st.preis[d.k] = E.clamp(st.preis[d.k] + +d.n, 5, 90); sichere(); zeige(); },
  praemie: d => { st.praemie = E.clamp(st.praemie + d.n * 500, 0, 9000); sichere(); zeige(); }, jugend: d => { st.jugend = E.clamp(st.jugend + d.n * 5000, 0, 60000); sichere(); zeige(); },
  kredit: d => { const b = d.n > 0 ? 500000 : -Math.min(500000, st.kredit); st.kredit += b; st.konto += b; sichere(); zeige(); },
  sponsor: d => { st.sponsor = st.sponsoren[+d.i]; sichere(); zeige(); toast(`${st.sponsor.n} kommt aufs Trikot.`); },
  spverh: d => { const s = st.sponsoren[+d.i]; if (Math.random() < .55 - s.v * .3) { s.v++; s.fix = Math.round(s.fix * 1.08 / 10000) * 10000; toast('Der Sponsor legt etwas drauf.'); } else { s.v = 2; if (st.sponsoren.length > 1 && Math.random() < .5) { st.sponsoren = st.sponsoren.filter(x => x !== s); toast(`${s.n} ist beleidigt und zieht zurück.`); } else toast('Das ist das letzte Wort.'); } sichere(); zeige(); },
  spt: d => { tab.n = +d.n; zeige(); }, sptl: d => { tab.l = +d.l; zeige(); }, pokr: d => { tab.r = +d.n; zeige(); },
  info: d => akte(+d.id), elfer: d => { st.elfer = st.elfer === +d.id ? null : +d.id; sichere(); akte(+d.id); },
  liste1: d => { const p = c().k.find(p => p.id === +d.id); dlg(`${h(p.n)} verkaufen`, `<p>Marktwert: ${dm(E.wert(p))}. Je höher die Forderung, desto seltener klingelt das Telefon.${E.transferOffen(st) ? '' : ' Angebote kommen erst in der nächsten Saison.'}</p><label class="feld">Forderung in DM<input id="ford" type="number" step="10000" min="10000" value="${E.wert(p)}"></label><div class="kn">${knopf('liste2', 'Auf die Liste', `data-id="${p.id}" class="rot"`)}${knopf('zu', 'Abbrechen')}</div>`); },
  liste2: d => { const v = Math.max(10000, Math.round(+$('#ford').value) || 0); st.verkauf = st.verkauf.filter(x => x.id !== +d.id); st.verkauf.push({ id: +d.id, preis: v }); sichere(); zu(); zeige(); toast('Angebote kommen nach dem nächsten Ligaspieltag.'); },
  liste0: d => { st.verkauf = st.verkauf.filter(v => v.id !== +d.id); st.angebote = st.angebote.filter(v => v.id !== +d.id); sichere(); zu(); zeige(); },
  raus0: d => { const p = c().k.find(p => p.id === +d.id); dlg(`${h(p.n)} entlassen?`, `<p>Die Abfindung beträgt ${dm(p.g * 6 * p.v)}.</p><div class="kn">${knopf('raus1', 'Entlassen', `data-id="${p.id}" class="rot"`)}${knopf('zu', 'Behalten')}</div>`); },
  raus1: d => { const f = E.entlasse(st, +d.id); zu(); if (f) return toast(f); sichere(); zeige(); },
  verl: d => { verh = { p: c().k.find(p => p.id === +d.id), vh: (st.vvh = st.vvh || {})[d.id + '-' + st.saison + '-' + st.tag] ||= {}, neu: false, j: 3 }; if (verh.vh.v >= 3) return toast('Er redet diese Woche nicht mehr mit Ihnen.'); gehDlg(); },
  kauf: d => abloese(st.liste[+d.i]),
  scout: d => { const id = +d.id, p = st.vereine[+d.v].k.find(p => p.id === id), e = st.scout[id] ||= { id, von: +d.v, dm: Math.round(E.wert(p) * 2 / 10000) * 10000, v: 0 }; if (e.v >= 2) return toast('Dort hebt diese Saison keiner mehr für Sie ab.'); abloese(e); },
  gebot: () => { const g = Math.round(+$('#geb').value) || 0; if (g > st.konto) return ablDlg('So viel haben Sie nicht auf dem Konto.'); const r = E.biete(st, verh.e, g); sichere(); if (r === 'ja') return gehDlg(); if (r === 'nein') return ablDlg('Zu wenig! Ein letztes Angebot dürfen Sie noch machen.'); zu(); zeige(); toast('Aufgelegt. Der Transfer ist geplatzt.'); },
  jahre: d => { verh.j = +d.i; gehDlg(); },
  gehalt: () => { const g = Math.round(+$('#geh').value) || 0, r = E.gehalt(st, verh.p, verh.j, g, verh.neu, verh.vh); if (r === 'nein') return gehDlg('Er schüttelt den Kopf.');
    if (r === 'ja') { if (verh.neu) E.kaufe(st, verh.e, verh.j, g); else { verh.p.v = verh.j; verh.p.g = g; E.news(st, `${verh.p.n} verlängert um ${verh.j} ${verh.j === 1 ? 'Jahr' : 'Jahre'}.`, 'gut'); } } else if (verh.neu) { verh.e.v = 2; st.liste = st.liste.filter(x => x !== verh.e); }
    sichere(); zu(); zeige(); toast(r === 'ja' ? 'Unterschrieben!' : 'Er verlässt wütend das Büro.'); },
  annehmen: d => { const f = E.verkaufe(st, st.angebote[+d.i]); if (f) return toast(f); sichere(); zeige(); }, ablehnen: d => { st.angebote.splice(+d.i, 1); sichere(); zeige(); },
  neustart: () => dlg('Wirklich aufhören?', `<p>Ihr Spielstand wird gelöscht.</p><div class="kn">${knopf('neustart2', 'Ja, neu beginnen', 'class="rot"')}${knopf('zu', 'Weitermachen')}</div>`),
  neustart2: () => { loesche(); st = stand = null; zu(); start(); scrollTo(0, 0); },
  lpause: () => { if (live.pause) return weiter(); live.pause = true; bedien(); }, lseite: d => { live.seite = d.k; neben(); },
  ltempo: d => { live.tempo = +d.i; try { localStorage.setItem(KEY + 't', Math.min(2, live.tempo)); } catch { } if (live.pause) weiter(); else { bedien(); if (live.tempo === 3) { G.stopp(); } } },
  lwechsel: () => { live.pause = true; $('#lbed').innerHTML = wechselHtml(null); }, lzurueck: weiter,
  raus: d => { live.raus = +d.id; $('#lbed').innerHTML = wechselHtml(live.raus); },
  rein: d => { const m = live.m, s = live.ich, r = m.warte || live.raus, e = E.wechsle(m, s, r, s.bank.find(p => p.id === +d.id)); if (!e) return toast('Höchstens drei Ausländer dürfen auf dem Platz stehen.'); schreib(e); m.warte = null; weiter(); },
  ohne: () => { const x = live.ich.elf.find(x => x.p.id === live.m.warte); E.runter(live.ich, x.p); live.m.warte = null; weiter(); },
  fertig: () => { const sp = live.sp; live = null; G.stopp(); E.abschluss(st, sp); sichere(); zeige('zeitung'); }
};
const C = {
  plan: (d, v) => { st.plan[+d.i] = v; sichere(); }, einzel: (d, v) => { st.einzel = +v || null; sichere(); }, verein: (d, v) => { tab.v = +v; zeige(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset); });
document.addEventListener('change', e => { const d = e.target.dataset; if (d?.c) C[d.c](d, e.target.value); });
hochkant.addEventListener('change', () => { if (st && !live && !$('#dlg').open) zeige(); });
document.addEventListener('input', e => { if (e.target.id === 'nname') neu.name = e.target.value; });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('g[data-a]')) { e.preventDefault(); const b = e.target.closest('g[data-a]'); A[b.dataset.a](b.dataset); } });

let demo = 0;
function start() {
  $('#nav').hidden = $('#kopf').hidden = true; $('#main').innerHTML = S.start(); const cv = $('#demo'), id = ++demo; G.setze(cv);
  (async () => { const arten = ['flanke', 'freistoss', 'solo', 'distanz', 'elfmeter'], v = [...D.liga1, ...D.liga2][neu.verein], g = [...D.liga1, ...D.liga2][(neu.verein + 7) % 36]; for (let i = 0; id === demo && cv.isConnected && !st; i++) { await G.szene({ chance: arten[i % 5], aus: ['tor', 'gehalten', 'tor', 'latte'][i % 4] }, [v[2], v[3]], nah(v[2], g[2]) ? ['#58c0e0', '#17171a'] : [g[2], g[3]], 3200); await new Promise(r => setTimeout(r, 900)); if (G.ruhe()) break; } })();
}
try { stand = JSON.parse(localStorage.getItem(KEY)); if (stand?.ver !== 1) stand = null; } catch { }
start(); document.fonts?.load('20px "Jersey 10"').catch(() => { }); verbinde();
window.__spiel = { get st() { return st; }, get live() { return live; } };
}
