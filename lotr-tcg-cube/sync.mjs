// Writes data.js from the card and cube data of the game server (its data/ folder), so that this page and the tables have the
// same cards, cubes and errata. usage: node sync.mjs <data folder>; then ./stamp.sh
import fs from 'node:fs'; import path from 'node:path';
const read = f => JSON.parse(fs.readFileSync(path.join(process.argv[2], f), 'utf8'));
const SETS = {fellowship:[1, 2, 3], towers:[4, 5, 6], king:[7, 8, 10], reflections:[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]};
const cards = new Map(read('cards.json').map(c => [c.id, c]));
const at = id => { const c = cards.get(id); if (!c) throw new Error('unknown card ' + id); return c; };
const cubes = read('cubes.json').map(q => ({key:q.id, name:q.name, sets:SETS[q.id],
  list:Object.values(q.pool).flat().sort(([a], [b]) => at(a).set - at(b).set || at(a).num - at(b).num)}));
const used = new Set(cubes.flatMap(q => q.list.map(([id]) => id)));
const list = [...cards.values()].filter(c => used.has(c.id)).map(({kind, ...c}) => {
  if (/^own\//.test(c.img)) { // pictures of our own lie here too, under the card's number (the owner made them public)
    c.img = `own/${c.id}.webp`;
    if (!fs.existsSync(path.join(import.meta.dirname, c.img))) throw new Error('put the picture there first: ' + c.img);
  }
  return c;
});
fs.writeFileSync(path.join(import.meta.dirname, 'data.js'), 'window.CUBE_DATA=' + JSON.stringify({cards:list, cubes}) + ';\n');
for (const q of cubes) console.log(q.name, q.list.length);
console.log(list.length, 'cards,', list.filter(c => c.e).length, 'errata, without a public picture:', list.filter(c => !c.img).map(c => c.t).join(', ') || 'none');
