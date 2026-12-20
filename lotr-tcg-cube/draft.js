/* Packs + simulated draft */
(() => {
'use strict';
const {CARD, CUBES, S, $, $$, esc, IMG, cubeOf, cardHTML, glyph, svgi, openCard, toast, isChar, href, rarCls, statLine} = window.LC;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const expand = key => cubeOf(key).list.flatMap(([id, n]) => Array(n).fill(id));
const BACK = `<div class="back"><svg viewBox="0 0 24 24" fill="currentColor">${GLYPH.Ring}</svg></div>`;
const cat = c => c.ty === 'The One Ring' ? 'ring' : c.rb ? 'rb' : c.ty === 'Site' ? 'site' : c.sk === 'FP' ? (c.ty === 'Companion' ? 'comp' : 'fp') : 'sh';

/* ================= PACKS ================= */
let PK = {src:'all', size:12, face:'down', cards:[]};
window.PacksPage = function () {
  const srcs = [['all','All'],['fp','Free Peoples'],['sh','Shadow'],['comp','Companions'],['site','Sites']];
  $('#main').innerHTML = `
    <div class="toolbar"><div class="bar">
      <div class="seg">${srcs.map(([k, n]) => `<button data-src="${k}" class="${PK.src === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg">${[9, 12, 15].map(n => `<button data-size="${n}" class="${PK.size === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg"><button data-face="down" class="${PK.face === 'down' ? 'on' : ''}">${svgi('pack')}Face down</button><button data-face="up" class="${PK.face === 'up' ? 'on' : ''}">${svgi('eye')}Face up</button></div>
      <button class="btn gold" id="deal">${svgi('shuffle')}Open pack</button>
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
  const pool = shuffle(expand(S.cube).filter(id => { const c = CARD[id], k = cat(c); return PK.src === 'all' ? k !== 'ring' : PK.src === 'comp' ? k === 'comp' : PK.src === 'fp' ? k === 'fp' || k === 'comp' : k === PK.src; }));
  PK.cards = pool.slice(0, PK.size); PK.cube = S.cube; drawPack(true);
}
function drawPack(anim) {
  $('#pack').innerHTML = PK.cards.map(id => { const c = CARD[id]; return `<div class="flip" data-cid="${id}" data-noopen><div class="in"><div class="bk">${BACK}</div><div class="fc">${cardHTML(c, 0, 'data-noopen')}</div></div></div>`; }).join('');
  if (PK.face === 'up') $$('#pack .flip').forEach((f, i) => anim ? setTimeout(() => f.classList.add('up'), 80 + i * 70) : f.classList.add('up'));
}

/* ================= DRAFT ================= */
const RW = {C:1, U:1.6, R:2.3, 'R+':2.6, P:2};
let DR = null; // draft state
let UI = {sel:null, view:0, busy:false};
const save = () => { try { localStorage.setItem('lotrcube.draft', JSON.stringify(DR)); } catch (e) {} };
const load = () => { try { return JSON.parse(localStorage.getItem('lotrcube.draft') || 'null'); } catch (e) { return null; } };

/* each player ends with 45 Free Peoples (companions included) and 45 Shadow (owner's rules); 4 seats draft a 180/180 block cube to the last card */
const PER = 45;
const split = (t, max = 12) => { const r = Math.max(1, Math.ceil(t / max)), b = Math.floor(t / r), x = t - b * r; return Array.from({length:r}, (_, i) => b + (i >= r - x ? 1 : 0)); };
function planFor(n, quick, nComp) {
  const q = r => quick ? Math.max(1, Math.ceil(r / 3)) : r;
  if (n === 2) return {comp:null, fp:{kind:'hs', rounds:q(15), size:12, picks:3}, sh:{kind:'hs', rounds:q(15), size:12, picks:3}};
  if (n === 3) return {comp:{kind:'booster', packs:[[11, 8]]}, fp:{kind:'booster', packs:(quick ? [[12, 9], [13, 10]] : [[12, 9], [12, 9], [12, 9], [13, 10]])}, sh:{kind:'booster', packs:Array(q(5)).fill([12, 9])}};
  // 4 seats: every dealt card is drafted (pack size = picks)
  const per = quick ? Math.ceil(PER / 3) : PER, ce = Math.min(quick ? 3 : 8, Math.floor(nComp / n));
  const all = t => split(t).map(k => [k, k]);
  return {comp:ce ? {kind:'booster', packs:[[ce, ce]]} : null, fp:{kind:'booster', packs:all(per - ce)}, sh:{kind:'booster', packs:all(per)}};
}

function newDraft(cubeKey, n, quick, threaded) {
  const all = expand(cubeKey);
  const by = k => shuffle(all.filter(id => cat(CARD[id]) === k));
  const comps = by('comp');
  const plan = planFor(n, quick, comps.length);
  const seats = Array.from({length:n}, (_, i) => ({name:i === 0 ? 'You' : 'Bot ' + i, bot:i > 0, pool:[]}));
  const phases = [];
  phases.push({kind:'open', label:'The One Ring', pool:by('ring'), order:seats.map((_, i) => i), turn:0});
  phases.push({kind:'open', label:'Ring-bearer', pool:by('rb'), order:seats.map((_, i) => n - 1 - i), turn:0});
  const sites = all.filter(id => cat(CARD[id]) === 'site');
  for (let s = 1; s <= 9; s++) {
    const p = shuffle(sites.filter(id => CARD[id].site === s));
    if (!p.length) continue;
    phases.push({kind:'open', label:'Site ' + s, pool:p, order:seats.map((_, i) => (i + s - 1) % n).slice(0, Math.min(n, p.length)), turn:0});
  }
  // companions not dealt in the companion packs go into the Free Peoples packs
  const nc = plan.comp ? Math.min(comps.length, n * plan.comp.packs.reduce((t, [k]) => t + k, 0)) : 0;
  if (plan.comp) phases.push(boosterPhase('Companions', comps.slice(0, nc), plan.comp.packs, n));
  const fpPool = shuffle(by('fp').concat(comps.slice(nc)));
  if (n === 2 && threaded) phases.push({kind:'hs2', label:'Free Peoples ⇄ Shadow', pools:[fpPool, by('sh')], rounds:plan.fp.rounds, size:12, picks:3, round:0, packs:null});
  else {
    phases.push(plan.fp.kind === 'hs' ? hsPhase('Free Peoples', fpPool, plan.fp, n) : boosterPhase('Free Peoples', fpPool, plan.fp.packs, n));
    phases.push(plan.sh.kind === 'hs' ? hsPhase('Shadow', by('sh'), plan.sh, n) : boosterPhase('Shadow', by('sh'), plan.sh.packs, n));
  }
  DR = {cube:cubeKey, n, quick, threaded:!!threaded, seats, phases, pi:0, log:[], done:false, t:Date.now()};
  startPhase(); save();
}
function boosterPhase(label, pool, packs, n) { return {kind:'booster', label, pool, packs, round:0, picked:0, cur:null}; }
function hsPhase(label, pool, plan, n) { return {kind:'hs', label, pool, rounds:plan.rounds, size:plan.size, picks:plan.picks, round:0, cur:null}; }
const PH = () => DR.phases[DR.pi];

function startPhase() {
  const p = PH(); if (!p) { DR.done = true; return; }
  if (p.kind === 'booster') dealBooster(p);
  if (p.kind === 'hs') dealHS(p);
  if (p.kind === 'hs2') dealHS2(p);
}
function mkPack(pool, size, picks, start) {
  const per = Math.min(size, pool.length);
  if (per < DR.n) return null;
  return {cards:pool.splice(0, per).map(id => ({id, up:false})), left:DR.seats.map(() => Math.min(picks, Math.floor(per / DR.n))), turn:start % DR.n};
}
function hs2Mine(p) {
  let m = p.packs.map((k, i) => !k.done && k.turn === 0 ? i : -1).filter(i => i >= 0);
  if (m.length === 2) m = [p.lastPi == null ? 0 : 1 - p.lastPi];
  return m;
}
function dealHS2(p) {
  p.lastPi = null;
  p.packs = [mkPack(p.pools[0], p.size, p.picks, p.round), mkPack(p.pools[1], p.size, p.picks, p.round + 1)];
  p.packs.forEach(k => { if (k) k.done = false; });
  if (!p.packs[0] && !p.packs[1]) return nextPhase();
  p.packs = p.packs.map(k => k || {cards:[], left:[0, 0], turn:0, done:true});
}
function dealBooster(p) {
  const [size, picks] = p.packs[p.round];
  const per = Math.min(size, Math.floor(p.pool.length / DR.n));
  if (per < 1) return nextPhase();
  p.cur = DR.seats.map(() => p.pool.splice(0, per));
  p.limit = Math.min(picks, per); p.picked = 0; p.dir = p.round % 2 ? -1 : 1;
}
function dealHS(p) {
  const per = Math.min(p.size, p.pool.length);
  if (per < DR.n) return nextPhase();
  p.cur = {cards:p.pool.splice(0, per).map(id => ({id, up:false})), left:DR.seats.map(() => Math.min(p.picks, Math.floor(per / DR.n))), turn:p.round % DR.n};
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
function take(si, id, from) {
  DR.seats[si].pool.push(id);
  const i = from.indexOf(id); if (i >= 0) from.splice(i, 1);
  if (si !== 0) DR.log.unshift(`${DR.seats[si].name}: ${CARD[id].name}`); DR.log.length = Math.min(DR.log.length, 30);
}
function openPick(id) {
  const p = PH(); const si = p.order[p.turn];
  take(si, id, p.pool); p.turn++;
  if (p.turn >= p.order.length || !p.pool.length) nextPhase();
}
function boosterPick(id) {
  const p = PH();
  take(0, id, p.cur[0]);
  for (let s = 1; s < DR.n; s++) if (p.cur[s].length) take(s, best(DR.seats[s], p.cur[s]), p.cur[s]);
  p.picked++;
  if (p.picked >= p.limit || !p.cur[0].length) {
    p.round++; p.cur = null;
    if (p.round >= p.packs.length) nextPhase(); else dealBooster(p);
  } else {
    // pass
    const c = p.cur, n = DR.n; p.cur = c.map((_, i) => c[(i - p.dir + n) % n]);
  }
}
function hsCanReveal(cur, si) { return cur.left.some((l, i) => i !== si && l > 0) && cur.cards.some(x => !x.up); }
function hsMove(cur, si, idx, mode) { // returns true when the pack is finished
  const card = cur.cards[idx];
  if (mode === 'reveal') { card.up = true; if (si !== 0) DR.log.unshift(`${DR.seats[si].name} revealed ${CARD[card.id].name}`); }
  else { DR.seats[si].pool.push(card.id); cur.cards.splice(idx, 1); cur.left[si]--; if (si !== 0) DR.log.unshift(`${DR.seats[si].name} took ${card.up ? CARD[card.id].name : 'a hidden card'}`); }
  DR.log.length = Math.min(DR.log.length, 30);
  if (cur.left.every(l => l <= 0) || !cur.cards.length) return true;
  let t = cur.turn; for (let k = 0; k < DR.n; k++) { t = (t + 1) % DR.n; if (cur.left[t] > 0) break; } cur.turn = t;
  return false;
}
function hsAct(si, idx, mode, pi) {
  const p = PH();
  if (p.kind === 'hs2') {
    if (hsMove(p.packs[pi], si, idx, mode)) p.packs[pi].done = true;
    if (p.packs.every(k => k.done)) { p.round++; if (p.round >= p.rounds) nextPhase(); else dealHS2(p); }
    return;
  }
  if (hsMove(p.cur, si, idx, mode)) { p.round++; if (p.round >= p.rounds) nextPhase(); else dealHS(p); }
}
function hsBot(si, pi) {
  const p = PH(), cur = p.kind === 'hs2' ? p.packs[pi] : p.cur, seat = DR.seats[si];
  const go = (i, m) => hsAct(si, i, m, pi);
  const ups = cur.cards.map((x, i) => [x, i]).filter(([x]) => x.up);
  const downs = cur.cards.map((x, i) => [x, i]).filter(([x]) => !x.up);
  const bu = ups.length ? ups.reduce((b, [x, i]) => { const v = score(seat, x.id); return v > b.v ? {i, v} : b; }, {i:-1, v:-1e9}) : {i:-1, v:-1e9};
  if (bu.i >= 0 && (bu.v > 3.6 || !downs.length)) return go(bu.i, 'take');
  const [x, i] = downs[Math.random() * downs.length | 0];
  const v = score(seat, x.id);
  if (v > 3 || !hsCanReveal(cur, si)) return go(i, 'take');
  go(i, 'reveal');
}
/* run bots until it's the human's turn */
function advance() {
  let guard = 0;
  while (!DR.done && guard++ < 500) {
    const p = PH(); if (!p) { DR.done = true; break; }
    if (p.kind === 'open') { const si = p.order[p.turn]; if (si === 0) break; openPick(best(DR.seats[si], p.pool)); continue; }
    if (p.kind === 'hs') { if (p.cur.turn === 0) break; hsBot(p.cur.turn); continue; }
    if (p.kind === 'hs2') { const pi = p.packs.findIndex(k => !k.done && k.turn !== 0); if (pi < 0) break; hsBot(p.packs[pi].turn, pi); continue; }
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
let SET = {n:2, quick:false, threaded:true};
function setup() {
  const plans = {
    2:SET.threaded ? ['Ring → Ring-bearer → Sites 1–9 (open)', 'Free Peoples + Shadow at once: 12 hidden per pack, 3 picks each', 'You work one pack while your opponent works the other, then swap'] : ['Ring → Ring-bearer → Sites 1–9 (open)', 'Free Peoples: hunter-scavenger, 12 cards, 3 picks each', 'Shadow: hunter-scavenger, 12 cards, 3 picks each'],
    3:['Ring → Ring-bearer → Sites 1–9 (open)', 'Companions: 11 dealt, draft 8', 'Free Peoples: 12 → 9 (×3), 13 → 10', 'Shadow: 12 → 9 (×5)'],
    4:(() => { const pl = planFor(4, SET.quick, expand(S.cube).filter(id => cat(CARD[id]) === 'comp').length), sz = ps => ps.map(([k]) => k).join(', ');
      return ['Ring → Ring-bearer → Sites 1–9 (open)', pl.comp ? `Companions: ${pl.comp.packs[0][0]} each — draft all` : 'Companions in Free Peoples packs', `Free Peoples: packs of ${sz(pl.fp.packs)} — draft all`, `Shadow: packs of ${sz(pl.sh.packs)} — draft all`]; })(),
  };
  const q = cubeOf(S.cube);
  $('#main').innerHTML = `<div class="setup">
    <h2 style="font-size:20px">${q.name} Draft</h2>
    <div class="row"><span class="lbl">Seats</span><div class="bigseat">${[2, 3, 4].map(n => `<button data-n="${n}" class="${SET.n === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    ${SET.n === 2 ? `<div class="row"><span class="lbl">Method</span><div class="seg"><button data-t="1" class="${SET.threaded ? 'on' : ''}">Threaded</button><button data-t="0" class="${!SET.threaded ? 'on' : ''}">Sequential</button></div></div>` : ''}
    <div class="row"><span class="lbl">Length</span><div class="seg"><button data-q="0" class="${!SET.quick ? 'on' : ''}">Full</button><button data-q="1" class="${SET.quick ? 'on' : ''}">Quick</button></div></div>
    <ol class="plan">${plans[SET.n].map(x => `<li>${x}</li>`).join('')}</ol>
    <div class="row" style="justify-content:flex-end;margin-bottom:0"><button class="btn gold" id="go">${svgi('draft')}Start draft</button></div>
  </div>`;
  $('#main').onclick = e => {
    const b = e.target.closest('[data-n]'); if (b) { SET.n = +b.dataset.n; return setup(); }
    const qq = e.target.closest('[data-q]'); if (qq) { SET.quick = qq.dataset.q === '1'; return setup(); }
    const tt = e.target.closest('[data-t]'); if (tt) { SET.threaded = tt.dataset.t === '1'; return setup(); }
    if (e.target.closest('#go')) { newDraft(S.cube, SET.n, SET.quick, SET.threaded); UI = {sel:null, view:0}; advance(); drawDraft(); }
  };
}

function poolHTML(seat) {
  const ids = seat.pool, groups = [['ring','The One Ring'],['rb','Ring-bearer'],['site','Sites'],['comp','Companions'],['fp','Free Peoples'],['sh','Shadow']];
  const byCat = {}; ids.forEach(id => { const c = CARD[id]; let k = cat(c); if (k === 'comp' && !DR.phases.some(p => p.label === 'Companions')) k = 'fp'; (byCat[k] = byCat[k] || []).push(c); });
  return groups.filter(([k]) => byCat[k]).map(([k, n]) => {
    const cs = byCat[k].sort((a, b) => k === 'site' ? a.site - b.site : (window.LC.cultIdx(a.cu) - window.LC.cultIdx(b.cu)) || ((a.tw ?? 0) - (b.tw ?? 0)));
    return `<h4><span>${n}</span><span>${cs.length}</span></h4>${cs.map(c => `<div class="pr" data-id="${c.id}" data-peek="${c.id}">${glyph(c.cu)}<span>${c.u ? '•' : ''}${esc(c.t)}</span><span class="tw">${k === 'site' ? 'S' + c.site : c.tw ?? ''}</span></div>`).join('')}`;
  }).join('') || '<div class="sub">No picks yet.</div>';
}
function seatsHTML(turnSi) {
  return `<div class="seats">${DR.seats.map((s, i) => {
    const fp = topCults(s, 'FP').slice(0, 2), sh = topCults(s, 'S').slice(0, 2);
    return `<div class="seat ${i === 0 ? 'me' : ''} ${turnSi === i ? 'turn' : ''}" data-seat="${i}" style="${UI.view === i ? 'box-shadow:var(--sel-ring)' : ''}"><b>${s.name}</b> <span class="sub">${s.pool.length}</span><div class="cl">${[...fp, ...sh].map(k => glyph(k)).join('')}</div></div>`;
  }).join('')}</div>`;
}
function drawDraft() {
  if (DR.done) return drawDone();
  const p = PH(); const total = DR.phases.length;
  let turnSi = null, body = '', status = '', prog = DR.pi / total;
  if (p.kind === 'open') {
    turnSi = p.order[p.turn];
    status = `Pick ${p.turn + 1} of ${p.order.length}`;
    body = `<div class="packgrid" style="--cw:150px" data-order="${p.pool.join(',')}">${[...new Set(p.pool)].map(id => `<div class="pk ${UI.sel === id ? 'picked' : ''}" data-pick="${id}">${cardHTML(CARD[id], p.pool.filter(x => x === id).length, 'data-noopen')}</div>`).join('')}</div>`;
  } else if (p.kind === 'booster') {
    status = `Pack ${p.round + 1}/${p.packs.length} · Pick ${p.picked + 1}/${p.limit} · ${p.dir > 0 ? 'pass left →' : '← pass right'}`;
    prog += (p.round + p.picked / p.limit) / p.packs.length / total;
    body = `<div class="packgrid" style="--cw:150px">${p.cur[0].map(id => `<div class="pk ${UI.sel === id ? 'picked' : ''}" data-pick="${id}">${cardHTML(CARD[id], 0, 'data-noopen')}</div>`).join('')}</div>`;
  } else if (p.kind === 'hs2') {
    const mine = hs2Mine(p);
    turnSi = mine.length ? 0 : 1;
    status = `Pack ${p.round + 1}/${p.rounds} · your picks left: FP ${p.packs[0].left[0]} · Shadow ${p.packs[1].left[0]}`;
    prog += p.round / p.rounds / total;
    body = `<div class="hs2">${p.packs.map((k, pi) => `<div class="hs2p ${mine.includes(pi) ? 'act' : ''}"><h4>${pi ? 'Shadow' : 'Free Peoples'} <span class="sub">${k.done ? 'done' : mine.includes(pi) ? 'your turn' : DR.seats[k.turn].name}</span></h4><div class="packgrid" style="--cw:110px;grid-template-columns:repeat(4,minmax(0,1fr))">${k.cards.map((x, i) => `<div class="flip ${x.up ? 'up' : ''}" data-hs="${i}" data-pi="${pi}" data-noopen><div class="in"><div class="bk">${BACK}</div><div class="fc">${x.up ? cardHTML(CARD[x.id], 0, 'data-noopen') : ''}</div></div></div>`).join('')}</div></div>`).join('')}</div>`;
  } else {
    const cur = p.cur; turnSi = cur.turn;
    status = `Pack ${p.round + 1}/${p.rounds} · your picks left ${cur.left[0]} · ${DR.seats[cur.turn].name}'s turn`;
    prog += p.round / p.rounds / total;
    body = `<div class="packgrid" style="--cw:150px;grid-template-columns:repeat(4,minmax(0,1fr));max-width:760px">${cur.cards.map((x, i) => `<div class="flip ${x.up ? 'up' : ''}" data-hs="${i}" data-noopen><div class="in"><div class="bk">${BACK}</div><div class="fc">${x.up ? cardHTML(CARD[x.id], 0, 'data-noopen') : ''}</div></div></div>`).join('')}</div>`;
  }
  const yourTurn = p.kind === 'booster' || turnSi === 0;
  $('#main').innerHTML = `
    ${seatsHTML(turnSi)}
    <div class="phase"><h2>${p.label}</h2><span class="sub">${status}</span><div class="prog"><i style="width:${(prog * 100).toFixed(1)}%"></i></div>
      ${UI.sel && yourTurn && p.kind !== 'hs' ? `<button class="btn gold sm" id="pickbtn">Pick</button><button class="btn sm" id="zoom">${svgi('eye')}</button>` : ''}
      <button class="btn sm" id="quit" title="Abandon draft">${svgi('reset')}</button></div>
    <div class="draftwrap"><div>${body}${DR.log.length ? `<div class="sub" style="margin-top:14px;line-height:1.7">${DR.log.slice(0, 6).map(esc).join('<br>')}</div>` : ''}</div>
      <aside class="pool"><h2 style="font-size:13px;margin-bottom:4px">${DR.seats[UI.view].name}${UI.view ? '' : ' · pool'}</h2>${poolHTML(DR.seats[UI.view])}</aside></div>`;
  bindDraft();
}
function bindDraft() {
  $('#main').onclick = e => {
    const seat = e.target.closest('[data-seat]'); if (seat) { UI.view = +seat.dataset.seat; return drawDraft(); }
    if (e.target.closest('#quit')) { if (confirm('Abandon this draft?')) { DR = null; localStorage.removeItem('lotrcube.draft'); setup(); } return; }
    if (e.target.closest('#zoom')) return openCard(UI.sel, [UI.sel]);
    if (e.target.closest('#pickbtn')) return doPick(UI.sel);
    const pk = e.target.closest('[data-pick]');
    if (pk) { const id = pk.dataset.pick; if (UI.sel === id) return doPick(id); UI.sel = id; return drawDraft(); }
    const hs = e.target.closest('[data-hs]');
    if (hs) return hsClick(+hs.dataset.hs, hs.dataset.pi != null ? +hs.dataset.pi : undefined);
  };
  $('#main').ondblclick = e => { const pk = e.target.closest('[data-pick]'); if (pk) doPick(pk.dataset.pick); };
}
function doPick(id) {
  const p = PH(); if (!p) return;
  if (p.kind === 'open') { if (p.order[p.turn] !== 0) return; openPick(id); }
  else if (p.kind === 'booster') boosterPick(id);
  UI.sel = null; advance(); drawDraft();
}
function hsClick(i, pi) {
  const p = PH(); const cur = pi != null ? p.packs[pi] : p.cur;
  if (cur.turn !== 0 || cur.done || (pi != null && !hs2Mine(p).includes(pi))) return;
  const x = cur.cards[i], c = CARD[x.id];
  const canRev = !x.up && hsCanReveal(cur, 0);
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="mbox" style="flex-direction:column;align-items:center;max-width:420px"><div style="width:min(300px,70vw)">${cardHTML(c, 0, 'data-noopen')}</div>
    <div class="hs-actions"><button class="btn gold" data-a="take">Take${x.up ? '' : ' (hidden)'}</button>${canRev ? '<button class="btn" data-a="reveal">Reveal & return</button>' : ''}${x.up ? '<button class="btn" data-a="cancel">Cancel</button>' : ''}</div></div>`;
  document.body.appendChild(m);
  m.onclick = e => {
    const a = e.target.closest('[data-a]'); if (!a) { if (e.target === m && x.up) m.remove(); return; }
    m.remove(); if (a.dataset.a === 'cancel') return;
    if (pi != null) p.lastPi = pi;
    hsAct(0, i, a.dataset.a, pi); advance(); drawDraft();
  };
}
function drawDone() {
  const me = DR.seats[0];
  const counts = {}; me.pool.forEach(id => counts[id] = (counts[id] || 0) + 1);
  const list = Object.entries(counts).map(([id, n]) => [id, n]);
  const txt = () => { const lines = []; const by = {}; me.pool.forEach(id => { const c = CARD[id]; const k = cat(c); (by[k] = by[k] || []).push(c); }); [['ring','Ring'],['rb','Ring-bearer'],['site','Sites'],['comp','Companions'],['fp','Free Peoples'],['sh','Shadow']].forEach(([k, n]) => { if (!by[k]) return; lines.push(`# ${n} (${by[k].length})`); by[k].forEach(c => lines.push(`${c.n}  ${c.name}`)); lines.push(''); }); return lines.join('\n'); };
  $('#main').innerHTML = `${seatsHTML(null)}
    <div class="phase"><h2>Draft complete</h2><span class="sub">${me.pool.length} cards</span><div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn gold sm" id="ana">${svgi('chart')}Analyze pool</button><button class="btn sm" id="browse">${svgi('grid')}Browse pool</button><button class="btn sm" id="exp">${svgi('download')}Export</button><button class="btn sm" id="copy">Copy list</button><button class="btn sm" id="again">${svgi('shuffle')}New draft</button></div></div>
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
