'use strict';
// Starts a copy of the app with an empty database, fills it with the made-up data from data.js, and gives back
// its address. Each language gets its own copy, so the data in the screenshots is in that language too.
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const { fakePython, fakeMail, fakeDirectory } = require('./fakes');
const { NEW_PERSON, PEOPLE, PASSWORD, TEAMS, TEXT, MOTION_CODES, REF_WHEN } = require('./data');

const APP = path.resolve(process.env.APP_DIR || path.join(__dirname, '..', '..', 'debate-tracker'));
if (!fs.existsSync(path.join(APP, 'server.js'))) throw new Error(`The app was not found in ${APP}. Set APP_DIR to the folder of the debate-tracker repository.`);
const Lang = require(path.join(APP, 'public', 'lang.js'));

const iso = d => d.toISOString().slice(0, 10);
const daysFromNow = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const wait = ms => new Promise(r => setTimeout(r, ms));

// Every text of the made-up data in one language. Cyrillic is made from Serbian Latin; links stay as they are.
function textsFor(lang) {
  if (lang === 'en') return TEXT.en;
  if (lang === 'sr-Latn') return TEXT.sr;
  const cyr = v => typeof v === 'string' ? (/^https?:/.test(v) ? v : Lang.cyrillic(v)) : Array.isArray(v) ? v.map(cyr) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'link' ? x : cyr(x)])) : v;
  const c = cyr(TEXT.sr); c.comments = c.comments.map((x, i) => [x[0], TEXT.sr.comments[i][1], x[2]]); // who wrote it is a key, not text
  return c;
}

async function start({ lang = 'en', port = 4100 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-demo-')), base = `http://localhost:${port}`;
  const mail = await fakeMail(), site = await fakeDirectory(Object.values(PEOPLE).filter(p => p.role === 'speaker').map(p => p.name));
  const env = { ...process.env, PORT: port, HOST: '127.0.0.1', DATA_DIR: dir, BACKUP_DIR: path.join(dir, 'backups'), BACKUP: 'off', NODE_NO_WARNINGS: '1',
    TRANSCRIBE: 'on', TRANSCRIBE_PYTHON: fakePython(dir), DIRECTORY: 'on', DIRECTORY_URL: `http://127.0.0.1:${site.address().port}`,
    SMTP_HOST: '127.0.0.1', SMTP_PORT: mail.address().port, SMTP_USER: 'demo@example.com', SMTP_PASS: 'demo', MAIL_FROM: 'demo@example.com', BASE_URL: base,
    SITE_OWNER: 'Demo', CONTACT_EMAIL: 'demo@example.com', GOOGLE_CLIENT_ID: 'demo', GOOGLE_CLIENT_SECRET: 'demo', ADMIN_EMAIL: PEOPLE.admin.email, ADMIN_PASSWORD: 'temporary-pass-1' };
  const app = spawn(process.execPath, ['server.js'], { cwd: APP, env, stdio: ['ignore', 'pipe', 'inherit'] });
  let ended = null; app.once('exit', c => ended = c);
  for (let i = 0; ; i++) { // up once the first admin exists
    if (ended !== null) throw new Error('The app stopped with code ' + ended);
    if (i > 150) throw new Error('The app did not start.');
    const ok = await fetch(base + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: PEOPLE.admin.email, password: 'temporary-pass-1' }) }).then(r => r.ok, () => false);
    if (ok) break; await wait(200);
  }
  const stop = () => { app.kill(); mail.close(); site.close(); fs.rmSync(dir, { recursive: true, force: true }); };
  let ids; try { ids = await seed(base, dir, lang); } catch (e) { stop(); throw e; }
  return { url: base, stop, dir, ids };
}

// A signed-in person, talking to the app's API
function client(base) {
  let cookie = '';
  const c = async (method, url, body, raw) => {
    const r = await fetch(base + '/api' + url, { method, headers: { 'Content-Type': raw ? 'application/octet-stream' : 'application/json', cookie }, body: raw ?? (body && JSON.stringify(body)) });
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`${method} ${url}: ${r.status} ${j.error}`);
    return j;
  };
  return c;
}

async function seed(base, dir, lang) {
  const T = textsFor(lang), db = new DatabaseSync(path.join(dir, 'tracker.db')), as = {};
  // The admin made from ADMIN_EMAIL chooses a password and gets a real name
  as.admin = client(base); await as.admin('POST', '/login', { email: PEOPLE.admin.email, password: 'temporary-pass-1' });
  await as.admin('POST', '/password', { current: 'temporary-pass-1', next: PASSWORD });
  as.admin = client(base); await as.admin('POST', '/login', { email: PEOPLE.admin.email, password: PASSWORD });
  const me = (await as.admin('GET', '/me')).user;
  await as.admin('PATCH', '/admin/users/' + me.id, { name: PEOPLE.admin.name, email: PEOPLE.admin.email, role: 'admin' });
  await as.admin('PUT', '/me/language', { lang });
  for (const [k, p] of Object.entries(PEOPLE)) if (k !== 'admin') { as[k] = client(base); await as[k]('POST', '/signup', { name: p.name, email: p.email, role: p.role, password: PASSWORD, lang }); }
  db.exec("UPDATE users SET verified = 1 WHERE username <> 'tara@example.com'"); // as if they had opened the link in the email
  const temp = (await as.admin('POST', '/admin/users', NEW_PERSON)).password;
  const id = {}; for (const u of db.prepare('SELECT id, username FROM users').all()) id[Object.keys(PEOPLE).find(k => PEOPLE[k].email === u.username)] = u.id;

  for (const s of T.skills) await as.admin('POST', '/admin/skills', { name: s });
  const sava = (await as.coach('POST', '/teams', { name: TEAMS.sava, email1: PEOPLE.ana.email, email2: PEOPLE.luka.email })).id;
  const morava = (await as.coach('POST', '/teams', { name: TEAMS.morava, email1: PEOPLE.mila.email, email2: PEOPLE.stefan.email })).id;
  const both = [sava, morava];
  const due = [daysFromNow(1), daysFromNow(-3), ''], mdue = [daysFromNow(6), '', ''];
  for (const [i, d] of T.debates.entries()) await as.coach('POST', '/items', { kind: 'debate', ...d, due: due[i], teams: both });
  for (const [i, d] of T.materials.entries()) await as.coach('POST', '/items', { kind: 'material', ...d, due: mdue[i], teams: both });

  // Progress in Sava: Ana is ahead, Luka is late with one debate
  const team = await as.ana('GET', '/teams/' + sava), deb = team.debates, mat = team.materials, find = (list, link) => list.find(x => x.link === link).id;
  const done = (who, list, n, ago) => as[who]('PUT', `/items/${find(list, (list === deb ? T.debates : T.materials)[n].link)}/done/${id[who]}`, { date: daysFromNow(-ago) });
  await done('ana', deb, 1, 4); await done('ana', deb, 2, 9); await done('ana', mat, 0, 2); await done('ana', mat, 1, 6);
  await done('luka', deb, 2, 8); await done('luka', mat, 1, 5);
  const levels = { ana: [6, 8, 4, 7, 8], luka: [4, 6, 7, 8, 5] };
  for (const who of ['ana', 'luka']) for (const [i, s] of team.skills.entries()) await as[who]('PUT', `/skills/${s.id}/levels/${id[who]}`, { level: levels[who][i], note: T.notes[who][i] || '' });
  // Level changes for the calendar: the first levels three weeks ago, then a few changes since
  db.exec(`UPDATE level_changes SET at = ${Date.now() - 21 * 864e5}`);
  const change = async (who, i, level, ago) => {
    await as[who]('PUT', `/skills/${team.skills[i].id}/levels/${id[who]}`, { level, note: T.notes[who][i] || '' });
    db.exec(`UPDATE level_changes SET at = ${Date.now() - ago * 864e5} WHERE id = (SELECT max(id) FROM level_changes)`);
  };
  await change('ana', 2, 5, 9); await change('ana', 0, 7, 4); await change('luka', 4, 4, 6); await change('luka', 1, 7, 2);

  // Speeches. The fake transcriber gives back the uploaded text, so the "recording" is the transcript.
  const tdate = daysFromNow(-12), speechLang = lang === 'en' ? 'en' : 'sr';
  const speak = async (who, details, paragraphs, extra = {}) => {
    const { id: s } = await as[who]('POST', `/teams/${sava}/speeches`, { ...details, language: speechLang, ...extra });
    await as[who]('PUT', `/speeches/${s}/audio`, null, paragraphs.join('\n\n'));
    for (let i = 0; i < 100; i++) { const x = await as[who]('GET', '/speeches/' + s); if (x.status === 'done') return s; if (x.status === 'failed') throw new Error(x.error); await wait(100); }
    throw new Error('The speech was not transcribed in time.');
  };
  const t = { tournament: T.tournament, tdate };
  await speak('ana', { tournament: '', tdate: '', round: '', position: '', result: '', points: '', motion: T.motions[1] }, T.transcript.slice(0, 3));
  await speak('luka', { ...t, round: '3', position: 'GW', result: '2', points: 76, motion: T.motions[0] }, T.transcript.slice(1, 5));
  await speak('ana', { ...t, round: '5', position: 'LO', result: '1', points: 79, motion: T.motions[1] }, T.transcript.slice(0, 4));
  const main = await speak('ana', { ...t, round: '3', position: 'PM', result: '2', points: 77, motion: T.motions[0] }, T.transcript, { self: T.selfNote });
  await as.coach('PATCH', '/speeches/' + main, { coach: T.coachNote });
  for (const [p, who, text] of T.comments) await as[who]('POST', `/speeches/${main}/comments`, { text, paragraph: p });
  await as.coach('POST', `/speeches/${main}/comments`, { text: T.general, paragraph: null });

  // A tournament both speakers plan to go to
  await as.ana('POST', `/teams/${sava}/plans`, { name: T.planned, start: daysFromNow(5), end: daysFromNow(6), partner: true });

  // A group: a class of students, made by the coach Ivana. Students see only themselves.
  const group = (await as.coach2('POST', '/teams', { kind: 'group', name: TEAMS.group, emails: ['mila', 'stefan', 'vuk', 'jovan', 'sara'].map(k => PEOPLE[k].email) })).id;
  const bank = T.bank, now = Date.now();
  // Motions to practise. Marko adds them to Sava; Ivana adds her own to the group.
  for (const [i, text] of bank.motions.entries()) await as.coach('POST', '/motions', { text, ...MOTION_CODES[i], info: bank.info[i], source: '', teams: [sava] });
  for (const [i, text] of bank.groupMotions.entries()) await as.coach2('POST', '/motions', { text, ...MOTION_CODES[i], info: '', source: '', teams: [group] });
  const motionsOf = async (who, team, texts) => { const list = (await as[who]('GET', `/teams/${team}/motions`)).motions; return texts.map(t => list.find(m => m.text === t).id); };
  const sm = await motionsOf('coach', sava, bank.motions), gm = await motionsOf('coach2', group, bank.groupMotions);
  await as.ana('PUT', `/motions/${sm[0]}/practised/${id.ana}`, { date: daysFromNow(-2) });
  await as.ana('PUT', `/motions/${sm[2]}/practised/${id.ana}`, { date: daysFromNow(-6) });
  await as.luka('PUT', `/motions/${sm[0]}/practised/${id.luka}`, { date: daysFromNow(-1) });
  // Group debates and materials, and the students' ticks
  await as.coach2('POST', '/items', { kind: 'debate', ...T.debates[1], due: daysFromNow(4), teams: [group] });
  await as.coach2('POST', '/items', { kind: 'material', ...T.materials[0], due: '', teams: [group] });
  const gt = await as.coach2('GET', '/teams/' + group);
  for (const who of ['vuk', 'jovan', 'sara']) await as[who]('PUT', `/items/${gt.debates[0].id}/done/${id[who]}`, { date: daysFromNow(-1) });
  await as.vuk('PUT', `/motions/${gm[1]}/practised/${id.vuk}`, { date: daysFromNow(-1) });
  await as.jovan('PUT', `/motions/${gm[0]}/practised/${id.jovan}`, { date: daysFromNow(-3) });
  // Reference files, from the coach Marko: each file is sent first, then added with its title and when pupils see it
  for (const [i, r] of bank.refs.entries()) {
    const f = await as.coach('POST', `/ref-files?name=${['judging', 'feedback', 'voting'][i]}.md`, null, r.body);
    const when = REF_WHEN[i];
    await as.coach('POST', '/references', { file: f.id, teams: [sava], title: r.title, note: r.note, share: i === 0 ? 'public' : '',
      at: when === 'later' ? now + 3 * 864e5 : null, item: when === 'item' ? deb[0].id : null });
  }
  await as.ana('POST', '/me/calendar');

  // Wait for the Debate Directory lookup
  for (let i = 0; i < 100; i++) { const r = (await as.coach('GET', '/teams/' + sava)).records; if (r && Object.values(r).every(x => x.status !== 'pending')) break; await wait(200); }
  db.close();
  return { ...id, sava, morava, group, speech: main, temp, skills: team.skills.map(s => s.id), debates: deb.map(d => d.id), materials: mat.map(d => d.id) };
}

module.exports = { start, APP, NEW_PERSON, PEOPLE, PASSWORD, TEAMS, textsFor, daysFromNow, iso };
