/* Rules page — the cube owner's rules, as the tables at adividiardi.com/lotr play them */
(() => {
'use strict';
const {CARD, $, IMG, gtext} = window.LC;
window.RulesPage = function () {
  const er = Object.values(CARD).filter(c => c.e);
  $('#main').innerHTML = `<div class="rules">
  <details class="rcard" open><summary>Draft</summary><div class="rb">
    <p>A die decides who begins. The card pool is drafted first, then Frodo, the Ring and the sites in open picks. In Reflections the Ring-bearer comes before the pool, and there is no Frodo.</p>
    <div class="wrapx"><table class="dtab"><tr><th></th><th>2 players</th><th>3 players</th><th>4 players</th></tr>
      <tr><th>Ring-bearer (Reflections)</th><td colspan="3">First of all: chosen in turn, or dealt at random</td></tr>
      <tr><th>Hunter-Scavenger</th><td>15 rounds, each a Free Peoples and a Shadow pack of 12; 3 picks each from both</td><td>–</td><td>–</td></tr>
      <tr><th>Booster: Companions</th><td>11, take 8</td><td>11, take 8</td><td>Up to 8 each, take all</td></tr>
      <tr><th>Booster: Free Peoples</th><td>12, take 9 (three times); 13, take 10</td><td>12, take 9 (three times); 13, take 10</td><td>The rest of 45, packs of up to 12, take all</td></tr>
      <tr><th>Booster: Shadow</th><td>12, take 9 (five times)</td><td>12, take 9 (five times)</td><td>45, packs of up to 12, take all</td></tr>
      <tr><th>Rotisserie (Reflections)</th><td colspan="3">The whole cube lies open. In every turn one player picks a Free Peoples card and the next a Shadow card, shown together, until everyone has 45 of each side</td></tr>
      <tr><th>Frodo, Ring, sites 1 to 9</th><td colspan="3">Open, in turn, one each. Where there are too few for everyone, a picked card stays for the others</td></tr>
      <tr><th>Result</th><td colspan="3">101 cards: 45 Free Peoples · 45 Shadow · 1 Ring-bearer · 1 Ring · 9 sites</td></tr>
    </table></div>
    <ul>
      <li><b>Hunter-Scavenger</b>: while one player drafts Free Peoples, the other drafts Shadow. After every move the two swap packs.</li>
      <li><b>Hunter</b>: look at a face-down card and take it (hidden).</li>
      <li><b>Scavenger</b>: take a face-up card.</li>
      <li><b>Reveal</b>: look at a face-down card and return it face up (only while the opponent still has picks in that pack).</li>
      <li><b>Booster</b>: pick one, pass the rest; the direction changes each round. What is left over is discarded face down.</li>
    </ul></div></details>
  <details class="rcard" open><summary>All cubes</summary><div class="rb"><ul>
    <li><b>Format</b>: Movie block (sets 1–10) mechanics. Rule of four. No reshuffling the draw deck.</li>
    <li><b>Deck</b>: at least 40 cards, 20 Free Peoples and 20 Shadow (1:1), not counting Ring-bearer, Ring and sites.</li>
    <li><b>Errata</b>: the errata of the Comprehensive Rules are <i>not</i> used. Cards play as printed, in Reflections with the cube errata below.</li>
  </ul></div></details>
  <details class="rcard" open><summary>Reflections house rules</summary><div class="rb">
    <p>These apply in Reflections games only.</p><ul>
    <li><b>Cycling</b>: when you reconcile, discard as usual, then put any number of cards from your hand under your deck, in the order you choose, then draw.</li>
    <li><b>Playing a character again</b>: you may play a unique Free Peoples character you already have in play, if title, type and race are the same. The old card is discarded. Wounds, burdens, tokens and the cards on it stay. This includes the Ring-bearer.</li>
    <li><b>Sites</b>: whoever takes control of a site, or liberates one, chooses which. A site can be taken only from behind the current Free Peoples player.</li>
    <li><b>Unused twilight</b>: when the Free Peoples player does not move again, each Shadow player may spend what is left, at the very end of the turn. Each of these can be done once:
      <div class="costs">
        <span>${twi(1)}</span><span>Store one twilight. In a later Shadow phase of yours, add stored twilight to the pool.</span>
        <span>${twi(2)}</span><span>Take control of a site.</span>
        <span>${twi(3)}</span><span>Add a threat.</span>
        <span>${twi(4)}</span><span>Wound a companion. The Free Peoples player chooses which.</span>
        <span>${twi(5)}</span><span>Search your deck for a Shadow card, reveal it and take it into your hand.</span>
      </div></li>
  </ul></div></details>
  <details class="rcard" open><summary>Reflections errata</summary><div class="rb"><div class="erlist">
    ${er.map(c => `<div class="eritem" data-id="${c.id}" data-order="${er.map(x => x.id).join(',')}"><img src="${IMG(c)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${c.u ? '• ' : ''}${c.name}</b> <span class="sub">${c.n}</span><div class="gtext" style="margin-top:4px">${gtext(c.e)}</div></div></div>`).join('')}
  </div></div></details>
  <details class="rcard"><summary>Reference</summary><div class="rb"><ul>
    <li><a href="https://lotrtcgwiki.com/wiki/_media/comprehensive-3.0.pdf" target="_blank" rel="noopener">Comprehensive Rules 3.0</a></li>
    <li><a href="https://lotrtcgwiki.com/" target="_blank" rel="noopener">LotR TCG Wiki</a></li>
  </ul></div></details>
  </div>`;
};
})();
