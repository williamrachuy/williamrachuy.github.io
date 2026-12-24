/* LotR TCG Cube — app */
(() => {
'use strict';
const D = window.CUBE_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- data ---------- */
const CARD = {};
D.cards.forEach(c => {
  c.cu = c.c || (c.ty === 'Site' ? 'Site' : 'Ring');
  c.sk = c.side || (c.ty === 'Site' ? 'Site' : 'Ring');
  c.name = c.t + (c.st ? ', ' + c.st : '');
  c.plain = norm(c.g.replace(/<[^>]+>/g, ' '));
  c.nameN = norm(c.name);
  c.kwN = (c.kw || []).map(k => norm(k.replace(/[+\d]/g, '')).trim());
  if (!c.rb) delete c.res; // resistance matters on a Ring-bearer only
  CARD[c.id] = c;
});
const CUBES = {}; D.cubes.forEach(q => CUBES[q.key] = q);
const CUBE_KEYS = D.cubes.map(q => q.key);
const SETN = {0:'Made for this cube',1:'The Fellowship of the Ring',2:'Mines of Moria',3:'Realms of the Elf-lords',4:'The Two Towers',5:"Battle of Helm's Deep",6:'Ents of Fangorn',7:'The Return of the King',8:'Siege of Gondor',9:'Reflections',10:'Mount Doom'};
const ROMAN = ['Own','I','II','III','IV','V','VI','VII','VIII','IX','X'];
const TYPES = ['Companion','Ally','Minion','Possession','Artifact','Condition','Event','Site','The One Ring'];
const RAR = ['C','U','R','R+','P'];
const RARN = {C:'Common',U:'Uncommon',R:'Rare','R+':'Rare+',P:'Promo'};
const SIDES = [['FP','Free Peoples'],['S','Shadow'],['Site','Sites'],['Ring','The One Ring']];
const COUNTS_IN = {}; // id -> {cubeKey:count}
D.cubes.forEach(q => q.list.forEach(([id, n]) => (COUNTS_IN[id] = COUNTS_IN[id] || {})[q.key] = n));
const OWN = c => /^own\//.test(c.img); // a picture of this site's own: the Ring-bearers Aragorn and Legolas, which no card site has
const IMG = c => OWN(c) ? c.img : c.img ? 'https://cdn.lotrtcgpc.net/cards/' + c.img : 'data:,'; // no picture: the card is written out (__fb)
/* Reflections was printed on foil only (foil.js). Its light needs leave to read the picture; without that it comes as a plain one. */
const FOIL = c => c.img && (c.set === 9 || c.set === 0) ? ` crossorigin="anonymous" data-foil="${c.id}"` : '';
/* Every list runs in this order, whatever it is grouped or sorted by: the Rings, the Ring-bearers, the card pool, the sites. */
const PARTS = [['The One Ring', 'Ring', 'Rings'], ['Ring-bearers', 'Ring-bearer', 'Ring-bearers'], null, ['Sites', 'site', 'sites']], POOL = 2;
const part = c => c.ty === 'The One Ring' ? 0 : c.rb ? 1 : c.ty === 'Site' ? 3 : POOL;
const copies = list => list.reduce((s, e) => s + e.n, 0);
/* What counts as cards of a cube is its card pool alone. A list without any (a search for Frodo, the sites) counts what it has;
   a drafted pool counts all of it. */
function counted(list, key) { if (key === 'pool') return list; const p = list.filter(e => part(e.c) === POOL); return p.length ? p : list; }
const size = (list, key) => copies(counted(list, key));
const WIKI = c => `https://lotrtcgwiki.com/wiki/lotr${String(c.set).padStart(2,'0')}${String(c.num).padStart(3,'0')}`;
/* The errata belong to Reflections: in the block cubes the cards play as printed. */
const errata = c => c.e && (S.page === 'rules' || S.cube === 'reflections' || (S.cube === 'pool' && (poolCube() || {}).from === 'reflections')) ? c.e : '';
const cultIdx = c => { const i = CULT_ORDER.indexOf(c); return i < 0 ? 99 : i; };
const isChar = c => c.ty === 'Companion' || c.ty === 'Ally' || c.ty === 'Minion';
const rarCls = r => r === 'R+' ? 'Rp' : r;

function poolCube() {
  try { const p = JSON.parse(localStorage.getItem('lotrcube.pool') || 'null'); if (p && p.list && p.list.length) return {key:'pool', name:'My Pool', from:p.cube, sets:[], list:p.list.filter(([id]) => CARD[id])}; } catch (e) {}
  return null;
}
function cubeOf(key) { return key === 'pool' ? poolCube() : CUBES[key]; }
/* A cube lists every card once (a reprint in another set is a card of its own: The Ruling Ring of sets 1, 4 and 7);
   its extra copies are only for the draft simulator. A drafted pool may hold several of one. */
function entries(key) { const q = cubeOf(key); return q ? q.list.map(([id, n]) => ({c: CARD[id], n: key === 'pool' ? n : 1})) : []; }

/* ---------- state ---------- */
const DEF = {q:'', cu:[], sk:[], ty:[], r:[], set:[], tw:'', view:'grid', sort:'num', dir:1, group:'cu', size:150};
const S = {cube:'fellowship', page:'home', f:{...DEF}, closed:new Set()};
try { const sz = +localStorage.getItem('lotrcube.size'); if (sz) DEF.size = sz; const v = localStorage.getItem('lotrcube.view'); if (v) DEF.view = v; } catch (e) {}

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const f = {...DEF};
  if (qs) new URLSearchParams(qs).forEach((v, k) => {
    if (['cu','sk','ty','r','set'].includes(k)) f[k] = v ? v.split(',') : [];
    else if (k === 'dir' || k === 'size') f[k] = +v;
    else if (k in f) f[k] = v;
  });
  S.f = f;
  if (!parts.length) { S.page = 'home'; return; }
  if (parts[0] === 'rules') { S.page = 'rules'; return; }
  S.cube = cubeOf(parts[0]) ? parts[0] : 'fellowship';
  S.page = parts[1] || 'list';
}
function qsOf(f) {
  const p = new URLSearchParams();
  for (const k in f) {
    const v = f[k], d = DEF[k];
    if (Array.isArray(v)) { if (v.length) p.set(k, v.join(',')); }
    else if (v !== d && v !== '' && v != null) p.set(k, v);
  }
  const s = p.toString(); return s ? '?' + s : '';
}
function href(cube, page, f) { return `#/${cube}/${page}${f ? qsOf(f) : ''}`; }
function syncHash() { history.replaceState(null, '', href(S.cube, S.page, S.f)); }

/* ---------- query language ---------- */
const OPS = {':':(a,b)=>a==b,'=':(a,b)=>a==b,'!=':(a,b)=>a!=b,'<':(a,b)=>a<b,'>':(a,b)=>a>b,'<=':(a,b)=>a<=b,'>=':(a,b)=>a>=b};
const NUMK = {tw:'tw',cost:'tw',twilight:'tw',str:'str',strength:'str',vit:'vit',vitality:'vit',res:'res',resistance:'res',site:'site',set:'set',num:'num'};
function parseQ(q) {
  const out = [];
  const re = /(-)?(\w+)(>=|<=|!=|:|=|<|>)("[^"]*"|\S+)|(-)?"([^"]*)"|(-)?(\S+)/g; let m;
  while ((m = re.exec(q))) {
    if (m[2]) out.push({neg:!!m[1], k:m[2].toLowerCase(), op:m[3], v:m[4].replace(/"/g, '')});
    else if (m[6] != null) out.push({neg:!!m[5], k:'', v:m[6]});
    else out.push({neg:!!m[7], k:'', v:m[8]});
  }
  return out;
}
function testTok(c, t) {
  const v = norm(t.v), k = t.k;
  if (!k && c.rb && (/^ring-?bearers?$/.test(v) || (v === 'alternate' && c.t !== 'Frodo'))) return true;
  if (!k) return c.nameN.includes(v) || c.plain.includes(v) || norm(c.race).includes(v);
  if (NUMK[k]) { const x = c[NUMK[k]]; if (x == null) return false; return OPS[t.op](+x, +t.v); }
  switch (k) {
    case 'c': case 'cu': case 'culture': return norm(c.cu).startsWith(v);
    case 't': case 'type': return v === 'character' ? isChar(c) : norm(c.ty).startsWith(v) || (v === 'ring' && c.ty === 'The One Ring');
    case 'r': case 'rarity': return norm(c.r) === v;
    case 'race': return norm(c.race).startsWith(v);
    case 'kw': case 'k': case 'keyword': return c.kwN.some(x => x.startsWith(v));
    case 'o': case 'text': return c.plain.includes(v);
    case 'n': case 'name': return c.nameN.includes(v);
    case 'side': return v.startsWith('f') ? c.sk === 'FP' : v.startsWith('s') ? (v.startsWith('si') ? c.sk === 'Site' : c.sk === 'S') : false;
    case 'sig': case 'signet': return norm(c.sig).startsWith(v);
    case 'phase': case 'tm': return (c.tm || []).some(x => norm(x).startsWith(v)) || c.plain.includes(v + ':');
    case 'item': case 'ic': return (c.ic || []).some(x => norm(x).includes(v));
    case 'is': return v === 'unique' ? c.u : v === 'errata' ? !!errata(c) : v === 'rb' || v === 'ringbearer' ? !!c.rb : v === 'character' ? isChar(c) : false;
  }
  return c.nameN.includes(norm(t.k + t.op + t.v));
}
function applyF(list, f, skip) {
  const toks = parseQ(f.q || '');
  let tw = null; if (f.tw !== '' && f.tw != null) tw = String(f.tw).split('-').map(Number);
  return list.filter(({c}) => {
    if (skip !== 'cu' && f.cu.length && !f.cu.includes(c.cu)) return false;
    if (skip !== 'sk' && f.sk.length && !f.sk.includes(c.sk)) return false;
    if (skip !== 'ty' && f.ty.length && !f.ty.includes(c.ty)) return false;
    if (skip !== 'r' && f.r.length && !f.r.includes(c.r)) return false;
    if (skip !== 'set' && f.set.length && !f.set.includes(String(c.set))) return false;
    if (skip !== 'tw' && tw) { if (c.tw == null || c.ty === 'Site' || c.tw < tw[0] || c.tw > (tw[1] ?? tw[0])) return false; }
    for (const t of toks) if (testTok(c, t) === t.neg) return false;
    return true;
  });
}
const SORTS = {
  num:   (a, b) => a.c.set - b.c.set || a.c.num - b.c.num,
  name:  (a, b) => a.c.name.localeCompare(b.c.name),
  tw:    (a, b) => (a.c.tw ?? 99) - (b.c.tw ?? 99),
  str:   (a, b) => (b.c.str ?? -99) - (a.c.str ?? -99),
  vit:   (a, b) => (b.c.vit ?? -99) - (a.c.vit ?? -99),
  res:   (a, b) => (b.c.res ?? -99) - (a.c.res ?? -99),
  site:  (a, b) => (a.c.site ?? 99) - (b.c.site ?? 99),
  cu:    (a, b) => cultIdx(a.c.cu) - cultIdx(b.c.cu),
  ty:    (a, b) => TYPES.indexOf(a.c.ty) - TYPES.indexOf(b.c.ty),
  r:     (a, b) => RAR.indexOf(b.c.r) - RAR.indexOf(a.c.r),
  n:     (a, b) => b.n - a.n,
};
function sortList(list, key, dir) {
  const f = SORTS[key] || SORTS.num;
  return list.slice().sort((a, b) => (f(a, b) * dir) || SORTS.cu(a, b) || SORTS.tw(a, b) || SORTS.num(a, b));
}
const GROUPS = {
  cu:  {name:'Culture', key:c => c.cu, order:k => cultIdx(k), label:k => `${glyph(k)}<h3>${k}</h3>`},
  ty:  {name:'Type', key:c => c.ty, order:k => TYPES.indexOf(k), label:k => `<h3>${k}</h3>`},
  sk:  {name:'Side', key:c => c.sk, order:k => SIDES.findIndex(s => s[0] === k), label:k => `<h3>${SIDES.find(s => s[0] === k)[1]}</h3>`},
  tw:  {name:'Twilight', key:c => c.tw ?? '–', order:k => +k, label:k => `${twi(+k, 24)}<h3>Twilight ${k}</h3>`},
  set: {name:'Set', key:c => c.set, order:k => +k, label:k => `<h3>${ROMAN[k]} · ${SETN[k]}</h3>`},
  r:   {name:'Rarity', key:c => c.r, order:k => RAR.indexOf(k), label:k => `<h3><span class="rar ${rarCls(k)}">${k}</span> ${RARN[k]}</h3>`},
  race:{name:'Race', key:c => c.race || '—', order:k => k === '—' ? 'zz' : k, label:k => `<h3>${k}</h3>`},
  none:{name:'None'},
};
function groupList(list, g) {
  const G = GROUPS[g], parts = PARTS.map((p, i) => ({k:p && p[0], own:true, items:list.filter(e => part(e.c) === i)}));
  if (!G || !G.key) return [{k:'all', items:parts.flatMap(p => p.items)}];
  const m = new Map();
  parts[POOL].items.forEach(e => { const k = G.key(e.c); if (!m.has(k)) m.set(k, []); m.get(k).push(e); });
  const pool = [...m.entries()].map(([k, items]) => ({k, items})).sort((a, b) => { const x = G.order(a.k), y = G.order(b.k); return x < y ? -1 : x > y ? 1 : 0; });
  return [...parts.slice(0, POOL), ...pool, ...parts.slice(POOL + 1)].filter(p => p.items.length);
}

/* ---------- rendering helpers ---------- */
function gtext(s) {
  return s.replace(/\[(\w+)\]/g, (m, k) => {
    if (k === 'T' || k === 'K') return `<sup>${k}</sup>`;
    let cu = k[0].toUpperCase() + k.slice(1).toLowerCase(); if (cu === 'Ringwraith') cu = 'Wraith';
    return CULT[cu] ? glyph(cu) : m;
  }).replace(/<helper>/g, '<span class="help">').replace(/<\/helper>/g, '</span>');
}
function fallback(c) {
  const st = [];
  if (c.str != null) st.push(stati('strength') + c.str);
  if (c.vit != null) st.push(stati('vitality') + c.vit);
  if (c.res != null) st.push(stati('resistance') + c.res);
  if (c.site != null && c.ty !== 'Site') st.push(stati('sitenum') + c.site);
  return `<div class="fb" style="--cc:${CULT[c.cu]}"><div class="ft">${c.ty === 'Site' ? `<span class="tw">${c.site}</span>` : c.tw != null ? twi(c.tw) : ''}<span>${c.u ? '<span class="uq">•</span>' : ''}${esc(c.t)}</span></div>${c.st ? `<div class="fs">${esc(c.st)}</div>` : ''}<div class="fs" style="font-style:normal;font-size:.85em">${glyph(c.cu, 14)} ${c.ty}${c.race ? ' · ' + c.race : ''}</div><div class="fx gtext">${gtext(c.g)}</div><div class="fst">${st.join(' ')}</div></div>`;
}
window.__fb = el => {
  if (el.crossOrigin != null) { el.removeAttribute('data-foil'); el.removeAttribute('crossorigin'); el.src = el.src; return; }
  const h = el.closest('[data-id]'); if (!h) return; const c = CARD[h.dataset.id]; el.outerHTML = fallback(c);
};
const imgTag = c => `<img loading="lazy" decoding="async"${FOIL(c)} src="${IMG(c)}" alt="${esc(c.name)}" onerror="__fb(this)">`;
function cardHTML(c, n, extra = '') {
  const cap = [n > 1 ? `<b class="ct-qty">×${n}</b>` : '', errata(c) ? '<span class="ct-er">Cube errata</span>' : '', c.tags ? `<span>${c.tags.join(' ')}</span>` : ''].filter(Boolean).join('');
  return `<div class="card${c.ty === 'Site' ? ' site' : ''}" data-id="${c.id}" style="--cc:${CULT[c.cu]}" ${extra}><div class="cf">${imgTag(c)}</div>${cap ? `<div class="ct-cap">${cap}</div>` : ''}</div>`;
}
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }
const statLine = c => [c.tw != null && c.ty !== 'Site' ? twi(c.tw, 16) : '', c.str != null ? `${stati('strength')}${c.str}` : '', c.vit != null ? `${stati('vitality')}${c.vit}` : '', c.res != null ? `${stati('resistance')}${c.res}` : '', c.site != null ? `${stati('sitenum')}${c.site}` : ''].filter(Boolean).join(' ');

/* ---------- header ---------- */
function header() {
  const cube = S.cube, pool = poolCube();
  const keys = [...CUBE_KEYS, ...(pool ? ['pool'] : [])];
  const tab = (p, ico, label) => `<a href="${href(cube, p, ['list','analysis'].includes(p) && ['list','analysis'].includes(S.page) ? S.f : null)}" class="${S.page === p ? 'on' : ''}" title="${label}" aria-label="${label}">${svgi(ico)}<span>${label}</span></a>`;
  $('#hdr').innerHTML = `
    <a class="brand" href="#/"><img class="mark" src="../assets/lotr-tcg-cardback.png" alt=""><div><b>LotR TCG Cube</b><small>Wrachuy's Cubes</small></div></a>
    ${S.page === 'home' || S.page === 'rules' ? '' : `<div class="cubesel">${keys.map(k => `<a href="${href(k, S.page === 'draft' && k === 'pool' ? 'list' : S.page)}" class="${k === cube ? 'on' : ''}">${BLOCK_ICON[k] ? `<img class="bi" src="${GEMPI}cultures/${BLOCK_ICON[k]}.svg" alt="" onerror="this.remove()">` : ''}${cubeOf(k).name}</a>`).join('')}</div>`}
    <nav class="tabs">
      ${S.page === 'home' || S.page === 'rules' ? `<a href="#/fellowship/list" title="Cards" aria-label="Cards">${svgi('cards')}<span>Cards</span></a>` : tab('list', 'cards', 'Cards') + tab('analysis', 'chart', 'Analysis') + (cube === 'pool' ? '' : tab('packs', 'pack', 'Packs') + tab('draft', 'draft', 'Draft'))}
      <a href="#/rules" class="${S.page === 'rules' ? 'on' : ''}" title="Rules" aria-label="Rules">${svgi('rules')}<span>Rules</span></a>
    </nav>`;
}

/* ---------- home ---------- */
const FEATURE = {fellowship:['1_89','1_290','1_72'], towers:['4_73','4_89','4_154'], king:['7_228','7_81','7_221'], reflections:['9_14','9_48','9_52']};
function home() {
  const pool = poolCube();
  const tiles = [...D.cubes, ...(pool ? [pool] : [])].map(q => {
    const ents = entries(q.key);
    const tot = size(ents, q.key);
    const cults = CULT_ORDER.filter(k => k !== 'Site' && k !== 'Ring' && ents.some(e => e.c.cu === k));
    const feat = (FEATURE[q.key] || ents.filter(e => isChar(e.c)).slice(0, 3).map(e => e.c.id)).map(id => CARD[id]).filter(Boolean);
    return `<a class="cubetile" href="#/${q.key}/list">
      <div class="fan">${feat.map(c => cardHTML(c, 0, 'data-noopen')).join('')}</div>
      <h3>${BLOCK_ICON[q.key] ? `<img class="bi" src="${GEMPI}cultures/${BLOCK_ICON[q.key]}.svg" alt="" onerror="this.remove()">` : ''}${q.name}</h3>
      <div class="meta"><span>${q.sets.length ? q.sets.map(s => ROMAN[s]).join(' · ') : 'Draft pool'}</span><span><b style="color:var(--ink)">${tot}</b> cards${q.key === 'pool' && tot > ents.length ? ` · ${ents.length} unique` : ''}</span></div>
      <div class="cults">${cults.map(k => glyph(k, 22)).join('')}</div></a>`;
  }).join('');
  $('#main').innerHTML = `<div class="hero"><h1>The Lord of the Rings TCG Cube</h1></div><div class="cubes">${tiles}</div>`;
}

/* ---------- filters bar (shared by list & analysis) ---------- */
const filtered = f => !!(['cu','sk','ty','r','set'].some(k => f[k].length) || f.q || f.tw !== '');
function filterBar(all, opts = {}) {
  const f = S.f;
  const cnt = (k, v) => size(applyF(all, f, k).filter(e => (k === 'set' ? String(e.c.set) : e.c[k]) === v), S.cube);
  const cults = CULT_ORDER.filter(k => all.some(e => e.c.cu === k));
  const sets = [...new Set(all.map(e => e.c.set))].sort((a, b) => a - b);
  const types = TYPES.filter(t => all.some(e => e.c.ty === t));
  const tw = f.tw === '' ? null : String(f.tw).split('-').map(Number);
  const twMax = Math.max(...all.map(e => e.c.ty === 'Site' ? 0 : (e.c.tw || 0)));
  return `<div class="filters ${S.fopen ? '' : 'collapsed'}">
    <div class="fgroup">${SIDES.filter(([k]) => all.some(e => e.c.sk === k)).map(([k, n]) => `<button class="chip ${f.sk.includes(k) ? 'on' : ''}" data-tog="sk" data-v="${k}">${n}<span class="n">${cnt('sk', k)}</span></button>`).join('')}</div>
    <span class="sep"></span>
    <div class="fgroup">${cults.map(k => `<button class="ico ${f.cu.includes(k) ? 'on' : ''}" style="--cc:${CULT[k]}" data-tog="cu" data-v="${k}" title="${k} (${cnt('cu', k)})">${glyph(k)}</button>`).join('')}</div>
    <span class="sep"></span>
    <div class="fgroup">${types.map(t => `<button class="chip ${f.ty.includes(t) ? 'on' : ''}" data-tog="ty" data-v="${t}" title="${t}">${t === 'The One Ring' ? 'Ring' : t}<span class="n">${cnt('ty', t)}</span></button>`).join('')}</div>
    <span class="sep"></span>
    <div class="fgroup">${RAR.filter(r => all.some(e => e.c.r === r)).map(r => `<button class="chip ${f.r.includes(r) ? 'on' : ''}" data-tog="r" data-v="${r}" title="${RARN[r]}"><span class="rar ${rarCls(r)}">${r}</span></button>`).join('')}</div>
    ${sets.length > 1 ? `<span class="sep"></span><div class="fgroup">${sets.map(s => `<button class="chip ${f.set.includes(String(s)) ? 'on' : ''}" data-tog="set" data-v="${s}" title="${SETN[s]}">${ROMAN[s]}</button>`).join('')}</div>` : ''}
    <span class="sep"></span>
    <div class="rng" title="Twilight cost">${twi('x', 18)}<select class="sel" data-tw="0">${['', ...Array.from({length:twMax + 1}, (_, i) => i)].map(v => `<option value="${v}" ${tw && tw[0] === v ? 'selected' : ''}>${v === '' ? 'min' : v}</option>`).join('')}</select>–<select class="sel" data-tw="1">${['', ...Array.from({length:twMax + 1}, (_, i) => i)].map(v => `<option value="${v}" ${tw && (tw[1] ?? tw[0]) === v ? 'selected' : ''}>${v === '' ? 'max' : v}</option>`).join('')}</select></div>
    ${filtered(f) ? `<button class="btn sm" data-act="reset" style="margin-left:auto">Clear</button>` : ''}
  </div>`;
}
function bindFilters(root, rerender) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-tog]');
    if (b) { const k = b.dataset.tog, v = b.dataset.v; const a = S.f[k]; const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); syncHash(); rerender(); return; }
    if (e.target.closest('[data-act=reset]')) { Object.assign(S.f, {q:'', cu:[], sk:[], ty:[], r:[], set:[], tw:''}); syncHash(); rerender(true); }
  });
  root.addEventListener('change', e => {
    const s = e.target.closest('[data-tw]'); if (!s) return;
    const a = $$('[data-tw]', root).map(x => x.value);
    let lo = a[0] === '' ? null : +a[0], hi = a[1] === '' ? null : +a[1];
    if (lo == null && hi == null) S.f.tw = ''; else { lo = lo ?? 0; hi = hi ?? 99; if (hi < lo) [lo, hi] = [hi, lo]; S.f.tw = lo === hi ? String(lo) : `${lo}-${hi}`; }
    syncHash(); rerender();
  });
}

/* ---------- list page ---------- */
const QHELP = `<b>Search</b><div class="tr"><span>c:elven</span><span>culture</span></div><div class="tr"><span>t:minion</span><span>type</span></div><div class="tr"><span>tw&lt;=2  str&gt;=8</span><span>twilight, strength</span></div><div class="tr"><span>vit:4  res&gt;6  site:4</span><span>stats</span></div><div class="tr"><span>kw:fierce  race:orc</span><span>keyword, race</span></div><div class="tr"><span>o:"exert a"</span><span>game text</span></div><div class="tr"><span>phase:skirmish</span><span>phase</span></div><div class="tr"><span>is:unique  is:errata</span><span>flags</span></div><div class="tr"><span>-t:event</span><span>exclude</span></div>`;
function listPage() {
  const all = entries(S.cube);
  $('#main').innerHTML = `
    <div class="toolbar"><div class="bar">
      <div class="search"><input id="q" placeholder="Search cards…  e.g.  c:gondor t:companion str>=7" value="${esc(S.f.q)}" autocomplete="off" spellcheck="false"><button class="qclear" id="qx" aria-label="Clear the search" title="Clear">×</button><button class="qhelp" data-tip="${esc(QHELP)}" aria-label="How to search">?</button></div>
      <div class="seg" id="views">${[['grid','Visual'],['table','Table'],['text','Text']].map(([v, n]) => `<button data-view="${v}" class="${S.f.view === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <select class="sel" id="sort" title="Sort">${[['num','Number'],['name','Name'],['tw','Twilight'],['str','Strength'],['vit','Vitality'],['res','Resistance'],['site','Site #'],['cu','Culture'],['ty','Type'],['r','Rarity'],...(S.cube === 'pool' ? [['n','Copies']] : [])].map(([k, n]) => `<option value="${k}" ${S.f.sort === k ? 'selected' : ''}>Sort: ${n}</option>`).join('')}</select>
      <button class="btn" id="dir" title="Direction" style="width:38px;padding:0;justify-content:center">${S.f.dir > 0 ? '↑' : '↓'}</button>
      <select class="sel" id="group" title="Group">${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}" ${S.f.group === k ? 'selected' : ''}>Group: ${g.name}</option>`).join('')}</select>
      <div class="rng ${S.f.view === 'grid' ? '' : 'hide'}" id="szw" title="Card size"><input aria-label="Card size"  type="range" id="size" min="90" max="300" step="10" value="${S.f.size}"></div>
      <button class="btn mob" id="ftog">Filters<span id="fcnt"></span></button>
      <span class="count" id="count"></span>
    </div></div>
    <div id="fbar"></div>
    <div id="out"></div>`;
  const rer = full => { if (full) $('#q').value = S.f.q; drawList(all); };
  bindFilters($('#fbar'), rer);
  let tmr; $('#q').addEventListener('input', e => { clearTimeout(tmr); tmr = setTimeout(() => { S.f.q = e.target.value; syncHash(); drawList(all); }, 120); });
  $('#qx').onclick = () => { clearTimeout(tmr); S.f.q = $('#q').value = ''; $('#q').focus(); syncHash(); drawList(all); };
  $('#views').onclick = e => { const b = e.target.closest('[data-view]'); if (!b) return; S.f.view = b.dataset.view; try { localStorage.setItem('lotrcube.view', S.f.view); } catch (x) {} $$('#views button').forEach(x => x.classList.toggle('on', x === b)); $('#szw').classList.toggle('hide', S.f.view !== 'grid'); syncHash(); drawList(all); };
  $('#sort').onchange = e => { S.f.sort = e.target.value; S.f.dir = 1; $('#dir').textContent = '↑'; syncHash(); drawList(all); };
  $('#dir').onclick = e => { S.f.dir *= -1; e.currentTarget.textContent = S.f.dir > 0 ? '↑' : '↓'; syncHash(); drawList(all); };
  $('#group').onchange = e => { S.f.group = e.target.value; syncHash(); drawList(all); };
  $('#size').oninput = e => { S.f.size = +e.target.value; $('#out').style.setProperty('--cw', S.f.size + 'px'); try { localStorage.setItem('lotrcube.size', S.f.size); } catch (x) {} };
  $('#size').onchange = () => syncHash();
  $('#ftog').onclick = () => { S.fopen = !S.fopen; $('#fbar .filters').classList.toggle('collapsed', !S.fopen); };
  drawList(all);
}
let CUR_ORDER = [];
/* "360 cards"; with a search or a filter "12 / 360", and after it what was found outside the card pool: "1 Ring · 3 Ring-bearers" */
function countHTML(list, all) {
  const whole = size(all, S.cube);
  if (!filtered(S.f)) return `<b>${whole}</b> cards`;
  if (S.cube === 'pool') return `<b>${copies(list)}</b> / ${whole}`;
  const n = PARTS.map((p, i) => copies(list.filter(e => part(e.c) === i)));
  const out = PARTS.map((p, i) => p && n[i] ? `<b>${n[i]}</b> ${p[n[i] === 1 ? 1 : 2]}` : '').filter(Boolean);
  if (n[POOL] || !out.length) out.unshift(`<b>${n[POOL]}</b> / ${whole}`);
  return out.join(' · ');
}
function drawList(all) {
  $('#fbar').innerHTML = filterBar(all);
  const list = sortList(applyF(all, S.f), S.f.sort, S.f.dir);
  CUR_ORDER = [];
  $('#count').innerHTML = countHTML(list, all);
  const nf = ['cu','sk','ty','r','set'].reduce((a, k) => a + S.f[k].length, 0) + (S.f.tw !== '' ? 1 : 0);
  if ($('#fcnt')) $('#fcnt').textContent = nf ? ` · ${nf}` : '';
  const out = $('#out'); out.style.setProperty('--cw', S.f.size + 'px');
  if (!list.length) { out.innerHTML = `<div style="text-align:center;padding:60px;color:var(--ink3)">No cards match.</div>`; return; }
  const groups = groupList(list, S.f.group), G = GROUPS[S.f.group];
  const maxG = Math.max(...groups.map(g => copies(g.items)));
  out.innerHTML = groups.map(g => {
    g.items.forEach(e => CUR_ORDER.push(e.c.id));
    const n = copies(g.items);
    const gid = S.f.group + ':' + g.k;
    const head = G.label ? `<div class="ghead" data-g="${esc(gid)}" style="--cc:${S.f.group === 'cu' && CULT[g.k] || 'var(--ink-3)'}">${g.own ? `<h3>${g.k}</h3>` : G.label(g.k)}<span class="n">${n}</span><span class="bar2"><i style="width:${(n / maxG * 100).toFixed(1)}%"></i></span></div>` : '';
    let body;
    if (S.f.view === 'table') body = tableHTML(g.items);
    else if (S.f.view === 'text') body = `<div class="spoil">${g.items.map(spoilHTML).join('')}</div>`;
    else body = `<div class="grid">${g.items.map(e => cardHTML(e.c, e.n)).join('')}</div>`;
    return `<section class="group ${S.closed.has(gid) ? 'closed' : ''}">${head}<div class="gbody">${body}</div></section>`;
  }).join('');
}
function tableHTML(items) {
  const many = items.some(e => e.n > 1);
  const cols = [['num','#'],['name','Name'],['cu',''],['ty','Type'],['tw','Tw'],['str','Str'],['vit','Vit'],['res','Res/Site'],['r','R'],...(many ? [['n','×']] : []),['','Game text']];
  return `<div class="wrapx"><table class="tbl"><thead><tr>${cols.map(([k, n]) => `<th data-sort="${k}" class="${S.f.sort === k ? 'on' : ''}">${n}${S.f.sort === k ? (S.f.dir > 0 ? ' ↑' : ' ↓') : ''}</th>`).join('')}</tr></thead><tbody>${items.map(({c, n}) => `
    <tr data-id="${c.id}" data-peek="${c.id}"><td class="num">${c.n}</td><td class="nm">${c.u ? '<span class="uq">•</span>' : ''}${esc(c.t)}${c.st ? `<small>${esc(c.st)}</small>` : ''}${errata(c) ? ' <span class="rar" style="width:auto">errata</span>' : ''}</td>
    <td>${glyph(c.cu)}</td><td style="white-space:nowrap">${c.ty === 'The One Ring' ? 'Ring' : c.ty}${c.race ? `<span class="sub"> · ${c.race}</span>` : ''}</td>
    <td class="st">${c.ty === 'Site' || c.tw == null ? '' : twi(c.tw, 20)}</td><td class="st">${c.str ?? ''}</td><td class="st">${c.vit ?? ''}</td><td class="st">${c.res ?? (c.site != null ? `<span class="sub">${c.site}</span>` : '')}</td>
    <td><span class="rar ${rarCls(c.r)}">${c.r}</span></td>${many ? `<td class="st">${n > 1 ? n : ''}</td>` : ''}<td class="gt gtext">${gtext(c.g)}</td></tr>`).join('')}</tbody></table></div>`;
}
function spoilHTML({c, n}) {
  return `<div class="sp" data-id="${c.id}" data-peek="${c.id}" style="--cc:${CULT[c.cu]}"><img src="${IMG(c)}" loading="lazy" alt="" onerror="this.style.visibility='hidden'"><div class="b">
    <div class="t">${c.u ? '<span class="uq">•</span>' : ''}${esc(c.t)}${n > 1 ? ` <span class="sub">×${n}</span>` : ''}</div>
    <div class="m">${glyph(c.cu, 16)}<span>${c.ty}${c.race ? ' · ' + c.race : ''}</span><span>${statLine(c)}</span><span class="rar ${rarCls(c.r)}">${c.r}</span></div>
    ${c.st ? `<div class="sub" style="font-style:italic;margin:-2px 0 4px">${esc(c.st)}</div>` : ''}
    <div class="g gtext">${gtext(errata(c) || c.g)}</div></div></div>`;
}

/* ---------- card modal ---------- */
let MODAL = null;
function openCard(id, order) {
  const c = CARD[id]; if (!c) return;
  order = order || CUR_ORDER; const i = order.indexOf(id);
  closeCard();
  const inC = COUNTS_IN[id] || {};
  const stats = [];
  if (c.tw != null && c.ty !== 'Site') stats.push(['tw', 'twilight', c.tw, 'Twilight']);
  if (c.str != null) stats.push(['str', 'strength', c.str, 'Strength']);
  if (c.vit != null) stats.push(['vit', 'vitality', c.vit, 'Vitality']);
  if (c.res != null) stats.push(['res', 'resistance', c.res, 'Resistance']);
  if (c.site != null) stats.push(['site', 'sitenum', c.site, 'Site']);
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="mbox" role="dialog" aria-label="${esc(c.name)}">
    <button class="mclose" aria-label="Close">×</button>
    <div class="mimg" style="${c.ty === 'Site' ? 'width:min(440px,50vw)' : ''}">${cardHTML(c, 0)}</div>
    <div class="info">
      <div class="ttl">${glyph(c.cu)}<div><h2>${c.u ? '<span class="uq">•</span>' : ''}${esc(c.t)}</h2>${c.st ? `<div class="s">${esc(c.st)}</div>` : ''}</div></div>
      <div class="stats">${stats.map(([k, ic, v, n]) => `<div class="stat ${k}">${k === 'tw' ? twi(v, 22) : stati(ic)}<b>${v}</b><span>${n}</span></div>`).join('')}</div>
      <div class="gtext">${gtext(c.g) || '<span class="sub">No game text.</span>'}</div>
      ${errata(c) ? `<div class="errata"><span class="lbl">Cube errata</span><div class="gtext">${gtext(c.e)}</div></div>` : ''}
      <dl class="kv">
        <dt>Card</dt><dd>${c.n} · <span class="rar ${rarCls(c.r)}" style="width:auto">${RARN[c.r] || c.r}</span> · ${SETN[c.set]}</dd>
        <dt>Type</dt><dd>${c.cu === 'Ring' || c.cu === 'Site' ? '' : c.cu + ' '}${c.ty}${c.race ? ' · ' + c.race : ''}${c.ic ? ' · ' + c.ic.join(', ') : ''}${c.side ? ` · ${c.side === 'FP' ? 'Free Peoples' : 'Shadow'}` : ''}</dd>
        ${c.kw ? `<dt>Keywords</dt><dd class="pills">${c.kw.map(k => `<span class="pill" data-q="kw:${esc(k.replace(/[+\d]/g, '').trim().toLowerCase().replace(/ /g, ''))}">${esc(k)}</span>`).join('')}</dd>` : ''}
        ${c.sig ? `<dt>Signet</dt><dd>${c.sig}</dd>` : ''}
        ${c.home ? `<dt>Home</dt><dd>Site ${c.home}</dd>` : ''}
        ${c.blk ? `<dt>Block</dt><dd>${c.blk}${c.dir ? ' · ' + c.dir : ''}</dd>` : ''}
        <dt>In cubes</dt><dd class="pills">${Object.keys(inC).map(k => `<a class="pill" href="#/${k}/list">${CUBES[k].name}</a>`).join('')}</dd>
        ${c.img ? `<dt>Links</dt><dd class="pills">${OWN(c) ? '' : `<a class="pill" href="${WIKI(c)}" target="_blank" rel="noopener">${svgi('link')} Wiki</a>`}<a class="pill" href="${IMG(c)}" target="_blank" rel="noopener">${svgi('link')} Image</a></dd>` : ''}
      </dl>
    </div></div>
    ${i > 0 ? '<button class="mnav" data-nav="-1" style="left:10px">‹</button>' : ''}${i >= 0 && i < order.length - 1 ? '<button class="mnav" data-nav="1" style="right:10px">›</button>' : ''}`;
  document.body.appendChild(m); document.body.style.overflow = 'hidden';
  MODAL = {el:m, id, order};
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('.mclose')) return closeCard();
    const nv = e.target.closest('[data-nav]'); if (nv) return navCard(+nv.dataset.nav);
    const p = e.target.closest('[data-q]'); if (p) { closeCard(); location.hash = href(S.cube === 'pool' ? 'pool' : S.cube, 'list', {...DEF, q:p.dataset.q}); }
    if (e.target.closest('a.pill')) closeCard();
  });
  let sx = null;
  m.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, {passive:true});
  m.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) navCard(dx < 0 ? 1 : -1); sx = null; });
}
function navCard(d) { if (!MODAL) return; const i = MODAL.order.indexOf(MODAL.id) + d; if (i >= 0 && i < MODAL.order.length) openCard(MODAL.order[i], MODAL.order); }
function closeCard() { if (MODAL) { MODAL.el.remove(); MODAL = null; document.body.style.overflow = ''; } }
document.addEventListener('keydown', e => {
  if (!MODAL) { if (e.key === '/' && $('#q') && document.activeElement !== $('#q')) { e.preventDefault(); $('#q').focus(); } return; }
  if (e.key === 'Escape') closeCard(); else if (e.key === 'ArrowRight') navCard(1); else if (e.key === 'ArrowLeft') navCard(-1);
});

/* ---------- global delegation: card clicks, peek, tips ---------- */
document.addEventListener('click', e => {
  const th = e.target.closest('th[data-sort]');
  if (th && th.dataset.sort) { const k = th.dataset.sort; if (S.f.sort === k) S.f.dir *= -1; else { S.f.sort = k; S.f.dir = 1; } syncHash(); listPage(); return; }
  const gh = e.target.closest('.ghead[data-g]');
  if (gh) { const g = gh.dataset.g; S.closed.has(g) ? S.closed.delete(g) : S.closed.add(g); gh.parentElement.classList.toggle('closed'); return; }
  if (MODAL) return;
  const el = e.target.closest('[data-id]');
  if (el && !el.closest('[data-noopen]') && $('#main').contains(el)) { const ord = el.closest('[data-order]'); openCard(el.dataset.id, ord ? ord.dataset.order.split(',') : CUR_ORDER); }
});
const canHover = matchMedia('(hover:hover)').matches;
const peek = document.createElement('div'); peek.id = 'peek'; document.body.appendChild(peek);
const tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip);
function place(el, e, w) {
  const W = innerWidth, H = innerHeight, h = el.offsetHeight || 350;
  let x = e.clientX + 18, y = e.clientY - h / 2;
  if (x + w > W - 8) x = e.clientX - w - 18;
  y = Math.max(8, Math.min(H - h - 8, y));
  el.style.left = x + 'px'; el.style.top = y + 'px';
}
document.addEventListener('mousemove', e => {
  if (!canHover) return;
  const p = e.target.closest('[data-peek]');
  if (p && !MODAL && CARD[p.dataset.peek].img) { const c = CARD[p.dataset.peek]; if (peek.dataset.id !== c.id) { peek.dataset.id = c.id; peek.innerHTML = `<img${FOIL(c)} src="${IMG(c)}" alt="">`; peek.style.width = c.ty === 'Site' ? '340px' : '250px'; } peek.style.display = 'block'; place(peek, e, peek.offsetWidth); }
  else peek.style.display = 'none';
  const t = e.target.closest('[data-tip]');
  if (t) { tip.innerHTML = t.dataset.tip; tip.style.display = 'block'; place(tip, e, tip.offsetWidth); }
  else tip.style.display = 'none';
});
document.addEventListener('touchstart', () => { tip.style.display = 'none'; }, {passive:true});

/* expose shared helpers for other modules */
window.LC = {D, CARD, CUBES, CUBE_KEYS, S, $, $$, esc, IMG, SETN, ROMAN, TYPES, RAR, RARN, SIDES, cubeOf, entries, applyF, sortList, part, counted, cardHTML, gtext, glyph, svgi, openCard, closeCard, toast, statLine, isChar, rarCls, href, syncHash, filterBar, bindFilters, poolCube, DEF, cultIdx, imgTag};

/* ---------- router ---------- */
function render() {
  parseHash(); closeCard(); peek.style.display = 'none'; tip.style.display = 'none';
  header();
  const P = S.page;
  document.title = P === 'home' ? 'LotR TCG Cube' : P === 'rules' ? 'Rules · LotR TCG Cube' : `${cubeOf(S.cube).name} · ${P[0].toUpperCase() + P.slice(1)} · LotR TCG Cube`;
  if (P === 'home') home();
  else if (P === 'rules') window.RulesPage();
  else if (P === 'analysis') window.AnalysisPage();
  else if (P === 'packs') window.PacksPage();
  else if (P === 'draft') window.DraftPage();
  else listPage();
  if (!window.__keepScroll) scrollTo(0, 0); window.__keepScroll = false;
}
window.LC.render = render;
addEventListener('hashchange', render);
addEventListener('DOMContentLoaded', render);
})();
