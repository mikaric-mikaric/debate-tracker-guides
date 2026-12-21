'use strict';
// Quick checks after the app or the guides change. Needs no browser.
//   - every {{word}} in the guides still exists in the app's lang.js (a renamed button shows up here)
//   - every Serbian section exists for each English one, with the same pictures
//   - every picture the guides use is listed in shots/list.js and has been taken
// npm run shots then checks the pictures themselves: it stops if something to show is gone, and warns if something to mark is.
const fs = require('node:fs');
const L = require('./lib');
const SHOTS = require('../shots/list');

const problems = [], sections = new Set(L.ROLES.flatMap(r => L.GUIDES[r].sections));
for (const s of sections) {
  const en = L.read('en', s); let sr = null;
  try { sr = L.read('sr', s); } catch { problems.push(`text/sr/${s}.md is missing`); }
  for (const [m, key] of en.matchAll(L.LABEL)) if (!Object.hasOwn(L.Lang.SR, key)) problems.push(`${s}: "${key}" is not in the app's lang.js`);
  if (sr) {
    for (const [m, key] of sr.matchAll(L.LABEL)) if (!Object.hasOwn(L.Lang.SR, key)) problems.push(`sr/${s}: "${key}" is not in the app's lang.js`);
    const a = L.shots(en).join(), b = L.shots(sr).join();
    if (a !== b) problems.push(`${s}: the English and Serbian versions show different pictures (${a} / ${b})`);
    const h = t => (t.match(/^#{1,3} /gm) || []).length;
    if (h(en) !== h(sr)) problems.push(`${s}: the English and Serbian versions have a different number of headings`);
  }
}
const ids = new Set(SHOTS.map(s => s.id));
for (const r of L.ROLES) for (const lang of Object.keys(L.LANGS)) {
  for (const id of L.shots(L.guideMarkdown(r, lang, problems))) {
    if (!ids.has(id)) problems.push(`${r}: picture "${id}" is not in shots/list.js`);
    else if (!fs.existsSync(L.image(lang, id))) problems.push(`images/${lang}/${id}.png has not been taken yet (npm run shots)`);
  }
}
const out = [...new Set(problems)];
for (const p of out) console.log('! ' + p);
console.log(out.length ? `${out.length} problem(s).` : 'All good.');
process.exit(out.length ? 1 : 0);
