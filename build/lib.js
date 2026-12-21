'use strict';
// Turns the sections in text/ into one guide in one language. Used by build.js and check.js.
//
// In a section:
//   {{Sign in}}          a word from the app, looked up in the app's lang.js, shown in bold
//   {{Left for {0}|Ana}} the same, with values for {0}, {1} ...
//   ![alt](shot:login)   a screenshot from images/<language>/; a phone version is added if there is one
//   ![alt](shot:@nav)    the screenshot that guides.json names for this guide
//   [[Ana Petrović]]     stays in Latin script in the Cyrillic guide (names, brands)
// English sections are in text/en, Serbian ones in text/sr, in Latin script. The Cyrillic guide is made from the Latin one.
const fs = require('node:fs'), path = require('node:path');

const ROOT = path.join(__dirname, '..');
const APP = path.resolve(process.env.APP_DIR || path.join(ROOT, '..', 'debate-tracker'));
if (!fs.existsSync(path.join(APP, 'public', 'lang.js'))) throw new Error(`The app was not found in ${APP}. Set APP_DIR to the folder of the debate-tracker repository.`);
const Lang = require(path.join(APP, 'public', 'lang.js'));
const GUIDES = JSON.parse(fs.readFileSync(path.join(ROOT, 'guides.json'), 'utf8'));
const STRINGS = JSON.parse(fs.readFileSync(path.join(__dirname, 'strings.json'), 'utf8'));
const LANGS = { en: { dir: 'en', source: 'en' }, 'sr-Latn': { dir: 'sr-latn', source: 'sr' }, 'sr-Cyrl': { dir: 'sr-cyrl', source: 'sr' } };
const ROLES = Object.keys(GUIDES).filter(k => k !== '_');

const LABEL = /\{\{([^}|]+(?:\{\d\}[^}|]*)*)((?:\|[^}]*)?)\}\}/g;
const read = (source, section) => fs.readFileSync(path.join(ROOT, 'text', source, section + '.md'), 'utf8');

// Serbian Latin to Cyrillic, leaving alone what must stay as it is: app words (they are looked up later), code, links, pictures, [[names]]
const KEEP = /(\{\{.*?\}\}|`[^`]*`|\]\([^)]*\)|<[^>]+>|https?:\/\/\S+|\[\[.*?\]\])/;
const toCyrillic = md => md.split(KEEP).map((part, i) => i % 2 ? part : Lang.cyrillic(part)).join('');

// A guide's own words (Contents, On a phone ...) in each language
function word(lang, key, ...args) {
  let s = lang === 'en' ? key : STRINGS[key];
  if (s == null) throw new Error(`build/strings.json has no Serbian for "${key}"`);
  if (lang === 'sr-Cyrl') s = Lang.cyrillic(s);
  return s.replace(/\[\[|\]\]/g, '').replace(/\{(\d)\}/g, (m, i) => args[i] ?? m);
}

// Markdown of one guide, with the pictures still as shot:<id>; missing app words are collected in problems
function guideMarkdown(role, lang, problems = []) {
  const g = GUIDES[role], { source } = LANGS[lang];
  let md = g.sections.map(s => read(source, s).trim()).join('\n\n') + '\n';
  md = md.replace(/\(shot:@(\w+)\)/g, (m, v) => { if (!g.vars?.[v]) problems.push(`${role}: guides.json has no vars.${v}`); return `(shot:${g.vars?.[v]})`; });
  if (lang === 'sr-Cyrl') md = toCyrillic(md);
  md = md.replace(LABEL, (m, key, rest) => {
    const args = rest ? rest.slice(1).split('|') : [];
    if (lang !== 'en' && !Object.hasOwn(Lang.SR, key)) problems.push(`"${key}" is not in the app's lang.js (${role}, ${lang})`);
    return '**' + Lang.text(lang, key, args) + '**';
  });
  return md.replace(/\[\[|\]\]/g, '');
}

// The same anchors GitHub makes for headings
const slug = t => t.toLowerCase().replace(/<[^>]+>|\*\*/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-');
const headings = md => [...md.matchAll(/^## (.+)$/gm)].map(m => ({ text: m[1].replace(/\*\*/g, ''), id: slug(m[1]) }));
const shots = md => [...md.matchAll(/\]\(shot:([\w-]+)\)/g)].map(m => m[1]);
const image = (lang, id, phone) => path.join(ROOT, 'images', lang, id + (phone ? '.phone' : '') + '.png');
const pngSize = f => { const b = fs.readFileSync(f); return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }; };
const appVersion = () => JSON.parse(fs.readFileSync(path.join(APP, 'package.json'), 'utf8')).version;

module.exports = { ROOT, APP, Lang, GUIDES, LANGS, ROLES, LABEL, read, word, guideMarkdown, toCyrillic, headings, slug, shots, image, pngSize, appVersion };
