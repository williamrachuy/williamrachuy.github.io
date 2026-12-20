/* Original glyph set (24x24, currentColor). */
window.GLYPH = {
  // cultures
  Dwarven: '<path d="M11 2h2v20h-2z"/><path d="M11 5C7 4 4 6 3 10c1 4 4 6 8 5zM13 5c4-1 7 1 8 5-1 4-4 6-8 5z"/>',
  Elven: '<path d="M12 1l2.2 6.6L21 5l-2.6 6.8L23 12l-4.6.2L21 19l-6.8-2.6L12 23l-2.2-6.6L3 19l2.6-6.8L1 12l4.6-.2L3 5l6.8 2.6z"/><circle cx="12" cy="12" r="2.6" fill="#0006"/>',
  Gandalf: '<path d="M11 8h2v15h-2z"/><path d="M12 0l1.4 3.6L17 5l-3.6 1.4L12 10l-1.4-3.6L7 5l3.6-1.4z"/>',
  Gondor: '<path d="M11 13h2v10h-2z"/><path d="M12 1c1.5 2 3 2.6 3 4.4 2 .3 3.5 1.9 3.5 3.8 0 2.4-2 4-4.3 4H9.8C7.5 13.2 5.5 11.6 5.5 9.2c0-1.9 1.5-3.5 3.5-3.8C9 3.6 10.5 3 12 1z"/><circle cx="5" cy="3" r="1.2"/><circle cx="19" cy="3" r="1.2"/><circle cx="12" cy="-.2" r="0"/>',
  Rohan: '<path d="M6 21V11a6 6 0 0 1 12 0v10h-3.5V11a2.5 2.5 0 0 0-5 0v10z"/><circle cx="7.8" cy="14" r=".9" fill="#0006"/><circle cx="16.2" cy="14" r=".9" fill="#0006"/><circle cx="7.8" cy="18" r=".9" fill="#0006"/><circle cx="16.2" cy="18" r=".9" fill="#0006"/>',
  Shire: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6.5" fill="#0005"/><path d="M12 5.5v13M5.5 12h13" stroke="#0005" stroke-width="1.2"/><circle cx="12" cy="12" r="1.8"/>',
  Gollum: '<path d="M2 12c3-5 8-6 12-4l5-4v16l-5-4c-4 2-9 1-12-4z"/><circle cx="7" cy="11" r="1.3" fill="#0007"/>',
  Isengard: '<path d="M9 23l1-15-2-4h2.2L12 7l1.8-3H16l-2 4 1 15z"/><path d="M8 2l1 2M16 2l-1 2" stroke="currentColor" stroke-width="1.5"/>',
  Moria: '<path d="M3 23V11a9 9 0 0 1 18 0v12h-3V11a6 6 0 0 0-12 0v12z"/><path d="M10 23v-7a2 2 0 0 1 4 0v7z"/>',
  Wraith: '<path d="M2 18L3.5 6l4.5 6 4-9 4 9 4.5-6L22 18z"/><path d="M2 20h20v2H2z"/>',
  Sauron: '<path d="M1 12c4-6 18-6 22 0-4 6-18 6-22 0z"/><path d="M12 6.5c1.4 2 1.4 9 0 11-1.4-2-1.4-9 0-11z" fill="#0008"/>',
  Dunland: '<path d="M12 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 2 3 2 4 1-3 2-5 2-9z"/><path d="M12 13c1.5 1.5 2.5 3 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1.5 1-2.5 2.5-4.5z" fill="#0005"/>',
  Raider: '<path d="M4 2l3 1 13 15 1 4-4-1L4 6z"/><path d="M20 2l-3 1L4 18l-1 4 4-1L20 6z" opacity=".7"/>',
  Site: '<path d="M1 21l7-12 4 6 3-4 8 10z"/><path d="M8 9l1.6 2.7L8 11l-1.6.7z" fill="#0006"/>',
  Ring: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3.4"/><circle cx="12" cy="12" r="9" fill="none" stroke="#fff6" stroke-width="1" stroke-dasharray="3 4"/>',
  // types
  Companion: '<circle cx="12" cy="7" r="4.5"/><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"/>',
  Ally: '<circle cx="8" cy="8" r="3.5"/><circle cx="16.5" cy="8" r="3.5"/><path d="M1 21c0-4 3-7 7-7s7 3 7 7zM12.5 14.6c1.2-.4 2.6-.6 4-.6 4 0 6.5 3 6.5 7h-6.5c0-2.6-1.5-5-4-6.4z"/>',
  Minion: '<path d="M3 3c3 1 5 4 5.5 8L12 23l3.5-12C16 7 18 4 21 3c-1 4-2 7-4.5 9L12 23 7.5 12C5 10 4 7 3 3z"/>',
  Possession: '<path d="M14 2h8v8L11 21l-3-3z"/><path d="M3 15l6 6-1.5 1.5-1.5-1.5-2 2L2 21l2-2-1.5-1.5z"/>',
  Artifact: '<path d="M6 2h12l4 7-10 13L2 9z"/><path d="M2 9h20M8.5 2L12 9l3.5-7M12 9v13" stroke="#0005" stroke-width="1.2" fill="none"/>',
  Condition: '<path d="M5 2h14v18l-7-4-7 4z"/><path d="M8 7h8M8 10.5h8" stroke="#0005" stroke-width="1.6"/>',
  Event: '<path d="M14 1L4 14h7l-2 9 11-14h-7z"/>',
  'The One Ring': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3.4"/>',
  // stats & ui
  twilight: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="6"/>',
  strength: '<path d="M14 2h8v8L11 21l-3-3z"/><path d="M3 15l6 6-1.5 1.5-1.5-1.5-2 2L2 21l2-2-1.5-1.5z"/>',
  vitality: '<path d="M12 22C6 22 4 17 4 14c0-5 8-12 8-12s8 7 8 12c0 3-2 8-8 8z"/>',
  resistance: '<path d="M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4z"/>',
  sitenum: '<path d="M11 2h2v20h-2z"/><path d="M4 4h13l3 3-3 3H4z"/>',
  search: '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l7 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  grid: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>',
  list: '<path d="M3 4h18v3H3zM3 10.5h18v3H3zM3 17h18v3H3z"/>',
  text: '<path d="M3 3h7v9H3zM13 4h8v2h-8zM13 8h8v2h-8zM3 15h18v2H3zM3 19h14v2H3z"/>',
  chart: '<path d="M3 21V9h4v12zM10 21V3h4v18zM17 21v-8h4v8z"/>',
  pack: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#0007" stroke-width="1.6"/>',
  draft: '<path d="M2 6l9-3 2 16-9 3z"/><path d="M13 3l9 3-4 16-3-1z" opacity=".6"/>',
  scroll: '<path d="M6 2h12a3 3 0 0 1 0 6h-1v11a3 3 0 0 1-3 3H6a3 3 0 0 1 0-6h1V5a3 3 0 0 0-1-3z"/><path d="M10 8h5M10 12h5" stroke="#0007" stroke-width="1.6"/>',
  shuffle: '<path d="M2 6h4l10 12h4M2 18h4l3-3.6M13 9.6L16 6h4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M19 3l4 3-4 3zM19 15l4 3-4 3z"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M2 2v7h7z"/>',
  link: '<path d="M10 14l4-4M8.5 11.5L6 14a3.5 3.5 0 0 0 5 5l2.5-2.5M15.5 12.5L18 10a3.5 3.5 0 0 0-5-5l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  download: '<path d="M11 2h2v12l4-4 1.4 1.4L12 18l-6.4-6.6L7 10l4 4z"/><path d="M3 20h18v2H3z"/>',
  eye: '<path d="M1 12c4-7 18-7 22 0-4 7-18 7-22 0z"/><circle cx="12" cy="12" r="3.5" fill="#0008"/>',
  help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1 1-1.1 1.8v.8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="17.3" r="1.2"/>',
  home: '<path d="M12 2l10 9h-3v11h-5v-7h-4v7H5V11H2z"/>',
  ornament: '<path d="M0 6h80M140 6h80" stroke="currentColor" stroke-width="1"/><path d="M110 0l6 6-6 6-6-6zM92 6l6-3v6zM128 6l-6-3v6z"/><circle cx="86" cy="6" r="1.5"/><circle cx="134" cy="6" r="1.5"/>',
};
window.CULT = {
  Dwarven:'#d08a4b', Elven:'#74b85e', Gandalf:'#b0a8d8', Gondor:'#6f9ad6', Rohan:'#48b3a0', Shire:'#c2c04a', Gollum:'#9cc3b0',
  Isengard:'#e3dcc4', Moria:'#e0644c', Wraith:'#8aa37a', Sauron:'#f08a3c', Dunland:'#c76a92', Raider:'#d8b24a',
  Site:'#a89f8c', Ring:'#e8c35a'
};
window.CULT_ORDER = ['Dwarven','Elven','Gandalf','Gondor','Rohan','Shire','Gollum','Dunland','Isengard','Moria','Raider','Sauron','Wraith','Site','Ring'];
window.GEMPI = 'https://raw.githubusercontent.com/PlayersCouncil/gemp-lotr/8ccbd68a8d1c4f71d47bea57b3cd40bb6d797358/gemp-lotr/gemp-lotr-async/src/main/web/images/';
window.CULT_ICON = {Dwarven:'dwarven', Elven:'elven_fixed', Gandalf:'gandalf-fixed', Gondor:'gondor', Rohan:'rohan', Shire:'shire', Gollum:'gollum',
  Dunland:'dunland', Isengard:'isengard', Moria:'moria', Raider:'raider', Sauron:'sauron', Wraith:'ringwraith', Site:'site', Ring:'ring'};
window.BLOCK_ICON = {fellowship:'ring', towers:'tower_block', king:'king_block', reflections:'site'};
window.svgi = (name, cls='i') => `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPH[name]||''}</svg>`;
window.glyph = (cult, size, flat) => {
  const ic = CULT_ICON[cult];
  return `<span class="glyph${flat?' flat':''}${ic?' gi':''}" style="--cc:${CULT[cult]||'#888'}${size?`;width:${size}px;height:${size}px`:''}" title="${cult==='Ring'?'The One Ring':cult}">${ic?`<img src="${GEMPI}cultures/${ic}.svg" alt="" onerror="this.parentNode.classList.remove('gi');this.remove()">`:''}${svgi(cult)}</span>`;
};
/* stat icons from GEMP (fallback to glyph) */
window.STATI = {strength:'o_icon_strength.png', vitality:'o_icon_vitality.png', resistance:'o_icon_resistance.png', sitenum:'o_icon_compass.png'};
window.stati = (name) => STATI[name] ? `<span class="si"><img src="${GEMPI}${STATI[name]}" alt="" onerror="this.parentNode.classList.add('nofx');this.remove()">${svgi(name)}</span>` : svgi(name);
window.twi = (n, px) => `<span class="twi" style="${px?`width:${px}px;height:${px}px`:''}"><img src="${GEMPI}cultures/twilight_${n>=0&&n<=9?n:'x'}.svg" alt="${n}" onerror="this.parentNode.textContent='${n}'"></span>`;
