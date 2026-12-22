'use strict';
// Pixelgrafik: Trikots, Büro, Stadion und die Torszenen
const G = (() => {
  const trikot = (c1, c2) => `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="#17171a" d="M4 0h8v1h2v1h1v1h1v5h-3v6H3V8H0V3h1V2h1V1h2z"/><path fill="${c1}" d="M4 1h2v1h4V1h2v1h2v1h1v4h-2V5h-1v5H4V5H3v2H1V3h1V2h2z"/><path fill="${c2}" d="M4 10h8v3H9v-1H7v1H4zM6 1h4v1H6z"/><path fill="#0003" d="M10 2h2v8h-2z"/></svg>`;
  const lab = (x, y, t) => { const w = t.length * 7.4 + 14; return `<g class="lab"><rect x="${x - w / 2}" y="${y}" width="${w}" height="19" fill="#17171a"/><text x="${x}" y="${y + 15}">${t}</text></g>`; };
  const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  function buero(c, pokale, hoch) {
    // Im Hochformat stehen dieselben Gegenstände an anderer Stelle
    const ORT = hoch ? { stadion: [-10, -6], training: [-296, -2], mannschaft: [-236, 132], tabellen: [-250, 130], finanzen: [-268, 100], spiel: [-230, 152], transfers: [-190, 122], zeitung: [156, 186] } : {};
    const hot = (z, name, inhalt) => `<g ${ORT[z] ? `transform="translate(${ORT[z]})"` : ''} data-a="${z === 'spiel' ? 'spiel' : 'geh'}" data-z="${z}" role="button" tabindex="0" aria-label="${name}">${inhalt}</g>`;
    let s = r(0, 0, 640, 200, '#d9bf78');
    for (let x = 8; x < 640; x += 24) s += r(x, 0, 8, 200, '#d0b368');
    s += r(0, 150, 640, 50, '#6f4326') + r(0, 150, 640, 5, '#8f5a35'); for (let x = 20; x < 640; x += 62) s += r(x, 162, 46, 38, '#5f381f');
    if (hoch) {
      s = r(0, 0, 360, 300, '#d9bf78'); for (let x = 8; x < 360; x += 24) s += r(x, 0, 8, 300, '#d0b368');
      s += r(0, 262, 360, 50, '#6f4326') + r(0, 262, 360, 5, '#8f5a35'); for (let x = 12; x < 360; x += 58) s += r(x, 274, 44, 34, '#5f381f');
      s += r(0, 304, 360, 150, '#8a5230') + r(0, 304, 360, 8, '#b57445') + r(0, 446, 360, 8, '#5f381f'); for (let i = 0; i < 9; i++) s += r(14 + (i * 97) % 300, 322 + i * 13, 46, 2, '#7a4627');
    }
    // Fenster zum Stadion
    let f = r(24, 18, 196, 122, '#4a2a16') + r(30, 24, 184, 110, '#7fc4ea') + r(30, 60, 184, 30, '#a9dcf2') + r(30, 84, 184, 14, '#cdeefa') + r(60, 36, 40, 7, '#fff') + r(70, 30, 20, 7, '#fff') + r(158, 46, 34, 6, '#fff');
    f += r(38, 82, 168, 30, '#8d9296') + r(38, 78, 168, 5, '#c9ced1') + r(38, 104, 168, 8, '#5f6468');
    for (let i = 0; i < 74; i++) f += r(42 + (i * 37) % 160, 86 + (i * 7) % 18, 3, 3, [c.c1, c.c2, '#f1c9a0', '#17171a'][i % 4]);
    f += r(30, 112, 184, 22, '#2f9149') + r(30, 119, 184, 4, '#3aa656') + r(30, 129, 184, 5, '#3aa656') + r(110, 106, 26, 2, '#fff') + r(110, 106, 2, 10, '#fff') + r(134, 106, 2, 10, '#fff');
    for (const x of [44, 194]) f += r(x, 46, 4, 40, '#4c5256') + r(x - 8, 38, 20, 10, '#33383b') + r(x - 6, 40, 4, 3, '#fff6c0') + r(x, 40, 4, 3, '#fff6c0') + r(x + 6, 40, 4, 3, '#fff6c0');
    f += r(119, 24, 6, 110, '#4a2a16') + r(18, 138, 208, 7, '#7d4c2a');
    s += hot('stadion', 'Stadion', f + lab(122, 28, 'Stadion'));
    // Taktiktafel
    let t = r(246, 22, 136, 104, '#7d4c2a') + r(252, 28, 124, 92, '#1f5b3c') + `<path d="M258 74h112M314 34v80" stroke="#cfe3d2" stroke-width="2" fill="none"/><circle cx="314" cy="74" r="14" stroke="#cfe3d2" stroke-width="2" fill="none"/><path d="M272 104q14-30 34-46m-2 9 3-10-10 1" stroke="${'#f2c230'}" stroke-width="3" fill="none"/>`;
    for (const [x, y] of [[268, 44], [292, 60], [340, 92], [356, 44], [330, 40]]) t += `<path d="m${x} ${y} 9 9m0-9-9 9" stroke="#fff" stroke-width="3"/>`;
    for (const [x, y] of [[270, 104], [296, 96], [350, 68]]) t += `<circle cx="${x}" cy="${y}" r="5" stroke="#ff9c9c" stroke-width="3" fill="none"/>`;
    s += hot('mannschaft', 'Mannschaft', t + r(252, 121, 124, 5, '#a06a40') + r(330, 117, 14, 4, '#fff') + lab(314, 104, 'Mannschaft'));
    // Regal mit Pokalen
    let p = r(404, 26, 124, 100, '#5f381f') + r(410, 32, 112, 40, '#3f2412') + r(410, 78, 112, 42, '#3f2412');
    const cup = (x, y, f) => r(x, y, 18, 4, f) + r(x + 2, y + 4, 14, 10, f) + r(x + 6, y + 14, 6, 6, f) + r(x + 3, y + 20, 12, 4, '#17171a') + r(x - 3, y + 3, 3, 7, f) + r(x + 18, y + 3, 3, 7, f) + r(x + 4, y + 4, 3, 8, '#fff8');
    for (let i = 0; i < Math.min(4, pokale + 1); i++) p += cup(416 + i * 26, 48, i < pokale ? '#f2c230' : '#b9bfc4');
    for (let i = 0; i < 12; i++) p += r(414 + i * 8, 86 + (i % 3) * 3, 7, 34 - (i % 3) * 3, ['#a3182b', '#1b4f9c', '#d9bf78', '#17703a'][i % 4]);
    s += hot('tabellen', 'Tabellen', p + lab(466, 128, 'Tabellen'));
    // Trainingsplan an der Wand
    let tr = r(548, 20, 72, 76, '#a06a40') + r(552, 28, 64, 64, '#fdfdf4') + r(572, 16, 24, 10, '#8b9094');
    for (let i = 0; i < 5; i++) tr += r(558, 36 + i * 10, 8, 6, i % 2 ? '#17703a' : c.c1) + r(570, 38 + i * 10, 26 + (i * 13) % 16, 3, '#8b8b80');
    s += hot('training', 'Training', tr + lab(584, 98, 'Training'));
    // Tresor
    s += hot('finanzen', 'Finanzen', r(552, 132, 72, 72, '#4c5256') + r(556, 136, 64, 60, '#6d757a') + r(560, 140, 56, 52, '#5d656a') + `<circle cx="592" cy="162" r="11" fill="#c9ced1" stroke="#33383b" stroke-width="3"/><path d="M592 152v20m-10-10h20" stroke="#33383b" stroke-width="3"/>` + r(566, 154, 5, 18, '#c9ced1') + lab(588, 178, 'Finanzen'));
    // Schreibtisch
    if (!hoch) s += r(0, 200, 640, 60, '#8a5230') + r(0, 200, 640, 8, '#b57445') + r(0, 246, 640, 14, '#5f381f');
    if (!hoch) for (let i = 0; i < 9; i++) s += r(20 + i * 71, 214 + (i * 11) % 26, 46, 2, '#7a4627');
    // Zeitung
    s += hot('zeitung', 'Zeitung', `<path d="M36 236 52 196h108l12 40z" fill="#efece0"/><path d="M36 236h136v5H36z" fill="#bdb9a8"/>` + r(60, 200, 92, 8, '#17171a') + r(56, 212, 44, 16, '#8b8b80') + r(106, 212, 50, 3, '#77776d') + r(106, 218, 52, 3, '#77776d') + r(107, 224, 53, 3, '#77776d') + lab(104, 238, 'Zeitung'));
    // Rechner
    s += hot('spiel', 'Nächsten Spieltag starten', r(256, 142, 118, 76, '#33302a') + r(258, 144, 114, 70, '#d5cfb8') + r(266, 150, 98, 54, '#17171a') + r(270, 154, 90, 46, '#0d3338') + r(270, 178, 90, 22, '#2f9149') + r(286, 164, 58, 24, '#fff') + r(290, 168, 50, 20, '#0d3338') + r(290, 180, 50, 8, '#2f9149') + r(312, 184, 6, 6, '#fff') + r(352, 207, 8, 4, '#33d05a') + r(238, 220, 150, 15, '#c4bea6') + r(244, 223, 138, 3, '#8f8a75') + r(244, 229, 138, 3, '#8f8a75') + lab(315, 238, 'Anstoß!'));
    // Telefon
    s += hot('transfers', 'Transfers', r(430, 208, 84, 26, '#a3182b') + r(438, 200, 68, 10, '#c4202a') + r(424, 188, 96, 13, '#c4202a') + r(420, 186, 20, 20, '#c4202a') + r(504, 186, 20, 20, '#c4202a') + r(424, 188, 96, 3, '#ee6b70') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => r(456 + (i % 3) * 11, 210 + Math.floor(i / 3) * 7, 7, 5, '#fff')).join('') + lab(472, 238, 'Transfers'));
    // Tasse
    s += `<g ${hoch ? 'transform="translate(-26,130)"' : ''}>` + r(196, 206, 22, 24, '#fff') + r(218, 211, 6, 12, '#fff') + r(196, 206, 22, 5, '#5a3216') + r(196, 216, 22, 6, c.c1) + '</g>';
    return `<svg id="buero" viewBox="0 0 ${hoch ? '360 454' : '640 260'}" shape-rendering="crispEdges">${s}</svg>`;
  }
  function stadion(s, c) {
    const kap = s.steh + s.sitz, h = 34 + Math.min(80, kap / 700), top = 130 - h; let o = r(0, 0, 480, 200, s.licht > 1 ? '#23406a' : '#7fc4ea');
    o += r(40, top, 400, h, '#8d9296');
    const sitzH = h * s.sitz / kap;
    for (let y = top + 4, z = 0; y < 128; y += 6, z++) for (let x = 44 + (z % 2) * 3; x < 436; x += 7) o += r(x, y, 4, 4, y < top + sitzH ? ((x + z) % 3 ? c.c1 : '#f1f1ea') : ['#f1c9a0', '#33333c', c.c1, '#6b6f73'][(x * 7 + z * 5) % 4]);
    if (s.dach) { const w = 400 * s.dach / 100; o += r(240 - w / 2, top - 14, w, 8, '#c9ced1') + r(240 - w / 2, top - 6, w, 3, '#5f6468'); for (let x = 240 - w / 2 + 6; x < 240 + w / 2; x += 48) o += r(x, top - 6, 3, h, '#5f6468'); }
    if (s.licht > 0) for (const x of [16, 456]) { o += r(x, 30, 6, 110, '#4c5256') + r(x - 10, 18, 26, 8 + s.licht * 6, '#33383b'); for (let i = 0; i < s.licht * 3; i++) o += r(x - 7 + (i % 3) * 8, 21 + Math.floor(i / 3) * 7, 5, 4, '#fff6c0'); }
    if (s.tafel) o += r(196, top - 52, 88, 36, '#17171a') + r(200, top - 48, 80, 28, s.tafel > 1 ? '#1b4f9c' : '#2a2a18') + `<text x="240" y="${top - 28}" text-anchor="middle" font-size="18" fill="#ffc93c" font-family="VT323,monospace">TOR!</text>`;
    const g = s.rasen > 65 ? ['#2f9149', '#3aa656'] : s.rasen > 40 ? ['#6f9140', '#84a04c'] : ['#8a7a3c', '#9a8a4a'];
    for (let i = 0; i < 6; i++) o += r(0, 130 + i * 12, 480, 12, g[i % 2]); if (s.rasen < 60) for (let i = 0; i < 12; i++) o += r(60 + (i * 83) % 370, 140 + (i * 17) % 50, 14, 4, '#7a5a34');
    o += r(200, 108, 80, 3, '#fff') + r(200, 108, 3, 26, '#fff') + r(277, 108, 3, 26, '#fff') + `<path d="M130 200 160 134h160l30 66" fill="none" stroke="#fff" stroke-width="3"/>`;
    if (s.bau) o += r(400, 60, 6, 78, '#f2c230') + r(350, 60, 110, 5, '#f2c230') + r(362, 65, 2, 26, '#17171a') + r(356, 91, 14, 8, '#b57445');
    return `<svg class="stad" viewBox="0 0 480 200" shape-rendering="crispEdges" role="img" aria-label="Ihr Stadion">${o}</svg>`;
  }

  // ---------- Leinwand ----------
  const W = 256, H = 128;
  let ctx, lauf = 0;
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  function mann(x, y, s, c1, c2, o = {}) { // Fußpunkt x,y; s = Größe
    const u = s, b = o.lauf != null ? Math.sin(o.lauf * 9) : 0, haut = o.haut || '#eab98c', haar = o.haar || '#4a2c14';
    if (!o.luft) px(x - 4 * u, y - u * .6, 9 * u, u * 1.4, '#0004'); else px(x - 3 * u, y + o.luft, 7 * u, u * 1.2, '#0004');
    if (o.liegt) { const d = o.liegt; px(x - 6 * u, y - 5 * u, 9 * u, 4 * u, c1); px(x + (d > 0 ? 3 : -9) * u, y - 5 * u, 3 * u, 3 * u, haut); px(x + (d > 0 ? 5 : -15) * u, y - 7 * u, 7 * u, 2 * u, c1); px(x + (d > 0 ? 12 : -17) * u, y - 7 * u, 2 * u, 2 * u, '#fff'); px(x + (d > 0 ? -12 : 3) * u, y - 4 * u, 6 * u, 3 * u, c2); return; }
    px(x - 2.4 * u, y - 4 * u + Math.max(0, b) * -1.6 * u, 2 * u, 4 * u, haut); px(x + .6 * u, y - 4 * u + Math.min(0, b) * 1.6 * u, 2 * u, 4 * u, haut);
    px(x - 2.4 * u, y - 2 * u + Math.max(0, b) * -1.6 * u, 2 * u, 1.4 * u, c1); px(x + .6 * u, y - 2 * u + Math.min(0, b) * 1.6 * u, 2 * u, 1.4 * u, c1);
    px(x - 2.8 * u, y - 6 * u, 5.8 * u, 2.4 * u, c2); px(x - 3 * u, y - 11 * u, 6.2 * u, 5.2 * u, c1); px(x + 1.6 * u, y - 11 * u, 1.6 * u, 5.2 * u, '#0002');
    if (o.arme) { px(x - 5 * u, y - 15 * u, 1.8 * u, 5 * u, c1); px(x + 3.4 * u, y - 15 * u, 1.8 * u, 5 * u, c1); px(x - 5 * u, y - 16.5 * u, 1.8 * u, 1.8 * u, haut); px(x + 3.4 * u, y - 16.5 * u, 1.8 * u, 1.8 * u, haut); }
    else { px(x - 4.6 * u, y - 10.6 * u + b * u, 1.8 * u, 4 * u, c1); px(x + 3 * u, y - 10.6 * u - b * u, 1.8 * u, 4 * u, c1); }
    px(x - 1.6 * u, y - 14.4 * u, 3.4 * u, 3.6 * u, o.vorn ? haut : haar); px(x - 1.6 * u, y - 15 * u, 3.4 * u, 1.6 * u, haar); if (!o.vorn) px(x - 1.6 * u, y - 12.4 * u, 3.4 * u, 2.2 * u, haar);
  }
  const HAAR = ['#4a2c14', '#d8b040', '#1c1712', '#8a4a20'];
  function kulisse(t, jubel, farben) {
    px(0, 0, W, 42, '#3c4a5c');
    for (let y = 2, z = 0; y < 38; y += 5, z++) for (let x = (z % 2) * 3 - 1, i = 0; x < W; x += 6, i++) { const hp = jubel && (i * 7 + z * 3 + Math.floor(t * 14)) % 3 === 0 ? -2 : 0; px(x, y + hp + 2, 4, 3, farben[(i * 5 + z * 7) % farben.length]); px(x + 1, y + hp, 2, 2, '#e6b58a'); }
    const w = [['#c4202a', 'KABELFIX'], ['#f2c230', 'HOPFENGOLD'], ['#1b4f9c', 'WURST-WILLI'], ['#fff', 'FAXGERÄTE']]; ctx.font = '11px "Jersey 10",monospace'; ctx.textAlign = 'center';
    w.forEach(([c, n], i) => { px(i * 64, 38, 63, 11, c); ctx.fillStyle = i % 2 ? '#17171a' : '#fff'; ctx.fillText(n, i * 64 + 32, 46); });
    for (let i = 0; i < 7; i++) px(0, 49 + i * i * 1.7 + i * 2, W, 40, i % 2 ? '#338f4b' : '#2b8041');
    ctx.strokeStyle = '#eef6ee'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 57.5); ctx.lineTo(W, 57.5); ctx.moveTo(64, 57); ctx.lineTo(30, 100.5); ctx.lineTo(226, 100.5); ctx.lineTo(192, 57); ctx.moveTo(96, 57); ctx.lineTo(86, 70.5); ctx.lineTo(170, 70.5); ctx.lineTo(160, 57); ctx.stroke(); px(127, 84, 3, 2, '#fff');
  }
  function tor(beule, bx, by) {
    ctx.strokeStyle = '#ffffff66'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 90; x <= 166; x += 6) { const d = beule && Math.abs(x - bx) < 14 ? -3 * beule : 0; ctx.moveTo(x + .5, 27); ctx.lineTo(x + .5, 54 + d); } for (let y = 29; y < 56; y += 5) { ctx.moveTo(88, y + .5); ctx.lineTo(168, y + .5); } ctx.stroke();
    px(86, 25, 84, 3, '#fff'); px(86, 25, 3, 33, '#fff'); px(167, 25, 3, 33, '#fff'); px(169, 26, 1, 32, '#aab');
  }
  const ball = (x, y, s, sch) => { if (sch != null) px(x - s, sch, s * 2, 1, '#0005'); px(x - s / 2 - .5, y - s, s + 1, s, '#fff'); px(x, y - s / 2, 1, 1, '#222'); };
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  // Eine Torszene bei Zeit t (0..1)
  function bild(e, t, z) {
    const { a, b, seed } = z, li = seed % 2 ? 1 : -1, ziel = e.aus === 'vorbei' ? [128 + li * (52 + seed % 14), 22 + seed % 20] : e.aus === 'latte' ? [128 + li * 22, 25] : [128 + li * (14 + seed % 20), 33 + seed % 17], halt = e.aus === 'gehalten';
    const art = e.chance, y0 = art === 'distanz' ? 122 : art === 'freistoss' ? 114 : art === 'elfmeter' ? 86 : 96, s0 = .6 + y0 / 75, xs = art === 'elfmeter' ? 128 : 128 - li * (art === 'solo' ? 14 : 30), tS = .5, tZ = .68, flug = (t - tS) / (tZ - tS), nach = (t - tZ) / (1 - tZ);
    kulisse(t, e.aus === 'tor' && t > tZ, [a[0], a[1], b[0], b[1], '#33333c']);
    tor(e.aus === 'tor' && t > tZ ? Math.max(0, 1 - nach * 1.3) : 0, ziel[0], ziel[1]);
    const M = [];
    const zeig = (x, y, c, o = {}) => M.push([y, () => mann(x, y, .55 + y / 95, c[0], c[1], o)]);
    // Torwart
    const twC = ['#f2c230', '#17171a'], hech = t > tS + .04 ? Math.min(1, (t - tS - .04) / .14) : 0, tx = lerp(128, halt ? ziel[0] - li * 9 : 128 + (e.aus === 'tor' ? (seed % 3 ? -li : li) * 16 : li * 24), hech);
    M.push([58, () => hech > .3 && (Math.abs(tx - 128) > 3) ? mann(tx, 59 - Math.sin(Math.min(1, hech) * 2.2) * (halt ? 60 - ziel[1] : 12) * .5, 1.15, ...twC, { liegt: tx > 128 ? 1 : -1 }) : mann(128 + Math.sin(t * 20) * 2, 60, 1.15, ...twC, { vorn: 1, haar: HAAR[2] })]);
    // Abwehr
    if (art === 'freistoss') for (let i = 0; i < 4; i++) zeig(xs + li * 14 + i * 11 - 16, 84 - (t > tS && t < tZ + .08 ? 4 : 0), b, { vorn: 1, haar: HAAR[i], luft: t > tS && t < tZ + .08 ? 4 : 0 });
    else if (art !== 'elfmeter') { zeig(lerp(xs + li * 50, xs + li * 20, t * 1.7), lerp(74, y0 - 12, t * 1.6), b, { lauf: t < tS ? t * 5 : null, vorn: 1, haar: HAAR[seed % 4] }); zeig(lerp(60, 96, t * 1.5), 72, b, { lauf: t < tS ? t * 4 : null, vorn: 1, haar: HAAR[1] }); zeig(lerp(210, 172, t), 80, a, { lauf: t * 4, haar: HAAR[3] }); }
    // Schütze und Ball
    const jub = e.aus === 'tor' && t > tZ + .05; let bx, by, bs = 4, sch = null, sx = xs, sy = y0, lu = 0;
    if (art === 'solo' || art === 'distanz') { sx = lerp(xs - li * 46, xs, t / tS); sy = lerp(y0 + 26, y0, t / tS); bx = sx + li * 6; by = sy + 1 - Math.abs(Math.sin(t * 26)) * 2; bs = 5; }
    else if (art === 'flanke') { const q = t / tS; bx = lerp(xs - li * 120, xs + li * 2, q); by = lerp(92, y0 - 24, q) - Math.sin(Math.PI * Math.min(1, q)) * 34; bs = 4; sch = lerp(94, y0, q); lu = t > .34 && t < .62 ? Math.sin((t - .34) / .28 * Math.PI) * 9 : 0; sx = lerp(xs - li * 24, xs, t / .4); }
    else { bx = xs + 5; by = y0; sx = lerp(xs - 26, xs, (t - .22) / .26); sy = lerp(y0 + 13, y0 + 1, (t - .22) / .26); }
    M.push([sy + 1, () => mann(sx, sy - lu, .55 + sy / 95, a[0], a[1], { lauf: jub || (t < tS && (art !== 'freistoss' && art !== 'elfmeter' || t > .22)) ? t * 5 : null, arme: jub || lu > 3, haar: HAAR[(seed >> 2) % 4], luft: lu })]);
    M.sort((x, y) => x[0] - y[0]).forEach(m => m[1]());
    if (t >= tS) {
      const s1 = art === 'flanke' ? [xs + li * 2, y0 - 24] : [xs + 5, y0]; bx = lerp(s1[0], ziel[0], flug); by = lerp(s1[1], ziel[1], flug) - Math.sin(Math.PI * Math.min(1, flug)) * (art === 'freistoss' ? 16 : 5); bs = lerp(5, 3, flug);
      if (t > tZ) { if (e.aus === 'latte') { bx = ziel[0] - li * nach * 40; by = 25 + nach * nach * 60; bs = 4; } else if (halt) { bx = tx + (tx > 128 ? 15 : -15); by = lerp(ziel[1], 56, nach * 2); } else if (e.aus === 'tor') by = lerp(ziel[1], 55, nach * 1.6); else { bx = ziel[0] + li * nach * 30; by = ziel[1] - nach * 16; } }
    }
    ball(bx, by, bs, sch);
    if (t > tZ + .04) { const w = { tor: 'TOR!', gehalten: 'GEHALTEN', vorbei: 'VORBEI', latte: 'ALUMINIUM' }[e.aus]; ctx.font = `${e.aus === 'tor' ? 46 : 28}px "Jersey 10",monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#17171a'; ctx.fillText(w, 130, 116); ctx.fillStyle = e.aus === 'tor' ? '#ffd23c' : '#fff'; ctx.fillText(w, 128, 114); }
  }
  const ruhe = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function setze(cv) { cv.width = W; cv.height = H; ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; lauf++; }
  function szene(e, a, b, ms = 2600) {
    const id = ++lauf, z = { a, b, seed: Math.floor(Math.random() * 1000) };
    return new Promise(ok => {
      if (ruhe()) { bild(e, .8, z); return setTimeout(ok, ms * .6); }
      const s = performance.now(); const f = n => { if (id !== lauf) return ok(); const t = Math.max(0, (n - s) / ms); bild(e, Math.min(t, .999), z); t < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f);
      setTimeout(ok, ms + 1500); // falls der Tab im Hintergrund liegt
    });
  }
  // Draufsicht zwischen den Szenen
  let bp = [.5, .5];
  function feld(m, wohin) {
    if (!ctx) return; lauf++;
    bp = [Math.max(.08, Math.min(.92, bp[0] * .6 + .4 * (wohin + (Math.random() - .5) * .7))), Math.max(.1, Math.min(.9, bp[1] + (Math.random() - .5) * .5))];
    for (let i = 0; i < 10; i++) px(i * 25.6, 0, 26, H, i % 2 ? '#338f4b' : '#2b8041');
    ctx.strokeStyle = '#eef6ee'; ctx.lineWidth = 1; ctx.strokeRect(8.5, 6.5, 239, 115); ctx.strokeRect(8.5, 32.5, 34, 63); ctx.strokeRect(213.5, 32.5, 34, 63); ctx.strokeRect(8.5, 48.5, 12, 31); ctx.strokeRect(235.5, 48.5, 12, 31); ctx.beginPath(); ctx.moveTo(128.5, 6); ctx.lineTo(128.5, 122); ctx.moveTo(147, 64); ctx.arc(128, 64, 19, 0, 7); ctx.stroke(); px(3, 54, 5, 20, '#fff'); px(248, 54, 5, 20, '#fff');
    for (const [s, r] of [[m.h, 0], [m.g, 1]]) { const n = {}; s.elf.forEach(x => n[x.slot] = (n[x.slot] || 0) + 1); const i = {};
      s.elf.forEach(x => { i[x.slot] = (i[x.slot] || 0) + 1; const bz = r ? 1 - bp[0] : bp[0], gx = { T: .03, A: .1 + bz * .3, M: .25 + bz * .45, S: .42 + bz * .48 }[x.slot] + (x.slot === 'T' ? 0 : (Math.random() - .5) * .07), gy = x.slot === 'T' ? .5 + (bp[1] - .5) * .15 : (i[x.slot] - .5) / n[x.slot] * .8 + .1 + (bp[1] - .5) * .15 + (Math.random() - .5) * .06, X = 8 + (r ? 1 - gx : gx) * 239, Y = 7 + gy * 113; px(X - 3, Y + 3, 8, 2, '#0004'); px(X - 3, Y - 4, 7, 8, '#17171a'); px(X - 2, Y - 3, 5, 4, x.slot === 'T' ? '#f2c230' : s.farb[0]); px(X - 2, Y + 1, 5, 2, s.farb[1]); }); }
    const X = 8 + bp[0] * 239, Y = 7 + bp[1] * 113; px(X - 2, Y - 2, 5, 5, '#17171a'); px(X - 1, Y - 1, 3, 3, '#fff');
  }
  return { trikot, buero, stadion, setze, szene, feld, bild, stopp: () => lauf++, ruhe };
})();
