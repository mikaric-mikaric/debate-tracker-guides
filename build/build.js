'use strict';
// Builds the 18 guides: en/, sr-latn/ and sr-cyrl/ each get admin, coach and speaker as .md and .pdf.
//   npm run build                 all of them
//   npm run build -- --md         only the .md files (no browser needed)
//   npm run build -- --role coach only one role (--lang en: one language)
const fs = require('node:fs'), path = require('node:path');
const { marked } = require('marked');
const L = require('./lib');

const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const roles = arg('role')?.split(',') || L.ROLES, langs = arg('lang')?.split(',') || Object.keys(L.LANGS), mdOnly = process.argv.includes('--md');
const DPR = { desktop: 1.5, phone: 2 }, SCALE = 0.62, PAGE = 650; // pictures are shown at 62% of their size on screen; the page is 650 px wide

const problems = [];
const exists = f => fs.existsSync(f);

// The table of contents, after the guide's first paragraphs
function withContents(md, lang) {
  const hs = L.headings(md), at = md.search(/^## /m);
  if (at < 0) return md;
  return md.slice(0, at) + `## ${L.word(lang, 'Contents')}\n\n` + hs.map(h => `- [${h.text}](#${h.id})`).join('\n') + '\n\n' + md.slice(at);
}
const footer = lang => L.word(lang, 'Written for Debate tracker {0}. The pictures show made-up people and teams.', L.appVersion());

// Markdown: the desktop picture as plain Markdown, the phone one smaller beside it
function forMarkdown(md, lang, role) {
  return md.replace(/!\[([^\]]*)\]\(shot:([\w-]+)\)/g, (m, alt, id) => {
    const desk = L.image(lang, id), phone = L.image(lang, id, true), rel = f => path.relative(path.join(L.ROOT, L.LANGS[lang].dir), f).split(path.sep).join('/');
    if (!exists(desk)) problems.push(`Missing picture ${id} (${lang}, ${role}). Run npm run shots.`);
    return `![${alt}](${rel(desk)})` + (exists(phone) ? `\n\n<img src="${rel(phone)}" alt="${alt} (${L.word(lang, 'On a phone').toLowerCase()})" width="260">` : '');
  });
}

// PDF: each picture at the same scale, so text in all of them looks the same size
function forPdf(md, lang) {
  return md.replace(/!\[([^\]]*)\]\(shot:([\w-]+)\)/g, (m, alt, id) => {
    const one = (f, dpr, cls) => { if (!exists(f)) return ''; const { width } = L.pngSize(f), w = Math.min(PAGE, Math.round(width / dpr * SCALE));
      return `<img class="${cls}" src="${'file://' + f}" alt="${alt.replace(/"/g, '&quot;')}" style="width:${w}px">`; };
    const desk = one(L.image(lang, id), DPR.desktop, 'desk'), phone = one(L.image(lang, id, true), DPR.phone, 'phone');
    return `\n<figure class="${phone ? 'both' : ''}">${desk}${phone ? `<div class="ph">${phone}<figcaption>${L.word(lang, 'On a phone')}</figcaption></div>` : ''}</figure>\n`;
  });
}

function html(md, lang, role) {
  const fonts = 'file://' + path.join(L.APP, 'public', 'fonts') + '/';
  let body = marked.parse(md, { gfm: true });
  body = body.replace(/<h([23])>(.*?)<\/h\1>/g, (m, n, t) => `<h${n} id="${L.slug(t.replace(/<[^>]+>/g, ''))}">${t}</h${n}>`);
  body = body.replace(/<blockquote>/g, '<aside>').replace(/<\/blockquote>/g, '</aside>');
  // The title gets the app's orange header; the logo comes from the app
  const logo = fs.readFileSync(path.join(L.APP, 'public', 'logo.svg'), 'utf8');
  body = body.replace(/<h1>(.*?)<\/h1>/, (m, t) => { const [brand, title] = t.split(/:\s*/); return `<header><div class="brand">${logo}<b>${brand}</b></div><h1>${title || t}</h1></header>`; });
  const css = fs.readFileSync(path.join(__dirname, 'pdf.css'), 'utf8').replaceAll('FONTS/', fonts);
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${role}</title><style>${css}</style></head><body>${body}<p class="made">${footer(lang)}</p></body></html>`;
}

(async () => {
  const jobs = [];
  for (const role of roles) for (const lang of langs) {
    const md = withContents(L.guideMarkdown(role, lang, problems), lang), dir = path.join(L.ROOT, L.LANGS[lang].dir);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, role + '.md'), forMarkdown(md, lang, role) + `\n---\n\n*${footer(lang)}*\n`);
    jobs.push({ file: path.join(dir, role + '.pdf'), page: html(forPdf(md, lang), lang, role), lang });
  }
  if (!mdOnly) {
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    try {
      for (const j of jobs) {
        const p = await browser.newPage();
        const tmp = path.join(L.ROOT, '.work', path.basename(path.dirname(j.file)) + '-' + path.basename(j.file, '.pdf') + '.html');
        fs.mkdirSync(path.dirname(tmp), { recursive: true }); fs.writeFileSync(tmp, j.page);
        await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
        await p.pdf({ path: j.file, printBackground: true, preferCSSPageSize: true,
          displayHeaderFooter: true, headerTemplate: '<span></span>',
          footerTemplate: '<div style="width:100%;font:9px sans-serif;color:#474747;padding:0 16mm;display:flex;justify-content:space-between"><span>Debate tracker</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>' });
        await p.close();
      }
    } finally { await browser.close(); }
  }
  for (const p of new Set(problems)) console.warn('! ' + p);
  console.log(`Built ${jobs.length} .md${mdOnly ? '' : ` and ${jobs.length} .pdf`} files.`);
})().catch(e => { console.error(e); process.exit(1); });
