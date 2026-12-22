'use strict';
// Spiellogik ohne Oberfläche. Läuft auch in Node (siehe test/).
const E = (() => {
  const R = Math.random;
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const rf = (a, b) => a + R() * (b - a);
  const pick = a => a[Math.floor(R() * a.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const gauss = (m, s) => m + s * Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const POKAL = { 3: 0, 9: 1, 15: 2, 20: 3, 26: 4, 33: 5 };
  const RUNDEN = ['1. Hauptrunde', '2. Hauptrunde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];
  const ORD = { T: 0, A: 1, M: 2, S: 3 };

  // ---------- Spieler ----------
  const staerke = p => .35 * p.k + .45 * p.t + .2 * p.f;
  const koennen = p => .44 * p.k + .56 * p.t;
  const fit = p => !p.ve && !p.sp;
  function wert(p) {
    const s = koennen(p), alt = p.a <= 23 ? 1.25 : p.a <= 28 ? 1.1 : p.a <= 30 ? .85 : p.a <= 32 ? .5 : .22;
    const w = Math.pow(Math.max(s - 28, 2) / 42, 3) * 4.2e6 * alt * (p.v <= 1 ? .75 : 1);
    return Math.max(10000, Math.round(w / 10000) * 10000);
  }
  const gehaltFair = p => Math.max(2000, Math.round(Math.pow(Math.max(koennen(p) - 24, 3) / 46, 2) * 42) * 1000);
  function neuerSpieler(st, base, pos, alter, ausland) {
    const s = gauss(base, 4), p = {
      id: st.nid++, p: pos, a: alter || ri(18, 32), nat: ausland ? 'A' : 'D',
      n: ausland ? pick(DATEN.ausl) : pick(DATEN.vor) + ' ' + pick(DATEN.nach),
      k: clamp(gauss(s, 4.5), 20, 97), t: clamp(gauss(s, 4.5), 20, 97), f: ri(42, 66), fr: 88,
      tal: clamp(Math.round(gauss(0, 1.1)), -2, 2), v: ri(1, 4), g: 0, y: 0, sp: 0, ve: 0, tore: 0, ein: 0, ns: 0
    };
    p.g = gehaltFair(p);
    return p;
  }
  function neuerKader(st, base) {
    const k = [];
    for (const [pos, n] of [['T', 2], ['A', 6], ['M', 6], ['S', 4]])
      for (let i = 0; i < n; i++) k.push(neuerSpieler(st, base + (i < Math.ceil(n * .66) ? 1.2 : -2.5), pos, 0, k.filter(p => p.nat === 'A').length < 3 && R() < .16));
    return k;
  }
  const spielerVon = (st, id) => { for (const c of st.vereine) { const p = c.k && c.k.find(p => p.id === id); if (p) return [p, c]; } return [null, null]; };

  // ---------- Neues Spiel ----------
  function neu({ name, verein, namen }) {
    const st = { ver: 1, nid: 1, name, saison: 1993, tag: 1, pokalDran: false, vereine: [], news: [], chronik: [], punkte: 0, ende: null };
    [...DATEN.liga1, ...DATEN.liga2].forEach((d, i) => st.vereine.push({ id: i, n: namen?.[i] || d[0], kz: d[1], c1: d[2], c2: d[3], b: d[4], z: d[5], l: i < 18 ? 1 : 2 }));
    DATEN.amateure.forEach((n, i) => st.vereine.push({ id: 36 + i, n, kz: n.split(' ')[1].slice(0, 3).toUpperCase(), c1: pick(['#d3202a', '#2468c0', '#0f7a45', '#f2c714', '#f4f4f4']), c2: pick(['#16161a', '#f4f4f4']), b: ri(33, 41), z: 2, l: 3 }));
    st.vereine.forEach(c => { if (c.l < 3) c.k = neuerKader(st, c.b); });
    st.ich = verein;
    const c = st.vereine[verein];
    st.konto = DATEN.balance.startgeld * (c.l === 1 ? DATEN.balance.startfaktorLiga1 : 1);
    st.kredit = 0;
    const kap = Math.max(8000, Math.round(c.z * 1.25) * 1000);
    st.stadion = { steh: Math.round(kap * .7 / 1000) * 1000, sitz: Math.round(kap * .3 / 1000) * 1000, dach: 20, licht: 1, tafel: 0, komfort: 1, rasen: 80, bau: null };
    st.preis = { steh: 15, sitz: 25 };
    st.jugend = 10000; st.praemie = 1000; st.moral = 50; st.fans = 50; st.vorstand = 55; st.zuege = 20; st.standards = 20;
    st.plan = ['K', 'T', 'T', 'Z', 'R']; st.einzel = null; st.lager = 0; st.lagerTag = 0;
    st.formation = '4-4-2'; st.taktik = 3; st.einsatz = 2;
    st.liste = []; st.angebote = []; st.verkauf = [];
    st.elf = autoElf(c.k, st.formation).map(p => p.id); st.elfer = null;
    saisonStart(st);
    news(st, `Willkommen bei ${c.n}! Ihr Büro ist frisch gestrichen, der Kaffee ist dünn.`);
    return st;
  }
  const mein = st => st.vereine[st.ich];
  function news(st, t, art = '') { st.news.unshift({ t, art, tag: st.tag, s: st.saison }); st.news.length = Math.min(st.news.length, 30); }

  // ---------- Saison ----------
  function spielplan(ids) {
    const a = shuffle([...ids]), n = a.length, hin = [];
    for (let r = 0; r < n - 1; r++) {
      const tag = [];
      for (let i = 0; i < n / 2; i++) {
        const x = a[i], y = a[n - 1 - i];
        tag.push((i === 0 ? r % 2 : i % 2) ? [y, x, -1, -1] : [x, y, -1, -1]);
      }
      hin.push(tag);
      a.splice(1, 0, a.pop());
    }
    shuffle(hin);
    return [...hin, ...hin.map(t => t.map(([h, g]) => [g, h, -1, -1]))];
  }
  function saisonStart(st) {
    st.tag = 1; st.pokalDran = false; st.buch = {}; st.lager = 0; st.lagerTag = 0; st.sponsor = null; st.scout = {};
    st.fix = { 1: spielplan(st.vereine.filter(c => c.l === 1).map(c => c.id)), 2: spielplan(st.vereine.filter(c => c.l === 2).map(c => c.id)) };
    const profis = shuffle(st.vereine.filter(c => c.l < 3).map(c => c.id)), ama = shuffle(st.vereine.filter(c => c.l === 3).map(c => c.id));
    const r1 = ama.map(a => [a, profis.pop()]);
    while (profis.length) r1.push([profis.pop(), profis.pop()]);
    st.pokal = [shuffle(r1).map(([h, g]) => ({ h, g }))];
    const c = mein(st), staerkste = st.vereine.filter(x => x.l === c.l).sort((a, b) => teamwert(b) - teamwert(a)), rang = staerkste.indexOf(c) + 1;
    st.ziel = c.l === 1 ? (rang <= 2 ? ['Meister werden', 1] : rang <= 6 ? ['Unter die ersten Sechs', 6] : rang <= 12 ? ['Gesichertes Mittelfeld', 12] : ['Klassenerhalt', 15])
      : (rang <= 4 ? ['Aufstieg', 3] : rang <= 10 ? ['Einstelliger Tabellenplatz', 9] : ['Klassenerhalt', 15]);
    const basis = c.l === 1 ? 1800000 + c.z * 40000 : 620000 + c.z * 34000, f = (.8 + st.fans / 250);
    const namen = shuffle([...DATEN.sponsoren]);
    st.sponsoren = [[1, 4000, 0], [.68, 22000, 150000], [.42, 30000, 1100000]].map(([a, s, t], i) => ({
      n: namen[i], fix: Math.round(basis * a * f / 10000) * 10000, sieg: s * (c.l === 1 ? 2.5 : 1), titel: t * (c.l === 1 ? 2 : 1), v: 0 }));
    neueListe(st);
  }
  const teamwert = c => c.k ? avg(c.k.map(koennen).sort((a, b) => b - a).slice(0, 13)) : c.b;

  function tabelle(st, l, bis = 34, live) {
    const t = {};
    st.vereine.forEach(c => { if (c.l === l) t[c.id] = { id: c.id, sp: 0, s: 0, u: 0, n: 0, gt: 0, gg: 0, p: 0 }; });
    const add = (h, g, a, b) => {
      const x = t[h], y = t[g]; if (!x || !y) return;
      x.sp++; y.sp++; x.gt += a; x.gg += b; y.gt += b; y.gg += a;
      // Zwei-Punkte-Regel wie in den frühen 90ern
      if (a > b) { x.s++; y.n++; x.p += 2; } else if (a < b) { y.s++; x.n++; y.p += 2; } else { x.u++; y.u++; x.p++; y.p++; }
    };
    st.fix[l].slice(0, bis).forEach(tag => tag.forEach(([h, g, a, b]) => { if (a >= 0) add(h, g, a, b); }));
    if (live) live.forEach(m => add(m.h.c.id, m.g.c.id, m.h.tore, m.g.tore));
    return Object.values(t).sort((a, b) => b.p - a.p || (b.gt - b.gg) - (a.gt - a.gg) || b.gt - a.gt || a.id - b.id);
  }
  const platz = (st, id = st.ich) => tabelle(st, st.vereine[id].l).findIndex(r => r.id === id) + 1;
  function formkurve(st, id) {
    const l = st.vereine[id].l, r = [];
    st.fix[l].forEach(t => t.forEach(([h, g, a, b]) => { if (a >= 0 && (h === id || g === id)) { const d = h === id ? a - b : b - a; r.push(d > 0 ? 'S' : d < 0 ? 'N' : 'U'); } }));
    return r.slice(-5);
  }
  // Nächstes eigenes Spiel (oder null, wenn im Pokal ausgeschieden)
  function naechstes(st) {
    if (st.pokalDran) {
      const r = POKAL[st.tag], m = st.pokal[r]?.find(m => m.h === st.ich || m.g === st.ich);
      return m ? { h: m.h, g: m.g, pokal: r } : null;
    }
    const m = st.fix[mein(st).l][st.tag - 1]?.find(m => m[0] === st.ich || m[1] === st.ich);
    return m ? { h: m[0], g: m[1] } : null;
  }

  // ---------- Aufstellung ----------
  const slots = f => { const [a, m, s] = DATEN.formationen[f]; return ['T', ...Array(a).fill('A'), ...Array(m).fill('M'), ...Array(s).fill('S')]; };
  const eignung = (p, slot) => p.p === slot ? 1 : (p.p === 'T' || slot === 'T') ? .35 : Math.abs(ORD[p.p] - ORD[slot]) === 1 ? .88 : .76;
  const wirk = (p, slot) => staerke(p) * eignung(p, slot) * (.78 + .22 * Math.min(1, p.fr / 85));
  function autoElf(kader, f) {
    const frei = kader.filter(fit), elf = [];
    let ausl = 0;
    for (const s of slots(f)) {
      const k = frei.filter(p => p.nat === 'D' || ausl < 3).sort((a, b) => wirk(b, s) - wirk(a, s))[0] || frei[0];
      if (!k) break;
      if (k.nat === 'A') ausl++;
      frei.splice(frei.indexOf(k), 1); elf.push(k);
    }
    return elf;
  }
  function pruefeElf(st) {
    const k = mein(st).k, elf = st.elf.map(id => k.find(p => p.id === id));
    if (elf.length < 11 || elf.some(p => !p)) return 'Die Elf ist nicht vollständig.';
    const x = elf.find(p => !fit(p)); if (x) return `${x.n} ist ${x.ve ? 'verletzt' : 'gesperrt'}.`;
    if (elf[0].p !== 'T') return 'Im Tor steht kein Torwart.';
    if (elf.filter(p => p.nat === 'A').length > 3) return 'Höchstens drei Ausländer dürfen spielen.';
    return null;
  }
  function linien(elf) { // elf: [{p, slot}]
    const m = { T: [], A: [], M: [], S: [] };
    elf.forEach(x => m[x.slot].push(wirk(x.p, x.slot)));
    const d = avg(m.A) * Math.pow(m.A.length / 4, .45) || 12;
    return { t: avg(m.T) || 12, a: d, m: avg(m.M) * Math.pow(m.M.length / 4, .45) || 12, s: (avg(m.S) || 14) * Math.pow(Math.max(m.S.length, .5) / 2, .35) };
  }

  // ---------- Partie ----------
  function seite(st, id, ichSeite) {
    const c = st.vereine[id], kader = c.k || neuerKader(st, c.b);
    let elf, f;
    if (ichSeite) { f = st.formation; const s = slots(f); elf = st.elf.map((pid, i) => ({ p: kader.find(p => p.id === pid), slot: s[i] })); }
    else { f = pick(['4-4-2', '4-4-2', '3-5-2', '4-3-3', '5-3-2']); const s = slots(f); elf = autoElf(kader, f).map((p, i) => ({ p, slot: s[i] })); }
    const drin = new Set(elf.map(x => x.p.id));
    return { c, ich: ichSeite, elf, bank: kader.filter(p => !drin.has(p.id) && fit(p)).sort((a, b) => ORD[a.p] - ORD[b.p] || staerke(b) - staerke(a)), wechsel: 2,
      tak: ichSeite ? st.taktik : ri(2, 3), ein: ichSeite ? st.einsatz : pick([1, 2, 2, 2, 3]), tore: 0, gelb: {}, note: {}, dabei: new Set(drin), chancen: 0,
      f: ichSeite ? (.97 + st.moral / 1666) * (1 + st.praemie / 400000) * DATEN.balance.leistung : 1,
      zug: ichSeite ? .97 + st.zuege / 1000 : 1, std: ichSeite ? .9 + st.standards / 250 : 1 };
  }
  function partie(st, hid, gid, opt = {}) {
    const m = { h: seite(st, hid, hid === st.ich), g: seite(st, gid, gid === st.ich), min: 0, dauer: 90, pokal: opt.pokal != null, log: [], ende: false, heim: opt.heim || 1.05 };
    m.rasen = hid === st.ich ? st.stadion.rasen : 75;
    return m;
  }
  const log = (m, art, s, text, x = {}) => { const e = { min: m.min, art, s: s && (s === m.h ? 'h' : 'g'), text, ...x }; m.log.push(e); return e; };
  const note = (s, p, d) => s.note[p.id] = (s.note[p.id] || 0) + d;
  const txt = (l, s, v, t) => pick(l).replace('{s}', s?.n.split(' ').pop()).replace('{v}', v?.n.split(' ').pop()).replace('{t}', t?.n.split(' ').pop());

  function wechsle(m, s, rausId, rein) {
    const x = s.elf.find(x => x.p.id === rausId), i = s.bank.findIndex(p => p.id === rein.id);
    if (!x || i < 0 || s.wechsel < 1) return null;
    if (rein.nat === 'A' && x.p.nat !== 'A' && s.elf.filter(y => y.p.nat === 'A').length >= 3) return null;
    const alt = x.p; x.p = rein; s.bank.splice(i, 1); s.wechsel--; s.dabei.add(rein.id);
    return log(m, 'wechsel', s, `Wechsel: ${rein.n} kommt für ${alt.n}.`);
  }
  function ersatz(m, s, p) { // verletzter Spieler muss runter
    const x = s.elf.find(x => x.p.id === p.id); if (!x) return;
    const kand = s.bank.filter(b => b.nat === 'D' || x.p.nat === 'A' || s.elf.filter(y => y.p.nat === 'A').length < 3).sort((a, b) => wirk(b, x.slot) - wirk(a, x.slot))[0];
    if (!kand || !wechsle(m, s, p.id, kand)) runter(s, p);
  }
  function runter(s, p) {
    const x = s.elf.find(x => x.p.id === p.id); if (!x) return;
    s.elf.splice(s.elf.indexOf(x), 1);
    if (x.slot === 'T' && s.elf.length) (s.elf.find(y => y.slot === 'M') || s.elf[0]).slot = 'T';
  }
  function chance(m, s, o, ls, lo) {
    s.chancen++;
    const art = (() => { let r = R(); for (const [a, w] of [['solo', .3], ['flanke', .35], ['distanz', .19], ['freistoss', .12], ['elfmeter', .04]]) { if ((r -= w) < 0) return a; } return 'solo'; })();
    const feld = s.elf.filter(x => x.slot !== 'T'), gew = x => (x.slot === 'S' ? 5 : x.slot === 'M' ? 2.2 : .7) * Math.pow(staerke(x.p) / 55, 2);
    let r = R() * feld.reduce((a, x) => a + gew(x), 0), sch = feld[0]?.p;
    for (const x of feld) if ((r -= gew(x)) <= 0) { sch = x.p; break; }
    if (!sch) return null;
    if (art === 'elfmeter' || art === 'freistoss') { const best = [...feld].sort((a, b) => b.p.t - a.p.t)[0].p; sch = (s.ich && s.elfer && feld.find(x => x.p.id === s.elfer)?.p) || best; }
    const vor = pick(feld.filter(x => x.p !== sch))?.p || sch, tw = o.elf.find(x => x.slot === 'T')?.p || o.elf[0].p;
    const basis = { solo: .37, flanke: .29, distanz: .17, freistoss: .19, elfmeter: .77 }[art];
    const q = Math.pow(ls.s / (.6 * lo.t + .4 * lo.a), art === 'elfmeter' ? .2 : 1.3) * (art === 'elfmeter' || art === 'freistoss' ? s.std : 1);
    const tor = R() < clamp(basis * q, .03, .93);
    if (tor) {
      s.tore++; note(s, sch, -.9); note(s, vor, -.4); note(o, tw, .25); o.elf.forEach(x => { if (x.slot === 'A') note(o, x.p, .15); });
      s.schuetzen = [...(s.schuetzen || []), { id: sch.id, n: sch.n, min: m.min, e: art === 'elfmeter' }];
      return log(m, 'tor', s, txt(DATEN.tor[art], sch, vor, tw), { chance: art, aus: 'tor', stand: `${m.h.tore}:${m.g.tore}` });
    }
    const aus = pick(['gehalten', 'gehalten', 'gehalten', 'vorbei', 'vorbei', 'vorbei', 'latte']);
    if (aus === 'gehalten') note(o, tw, -.3); else note(s, sch, .12);
    return log(m, 'chance', s, (art === 'elfmeter' ? 'Elfmeter! ' : '') + txt(DATEN.fehl[aus], sch, vor, tw), { chance: art, aus });
  }
  // Eine Spielminute. Liefert die Ereignisse dieser Minute.
  function minute(m) {
    if (m.ende) return [];
    m.min++;
    const n0 = m.log.length, k = s => {
      const l = linien(s.elf), e = s.f * (1 + (s.ein - 2) * .022) * Math.pow(s.elf.length / 11, .5) * (s === m.h ? m.heim : 1), t = s.tak - 2.5;
      return { t: l.t, a: l.a * e * (1 - t * .045), m: l.m * e * s.zug, s: l.s * e * (1 + t * .045), off: 1 + t * .05 };
    };
    for (const s of [m.h, m.g]) if (!s.ich && m.min === 70) { const d = s.tore - (s === m.h ? m.g : m.h).tore; s.tak = d < 0 ? 4 : d > 1 ? 1 : s.tak; }
    const kh = k(m.h), kg = k(m.g), anteil = Math.pow(kh.m, 2.2) / (Math.pow(kh.m, 2.2) + Math.pow(kg.m, 2.2));
    m.ballbesitz = Math.round(100 * clamp(.5 + (anteil - .5) * .8, .25, .75));
    const tempo = .106 * (kh.off + kg.off) / 2, spaet = m.min > 75 ? 1.15 : 1;
    if (R() < tempo * spaet) {
      const ph = anteil * Math.pow(kh.s / kg.a, 1.2), pg = (1 - anteil) * Math.pow(kg.s / kh.a, 1.2);
      R() < ph / (ph + pg) ? chance(m, m.h, m.g, kh, kg) : chance(m, m.g, m.h, kg, kh);
    }
    for (const s of [m.h, m.g]) {
      const o = s === m.h ? m.g : m.h;
      if (R() < .017 * [.35, .65, 1, 1.75, 3][s.ein] && s.elf.length > 7) {
        const x = pick(s.elf.filter(x => x.slot !== 'T')); if (!x) continue;
        if (s.gelb[x.p.id] || R() < .01 + (s.ein === 4 ? .05 : 0)) {
          const gr = !!s.gelb[x.p.id]; s.gelb[x.p.id] = gr ? 2 : 3; runter(s, x.p); note(s, x.p, 1.3);
          log(m, 'rot', s, gr ? `Gelb-Rot für ${x.p.n}!` : `Rote Karte für ${x.p.n}!`, { id: x.p.id });
        } else { s.gelb[x.p.id] = 1; note(s, x.p, .25); log(m, 'gelb', s, `Gelb für ${x.p.n}.`, { id: x.p.id }); }
      }
      if (R() < .0011 * [.7, .85, 1, 1.4, 2][o.ein] * (1.6 - m.rasen / 130)) {
        const x = pick(s.elf); (s.verletzt = s.verletzt || {})[x.p.id] = Math.max(1, Math.round(Math.abs(gauss(0, 3.4))));
        log(m, 'verletzt', s, `${x.p.n} bleibt verletzt liegen.`, { id: x.p.id });
        if (!s.ich || m.auto) ersatz(m, s, x.p); else m.warte = x.p.id;
      }
    }
    if (m.min === 45) log(m, 'info', null, 'Halbzeit.');
    if (m.min >= m.dauer) {
      if (m.pokal && m.h.tore === m.g.tore && m.dauer === 90) { m.dauer = 120; log(m, 'info', null, 'Es geht in die Verlängerung!'); }
      else { if (m.pokal && m.h.tore === m.g.tore) elfer(m); m.ende = true; log(m, 'info', null, 'Schlusspfiff!'); }
    }
    return m.log.slice(n0);
  }
  function elfer(m) {
    const s = [0, 0], sch = [m.h, m.g].map(x => [...x.elf].sort((a, b) => b.p.t - a.p.t));
    log(m, 'info', null, 'Elfmeterschießen!');
    const t = i => { if (R() < .62 + (sch[i][0].p.t) / 550) s[i]++; };
    for (let r = 0; r < 5; r++) { t(0); t(1); if (Math.abs(s[0] - s[1]) > 4 - r) break; }
    while (s[0] === s[1]) { t(0); t(1); }
    m.elf = s; log(m, 'info', null, `${(s[0] > s[1] ? m.h : m.g).c.n} gewinnt ${s[0]}:${s[1]} im Elfmeterschießen.`);
  }
  const sieger = m => m.h.tore !== m.g.tore ? (m.h.tore > m.g.tore ? m.h : m.g) : m.elf ? (m.elf[0] > m.elf[1] ? m.h : m.g) : null;

  // ---------- Spieltag ----------
  function zuschauer(st, gegner, pokal) {
    const c = mein(st), g = st.vereine[gegner], s = st.stadion, pl = st.tag > 3 ? platz(st) : 9;
    const w = pick([['Sonne', 1.08], ['Bewölkt', 1], ['Bewölkt', 1], ['Regen', .85 + s.dach / 700], ['Schneeregen', .74 + s.dach / 600]]);
    let n = c.z * 1000 * (1.38 - pl * .038) * (.7 + g.z / 60 + (g.l === 1 ? .08 : 0)) * (.7 + st.fans / 165) * w[1] * (1 + s.komfort * .02 + s.tafel * .02 + (s.licht - 1) * .02) * rf(.93, 1.07) * (pokal != null ? .75 + pokal * .13 : 1) * (c.l === 1 ? 1.08 : 1);
    if (g.l === 3) n *= .55;
    const el = (p, ref) => Math.exp(-1.15 * (p / ref - 1)), f = c.l === 1 ? 1.12 : 1;
    let steh = Math.min(s.steh, n * .56 * el(st.preis.steh, 15 * f)), sitz = Math.min(s.sitz, n * .44 * el(st.preis.sitz, 25 * f));
    if (s.bau?.t === 'steh' || s.bau?.t === 'sitz') { steh *= .94; sitz *= .94; }
    steh = Math.round(steh); sitz = Math.round(sitz);
    return { steh, sitz, ges: steh + sitz, wetter: w[0], geld: Math.round((steh * st.preis.steh + sitz * st.preis.sitz) * .85) };
  }
  function spieltag(st) {
    const eig = naechstes(st), liste = [], r = POKAL[st.tag];
    const zu = eig && eig.h === st.ich ? zuschauer(st, eig.g, eig.pokal) : null;
    const mk = (h, g, extra) => {
      const heimIch = h === st.ich, voll = heimIch ? zu.ges / (st.stadion.steh + st.stadion.sitz) : .6;
      return partie(st, h, g, { ...extra, heim: extra?.neutral ? 1 : 1.025 + voll * .045 });
    };
    if (st.pokalDran) st.pokal[r].forEach(m => liste.push(mk(m.h, m.g, { pokal: r, neutral: r === 5 })));
    else for (const l of [1, 2]) st.fix[l][st.tag - 1].forEach(m => liste.push(Object.assign(mk(m[0], m[1]), { liga: l })));
    const ich = liste.find(m => m.h.ich || m.g.ich) || null;
    if (ich) { const s = ich.h.ich ? ich.h : ich.g; s.elfer = st.elfer; ich.zu = zu || { ges: Math.round(st.vereine[ich.h.c.id].z * rf(850, 1200)), wetter: 'Bewölkt' }; }
    return { liste, ich, pokal: st.pokalDran ? r : null };
  }
  const buche = (st, was, dm) => { dm = Math.round(dm); st.konto += dm; st.buch[was] = (st.buch[was] || 0) + dm; };

  function abschluss(st, sp) { // nach Abpfiff aller Spiele
    const c = mein(st), m = sp.ich, bericht = { pokal: sp.pokal };
    sp.liste.forEach(x => { if (!x.ende) { x.auto = true; while (!x.ende) minute(x); } });
    // Ergebnisse eintragen
    if (sp.pokal != null) {
      const r = sp.pokal, weiter = [];
      sp.liste.forEach((x, i) => { const w = sieger(x).c.id; Object.assign(st.pokal[r][i], { a: x.h.tore, b: x.g.tore, w, e: x.elf || 0, v: x.dauer > 90 ? 1 : 0 }); weiter.push(w); });
      if (weiter.length > 1) { shuffle(weiter); const n = []; while (weiter.length) { const [a, b] = [weiter.pop(), weiter.pop()]; n.push(st.vereine[b].l === 3 && st.vereine[a].l < 3 ? { h: b, g: a } : { h: a, g: b }); } st.pokal.push(n); }
      else st.pokalsieger = weiter[0];
    } else for (const l of [1, 2]) st.fix[l][st.tag - 1].forEach((f, i) => { const x = sp.liste.filter(y => y.liga === l)[i]; f[2] = x.h.tore; f[3] = x.g.tore; });
    // Tore der anderen Spieler
    if (sp.pokal == null) sp.liste.forEach(x => [x.h, x.g].forEach(s => (s.schuetzen || []).forEach(t => { const p = s.c.k?.find(p => p.id === t.id); if (p) p.tore++; })));
    // Sperren und Verletzungen aus früheren Spielen abbauen
    if (sp.pokal == null) c.k.forEach(p => { if (p.sp) p.sp--; if (p.ve) p.ve--; });
    if (m) {
      const s = m.h.ich ? m.h : m.g, o = m.h.ich ? m.g : m.h, w = sieger(m), erg = w === s ? 1 : w === o ? -1 : 0, d = s.tore - o.tore;
      bericht.erg = erg; bericht.noten = [];
      for (const id of s.dabei) {
        const p = c.k.find(p => p.id === id); if (!p) continue;
        const nt = clamp(Math.round((3.5 - erg * .45 - d * .08 + (s.note[id] || 0) + (s.tore === 0 ? .1 : 0) + gauss(0, .45) - (staerke(p) - teamwert(o.c)) * .02) * 2) / 2, 1, 6);
        bericht.noten.push([p.id, p.n, p.p, nt, (s.schuetzen || []).filter(t => t.id === id).length, s.gelb[id] || 0]);
        p.ein++; p.ns += nt;
        p.f = clamp(p.f + (3.4 - nt) * 2.4 + erg, 5, 99);
        p.fr = clamp(p.fr - (12.5 + s.ein * 1.4) * (p.a > 30 ? 1.12 : 1) * (1.25 - p.k / 260), 20, 100);
        if (sp.pokal == null) {
          if (s.gelb[id] === 1 && ++p.y % 4 === 0) { p.sp = 1; news(st, `${p.n} sieht die ${p.y}. Gelbe Karte und fehlt im nächsten Spiel.`, 'rot'); }
          if (s.gelb[id] === 2) p.sp = 1; if (s.gelb[id] === 3) p.sp = ri(2, 4);
        }
        if (s.verletzt?.[id]) { p.ve = s.verletzt[id]; news(st, `${p.n} fällt ${p.ve === 1 ? 'eine Woche' : p.ve + ' Wochen'} aus.`, 'rot'); }
      }
      c.k.forEach(p => { if (!s.dabei.has(p.id)) p.f = clamp(p.f - 1, 5, 99); });
      st.moral = clamp(st.moral + (erg > 0 ? 6 : erg < 0 ? -6 : 0) + (sp.pokal != null && erg < 0 ? -2 : 0), 0, 100);
      st.fans = clamp(st.fans + (erg > 0 ? 1.6 : erg < 0 ? -1.7 : .1) + (d >= 3 ? 1 : d <= -3 ? -1.2 : 0), 0, 100);
      const kl = clamp((teamwert(o.c) - teamwert(c)) / 10, -1, 1);
      st.vorstand = clamp(st.vorstand + (erg > 0 ? 2.4 + kl : erg < 0 ? -2.6 + kl : kl), 0, 100);
      st.punkte += erg > 0 ? 3 : erg === 0 ? 1 : 0;
      if (erg > 0) { buche(st, 'Siegprämien', -st.praemie * s.dabei.size); if (st.sponsor) buche(st, 'Trikotsponsor', st.sponsor.sieg); }
      if (m.zu.geld != null) { buche(st, 'Eintrittsgelder', sp.pokal != null ? m.zu.geld * .6 : m.zu.geld); buche(st, 'Bandenwerbung', m.zu.ges * 1.6 * (1 + st.stadion.tafel * .15)); st.stadion.rasen = clamp(st.stadion.rasen - ri(3, 7), 0, 100); }
      if (sp.pokal != null) buche(st, 'Pokalprämien', [40000, 90000, 200000, 400000, 800000, 1500000][sp.pokal] * (erg > 0 ? 1 : .5));
      bericht.titel = schlagzeile(st, s, o, erg, d, sp.pokal);
      bericht.m = { h: m.h.c.id, g: m.g.c.id, a: m.h.tore, b: m.g.tore, e: m.elf, zu: m.zu, sh: m.h.schuetzen || [], sg: m.g.schuetzen || [], bb: m.ballbesitz, ch: m.h.chancen, cg: m.g.chancen, log: m.log.filter(e => e.art !== 'info').map(e => [e.min, e.art, e.s, e.text]) };
    }
    st.angebote = [];
    if (sp.pokal != null) { st.pokalDran = false; c.k.forEach(p => p.fr = clamp(p.fr + 5, 20, 100)); if (sp.pokal === 5) news(st, `${st.vereine[st.pokalsieger].n} gewinnt den Pokal!`, 'gut'); }
    else woche(st);
    bericht.saison = st.saison; bericht.tag = st.tag; st.bericht = bericht;
    if (sp.pokal == null) {
      if (st.tag >= 34) st.saisonEnde = true;
      else { st.tag++; st.pokalDran = POKAL[st.tag] != null; if ([6, 12, 18].includes(st.tag)) neueListe(st); }
    }
    if (!st.pokalDran || naechstes(st)) bereinigeElf(st);
    pruefeJob(st);
    return bericht;
  }
  function schlagzeile(st, s, o, erg, d, pokal) {
    const g = o.c.n, w = s.c.n, held = s.schuetzen?.length ? pick(s.schuetzen).n.split(' ').pop() : 'Niemand';
    if (pokal === 5 && erg > 0) return `Pokalsieger! ${w} im Freudentaumel`;
    if (pokal != null) return erg > 0 ? pick([`${w} stürmt in die nächste Runde`, `Pokalfieber! ${g} ist raus`]) : pick([`Aus der Traum vom Pokal`, `${g} wirft ${w} aus dem Pokal`]);
    if (d >= 3) return pick([`${d} Tore Vorsprung: ${w} im Rausch`, `Gala! ${g} geht baden`, `${held} zerlegt ${g}`]);
    if (d > 0) return pick([`${held} lässt ${w} jubeln`, `Zwei Punkte sind im Sack`, `${g} beißt sich die Zähne aus`, `Arbeitssieg, aber wen juckt das?`]);
    if (d === 0) return s.tore === 0 ? pick(['Null Tore, null Bock?', `${s.elf.length + o.elf.length} Mann und kein Tor`]) : pick(['Punkteteilung: Keiner ist so recht froh', `${w} und ${g} trennen sich friedlich`]);
    if (d <= -3) return pick([`Debakel! ${w} fällt auseinander`, `Trainer ratlos: ${-d} Tore Rückstand`, `Fans fordern Eintritt zurück`]);
    return pick([`${g} klaut die Punkte`, `Wieder nichts: ${w} geht leer aus`, `Trainer schimpft auf den Rasen`]);
  }
  function woche(st) {
    const c = mein(st), pl = st.plan, z = x => pl.filter(p => p === x).length;
    buche(st, 'Gehälter', -c.k.reduce((a, p) => a + p.g, 0) * 12 / 34);
    buche(st, 'Jugendarbeit', -st.jugend);
    buche(st, 'Stadionunterhalt', -(st.stadion.steh * .25 + st.stadion.sitz * .5 + st.stadion.licht * 1500 + st.stadion.tafel * 1500));
    buche(st, 'Fernsehgelder', (c.l === 1 ? 3700000 : 1500000) / 34);
    if (st.sponsor) buche(st, 'Trikotsponsor', st.sponsor.fix / 34);
    if (st.kredit) buche(st, 'Zinsen', -st.kredit * .11 / 34);
    if (st.konto < 0) buche(st, 'Zinsen', st.konto * .16 / 34);
    // Training
    const last = z('K') * 3.2 + z('T') * 1.8 + z('Z') * .8 + z('S') * .8;
    c.k.forEach(p => {
      const jung = p.a <= 21 ? 1.7 : p.a <= 25 ? 1.2 : p.a <= 29 ? .8 : .45, tal = 1 + p.tal * .22;
      if (!p.ve) {
        p.k = clamp(p.k - .3 - (p.a > 31 ? .14 : 0) + z('K') * .3 * Math.max(.2, 1.35 - p.k / 100), 15, 99);
        p.t = clamp(p.t - (p.a > 32 ? .1 : .03) + z('T') * .075 * jung * tal * Math.max(.2, 1.7 - p.t / 72), 15, 99);
      } else p.k = clamp(p.k - .6, 15, 99);
      p.fr = clamp(p.fr + 2 + (100 - p.fr) * .4 - last + z('R') * 5.5, 20, 100);
      p.f = clamp(p.f + (54 - p.f) * .09 + z('R') * .4 + gauss(0, 1.8) + (p.fr < 55 ? -2 : 0) + (p.id === st.einzel ? 4 : 0), 5, 99);
    });
    st.zuege = clamp(st.zuege - 3.5 + z('Z') * 5, 0, 100); st.standards = clamp(st.standards - 3 + z('S') * 6, 0, 100);
    st.moral += (50 - st.moral) * .06;
    st.fans = clamp(st.fans + (15 - st.preis.steh) * .035 + (25 - st.preis.sitz) * .02 + (50 - st.fans) * .012, 0, 100);
    const pz = platz(st), abst = st.ziel[1] - pz;
    if (st.tag > 5) st.vorstand = clamp(st.vorstand + clamp(abst * .2, -.9, 1) + (50 - st.vorstand) * .02, 0, 100);
    if (st.konto < -1000000) st.vorstand = clamp(st.vorstand - 1.5, 0, 100);
    // KI-Spieler schwanken leicht
    st.vereine.forEach(v => { if (v.k && v !== c) v.k.forEach(p => { p.f = clamp(p.f + (54 - p.f) * .1 + gauss(0, 3), 20, 90); }); });
    // Bau
    const b = st.stadion.bau;
    if (b && --b.w <= 0) { st.stadion[b.t] += b.n; if (b.t === 'dach') st.stadion.dach = Math.min(100, st.stadion.dach); st.stadion.bau = null; news(st, `Bauarbeiten abgeschlossen: ${b.name}.`, 'gut'); st.vorstand = clamp(st.vorstand + 1.5, 0, 100); }
    st.stadion.rasen = clamp(st.stadion.rasen + 1, 0, 100);
    // Verkaufsangebote
    st.verkauf = st.verkauf.filter(v => c.k.some(p => p.id === v.id));
    if (transferOffen(st)) st.verkauf.forEach(v => {
      const p = c.k.find(p => p.id === v.id), w = wert(p);
      if (R() < clamp(.75 * Math.pow(w / v.preis, 2.2), .02, .9)) {
        const kaeufer = pick(st.vereine.filter(x => x.l < 3 && x !== c));
        st.angebote.push({ id: p.id, von: kaeufer.id, dm: Math.round(Math.min(v.preis, w * rf(.85, 1.2)) / 10000) * 10000 || 10000 });
      }
    });
    if (st.angebote.length) news(st, `Es liegen ${st.angebote.length === 1 ? 'ein Angebot' : st.angebote.length + ' Angebote'} für Ihre Spieler vor.`, 'gut');
    // Zufallsereignis
    if (R() < .3) {
      const [t, art, n] = pick(DATEN.ereignisse), p = pick(c.k);
      if (art === 'form') p.f = clamp(p.f + n, 5, 99); if (art === 'geld') buche(st, 'Sonstiges', n);
      if (art === 'moral') st.moral = clamp(st.moral + n, 0, 100); if (art === 'fans') st.fans = clamp(st.fans + n, 0, 100);
      if (art === 'rasen') st.stadion.rasen = clamp(st.stadion.rasen + n, 0, 100);
      news(st, t.replace('{s}', p.n), n > 0 ? 'gut' : 'rot');
    }
    if (st.konto < 0) news(st, 'Das Konto ist überzogen. Die Bank ruft täglich an.', 'rot');
    if (st.tag === 28) { const w = c.k.filter(p => p.v <= 1); if (w.length) news(st, `${w.length} Verträge laufen am Saisonende aus. Bitte verlängern!`, 'rot'); }
  }
  const schuldGrenze = st => mein(st).l === 1 ? -4000000 : -2500000;
  function pruefeJob(st) {
    if (st.konto < schuldGrenze(st)) st.ende = 'Der Verein ist pleite. Der Gerichtsvollzieher hat auch Ihren Bürostuhl mitgenommen.';
    else if (st.vorstand < 8 && st.tag > 8) st.ende = 'Der Vorstand hat Sie entlassen. „Wir gehen in Freundschaft auseinander.“';
  }
  function bereinigeElf(st) { // fehlende oder ausgefallene Spieler ersetzen
    const k = mein(st).k, s = slots(st.formation), drin = new Set();
    st.elf = s.map((_, i) => { const p = k.find(p => p.id === st.elf[i]); if (p && fit(p) && !drin.has(p.id)) { drin.add(p.id); return p.id; } return null; });
    st.elf.forEach((id, i) => {
      if (id != null) return;
      const ausl = st.elf.filter(x => x != null && k.find(p => p.id === x).nat === 'A').length;
      const frei = k.filter(p => fit(p) && !drin.has(p.id)), b = frei.filter(p => p.nat === 'D' || ausl < 3).sort((a, b) => wirk(b, s[i]) - wirk(a, s[i]))[0] || frei[0];
      if (b) { st.elf[i] = b.id; drin.add(b.id); }
    });
    if (st.elf.some(x => x == null)) { // Notlösung: Amateure auffüllen
      while (k.filter(fit).length < 11) k.push(Object.assign(neuerSpieler(st, 34, k.some(p => p.p === 'T' && fit(p)) ? pick(['A', 'M', 'S']) : 'T', 19), { v: 1, g: 2000 }));
      st.elf = autoElf(k, st.formation).map(p => p.id); news(st, 'Zu wenig Spieler! Amateure rücken in den Kader auf.', 'rot');
    } else if (k.find(p => p.id === st.elf[0]).p !== 'T' && !k.some(p => p.p === 'T' && fit(p))) {
      const t = Object.assign(neuerSpieler(st, 36, 'T', 19), { v: 1, g: 2000 }); k.push(t); st.elf[0] = t.id; news(st, `Kein Torwart fit! Amateur ${t.n} muss ran.`, 'rot');
    }
  }

  // ---------- Transfers ----------
  const transferOffen = st => st.tag <= 17 && !st.saisonEnde;
  function neueListe(st) {
    st.liste = [];
    const c = mein(st), tw = teamwert(c), andere = st.vereine.filter(x => x.l < 3 && x !== c).flatMap(x => x.k.map(p => [p, x])).filter(([p]) => koennen(p) > tw - 9 && koennen(p) < tw + 13);
    shuffle(andere).slice(0, 10).forEach(([p, x]) => st.liste.push({ id: p.id, von: x.id, dm: Math.round(wert(p) * rf(.95, 1.35) / 10000) * 10000 || 10000, v: 0 }));
    for (let i = 0; i < 4; i++) { const p = neuerSpieler(st, tw + rf(-3, 9), pick(['T', 'A', 'M', 'M', 'S', 'S']), ri(20, 30), true); st.liste.push({ id: p.id, sp: p, von: null, dm: Math.round(wert(p) * rf(.8, 1.3) / 10000) * 10000 || 10000, v: 0 }); }
  }
  const markt = (st, e) => e.sp || spielerVon(st, e.id)[0];
  // Ablöse verhandeln: 'ja' | 'nein' | 'weg'
  function biete(st, e, dm) {
    const min = e.min || (e.min = e.dm * rf(.82, .97));
    if (dm >= min) { e.ok = dm; return 'ja'; }
    e.v++; if (dm < e.dm * .55) e.v++;
    if (e.v >= 2) { st.liste = st.liste.filter(x => x !== e); return 'weg'; }
    return 'nein';
  }
  function forderung(st, p, jahre, neuerVerein) {
    const c = mein(st), g = gehaltFair(p) * (neuerVerein ? 1.12 : 1.03) * (1.06 - jahre * .02) * (c.l === 2 && koennen(p) > 62 ? 1.2 : 1);
    return Math.max(2000, Math.round(g / 500) * 500);
  }
  // Gehalt verhandeln, vh = {v, min} merkt sich den Stand
  function gehalt(st, p, jahre, g, neuerVerein, vh) {
    const min = forderung(st, p, jahre, neuerVerein) * (vh.q || (vh.q = rf(.84, .97)));
    if (g >= min) return 'ja';
    vh.v = (vh.v || 0) + 1 + (g < min * .7 ? 1 : 0);
    return vh.v >= 3 ? 'weg' : 'nein';
  }
  function kaufe(st, e, jahre, g) {
    const c = mein(st), p = markt(st, e), x = e.von != null ? st.vereine[e.von] : null;
    if (x) { x.k = x.k.filter(q => q !== p); x.k.push(neuerSpieler(st, x.b, p.p, ri(19, 27))); }
    Object.assign(p, { v: jahre, g, y: 0, sp: 0, ve: 0, ein: 0, ns: 0, fr: 85 }); c.k.push(p);
    buche(st, 'Transfers', -e.ok); st.liste = st.liste.filter(y => y !== e); st.fans = clamp(st.fans + (koennen(p) > teamwert(c) + 3 ? 2 : 0), 0, 100);
    news(st, `${p.n} wechselt für ${dm(e.ok)} zu ${c.n}.`, 'gut');
  }
  function verkaufe(st, a) {
    const c = mein(st), p = c.k.find(p => p.id === a.id), x = st.vereine[a.von];
    if (c.k.length <= 14) return 'Mit weniger als 14 Spielern gibt der Verband keine Freigabe.';
    if (p.p === 'T' && c.k.filter(q => q.p === 'T').length < 2) return 'Sie brauchen mindestens einen Torwart.';
    const abl = x.k.filter(q => q.p === p.p).sort((q, r) => koennen(q) - koennen(r))[0];
    c.k = c.k.filter(q => q !== p); if (abl) x.k = x.k.filter(q => q !== abl); x.k.push(p); p.v = 3;
    buche(st, 'Transfers', a.dm); st.angebote = st.angebote.filter(b => b.id !== a.id); st.verkauf = st.verkauf.filter(v => v.id !== a.id);
    if (st.einzel === p.id) st.einzel = null; if (st.elfer === p.id) st.elfer = null;
    if (koennen(p) > teamwert(c) + 5) st.fans = clamp(st.fans - 3, 0, 100);
    bereinigeElf(st); news(st, `${p.n} geht für ${dm(a.dm)} zu ${x.n}.`);
    return null;
  }
  function entlasse(st, id) {
    const c = mein(st), p = c.k.find(p => p.id === id);
    if (c.k.length <= 14) return 'Mit weniger als 14 Spielern gibt der Verband keine Freigabe.';
    if (p.p === 'T' && c.k.filter(q => q.p === 'T').length < 2) return 'Sie brauchen mindestens einen Torwart.';
    buche(st, 'Abfindungen', -p.g * 6 * p.v); c.k = c.k.filter(q => q !== p); st.verkauf = st.verkauf.filter(v => v.id !== id); bereinigeElf(st);
    news(st, `${p.n} hat seinen Spind geräumt.`); return null;
  }
  const dm = n => Math.round(n).toLocaleString('de-DE') + ' DM';

  // ---------- Stadion ----------
  const bauten = st => { const s = st.stadion; return [
    { t: 'steh', n: 2000, name: '2.000 Stehplätze', dm: 480000, w: 5, ok: s.steh + s.sitz < 78000 }, { t: 'sitz', n: 2000, name: '2.000 Sitzplätze', dm: 980000, w: 7, ok: s.steh + s.sitz < 78000 },
    { t: 'sitz', n: 5000, name: 'Tribüne mit 5.000 Sitzplätzen', dm: 2250000, w: 12, ok: s.steh + s.sitz < 75000 },
    { t: 'dach', n: 20, name: 'Dach ausbauen (+20 %)', dm: 250000 + (s.steh + s.sitz) * 14, w: 5, ok: s.dach < 100 }, { t: 'licht', n: 1, name: `Flutlicht Stufe ${s.licht + 1}`, dm: 420000 * s.licht, w: 3, ok: s.licht < 3 },
    { t: 'tafel', n: 1, name: s.tafel ? 'Farbige Videowand' : 'Elektronische Anzeigetafel', dm: s.tafel ? 1100000 : 380000, w: 3, ok: s.tafel < 2 },
    { t: 'komfort', n: 1, name: `Komfort Stufe ${s.komfort + 1} (Toiletten, Bratwurst, Parkplätze)`, dm: 220000 * s.komfort + 80000, w: 4, ok: s.komfort < 5 }].filter(b => b.ok); };
  function baue(st, b) { if (st.stadion.bau) return 'Es wird schon gebaut.'; if (st.konto < b.dm) return 'Dafür reicht das Geld nicht.'; buche(st, 'Stadionausbau', -b.dm); st.stadion.bau = { ...b }; return null; }
  function trainingslager(st, i) {
    const l = DATEN.lager[i];
    if (st.lager >= 3) return 'Mehr als drei Trainingslager pro Saison macht die Mannschaft nicht mit.'; if (st.lagerTag === st.tag) return 'Einmal pro Spieltag reicht.'; if (st.konto < l[1]) return 'Dafür reicht das Geld nicht.';
    buche(st, 'Trainingslager', -l[1]); st.lager++; st.lagerTag = st.tag; st.moral = clamp(st.moral + l[2], 0, 100); mein(st).k.forEach(p => { p.f = clamp(p.f + l[3], 5, 99); p.fr = clamp(p.fr + l[3], 20, 100); }); return null;
  }
  const kreditMax = st => mein(st).l === 1 ? 5000000 : 2500000;

  // ---------- Saisonende ----------
  function saisonEnde(st) {
    const c = mein(st), t1 = tabelle(st, 1), t2 = tabelle(st, 2), pz = platz(st), altL = c.l, b = { saison: st.saison, platz: pz, liga: altL, meister: t1[0].id, pokal: st.pokalsieger, zeilen: [] };
    const alle = st.vereine.filter(x => x.l === 1).flatMap(x => x.k.map(p => [p, x])).sort((a, z) => z[0].tore - a[0].tore)[0];
    b.kanone = [alle[0].n, alle[1].n, alle[0].tore];
    const auf = t2.slice(0, 3).map(r => r.id), ab = t1.slice(-3).map(r => r.id), raus = t2.slice(-3).map(r => r.id);
    const rein = shuffle(st.vereine.filter(x => x.l === 3).map(x => x.id)).slice(0, 3);
    b.auf = auf; b.ab = ab; b.raus = raus; b.rein = rein;
    const geld = altL === 1 ? Math.max(0, 19 - pz) * 95000 : Math.max(0, 19 - pz) * 30000;
    buche(st, 'Platzprämie', geld); b.zeilen.push(`Platzprämie: ${dm(geld)}`);
    if (altL === 1 && pz === 1) { b.titel = 'Deutscher Meister!'; st.punkte += 100; st.fans = clamp(st.fans + 15, 0, 100); } if (st.pokalsieger === st.ich) { b.pokalIch = true; st.punkte += 50; }
    if ((pz === 1 && altL === 1) || st.pokalsieger === st.ich || auf.includes(st.ich)) if (st.sponsor?.titel) { buche(st, 'Trikotsponsor', st.sponsor.titel); b.zeilen.push(`Erfolgsprämie vom Sponsor: ${dm(st.sponsor.titel)}`); }
    if (auf.includes(st.ich)) { b.titel = 'Aufstieg in die 1. Liga!'; st.punkte += 40; st.fans = clamp(st.fans + 12, 0, 100); }
    if (ab.includes(st.ich)) { b.titel = 'Abstieg in die 2. Liga'; st.fans = clamp(st.fans - 12, 0, 100); st.vorstand -= 15; }
    st.punkte += Math.max(0, 19 - pz) * (altL === 1 ? 2 : 1);
    st.vorstand = clamp(st.vorstand + (pz <= st.ziel[1] ? 14 : -12), 0, 100); if (!raus.includes(st.ich)) st.vorstand = Math.max(st.vorstand, 38); b.zielOk = pz <= st.ziel[1]; b.ziel = st.ziel[0];
    st.chronik.push({ s: st.saison, l: altL, p: pz, t: b.titel || (b.pokalIch ? 'Pokalsieger' : ''), m: st.vereine[b.meister].n, pk: b.pokalIch ? 1 : 0 });
    if (raus.includes(st.ich)) { st.ende = 'Abstieg zu den Amateuren. Der Verein trennt sich von Ihnen und vom Mannschaftsbus.'; st.saisonBericht = b; return b; }
    if (st.chronik.length >= DATEN.balance.saisons) { st.fertig = true; st.ende = `Nach ${DATEN.balance.saisons} Spielzeiten ist Schluss. Der Vorstand schenkt Ihnen eine goldene Trillerpfeife.`; st.saisonBericht = b; return b; }
    // Ligen neu ordnen
    auf.forEach(i => { const v = st.vereine[i]; v.l = 1; v.b = Math.max(v.b + 2.5, 54); v.z *= 1.18; }); ab.forEach(i => { const v = st.vereine[i]; v.l = 2; v.b = Math.max(Math.min(v.b - 2, 57), 50); v.z *= .88; });
    raus.forEach(i => { const v = st.vereine[i]; v.l = 3; v.b = 40; v.k = null; }); rein.forEach(i => { const v = st.vereine[i]; v.l = 2; v.b = ri(44, 47); v.z = ri(4, 7); v.k = neuerKader(st, v.b); });
    c.z = clamp(c.z * (.97 + (st.fans - 45) / 600 + (altL === 1 ? .02 : 0)), 3, 55);
    // Eigener Kader
    const geht = [];
    c.k = c.k.filter(p => {
      p.a++; p.v--;
      if (p.a > (p.p === 'T' ? 36 : 33) + (R() < .4 ? 1 : 0)) { geht.push(`${p.n} beendet seine Karriere.`); return false; }
      if (p.v <= 0) { geht.push(`${p.n} verlässt den Verein ablösefrei.`); return false; }
      p.t = clamp(p.t + (p.a <= 22 ? rf(1, 3.5) : p.a <= 26 ? rf(0, 2) : p.a <= 30 ? rf(-.8, .8) : rf(-3, -.5)) + p.tal * .8, 15, 99); if (p.a > 30) p.k = clamp(p.k - rf(.5, 2.5), 15, 99);
      return true;
    });
    b.zeilen.push(...geht);
    const nj = 1 + (R() < st.jugend / 30000 ? 1 : 0) + (st.jugend >= 40000 ? 1 : 0);
    for (let i = 0; i < nj; i++) { const p = neuerSpieler(st, 34 + Math.sqrt(st.jugend) / 18 + (c.l === 1 ? 4 : 0), pick(['T', 'A', 'A', 'M', 'M', 'S', 'S']), 18); p.tal = clamp(p.tal + 1, -2, 2); p.v = 3; p.g = 2500; c.k.push(p); b.zeilen.push(`${p.n} (${p.p}) rückt aus der eigenen Jugend auf.`); }
    while (c.k.length < 14 || !c.k.some(p => p.p === 'T')) { const p = neuerSpieler(st, teamwert(c) - 7, c.k.some(p => p.p === 'T') ? pick(['A', 'M', 'S']) : 'T', ri(19, 24)); p.v = 1; c.k.push(p); b.zeilen.push(`${p.n} (${p.p}) kommt als Notverpflichtung für ein Jahr.`); }
    c.k.forEach(p => Object.assign(p, { y: 0, sp: 0, ve: 0, tore: 0, ein: 0, ns: 0, fr: 92, f: clamp((p.f + 55) / 2 + ri(-4, 4), 5, 99) }));
    if (!c.k.some(p => p.id === st.einzel)) st.einzel = null; if (!c.k.some(p => p.id === st.elfer)) st.elfer = null;
    // Übrige Vereine
    st.vereine.forEach(v => {
      if (!v.k || v === c) return;
      v.b = clamp(v.b + gauss(0, 1.3), v.l === 1 ? 52 : 43, v.l === 1 ? 76 : 59);
      v.k = v.k.map(p => { p.a++; p.v = p.v > 1 ? p.v - 1 : ri(1, 4); return p.a > (p.p === 'T' ? 36 : 33) ? neuerSpieler(st, v.b, p.p, ri(18, 24)) : p; });
      const d = v.b - avg(v.k.map(koennen)); v.k.forEach(p => { p.k = clamp(p.k + d * .7 + gauss(0, 1.5), 20, 97); p.t = clamp(p.t + d * .7 + gauss(0, 1.5), 20, 97); Object.assign(p, { tore: 0, g: gehaltFair(p) }); });
    });
    b.abschluss = { ...st.buch }; b.konto = st.konto;
    st.saison++; st.saisonEnde = false; st.verkauf = []; st.angebote = []; st.bericht = null; saisonStart(st); bereinigeElf(st); st.saisonBericht = b; pruefeJob(st);
    return b;
  }
  return { neu, mein, staerke, koennen, wert, wirk, eignung, fit, slots, autoElf, pruefeElf, bereinigeElf, linien, tabelle, platz, formkurve, naechstes, spieltag, minute, wechsle, ersatz, runter, abschluss, teamwert, spielerVon,
    transferOffen, markt, biete, forderung, gehalt, kaufe, verkaufe, entlasse, dm, bauten, baue, trainingslager, kreditMax, schuldGrenze, saisonEnde, buche, news, avg, clamp, ORD, POKAL, RUNDEN };
})();
if (typeof module !== 'undefined') module.exports = E;
