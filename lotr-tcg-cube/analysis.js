/* Analysis dashboard */
(() => {
'use strict';
const {CARD, CUBES, CUBE_KEYS, S, $, $$, esc, IMG, TYPES, RAR, RARN, cubeOf, entries, applyF, part, counted, glyph, svgi, openCard, isChar, href, syncHash, filterBar, bindFilters, cultIdx} = window.LC;
const tipAttr = h => `data-tip="${esc(h)}"`;
const sum = (a, f) => a.reduce((s, e) => s + f(e), 0);
const W = (e) => e.n; // weight = copies
const VW = () => innerWidth < 600 ? 380 : 560;
const FPC = '#7fb0e0', SHC = '#e0735a';
const TGROUP = {Companion:'Characters', Ally:'Characters', Minion:'Characters', Possession:'Items', Artifact:'Items', Condition:'Conditions', Event:'Events', Site:'Sites', 'The One Ring':'Ring'};
const TGC = {Characters:'#d9b46a', Items:'#7fb0e0', Conditions:'#9cc3b0', Events:'#c79ae0', Sites:'#a89f8c', Ring:'#e8c35a'};
let AX = {x:'tw', y:'str', who:['Companion','Ally','Minion']};
let TWMODE = 'side';

function toggle(k, v) { const a = S.f[k]; const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); syncHash(); draw(); }
function setQ(q) { S.f.q = (S.f.q ? S.f.q + ' ' : '') + q; syncHash(); draw(); }

/* horizontal stacked bars */
function hbars(rows, segKeys, colors, opts = {}) {
  const max = Math.max(1, ...rows.map(r => sum(segKeys, k => r.v[k] || 0)));
  const lw = opts.lw ?? 96, bh = opts.bh ?? 18, gap = opts.gap ?? 7, w = VW(), pw = w - lw - 40;
  const H = rows.length * (bh + gap);
  let s = `<svg class="chart" viewBox="0 0 ${w} ${H}">`;
  rows.forEach((r, i) => {
    const y = i * (bh + gap); let x = lw; const tot = sum(segKeys, k => r.v[k] || 0);
    s += `<g ${r.act ? `data-act="${esc(r.act)}"` : ''} style="cursor:${r.act ? 'pointer' : 'default'}">`;
    s += `<rect class="hit" x="0" y="${y - 2}" width="${w}" height="${bh + 4}" ${tipAttr(`<b>${esc(r.label)}</b>` + segKeys.filter(k => r.v[k]).map(k => `<div class="tr"><span>${k}</span><span>${r.v[k]}</span></div>`).join('') + `<div class="tr"><span>Total</span><b>${tot}</b></div>`)}/>`;
    if (r.icon) s += `<foreignObject x="0" y="${y}" width="${bh}" height="${bh}">${r.icon}</foreignObject>`;
    s += `<text x="${r.icon ? bh + 6 : 0}" y="${y + bh / 2 + 4}" class="lab" style="pointer-events:none">${esc(r.label)}</text>`;
    segKeys.forEach((k, j) => {
      const v = r.v[k] || 0; if (!v) return; const bw = v / max * pw;
      s += `<rect class="mk" x="${x}" y="${y}" width="${Math.max(1, bw - 2)}" height="${bh}" rx="3" fill="${colors[k]}" style="pointer-events:none"/>`; x += bw;
    });
    s += `<text x="${x + 6}" y="${y + bh / 2 + 4}" style="pointer-events:none">${tot}</text></g>`;
  });
  return s + '</svg>';
}
/* vertical stacked columns */
function cols(bins, segKeys, colors, opts = {}) {
  const w = VW(), h = opts.h ?? 230, pl = 30, pb = 24, pt = 22, pw = w - pl - 6, ph = h - pb - pt;
  const max = Math.max(1, ...bins.map(b => sum(segKeys, k => b.v[k] || 0)));
  const step = niceStep(max), top = Math.ceil(max / step) * step;
  const bw = pw / bins.length;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}">`;
  for (let t = 0; t <= top; t += step) { const y = pt + ph - t / top * ph; s += `<line class="gr" x1="${pl}" x2="${w}" y1="${y}" y2="${y}"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${t}</text>`; }
  bins.forEach((b, i) => {
    const x = pl + i * bw; let y = pt + ph; const tot = sum(segKeys, k => b.v[k] || 0);
    s += `<g ${b.act ? `data-act="${esc(b.act)}"` : ''}>`;
    segKeys.forEach(k => { const v = b.v[k] || 0; if (!v) return; const hh = v / top * ph; y -= hh; s += `<rect class="mk" x="${x + bw * .14}" y="${y + 1}" width="${bw * .72}" height="${Math.max(1, hh - 2)}" rx="3" fill="${colors[k]}"/>`; });
    if (tot && opts.labels !== false) s += `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" class="lab">${tot}</text>`;
    s += `<text x="${x + bw / 2}" y="${h - 6}" text-anchor="middle">${esc(b.label)}</text>`;
    s += `<rect class="hit" x="${x}" y="${pt}" width="${bw}" height="${ph + pb}" ${tipAttr(`<b>${esc(b.title || b.label)}</b>` + segKeys.filter(k => b.v[k]).map(k => `<div class="tr"><span>${k}</span><span>${b.v[k]}</span></div>`).join('') + `<div class="tr"><span>Total</span><b>${tot}</b></div>`)}/></g>`;
  });
  return s + `<line class="ax" x1="${pl}" x2="${w}" y1="${pt + ph}" y2="${pt + ph}"/></svg>`;
}
function niceStep(max) { const r = max / 5; const p = Math.pow(10, Math.floor(Math.log10(r))); const n = r / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
function legend(keys, colors) { return `<div class="legend">${keys.map(k => `<span><i style="background:${colors[k]}"></i>${k}</span>`).join('')}</div>`; }

/* scatter */
function scatter(pts, xk, yk) {
  const w = VW(), h = 300, pl = 34, pb = 30, pt = 10, pr = 10, pw = w - pl - pr, ph = h - pt - pb;
  if (!pts.length) return '<div class="sub" style="padding:40px;text-align:center">No characters.</div>';
  const xs = pts.map(p => p.c[xk]), ys = pts.map(p => p.c[yk]);
  const x0 = Math.min(0, ...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(0, ...ys), y1 = Math.max(...ys) + 1;
  const X = v => pl + (v - x0) / (x1 - x0) * pw, Y = v => pt + ph - (v - y0) / (y1 - y0) * ph;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}">`;
  const sx = niceStep(x1 - x0), sy = niceStep(y1 - y0);
  for (let t = Math.ceil(y0 / sy) * sy; t <= y1; t += sy) s += `<line class="gr" x1="${pl}" x2="${w - pr}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${pl - 6}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`;
  for (let t = Math.ceil(x0 / sx) * sx; t <= x1; t += sx) s += `<line class="gr" y1="${pt}" y2="${pt + ph}" x1="${X(t)}" x2="${X(t)}"/><text x="${X(t)}" y="${h - 12}" text-anchor="middle">${t}</text>`;
  s += `<text x="${w - pr}" y="${h}" text-anchor="end" style="font-weight:700">${AXN[xk]} →</text><text x="4" y="${pt + 2}" style="font-weight:700" transform="rotate(90 4 ${pt + 2})">${AXN[yk]} →</text>`;
  // stack identical coords
  const seen = {};
  pts.forEach(p => {
    const key = p.c[xk] + ',' + p.c[yk]; const k = seen[key] = (seen[key] || 0) + 1;
    const ang = k * 2.4, rr = k > 1 ? 3 + Math.sqrt(k) * 3 : 0;
    const cx = X(p.c[xk] + .5) + Math.cos(ang) * rr - pw / (x1 - x0) * .5 + pw / (x1 - x0) * .5, cy = Y(p.c[yk] + .5) + Math.sin(ang) * rr - ph / (y1 - y0) * .5 + ph / (y1 - y0) * .5;
    const c = p.c;
    s += `<circle class="mk" cx="${(X(c[xk]) + Math.cos(ang) * rr).toFixed(1)}" cy="${(Y(c[yk]) + Math.sin(ang) * rr).toFixed(1)}" r="5" fill="${CULT[c.cu]}" stroke="#2e2e2e" stroke-width="2" data-id="${c.id}" data-order="" style="cursor:pointer" ${tipAttr(`<b>${c.u ? '• ' : ''}${esc(c.name)}</b><div class="tr"><span>${c.cu} ${c.ty}</span></div><div class="tr"><span>Tw ${c.tw ?? '–'} · Str ${c.str ?? '–'} · Vit ${c.vit ?? '–'}${c.res != null ? ' · Res ' + c.res : ''}${c.site != null ? ' · Site ' + c.site : ''}</span></div><img src="${IMG(c)}">`)}/>`;
  });
  return s + `<line class="ax" x1="${pl}" x2="${w - pr}" y1="${Y(y0)}" y2="${Y(y0)}"/></svg>`;
}
const SHORT = {Companion:'Comp.', Minion:'Min.', Possession:'Poss.', Artifact:'Art.', Condition:'Cond.'};
const AXN = {tw:'Twilight', str:'Strength', vit:'Vitality', site:'Site'};

function panel(cls, title, body, extra = '') { return `<div class="panel ${cls}"><div class="ph"><h2>${title}</h2><div class="sp2">${extra}</div></div>${body}</div>`; }

function draw() {
  const all = entries(S.cube);
  $('#fbar').innerHTML = filterBar(all) + `<div class="bar" style="margin-top:8px"><div class="search" style="max-width:520px"><input id="aq" placeholder="Refine…  c:sauron  t:minion  tw<=3" value="${esc(S.f.q)}" autocomplete="off"><button class="qclear" id="aqx" aria-label="Clear the search" title="Clear">×</button></div><a class="btn" href="${href(S.cube, 'list', S.f)}">${svgi('cards')}View these cards</a></div>`;
  const aq = $('#aq'); let tm; aq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { S.f.q = aq.value; syncHash(); drawBody(); }, 200); };
  $('#aqx').onclick = () => { clearTimeout(tm); S.f.q = ''; syncHash(); draw(); $('#aq').focus(); };
  drawBody();
}
function drawBody() {
  const all = entries(S.cube);
  // the figures are about the card pool; Rings, Ring-bearers and sites are not part of it (the sites have a tile, a chart and a row of their own)
  const F = applyF(all, S.f), L = counted(F, S.cube), sites = F.filter(e => e.c.ty === 'Site');
  const tot = sum(L, W), uniq = L.length;
  const by = (pred) => L.filter(e => pred(e.c));
  const fp = by(c => c.sk === 'FP'), sh = by(c => c.sk === 'S');
  const avg = (arr, k) => { const a = arr.filter(e => e.c[k] != null && e.c.ty !== 'Site'); const n = sum(a, W); return n ? (sum(a, e => e.c[k] * e.n) / n).toFixed(2) : '–'; };
  const tile = (v, l, sub) => `<div class="tile"><b>${v}</b><span>${l}</span>${sub ? `<div class="sub2">${sub}</div>` : ''}</div>`;
  const comps = by(c => c.ty === 'Companion'), mins = by(c => c.ty === 'Minion');
  const tiles = `<div class="tiles">
    ${tile(tot, 'Cards', tot > uniq ? `${uniq} unique` : L.some(e => part(e.c) !== 2) ? '' : 'card pool')}
    ${tile(sum(fp, W), 'Free Peoples', `avg cost ${avg(fp, 'tw')}`)}
    ${tile(sum(sh, W), 'Shadow', `avg cost ${avg(sh, 'tw')}`)}
    ${tile(sum(comps, W), 'Companions', `avg str ${avg(comps, 'str')} · vit ${avg(comps, 'vit')}`)}
    ${tile(sum(mins, W), 'Minions', `avg str ${avg(mins, 'str')} · vit ${avg(mins, 'vit')}`)}
    ${tile(sum(sites, W), 'Sites', '')}
    ${tile(sum(by(c => c.u), W), 'Unique', `${Math.round(sum(by(c => c.u), W) / Math.max(1, tot) * 100)}%`)}
  </div>`;

  // cultures by type group
  const tg = ['Characters','Items','Conditions','Events'];
  const cults = CULT_ORDER.filter(k => k !== 'Site' && k !== 'Ring' && L.some(e => e.c.cu === k));
  const cRows = cults.map(k => { const v = {}; L.filter(e => e.c.cu === k).forEach(e => { const g = TGROUP[e.c.ty]; v[g] = (v[g] || 0) + e.n; }); return {label:k, icon:glyph(k, 18), v, act:'cu:' + k}; }).sort((a, b) => sum(tg, k => b.v[k] || 0) - sum(tg, k => a.v[k] || 0));
  const cultPanel = panel('s7', 'Cultures', legend(tg, TGC) + `<div style="margin-top:8px">${hbars(cRows, tg, TGC, {lw:104})}</div>`);

  // twilight curve
  const twL = L.filter(e => e.c.tw != null && e.c.ty !== 'Site' && e.c.ty !== 'The One Ring');
  const twMax = Math.max(0, ...twL.map(e => e.c.tw));
  let twKeys, twCol, twBins;
  if (TWMODE === 'side') {
    twKeys = ['Free Peoples', 'Shadow']; twCol = {'Free Peoples':FPC, Shadow:SHC};
    twBins = Array.from({length:twMax + 1}, (_, i) => ({label:String(i), title:'Twilight ' + i, act:'tw:' + i, v:{'Free Peoples':sum(twL.filter(e => e.c.tw === i && e.c.sk === 'FP'), W), Shadow:sum(twL.filter(e => e.c.tw === i && e.c.sk === 'S'), W)}}));
  } else {
    twKeys = tg; twCol = TGC;
    twBins = Array.from({length:twMax + 1}, (_, i) => { const v = {}; twL.filter(e => e.c.tw === i).forEach(e => { const g = TGROUP[e.c.ty]; v[g] = (v[g] || 0) + e.n; }); return {label:String(i), title:'Twilight ' + i, act:'tw:' + i, v}; });
  }
  const twPanel = panel('s5', 'Twilight curve', legend(twKeys, twCol) + cols(twBins, twKeys, twCol), `<div class="seg"><button data-twm="side" class="${TWMODE === 'side' ? 'on' : ''}">Side</button><button data-twm="type" class="${TWMODE === 'type' ? 'on' : ''}">Type</button></div>`);

  // scatter
  const chars = L.filter(e => AX.who.includes(e.c.ty) && e.c[AX.x] != null && e.c[AX.y] != null);
  const axSel = (id, v) => `<select class="sel" data-ax="${id}">${Object.entries(AXN).map(([k, n]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const who = ['Companion','Ally','Minion'].map(t => `<button class="chip ${AX.who.includes(t) ? 'on' : ''}" data-who="${t}">${t}</button>`).join('');
  const scPanel = panel('s7', 'Characters', `<div class="bar" style="margin-bottom:6px">${who}</div>` + scatter(chars, AX.x, AX.y), `${axSel('x', AX.x)}<span class="sub">vs</span>${axSel('y', AX.y)}`);

  // heatmap culture x type
  const types = TYPES.filter(t => t !== 'Site' && t !== 'The One Ring' && L.some(e => e.c.ty === t));
  const hm = {}; let hmMax = 1;
  L.forEach(e => { const k = e.c.cu + '|' + e.c.ty; hm[k] = (hm[k] || 0) + e.n; hmMax = Math.max(hmMax, hm[k]); });
  const cell = (cu, t) => { const v = hm[cu + '|' + t] || 0; const a = v ? .12 + .88 * Math.sqrt(v / hmMax) : 0; return `<td style="background:${v ? `rgba(236,236,236,${a.toFixed(2)})` : 'rgb(255 255 255/.03)'};color:${a > .55 ? '#141414' : 'var(--ink2)'}" data-act="cu:${cu}|ty:${t}" ${tipAttr(`<b>${cu} · ${t}</b><div class="tr"><span>Cards</span><b>${v}</b></div>`)}>${v || ''}</td>`; };
  const hmPanel = panel('s5', 'Culture × Type', `<div class="wrapx"><table class="hm"><tr><th></th>${types.map(t => `<th title="${t}">${SHORT[t] || t}</th>`).join('')}</tr>${cults.map(cu => `<tr><th class="r" data-act="cu:${cu}" style="cursor:pointer">${glyph(cu, 18)}</th>${types.map(t => cell(cu, t)).join('')}</tr>`).join('')}</table></div>`);

  // keywords, races, phases
  const cnt = (f) => { const m = {}; L.forEach(e => f(e.c).forEach(k => { if (k) m[k] = (m[k] || 0) + e.n; })); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const kws = cnt(c => (c.kw || []).map(k => k.replace(/[+\d]/g, '').trim()).filter(k => k !== 'Support Area')).slice(0, 14);
  const races = cnt(c => [c.race]).slice(0, 14);
  const phases = cnt(c => c.ty === 'Event' ? (c.tm || []) : []);
  const one = (arr, act, col) => hbars(arr.map(([k, v]) => ({label:k, v:{Cards:v}, act:act(k)})), ['Cards'], {Cards:col}, {lw:110, bh:14, gap:6});
  const kwPanel = panel('s4', 'Keywords', kws.length ? one(kws, k => 'q:kw:' + k.toLowerCase().replace(/ /g, ''), '#bababa') : '<div class="sub">—</div>');
  const racePanel = panel('s4', 'Races', races.length ? one(races, k => 'q:race:' + k.toLowerCase(), '#bababa') : '<div class="sub">—</div>');
  const phPanel = panel('s4', 'Event phases', phases.length ? one(phases, k => 'q:phase:' + k.toLowerCase(), '#bababa') : '<div class="sub">—</div>');

  // sites
  const blks = [...new Set(sites.map(e => e.c.blk))].filter(Boolean);
  const BC = {Fellowship:'#d9b46a', Towers:'#7fb0e0', King:'#e0735a'};
  const sBins = Array.from({length:9}, (_, i) => { const v = {}; sites.filter(e => e.c.site === i + 1).forEach(e => v[e.c.blk] = (v[e.c.blk] || 0) + e.n); return {label:String(i + 1), title:'Site ' + (i + 1), act:'q:t:site site:' + (i + 1), v}; });
  const sitePanel = sites.length ? panel('s6', 'Site path', (blks.length > 1 ? legend(blks, BC) : '') + cols(sBins, blks, BC, {h:180})) : '';

  // rarity by side
  const rk = RAR.filter(r => [...L, ...sites].some(e => e.c.r === r));
  const RC = {C:'#bdb7a8', U:'#9fc3d8', R:'#e2c271', 'R+':'#f09a5e', P:'#c8a2e8'};
  const rRows = [['Free Peoples', 'FP'], ['Shadow', 'S'], ['Sites', 'Site']].map(([n, k]) => { const v = {}; (k === 'Site' ? sites : L).filter(e => e.c.sk === k).forEach(e => v[RARN[e.c.r]] = (v[RARN[e.c.r]] || 0) + e.n); return {label:n, v, act:'sk:' + k}; }).filter(r => Object.keys(r.v).length);
  const rNames = rk.map(r => RARN[r]); const rCol = {}; rk.forEach(r => rCol[RARN[r]] = RC[r]);
  const rarPanel = panel(sites.length ? 's6' : 's12', 'Rarity', legend(rNames, rCol) + `<div style="margin-top:8px">${hbars(rRows, rNames, rCol, {lw:100, bh:22})}</div>`);

  // cube comparison (ignores filters except query; shows culture share per cube)
  const cmpCubes = CUBE_KEYS;
  const share = {}; cmpCubes.forEach(k => { const e = counted(entries(k), k); const t = sum(e, W); share[k] = {}; e.forEach(x => share[k][x.c.cu] = (share[k][x.c.cu] || 0) + x.n / t); });
  const cmpC = CULT_ORDER.filter(cu => cmpCubes.some(k => share[k][cu]));
  const cmpPanel = panel('s12', 'Cube comparison · culture share', `<div class="wrapx"><table class="hm" style="width:100%"><tr><th></th>${cmpCubes.map(k => `<th style="text-align:left"><a href="#/${k}/analysis" style="color:${k === S.cube ? 'var(--ink)' : 'var(--ink2)'}">${CUBES[k].name}</a></th>`).join('')}</tr>${cmpC.map(cu => `<tr><th class="r">${glyph(cu, 18)}</th>${cmpCubes.map(k => { const v = share[k][cu] || 0; return `<td style="text-align:left;cursor:default;width:auto;padding:0 6px" ${tipAttr(`<b>${CUBES[k].name} · ${cu}</b><div class="tr"><span>Share</span><b>${(v * 100).toFixed(1)}%</b></div>`)}><div style="display:flex;align-items:center;gap:6px"><div style="height:10px;border-radius:3px;background:${CULT[cu]};width:${(v * 400).toFixed(1)}px;opacity:${k === S.cube ? 1 : .55}"></div><span style="color:var(--ink3);font-weight:600">${v ? (v * 100).toFixed(1) + '%' : ''}</span></div></td>`; }).join('')}</tr>`).join('')}</table></div>`);

  $('#dash').innerHTML = `<div class="panel s12">${tiles}</div>${cultPanel}${twPanel}${scPanel}${hmPanel}${kwPanel}${racePanel}${phPanel}${sitePanel}${rarPanel}${S.cube === 'pool' ? '' : cmpPanel}`;
  // scatter click order
  const ord = chars.map(e => e.c.id).join(',');
  $$('#dash circle[data-id]').forEach(c => c.setAttribute('data-order', ord));
}

function onAct(a) {
  a.split('|').forEach(p => {
    const i = p.indexOf(':'); const k = p.slice(0, i), v = p.slice(i + 1);
    if (k === 'q') setQ(v);
    else if (k === 'tw') { S.f.tw = S.f.tw === v ? '' : v; syncHash(); }
    else { const arr = S.f[k]; if (!arr.includes(v)) arr.push(v); else if (!a.includes('|')) arr.splice(arr.indexOf(v), 1); syncHash(); }
  });
  draw();
}

window.AnalysisPage = function () {
  $('#main').innerHTML = `<div class="toolbar" id="fbar"></div><div class="dash" id="dash"></div>`;
  bindFilters($('#fbar'), () => draw());
  $('#dash').addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); if (a) return onAct(a.dataset.act);
    const m = e.target.closest('[data-twm]'); if (m) { TWMODE = m.dataset.twm; return drawBody(); }
    const w = e.target.closest('[data-who]'); if (w) { const t = w.dataset.who; const i = AX.who.indexOf(t); i < 0 ? AX.who.push(t) : AX.who.splice(i, 1); return drawBody(); }
  });
  $('#dash').addEventListener('change', e => { const s = e.target.closest('[data-ax]'); if (s) { AX[s.dataset.ax] = s.value; drawBody(); } });
  draw();
};
})();
