/* Rules page — condensed from the cube owner's rule docs */
(() => {
'use strict';
const {CARD, $, IMG, gtext, svgi, openCard} = window.LC;
window.RulesPage = function () {
  const er = Object.values(CARD).filter(c => c.e);
  $('#main').innerHTML = `<div class="rules">
  <details class="rcard" open><summary>${svgi('draft')}Draft</summary><div class="rb">
    <table class="dtab"><tr><th></th><th>2 players</th><th>3 players</th><th>4 players</th></tr>
      <tr><th>Ring</th><td>Open draft</td><td>1× Isildur's Bane, 2× Ruling Ring · face-down</td><td>1× Isildur's Bane, 3× Ruling Ring · face-down</td></tr>
      <tr><th>Ring-bearer</th><td>Hunter-scavenger</td><td>Hunter-scavenger, C starts, counter-clockwise</td><td>Hunter-scavenger, D starts, counter-clockwise</td></tr>
      <tr><th>Sites</th><td>—</td><td>Piles [1,4,7] [2,5,8] [3,6,9], pass</td><td>Piles [1,6] [2,7] [3,8] [4,9]; each gets a Bridge (5)</td></tr>
      <tr><th>Companions</th><td>In FP packs</td><td>11 dealt → draft 8</td><td>8 each · all</td></tr>
      <tr><th>Free Peoples</th><td>12 face-down, 3 picks each ×15</td><td>12 → 9 ×3, then 13 → 10</td><td>Rest of 45 each, packs ≤ 12 · all</td></tr>
      <tr><th>Shadow</th><td>Same as FP</td><td>12 → 9 ×5</td><td>45 each, packs ≤ 12 · all</td></tr>
      <tr><th>Result</th><td colspan="3">1 Ring · 1 Ring-bearer · 45 Free Peoples · 45 Shadow · 9 sites (1–9)</td></tr>
    </table>
    <ul>
      <li><b>Hunter</b> — look at a face-down card and take it (hidden).</li>
      <li><b>Scavenger</b> — take a face-up card.</li>
      <li><b>Reveal</b> — look at a face-down card and return it face-up (only while an opponent still has picks).</li>
      <li><b>Booster</b> — pick one, pass; the direction changes each round. Leftovers discarded face-down.</li>
    </ul></div></details>
  <details class="rcard" open><summary>${svgi('scroll')}House rules</summary><div class="rb"><ul>
    <li><b>Format</b> — Movie block (sets 1–10) mechanics. Rule of four. No reshuffling the draw deck.</li>
    <li><b>Deck</b> — minimum 40: 20 Free Peoples + 20 Shadow (1:1), not counting Ring-bearer, Ring and sites.</li>
    <li><b>Cycling</b> — when reconciling: discard (1 or down to hand size) → put any number from hand on the bottom of your deck → draw up.</li>
    <li><b>Replaying a character</b> — you may play a unique Free Peoples character with the same title, type and race as one in play; it replaces the old card. Wounds, burdens and borne cards stay.</li>
    <li><b>Unused twilight</b> — end of turn, if the Shadow player can spot 5+ twilight, choose one: <i>prime</i> a Shadow card (search, reveal, set beside deck, draw it instead of a card later) · <i>take control</i> of a site · <i>add a threat</i>. Options unlock by block.</li>
    <li><b>Site control</b> — Shadow may control any site behind the fellowship; Free Peoples may liberate any controlled site.</li>
    <li><b>Errata</b> — Comprehensive Rules errata are <i>not</i> used; cards play as printed, except the cube errata below.</li>
  </ul></div></details>
  <details class="rcard" open><summary>${svgi('Condition')}Cube errata</summary><div class="rb"><div class="erlist">
    ${er.map(c => `<div class="eritem" data-id="${c.id}" data-order="${er.map(x => x.id).join(',')}"><img src="${IMG(c)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${c.u ? '• ' : ''}${c.name}</b> <span class="sub">${c.n}</span><div class="gtext" style="margin-top:4px">${gtext(c.e)}</div></div></div>`).join('')}
  </div></div></details>
  <details class="rcard"><summary>${svgi('link')}Reference</summary><div class="rb"><ul>
    <li><a href="https://lotrtcgwiki.com/wiki/_media/comprehensive-3.0.pdf" target="_blank" rel="noopener">Comprehensive Rules 3.0</a></li>
    <li><a href="https://lotrtcgwiki.com/" target="_blank" rel="noopener">LotR TCG Wiki</a></li>
  </ul></div></details>
  </div>`;
};
})();
