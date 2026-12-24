/* Packs + simulated draft */
(() => {
'use strict';
const {CARD, S, $, $$, esc, cubeOf, cardHTML, glyph, svgi, openCard, toast, isChar, applyF, sortList, DEF} = window.LC;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const BACK = '<div class="back"></div>';
const cat = c => c.ty === 'The One Ring' ? 'ring' : c.rb ? 'rb' : c.ty === 'Site' ? 'site' : c.sk === 'FP' ? (c.ty === 'Companion' ? 'comp' : 'fp') : 'sh';

/* ================= PACKS ================= */
let PK = {src:'all', size:12, face:'down', cards:[]};
window.PacksPage = function () {
  const srcs = [['all','All'],['fp','Free Peoples'],['sh','Shadow'],['comp','Companions'],['site','Sites']];
  $('#main').innerHTML = `
    <div class="toolbar"><div class="bar">
      <div class="seg">${srcs.map(([k, n]) => `<button data-src="${k}" class="${PK.src === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg">${[9, 12, 15].map(n => `<button data-size="${n}" class="${PK.size === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg"><button data-face="down" class="${PK.face === 'down' ? 'on' : ''}">Face down</button><button data-face="up" class="${PK.face === 'up' ? 'on' : ''}">Face up</button></div>
      <button class="btn gold" id="deal">${svgi('pack')}Open pack</button>
      <button class="btn" id="flipall">Reveal all</button>
    </div></div>
    <div class="packgrid" id="pack" style="--cw:170px"></div>`;
  $('#main').onclick = e => {
    const b = e.target.closest('[data-src],[data-size],[data-face]');
    if (b) { if (b.dataset.src) PK.src = b.dataset.src; if (b.dataset.size) PK.size = +b.dataset.size; if (b.dataset.face) PK.face = b.dataset.face; window.PacksPage(); return; }
    if (e.target.closest('#deal')) return deal();
    if (e.target.closest('#flipall')) { $$('#pack .flip').forEach((f, i) => setTimeout(() => f.classList.add('up'), i * 60)); return; }
    const f = e.target.closest('.flip');
    if (f) { if (!f.classList.contains('up')) f.classList.add('up'); else openCard(f.dataset.cid, PK.cards); }
  };
  if (PK.cards.length && PK.cube === S.cube) drawPack(false); else deal();
};
function deal() {
  const pool = shuffle(cubeOf(S.cube).list.map(([id]) => id).filter(id => { const k = cat(CARD[id]); return PK.src === 'all' ? k === 'fp' || k === 'comp' || k === 'sh' : PK.src === 'comp' ? k === 'comp' : PK.src === 'fp' ? k === 'fp' || k === 'comp' : k === PK.src; }));
  PK.cards = pool.slice(0, PK.size); PK.cube = S.cube; drawPack(true);
}
function drawPack(anim) {
  $('#pack').innerHTML = PK.cards.map(id => { const c = CARD[id]; return `<div class="flip" data-cid="${id}" data-noopen><div class="in"><div class="bk">${BACK}</div><div class="fc">${cardHTML(c, 0, 'data-noopen')}</div></div></div>`; }).join('');
  if (PK.face === 'up') $$('#pack .flip').forEach((f, i) => anim ? setTimeout(() => f.classList.add('up'), 80 + i * 70) : f.classList.add('up'));
}

/* ================= DRAFT ================= */
/* The draft of the tables at adividiardi.com/lotr, against bots. A die decides who begins. Then the card pool, by one of three
   methods, and after it, in open picks, Frodo, the One Ring and the nine sites. In Reflections the Ring-bearer comes first, chosen
   or dealt at random, and there is no Frodo. However it is drafted, a player ends with 45 Free Peoples cards, 45 Shadow cards,
   a Ring-bearer, a Ring and nine sites. */
const RW = {C:1, U:1.6, R:2.3, 'R+':2.6, P:2};
const PER = 45, PACK = 12, PICKS = 3, DIE = 20, TOTAL = 2 * PER + 11;
const SHAPE = 2; // a draft saved in another shape is forgotten
const METHODS = {
  hunter:     ['Hunter-Scavenger', 'One drafts Free Peoples while the other drafts Shadow, then you swap packs.'],
  booster:    ['Booster', 'Everyone takes a card from a pack and passes the rest on.'],
  rotisserie: ['Rotisserie', 'The whole cube lies open: one side each a turn, shown once both have picked.'],
};
const bearersOf = key => cubeOf(key).list.map(([id]) => id).filter(id => CARD[id].rb && CARD[id].t !== 'Frodo');
const methodsFor = (key, n) => [...(n === 2 ? ['hunter'] : []), 'booster', ...(bearersOf(key).length ? ['rotisserie'] : [])];
let DR = null; // draft state
const freshUI = () => ({sel:null, view:0, find:[{q:'', cu:[]}, {q:'', cu:[]}]}); // find: what a rotisserie shows of Free Peoples and of Shadow
let UI = freshUI();
const save = () => { try { localStorage.setItem('lotrcube.draft', JSON.stringify(DR)); } catch (e) {} };
const load = () => { try { const d = JSON.parse(localStorage.getItem('lotrcube.draft') || 'null'); return d && d.shape === SHAPE ? d : null; } catch (e) { return null; } };

/* a total as packs of at most 12, the larger ones last */
const split = t => { const r = Math.ceil(t / PACK), b = Math.floor(t / r), x = t - b * r; return Array.from({length:r}, (_, i) => b + (i >= r - x ? 1 : 0)); };
/* booster packs as [cards, picks]; four seats take a block cube to its last card, so there every card dealt is drafted */
function boosterPlan(n, nComp) {
  if (n < 4) return {comp:[[11, 8]], fp:[[12, 9], [12, 9], [12, 9], [13, 10]], sh:Array(5).fill([12, 9])};
  const each = Math.min(8, Math.floor(nComp / n)), all = t => split(t).map(k => [k, k]);
  return {comp:each ? [[each, each]] : null, fp:all(PER - each), sh:all(PER)};
}

function rollDie(names) {
  const rows = []; let thr = names.map((_, i) => i);
  do {
    const row = names.map((_, i) => thr.includes(i) ? 1 + (Math.random() * DIE | 0) : 0), top = Math.max(...row);
    rows.push(row); thr = thr.filter(i => row[i] === top);
  } while (thr.length > 1);
  const first = thr[0];
  return {first, text:rows.map(r => names.map((x, i) => r[i] ? `${x} ${r[i]}` : '').filter(Boolean).join(', ')).join(' · again: ') + ` · ${first ? names[first] + ' begins' : 'you begin'}`};
}
function newDraft(cubeKey, n, method, bearer) {
  const all = cubeOf(cubeKey).list.map(([id]) => id);
  const by = k => shuffle(all.filter(id => cat(CARD[id]) === k));
  const seats = Array.from({length:n}, (_, i) => ({name:i === 0 ? 'You' : 'Bot ' + i, bot:i > 0, pool:[]}));
  const die = rollDie(seats.map(s => s.name)), order = seats.map((_, i) => (die.first + i) % n);
  const phases = [], open = (label, pool) => { if (pool.length) phases.push({kind:'open', label, pool, turn:0, stays:pool.length < n}); };
  const note = ['Die roll: ' + die.text];
  const alternate = shuffle(bearersOf(cubeKey));
  if (alternate.length && bearer === 'random') {
    order.forEach((si, k) => seats[si].pool.push(alternate[k % alternate.length]));
    note.push('Ring-bearers: ' + order.map(si => `${seats[si].name} ${CARD[seats[si].pool[0]].t}`).join(', '));
  } else if (alternate.length) open('Ring-bearer', alternate);
  const comps = by('comp'), fp = by('fp'), sh = by('sh');
  if (method === 'booster') {
    const plan = boosterPlan(n, comps.length), nc = plan.comp ? Math.min(comps.length, n * plan.comp[0][0]) : 0;
    const boosters = (label, pool, packs) => phases.push({kind:'booster', label, pool, packs, round:0, picked:0, cur:null});
    if (plan.comp) boosters('Companions', comps.slice(0, nc), plan.comp);
    boosters('Free Peoples', shuffle(fp.concat(comps.slice(nc))), plan.fp); // the companions left over go in here
    boosters('Shadow', sh, plan.sh);
  } else {
    const pools = [shuffle(fp.concat(comps)), sh];
    phases.push(method === 'hunter' ? {kind:'hunter', label:'Hunter-Scavenger', pools, rounds:PER / PICKS, round:0} : {kind:'rotisserie', label:'Rotisserie', pools, turns:n * PER, turn:0});
  }
  if (!alternate.length) open('Frodo', by('rb'));
  open('The One Ring', by('ring'));
  const sites = by('site');
  for (let s = 1; s <= 9; s++) open('Site ' + s, sites.filter(id => CARD[id].site === s));
  DR = {shape:SHAPE, cube:cubeKey, n, method, seats, order, phases, pi:0, note, log:[], done:false, t:Date.now()};
  startPhase(); save();
}
const PH = () => DR.phases[DR.pi];

function startPhase() {
  const p = PH(); if (!p) { DR.done = true; return; }
  if (p.kind === 'booster') dealBooster(p);
  if (p.kind === 'hunter') dealPacks(p);
}
function dealBooster(p) {
  const [size, picks] = p.packs[p.round];
  const per = Math.min(size, Math.floor(p.pool.length / DR.n));
  if (per < 1) return nextPhase();
  p.cur = DR.seats.map(() => p.pool.splice(0, per));
  p.limit = Math.min(picks, per); p.picked = 0; p.dir = p.round % 2 ? -1 : 1;
}
/* A Free Peoples and a Shadow pack. Who begins sits at the Free Peoples pack in the first round, at the Shadow pack in the next. */
function dealPacks(p) {
  if (p.round >= p.rounds) return nextPhase();
  p.packs = p.pools.map(pool => ({cards:pool.splice(0, PACK).map(id => ({id, up:false})), left:[PICKS, PICKS]}));
  p.at = []; p.at[DR.order[0]] = p.round % 2; p.at[DR.order[1]] = 1 - p.round % 2; p.moved = [false, false];
}
function nextPhase() { DR.pi++; startPhase(); }

/* --- bot brain --- */
function score(seat, id) {
  const c = CARD[id]; let s = RW[c.r] || 1;
  if (isChar(c)) s += .7;
  if (c.ty === 'Site' || c.ty === 'The One Ring') return s + Math.random() * 2;
  const same = seat.pool.filter(x => { const d = CARD[x]; return d.sk === c.sk && d.cu === c.cu; }).length;
  const tops = topCults(seat, c.sk);
  s += Math.min(5, same) * .45;
  if (seat.pool.length > 12 && tops.length && !tops.slice(0, 2).includes(c.cu)) s -= 1.4;
  return s + Math.random() * 1.6;
}
function topCults(seat, sk) {
  const m = {}; seat.pool.forEach(x => { const d = CARD[x]; if (d.sk === sk) m[d.cu] = (m[d.cu] || 0) + 1; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]).map(e => e[0]);
}
const best = (seat, ids) => ids.reduce((b, id) => { const v = score(seat, id); return v > b.v ? {id, v} : b; }, {id:ids[0], v:-1e9}).id;

/* --- actions --- */
function tell(line) { DR.log.unshift(line); DR.log.length = Math.min(DR.log.length, 30); }
function take(si, id, from) {
  DR.seats[si].pool.push(id);
  const i = from.indexOf(id); if (i >= 0) from.splice(i, 1);
  if (si !== 0) tell(`${DR.seats[si].name}: ${CARD[id].name}`);
}
function openPick(id) {
  const p = PH(); const si = DR.order[p.turn];
  take(si, id, p.stays ? [...p.pool] : p.pool); p.turn++; // too few for everyone: they stay on the table, several players may take the same one
  if (p.turn >= DR.n || !p.pool.length) nextPhase();
}
function boosterPick(id) {
  const p = PH();
  take(0, id, p.cur[0]);
  for (let s = 1; s < DR.n; s++) if (p.cur[s].length) { // the others' picks from a pack are not seen
    const x = best(DR.seats[s], p.cur[s]); DR.seats[s].pool.push(x); p.cur[s].splice(p.cur[s].indexOf(x), 1);
  }
  p.picked++;
  if (p.picked >= p.limit || !p.cur[0].length) {
    p.round++; p.cur = null;
    if (p.round >= p.packs.length) nextPhase(); else dealBooster(p);
  } else {
    // pass
    const c = p.cur, n = DR.n; p.cur = c.map((_, i) => c[(i - p.dir + n) % n]);
  }
}
/* hunter-scavenger: both move at once, each at a pack of their own, then they change places */
const due = (p, si) => !p.moved[si] && p.packs[p.at[si]].left[si] > 0;
const canReveal = (pack, si) => pack.left[1 - si] > 0;
function packMove(si, idx, mode) {
  const p = PH(), pack = p.packs[p.at[si]], card = pack.cards[idx];
  p.moved[si] = true;
  if (mode === 'reveal') { card.up = true; if (si) tell(`${DR.seats[si].name} revealed ${CARD[card.id].name}`); }
  else { DR.seats[si].pool.push(card.id); pack.cards.splice(idx, 1); pack.left[si]--; if (si) tell(`${DR.seats[si].name} took ${card.up ? CARD[card.id].name : 'a hidden card'}`); }
  if (p.packs.every(k => k.left.every(l => l <= 0))) { p.round++; return dealPacks(p); }
  while (!DR.order.some(s => due(p, s))) { p.at = p.at.map(a => 1 - a); p.moved = [false, false]; }
}
function packBot(si) {
  const p = PH(), pack = p.packs[p.at[si]], seat = DR.seats[si];
  const ups = pack.cards.map((x, i) => [x, i]).filter(([x]) => x.up);
  const downs = pack.cards.map((x, i) => [x, i]).filter(([x]) => !x.up);
  const bu = ups.reduce((b, [x, i]) => { const v = score(seat, x.id); return v > b.v ? {i, v} : b; }, {i:-1, v:-1e9});
  if (bu.i >= 0 && (bu.v > 3.6 || !downs.length)) return packMove(si, bu.i, 'take');
  const [x, i] = downs[Math.random() * downs.length | 0];
  packMove(si, i, score(seat, x.id) > 3 || !canReveal(pack, si) ? 'take' : 'reveal');
}
/* rotisserie: in turn k one seat picks Free Peoples and the next one Shadow; both picks are shown together */
const pickers = p => [DR.order[p.turn % DR.n], DR.order[(p.turn + 1) % DR.n]]; // of Free Peoples, of Shadow
function rotisserieTurn(id) { // id: your pick, if it is your turn
  const p = PH(), who = pickers(p), got = who.map((si, side) => si === 0 ? id : best(DR.seats[si], p.pools[side]));
  got.forEach((x, side) => { const pool = p.pools[side]; pool.splice(pool.indexOf(x), 1); DR.seats[who[side]].pool.push(x); });
  const line = got.map((x, side) => `${DR.seats[who[side]].name} took ${CARD[x].name}`);
  line.forEach(tell); if (id) DR.note = line; else DR.note = [...DR.note, ...line].slice(-4);
  p.turn++;
  if (p.turn >= p.turns) nextPhase();
}
/* run bots until it's the human's turn */
function advance() {
  let guard = 0;
  while (!DR.done && guard++ < 500) {
    const p = PH(); if (!p) { DR.done = true; break; }
    if (p.kind === 'open') { const si = DR.order[p.turn]; if (si === 0) break; openPick(best(DR.seats[si], p.pool)); continue; }
    if (p.kind === 'hunter') { if (!due(p, 1)) break; packBot(1); continue; }
    if (p.kind === 'rotisserie') { if (pickers(p).includes(0)) break; rotisserieTurn(); continue; }
    break; // booster waits on human
  }
  save();
}

/* --- UI --- */
window.DraftPage = function () {
  const saved = load();
  if (saved && saved.cube === S.cube && !DR) DR = saved;
  if (DR && DR.cube !== S.cube) DR = saved && saved.cube === S.cube ? saved : null;
  if (!DR) return setup();
  advance(); drawDraft();
};
let SET = {n:2, method:'hunter', bearer:'choose'};
function planLines(n, method, reflections) {
  const pk = ps => ps.map(([k, t]) => k === t ? `${k}` : `${k} take ${t}`).join(', ');
  const b = boosterPlan(n, cubeOf(S.cube).list.filter(([id]) => cat(CARD[id]) === 'comp').length), rest = n < 4 ? '' : ', every card';
  return [
    'A die decides who begins',
    ...(reflections ? [SET.bearer === 'random' ? 'Ring-bearer: dealt at random' : 'Ring-bearer: chosen in turn'] : []),
    ...(method === 'hunter' ? ['15 rounds: a Free Peoples and a Shadow pack of 12, face down', 'You work one pack while your opponent works the other, then you swap; 3 picks each from every pack']
      : method === 'rotisserie' ? ['Every turn one player picks a Free Peoples card and the next a Shadow card', 'Both picks are shown together, until everyone has 45 of each side']
      : [...(b.comp ? [`Companions: ${pk(b.comp)}${rest}`] : []), `Free Peoples packs: ${pk(b.fp)}${rest}`, `Shadow packs: ${pk(b.sh)}${rest}`]),
    `${reflections ? '' : 'Frodo, '}the One Ring, then sites 1 to 9, open, in turn`.replace(/^./, m => m.toUpperCase()),
    `In the end ${TOTAL} cards: 45 Free Peoples, 45 Shadow, Ring-bearer, Ring and 9 sites`,
  ];
}
function setup() {
  const methods = methodsFor(S.cube, SET.n), method = methods.includes(SET.method) ? SET.method : methods[0], reflections = bearersOf(S.cube).length > 0;
  $('#main').innerHTML = `<div class="setup">
    <h2 style="font-size:20px">${cubeOf(S.cube).name} Draft</h2>
    <div class="row"><span class="lbl">Seats</span><div class="bigseat">${[2, 3, 4].map(n => `<button data-n="${n}" class="${SET.n === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <div class="row"><span class="lbl">Method</span><div class="methods">${methods.map(m => `<button class="chip method ${m === method ? 'on' : ''}" data-method="${m}" aria-pressed="${m === method}"><b>${METHODS[m][0]}</b><span>${METHODS[m][1]}</span></button>`).join('')}</div></div>
    ${reflections ? `<div class="row"><span class="lbl">Ring-bearer</span><div class="seg">${[['choose', 'Choose'], ['random', 'Random']].map(([k, n]) => `<button data-bearer="${k}" class="${SET.bearer === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>` : ''}
    <ol class="plan">${planLines(SET.n, method, reflections).map(x => `<li>${x}</li>`).join('')}</ol>
    <div class="row" style="justify-content:flex-end;margin-bottom:0"><button class="btn gold" id="go">${svgi('draft')}Start draft</button></div>
  </div>`;
  $('#main').onclick = e => {
    const b = e.target.closest('[data-n],[data-method],[data-bearer]');
    if (b) { if (b.dataset.n) SET.n = +b.dataset.n; if (b.dataset.method) SET.method = b.dataset.method; if (b.dataset.bearer) SET.bearer = b.dataset.bearer; return setup(); }
    if (e.target.closest('#go')) { newDraft(S.cube, SET.n, method, SET.bearer); UI = freshUI(); advance(); drawDraft(); scrollTo(0, 0); }
  };
}

function poolHTML(seat) {
  const ids = seat.pool, groups = [['rb','Ring-bearer'],['comp','Companions'],['fp','Free Peoples'],['sh','Shadow'],['ring','The One Ring'],['site','Sites']];
  const byCat = {}; ids.forEach(id => { const c = CARD[id]; let k = cat(c); if (k === 'comp' && !DR.phases.some(p => p.label === 'Companions')) k = 'fp'; (byCat[k] = byCat[k] || []).push(c); });
  return groups.filter(([k]) => byCat[k]).map(([k, n]) => {
    const cs = byCat[k].sort((a, b) => k === 'site' ? a.site - b.site : (window.LC.cultIdx(a.cu) - window.LC.cultIdx(b.cu)) || ((a.tw ?? 0) - (b.tw ?? 0)));
    return `<h4><span>${n}</span><span>${cs.length}</span></h4>${cs.map(c => `<div class="pr" data-id="${c.id}" data-peek="${c.id}">${glyph(c.cu)}<span>${c.u ? '•' : ''}${esc(c.t)}</span><span class="tw">${k === 'site' ? 'S' + c.site : c.tw ?? ''}</span></div>`).join('')}`;
  }).join('') || '<div class="sub">No picks yet.</div>';
}
function seatsHTML(turn) {
  return `<div class="seats">${DR.seats.map((s, i) => {
    const fp = topCults(s, 'FP').slice(0, 2), sh = topCults(s, 'S').slice(0, 2);
    return `<div class="seat ${i === 0 ? 'me' : ''} ${turn.includes(i) ? 'turn' : ''}" data-seat="${i}" style="${UI.view === i ? 'box-shadow:var(--sel-ring)' : ''}"><b>${s.name}</b> <span class="sub">${s.pool.length}</span><div class="cl">${[...fp, ...sh].map(k => glyph(k)).join('')}</div></div>`;
  }).join('')}</div>`;
}
const SIDE = ['Free Peoples', 'Shadow'], STEP = 60;
const pickHTML = ids => ids.map(id => `<div class="pk ${UI.sel === id ? 'picked' : ''}" data-pick="${id}">${cardHTML(CARD[id], 0, 'data-noopen')}</div>`).join('');
/* the open cube of a rotisserie, one side of it: found by culture and by the search of the card list */
function shelf(p) {
  const side = pickers(p).indexOf(0), f = UI.find[side], all = p.pools[side].map(id => ({c:CARD[id], n:1}));
  const list = sortList(applyF(all, {...DEF, q:f.q, cu:f.cu}), 'cu', 1);
  return {side, f, all, ids:list.map(e => e.c.id)};
}
function shelfHTML(p) {
  const {f, all, ids} = shelf(p), cults = window.CULT_ORDER.filter(k => all.some(e => e.c.cu === k));
  return `<div class="filters shelf"><div class="search"><input id="rq" placeholder="Search" aria-label="Search" value="${esc(f.q)}" autocomplete="off" spellcheck="false"><button class="qclear" id="rqx" aria-label="Clear the search">×</button></div>
    <div class="fgroup">${cults.map(k => `<button class="ico ${f.cu.includes(k) ? 'on' : ''}" style="--cc:${CULT[k]}" data-cult="${k}" title="${k}" aria-pressed="${f.cu.includes(k)}">${glyph(k)}</button>`).join('')}</div><span class="sub" id="rn">${ids.length} cards</span></div>
    <div class="packgrid" id="shelf" style="--cw:120px">${pickHTML(ids.slice(0, STEP))}</div><div id="more"></div>`;
}
function drawShelf() { const {ids} = shelf(PH()); $('#shelf').innerHTML = pickHTML(ids.slice(0, STEP)) || '<div class="sub">No cards match.</div>'; $('#rn').textContent = `${ids.length} cards`; watchShelf(ids); }
/* hundreds of cards: they are laid out as one scrolls down to them */
let watcher = null;
function watchShelf(ids) {
  if (watcher) watcher.disconnect();
  let shown = STEP; const more = $('#more'), grid = $('#shelf');
  watcher = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting) || shown >= ids.length) return;
    grid.insertAdjacentHTML('beforeend', pickHTML(ids.slice(shown, shown += STEP)));
    watcher.unobserve(more); watcher.observe(more); // again, if it is still in sight
  }, {rootMargin:'900px'});
  watcher.observe(more);
}
function drawDraft() {
  if (DR.done) return drawDone();
  const p = PH(); let turn = [0], body = '', status = '';
  if (p.kind === 'open') {
    turn = [DR.order[p.turn]];
    status = `Pick ${p.turn + 1} of ${DR.n}`;
    body = `<div class="packgrid" style="--cw:150px">${pickHTML(p.pool)}</div>`;
  } else if (p.kind === 'booster') {
    turn = DR.seats.map((_, i) => i);
    status = `Pack ${p.round + 1}/${p.packs.length} · Pick ${p.picked + 1}/${p.limit} · ${p.dir > 0 ? 'pass left →' : '← pass right'}`;
    body = `<div class="packgrid" style="--cw:150px">${pickHTML(p.cur[0])}</div>`;
  } else if (p.kind === 'hunter') {
    status = `Round ${p.round + 1}/${p.rounds} · you draft ${SIDE[p.at[0]]} · picks left: Free Peoples ${p.packs[0].left[0]}, Shadow ${p.packs[1].left[0]}`;
    body = `<div class="hs2">${p.packs.map((k, pi) => `<div class="hs2p ${pi === p.at[0] ? 'act' : ''}"><h4>${SIDE[pi]} <span class="sub">${DR.seats[p.at[0] === pi ? 0 : 1].name}</span></h4><div class="packgrid" style="--cw:110px;grid-template-columns:repeat(4,minmax(0,1fr))">${k.cards.map((x, i) => `<div class="flip ${x.up ? 'up' : ''}" data-hs="${i}" data-pi="${pi}" data-noopen><div class="in"><div class="bk">${BACK}</div><div class="fc">${x.up ? cardHTML(CARD[x.id], 0, 'data-noopen') : ''}</div></div></div>`).join('')}</div></div>`).join('')}</div>`;
  } else {
    const who = pickers(p), side = who.indexOf(0); turn = who;
    status = `Turn ${p.turn + 1}/${p.turns} · you pick ${SIDE[side]}, ${DR.seats[who[1 - side]].name} picks ${SIDE[1 - side]}`;
    body = shelfHTML(p);
  }
  const mine = DR.seats[0].pool.length, long = p.kind === 'rotisserie', name = `${DR.seats[UI.view].name}${UI.view ? '' : ' · pool'}`;
  // the shelf is hundreds of cards long: its bar stays in sight, and on a phone the pool is folded away above it
  $('#main').innerHTML = `
    ${seatsHTML(turn)}
    <div class="phase ${long ? 'stick' : ''}"><h2>${p.label}</h2><span class="sub">${status}</span><div class="prog"><i style="width:${(mine / TOTAL * 100).toFixed(1)}%"></i></div>
      <button class="btn gold sm" id="pickbtn" ${UI.sel ? '' : 'hidden'}>Pick</button><button class="btn sm" id="zoom" ${UI.sel ? '' : 'hidden'}>Look</button>
      <button class="btn sm" id="quit" title="Abandon draft">Leave</button></div>
    ${DR.note.length ? `<div class="note">${DR.note.map(x => `<div>${esc(x)}</div>`).join('')}</div>` : ''}
    <div class="draftwrap ${long ? 'long' : ''}"><div>${body}${DR.log.length && !long ? `<div class="sub" style="margin-top:14px;line-height:1.7">${DR.log.slice(0, 6).map(esc).join('<br>')}</div>` : ''}</div>
      <aside class="pool">${long && matchMedia('(max-width:1100px)').matches ? `<details><summary>${name} (${DR.seats[UI.view].pool.length})</summary>${poolHTML(DR.seats[UI.view])}</details>` : `<h2 style="font-size:13px;margin-bottom:4px">${name}</h2>${poolHTML(DR.seats[UI.view])}`}</aside></div>`;
  bindDraft();
}
function select(id) {
  UI.sel = id; $$('#main [data-pick]').forEach(x => x.classList.toggle('picked', x.dataset.pick === id));
  $('#pickbtn').hidden = $('#zoom').hidden = !id;
}
function bindDraft() {
  $('#main').onclick = e => {
    const seat = e.target.closest('[data-seat]'); if (seat) { UI.view = +seat.dataset.seat; return drawDraft(); }
    if (e.target.closest('#quit')) { if (confirm('Abandon this draft?')) { DR = null; localStorage.removeItem('lotrcube.draft'); setup(); } return; }
    if (e.target.closest('#zoom')) return openCard(UI.sel, [UI.sel]);
    if (e.target.closest('#pickbtn')) return doPick(UI.sel);
    const cu = e.target.closest('[data-cult]');
    if (cu) { const a = shelf(PH()).f.cu, i = a.indexOf(cu.dataset.cult); i < 0 ? a.push(cu.dataset.cult) : a.splice(i, 1); cu.classList.toggle('on', i < 0); cu.setAttribute('aria-pressed', i < 0); select(null); return drawShelf(); }
    if (e.target.closest('#rqx')) { shelf(PH()).f.q = $('#rq').value = ''; $('#rq').focus(); return drawShelf(); }
    const pk = e.target.closest('[data-pick]');
    if (pk) { const id = pk.dataset.pick; return UI.sel === id ? doPick(id) : select(id); }
    const hs = e.target.closest('[data-hs]');
    if (hs) return packClick(+hs.dataset.hs, +hs.dataset.pi);
  };
  if ($('#shelf')) watchShelf(shelf(PH()).ids);
  const rq = $('#rq'); let tm; if (rq) rq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { if (!rq.isConnected) return; shelf(PH()).f.q = rq.value; select(null); drawShelf(); }, 150); };
}
function doPick(id) {
  const p = PH(); if (!p || !id) return;
  if (p.kind !== 'rotisserie') DR.note = [];
  if (p.kind === 'open') { if (DR.order[p.turn] !== 0) return; openPick(id); }
  else if (p.kind === 'booster') boosterPick(id);
  else rotisserieTurn(id);
  UI.sel = null; advance(); drawDraft();
  if (p.kind === 'rotisserie') scrollTo(0, 0);
}
function packClick(i, pi) {
  const p = PH(); if (p.at[0] !== pi || !due(p, 0)) return;
  const pack = p.packs[pi], x = pack.cards[i], c = CARD[x.id];
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="mbox" style="flex-direction:column;align-items:center;max-width:420px"><div style="width:min(300px,70vw)">${cardHTML(c, 0, 'data-noopen')}</div>
    <div class="hs-actions"><button class="btn gold" data-a="take">Take${x.up ? '' : ' (hidden)'}</button>${!x.up && canReveal(pack, 0) ? '<button class="btn" data-a="reveal">Reveal & return</button>' : ''}${x.up ? '<button class="btn" data-a="cancel">Cancel</button>' : ''}</div></div>`;
  document.body.appendChild(m);
  m.onclick = e => {
    const a = e.target.closest('[data-a]'); if (!a) { if (e.target === m && x.up) m.remove(); return; }
    m.remove(); if (a.dataset.a === 'cancel') return;
    DR.note = []; packMove(0, i, a.dataset.a); advance(); drawDraft();
  };
}
function drawDone() {
  const me = DR.seats[0];
  const counts = {}; me.pool.forEach(id => counts[id] = (counts[id] || 0) + 1);
  const list = Object.entries(counts).map(([id, n]) => [id, n]);
  const txt = () => { const lines = []; const by = {}; me.pool.forEach(id => { const c = CARD[id]; const k = cat(c); (by[k] = by[k] || []).push(c); }); [['rb','Ring-bearer'],['comp','Companions'],['fp','Free Peoples'],['sh','Shadow'],['ring','Ring'],['site','Sites']].forEach(([k, n]) => { if (!by[k]) return; lines.push(`# ${n} (${by[k].length})`); by[k].forEach(c => lines.push(`${c.n}  ${c.name}`)); lines.push(''); }); return lines.join('\n'); };
  $('#main').innerHTML = `${seatsHTML([])}
    <div class="phase"><h2>Draft complete</h2><span class="sub">${me.pool.length} cards</span><div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn gold sm" id="ana">${svgi('chart')}Analyze pool</button><button class="btn sm" id="browse">${svgi('cards')}Browse pool</button><button class="btn sm" id="exp">${svgi('download')}Export</button><button class="btn sm" id="copy">${svgi('copy')}Copy list</button><button class="btn sm" id="again">New draft</button></div></div>
    <div class="draftwrap"><div class="packgrid" style="--cw:120px" data-order="${me.pool.join(',')}">${list.map(([id, n]) => cardHTML(CARD[id], n)).join('')}</div>
    <aside class="pool"><h2 style="font-size:13px;margin-bottom:4px">${DR.seats[UI.view].name}</h2>${poolHTML(DR.seats[UI.view])}</aside></div>`;
  const storePool = () => { localStorage.setItem('lotrcube.pool', JSON.stringify({list, cube:DR.cube, t:Date.now()})); };
  $('#main').onclick = e => {
    const seat = e.target.closest('[data-seat]'); if (seat) { UI.view = +seat.dataset.seat; return drawDone(); }
    if (e.target.closest('#ana')) { storePool(); location.hash = '#/pool/analysis'; }
    else if (e.target.closest('#browse')) { storePool(); location.hash = '#/pool/list'; }
    else if (e.target.closest('#exp')) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt()], {type:'text/plain'})); a.download = `lotr-cube-${DR.cube}-draft.txt`; a.click(); }
    else if (e.target.closest('#copy')) { navigator.clipboard.writeText(txt()).then(() => toast('Copied')); }
    else if (e.target.closest('#again')) { DR = null; localStorage.removeItem('lotrcube.draft'); setup(); }
  };
}
})();
