/* Every sign on this page is GEMP's or Decipher's, linked from GEMP. Where they have none there is a word. */
/* the colour each culture has on the title bar of its cards */
window.CULT = {
  Dwarven:'#b89c70', Elven:'#66a9d6', Gandalf:'#dca960', Gondor:'#c6c0da', Rohan:'#93a4e2', Shire:'#a6bf64', Gollum:'#a59aa6',
  Isengard:'#93b39a', Moria:'#dc8c3c', Wraith:'#9aacbf', Sauron:'#dd6a3c', Dunland:'#929cae', Raider:'#e0c23a',
  Site:'#c9b98c', Ring:'#e8c35a'
};
window.CULT_ORDER = ['Dwarven','Elven','Gandalf','Gondor','Rohan','Shire','Gollum','Dunland','Isengard','Moria','Raider','Sauron','Wraith','Site','Ring'];
window.GEMPI = 'https://raw.githubusercontent.com/PlayersCouncil/gemp-lotr/8ccbd68a8d1c4f71d47bea57b3cd40bb6d797358/gemp-lotr/gemp-lotr-async/src/main/web/images/';
window.CULT_ICON = {Dwarven:'dwarven', Elven:'elven_fixed', Gandalf:'gandalf-fixed', Gondor:'gondor', Rohan:'rohan', Shire:'shire', Gollum:'gollum',
  Dunland:'dunland', Isengard:'isengard', Moria:'moria', Raider:'raider', Sauron:'sauron', Wraith:'ringwraith', Site:'site', Ring:'ring'};
window.BLOCK_ICON = {fellowship:'ring', towers:'tower_block', king:'king_block', reflections:'site'};
/* signs for tabs and buttons, in the colour of the text beside them */
const ICONS = {cards:'card-draw', chart:'chart-line-solid', pack:'card-random', draft:'tabletop-players', rules:'book-open-solid',
  download:'download-solid', copy:'copy-solid', link:'up-right-from-square-solid'};
window.svgi = name => `<i class="gico" style="--m:url(${GEMPI}icons/${ICONS[name]}.svg)" aria-hidden="true"></i>`;
/* a picture that does not come is replaced by its letter or number */
const pic = (src, alt) => `<img src="${GEMPI}${src}" alt="${alt}" onerror="this.replaceWith(this.alt)">`;
window.glyph = (cult, size) => `<span class="glyph" style="--cc:${CULT[cult]||'#888'}${size?`;width:${size}px;height:${size}px`:''}" title="${cult==='Ring'?'The One Ring':cult}">${pic(`cultures/${CULT_ICON[cult]}.svg`, cult[0])}</span>`;
const STATS = {strength:['strength', 'Str '], vitality:['vitality', 'Vit '], resistance:['resistance', 'Res '], sitenum:['compass', 'Site ']};
window.stati = name => `<span class="si">${pic(`o_icon_${STATS[name][0]}.png`, STATS[name][1])}</span>`;
window.twi = (n, px) => `<span class="twi" style="${px?`width:${px}px;height:${px}px`:''}">${pic(`cultures/twilight_${n>=0&&n<=9?n:'x'}.svg`, n)}</span>`;
