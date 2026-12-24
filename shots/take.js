'use strict';
// Takes every screenshot listed in shots/list.js, in each language, on a desktop and (where the list says so) a phone.
// It starts the demo app (demo/server.js) once per language and saves the pictures to images/<language>/.
//   npm run shots                       all of them
//   npm run shots -- --only s-tick,login  some of them
//   npm run shots -- --lang en           one language
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const { start, APP, PEOPLE, NEW_PERSON, PASSWORD, TEAMS, textsFor, daysFromNow } = require('../demo/server');
const Lang = require(path.join(APP, 'public', 'lang.js'));
const SHOTS = require('./list');

const ROOT = path.join(__dirname, '..'), LANGS = ['en', 'sr-Latn', 'sr-Cyrl'];
const DEVICES = {
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 },
  phone: { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const only = arg('only')?.split(','), langs = arg('lang')?.split(',') || LANGS;
if (only) for (const id of only) if (!SHOTS.some(s => s.id === id)) throw new Error('No shot is called ' + id);

// The hot colour of the app, with a white and a black ring so the mark shows on light, dark and orange parts
// The app's grain and ink textures are left out: they look the same small, but make every picture ten times larger
const FLAT_CSS = `header{background:var(--hot)!important}#login{background:url(room.svg) center/cover var(--hot)!important}`;
const MARK_CSS = `.guide-mark{position:fixed;z-index:2147483647;pointer-events:none;border:3px solid #ff5126;box-shadow:0 0 0 2px #fff,0 0 0 4px #0a0a0a,inset 0 0 0 2px #fff}
.guide-badge{position:fixed;z-index:2147483647;width:28px;height:28px;display:grid;place-items:center;background:#ff5126;color:#0a0a0a;border:2px solid #0a0a0a;font:800 16px/1 Archivo,sans-serif;font-stretch:118%;box-shadow:0 0 0 2px #fff}`;

async function settle(p) {
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(250);
}

async function take(browser, server, lang, shot, device) {
  const ctx = await browser.newContext({ ...DEVICES[device], bypassCSP: true, reducedMotion: 'reduce', colorScheme: 'light', locale: lang === 'en' ? 'en-GB' : 'sr-RS' });
  await ctx.addInitScript(l => { try { localStorage.setItem('language', l); localStorage.removeItem('theme'); } catch {} }, lang);
  const h = helpers(server, lang, device);
  try {
    if (shot.as) {
      const email = shot.as === 'new' ? NEW_PERSON.email : PEOPLE[shot.as].email, password = shot.as === 'new' ? server.ids.temp : PASSWORD;
      const r = await ctx.request.post(server.url + '/api/login', { data: { email, password } });
      if (!r.ok()) throw new Error(`Could not sign in as ${email}: ${r.status()}`);
    }
    const p = await ctx.newPage();
    if (device === 'desktop' && [].concat(shot.clip || []).includes('#dlg')) await p.setViewportSize({ width: 1280, height: 1100 }); // room for tall dialogs
    await p.addInitScript(css => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); }), FLAT_CSS);
    await p.goto(server.url + '/' + (typeof shot.go === 'function' ? shot.go(h) : shot.go || ''));
    await p.waitForSelector(shot.wait || (shot.as ? '#nav:not([hidden]), #login' : '#login'));
    await settle(p);
    if (shot.do) { await shot.do(p, h); await settle(p); }
    await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement?.blur());

    // What to show: the clip (one or more selectors, or the top of the page), resized so all of it fits
    const clipSel = [].concat(shot.clip || []), base = DEVICES[device].viewport, pad = shot.pad ?? (device === 'phone' ? 12 : 20);
    const inDialog = clipSel.some(s => s.includes('#dlg'));
    const box = async () => {
      const boxes = (await Promise.all(clipSel.map(s => p.locator(s).first().boundingBox()))).filter(Boolean);
      if (clipSel.length && !boxes.length) throw new Error(`${shot.id}: nothing found for ${clipSel.join(', ')}`);
      if (!boxes.length) return null;
      const x0 = Math.min(...boxes.map(b => b.x)), y0 = Math.min(...boxes.map(b => b.y)), x1 = Math.max(...boxes.map(b => b.x + b.width)), y1 = Math.max(...boxes.map(b => b.y + b.height));
      return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    };
    let b = await box();
    if (b && !inDialog) {
      const top = b.y + await p.evaluate(() => scrollY);
      if (b.height + 2 * pad > base.height) { await p.setViewportSize({ width: base.width, height: Math.ceil(b.height + 2 * pad) }); await settle(p); }
      await p.evaluate(y => scrollTo(0, y), Math.max(0, top - pad)); await p.waitForTimeout(150);
      b = await box();
    }
    const vp = p.viewportSize();
    const clip = b ? { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: Math.min(vp.width, b.width + 2 * pad), height: b.height + 2 * pad } : { x: 0, y: 0, width: vp.width, height: Math.min(vp.height, shot.height?.[device] || vp.height) };
    clip.width = Math.min(clip.width, vp.width - clip.x); clip.height = Math.min(clip.height, vp.height - clip.y);

    // Marks on what to click, numbered in the order the list gives them, if there is more than one
    const marks = [];
    const wanted = [].concat(shot.mark ? shot.mark(h) : []), missing = []; // some marks are only on a phone or only on a desktop
    for (const s of wanted) { const m = await p.locator(s).first().boundingBox({ timeout: 2000 }).catch(() => null); if (m && m.width) marks.push(m); else missing.push(s); }
    if (missing.length && (device === 'desktop' || !marks.length)) console.warn(`\n! ${lang} ${shot.id} (${device}): nothing to mark for ${missing.join(', ')}`);
    await p.evaluate(({ marks, css, numbers, clip }) => {
      const host = document.querySelector('dialog[open]') || document.body, st = document.createElement('style'); st.textContent = css; host.append(st);
      marks.forEach((m, i) => {
        const d = document.createElement('div'); d.className = 'guide-mark'; const g = 5;
        Object.assign(d.style, { left: m.x - g + 'px', top: m.y - g + 'px', width: m.width + 2 * g + 'px', height: m.height + 2 * g + 'px' }); host.append(d);
        if (!numbers) return;
        const n = document.createElement('div'); n.className = 'guide-badge'; n.textContent = i + 1;
        const left = m.x - g - 38 >= clip.x; // beside the box if there is room, otherwise on its corner
        Object.assign(n.style, left ? { left: m.x - g - 36 + 'px', top: m.y + m.height / 2 - 14 + 'px' } : { left: m.x - g - 14 + 'px', top: m.y - g - 14 + 'px' }); host.append(n);
      });
    }, { marks, css: MARK_CSS, numbers: marks.length > 1 && !!shot.numbers, clip });

    const file = path.join(ROOT, 'images', lang, shot.id + (device === 'phone' ? '.phone' : '') + '.png');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await p.screenshot({ path: file, clip });
    return marks.length;
  } finally { await ctx.close(); }
}

// What a shot in list.js gets: the ids of the made-up data, translations and a few common steps
function helpers(server, lang, device) {
  const ids = server.ids, T = textsFor(lang);
  return {
    ids, T, lang, device, phone: device === 'phone',
    t: (key, ...a) => Lang.text(lang, key, a), // the app's own words for this language
    team: name => '#team-' + ids[name],
    person: k => PEOPLE[k].name,
    async openSpeech(p, id = ids.speech) { await p.click('#view-speeches'); await p.waitForSelector('#recent-' + id); await p.click('#recent-' + id); await p.waitForSelector('#back-talk'); },
    async tab(p, v) { await p.click('#view-' + v); await p.waitForTimeout(300); },
    day: daysFromNow, // a date n days from today, as the demo data uses
    // Opens the Calendar so that the tournament 12 days ago and the planned one in 5 days both show, then picks a day
    async calendar(p, pick) {
      await p.click('#view-calendar'); await p.waitForSelector('#cal-month');
      const first = daysFromNow(-12).slice(0, 7);
      await p.selectOption('#cal-year', first.slice(0, 4)); await p.waitForTimeout(400);
      await p.selectOption('#cal-month', first.slice(5)); await p.waitForTimeout(400);
      await p.waitForSelector('#day-' + first + '-01');
      if (pick) { await p.click('#day-' + pick); await p.waitForTimeout(200); }
    },
  };
}

(async () => {
  const todo = SHOTS.filter(s => !only || only.includes(s.id)).sort((a, b) => !!a.changes - !!b.changes); // shots that change data go last
  let n = 0;
  for (const [i, lang] of langs.entries()) {
    // Note: headless Chromium shows its own parts (date fields, the file button) in English whatever the language
    const browser = await chromium.launch();
    try {
      const server = await start({ lang, port: 4200 + i });
      try {
        for (const shot of todo) for (const device of ['desktop', ...(shot.phone ? ['phone'] : [])]) {
          try { await take(browser, server, lang, shot, device); n++; process.stdout.write('.'); }
          catch (e) { throw new Error(`${lang} ${shot.id} (${device}): ${e.message}`); }
        }
        console.log(` ${lang} done`);
      } finally { server.stop(); }
    } finally { await browser.close(); }
  }
  console.log(`${n} screenshots saved in images/.`);
})().catch(e => { console.error(e.message); process.exit(1); });
