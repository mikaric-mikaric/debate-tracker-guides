'use strict';
// Every screenshot in the guides. A guide shows one with ![alt](shot:<id>).
//   id      the file name in images/<language>/
//   as      who is signed in: a key of PEOPLE in demo/data.js, 'new' for the person the admin added, or nothing
//   go      the page: a hash such as '#admin', or h => ... for one that needs an id
//   do      steps before the picture: async (page, h) => ...
//   clip    what the picture shows: one selector, or several for the area that covers all of them. Nothing: the top of the page
//   mark    h => [selectors] of what to click. Each gets a box in the hot colour
//   numbers true: the marks get numbers 1, 2, 3 in the order given, for steps the text numbers too
//   phone   true: also taken on a phone
//   changes true: it changes data, so it is taken after the others
// h: ids (of the demo data), t('English text') (the app's words), team('sava'), openSpeech(page), tab(page, 'speeches'),
//    calendar(page, day), day(n) (a date n days from today)
// Selectors are Playwright selectors, so 'text=...' and '>> nth=0' work too.

const dlg = '#dlg';
const firstSkill = '#skills > li:first-child', lastSkill = '#skills > li:nth-child(5)';
const firstDebate = '#list-debates > li:first-child';
const peopleRow = name => `section:has(#add-user) tbody tr:has-text("${name}")`;
const teamRow = name => `section:has(#add-team) tbody tr:has-text("${name}")`;
const profileSection = id => `section.pf:has(#${id})`; // by an element inside it, so it works in every language
const FAKE_FILE = { name: 'round-3-pm.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('demo') };
const NEW_FILE = { name: 'judging.md', mimeType: 'text/markdown', buffer: Buffer.from('# Judging\n\nWhat judges look for.') };

module.exports = [
  /* ---------- everyone ---------- */
  { id: 'login', go: '#sign-in', numbers: true, clip: '#login form', pad: 28, mark: () => ['#u', '#p', '#login .main', '#login .google'], phone: true },
  { id: 'login-tools', go: '#sign-in', clip: '#nav', mark: () => ['#nav .lang', '#nav .theme'], pad: 14 },
  { id: 'login-links', go: '#sign-in', clip: '#login form', pad: 28, mark: () => ['#login button.alt:not(#forgot)', '#forgot'] },
  { id: 'signup', go: '#sign-in', do: p => p.click('#login button.alt:not(#forgot)'), clip: '#login form', pad: 28, mark: () => ['#sr', '#login .main'] },
  { id: 'forgot', go: '#sign-in', do: p => p.click('#forgot'), clip: '#login form', pad: 28, mark: () => ['#fe', '#login .main'] },
  { id: 'first-password', numbers: true, as: 'new', go: '#sign-in', clip: '#login form', pad: 28, mark: () => ['#pc', '#pn', '#pn2', '#login .main'] },
  { id: 'confirm-notice', as: 'tara', clip: ['#notice', '#view h1', '#view .empty'], mark: () => ['#notice-send'] },
  { id: 'nav', as: 'ana', go: h => h.team('sava'), clip: '#nav', mark: () => ['#nav .lang', '#nav .theme', '#team', '#me', '#out'], phone: true },
  { id: 'nav-coach', as: 'coach', go: h => h.team('sava'), clip: '#nav', mark: () => ['#team', '#new-team', '#me', '#out'], phone: true },
  { id: 'nav-admin', as: 'admin', go: '#admin', clip: '#nav', mark: () => ['#panel', '#me', '#out'], phone: true },
  { id: 'profile', as: 'ana', go: '#profile', clip: '#view', mark: () => ['#pf-name', '#pw'], height: { desktop: 900 } },
  { id: 'change-password', as: 'ana', go: '#profile', do: p => p.click('#pw'), clip: dlg, mark: () => ['#save'] },
  { id: 'profile-calendar', as: 'ana', go: '#profile', clip: profileSection('pf-cal-add'), mark: () => ['#pf-cal-add', '#pf-cal-off'] },
  { id: 'profile-delete', as: 'ana', go: '#profile', clip: '#pf-delete', pad: 40, mark: () => ['#pf-delete'] },
  { id: 'profile-reminders', as: 'ana', go: '#profile', clip: profileSection('remind'), mark: () => ['#remind'] },

  /* ---------- speaker ---------- */
  { id: 's-no-team', as: 'nina', clip: ['#view h1', '#view .empty'] },
  { id: 's-team', as: 'ana', go: h => h.team('sava'), clip: ['#view header h1', '#view .views'], mark: () => ['#view-upload', '#view-training', '#view-speeches', '#view-motions', '#view-timer', '#view-references', '#view-calendar'], phone: true },
  { id: 's-group', as: 'vuk', go: h => h.team('group'), clip: ['#view header h1', '#view .views'], mark: () => ['#view-training', '#view-motions', '#view-references'] },
  { id: 's-upload', as: 'ana', go: h => h.team('sava'),
    do: async (p, h) => { await h.tab(p, 'upload'); await p.waitForSelector('#d-tournament'); await p.setInputFiles('#up-file', FAKE_FILE);
      await p.fill('#d-tournament', h.T.tournament); await p.selectOption('#d-round', '4'); await p.selectOption('#d-position', 'DPM'); },
    clip: ['#upload h2', '#up-send'], mark: () => ['#up-file', '#up-lang', '#d-tournament', '#up-send'] },
  { id: 's-speeches', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'speeches'); await p.waitForSelector('#tour-0'); }, clip: ['#speeches h2', '#speeches .tours'], mark: h => [`#recent-${h.ids.speech}`, '#tour-0'] },
  { id: 's-rounds', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'speeches'); await p.click('#tour-0'); await p.waitForSelector('#back-tours'); }, clip: ['#back-tours', '#speeches .rounds'], mark: h => [`#round-${h.ids.speech}`, '#back-tours'] },
  { id: 's-speech', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.openSpeech(p), clip: ['#back-talk', '.notes-row'], mark: h => ['#note-self', `#t-edit-${h.ids.speech}`, `#t-text-${h.ids.speech}`, `#t-share-${h.ids.speech}`] },
  { id: 's-share', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.openSpeech(p); await p.click(`#t-share-${h.ids.speech}`); }, clip: dlg, mark: () => ['#f-share', '#f-guests'] },
  { id: 's-comments', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.openSpeech(p), clip: ['.read-h', '.read .para >> nth=3'], mark: h => [h.phone ? `#c-open-${h.ids.speech}-0` : `#c-add-${h.ids.speech}-0`], phone: true },
  { id: 's-comment-dialog', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.openSpeech(p); await p.click(`#c-add-${h.ids.speech}-0`); await p.fill('#f-text', h.T.newComment); }, clip: dlg, mark: () => ['#save'] },
  { id: 's-due', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: '#due' },
  { id: 's-tick', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: ['#lists section:has(#prog-debates) h2', firstDebate], mark: () => [`${firstDebate} .tick >> nth=0`, '#tabs-debates'], phone: true },
  { id: 's-skills', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: firstSkill, mark: h => [`#l${h.ids.skills[0]}-${h.ids.ana}-8`, `#n${h.ids.skills[0]}-${h.ids.ana}`], phone: true },
  { id: 's-motions', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'motions'); await p.selectOption('#m-origin', { label: h.t('From your coach') }); }, clip: '#motions', mark: () => ['#m-origin', '#m-pick', '#m-tough'] },
  { id: 's-motion-random', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'motions'); await p.selectOption('#m-origin', { label: h.t('From your coach') }); await p.click('#m-pick'); await p.waitForSelector('#m-run'); }, clip: '#motions', mark: () => ['#m-run', '#m-reset'] },
  { id: 's-timer', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'timer'), clip: '#timer', mark: () => ['#tm-format', '#tm-mute'] },
  { id: 's-refs', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'references'), clip: '#refs', mark: () => ['#ref-list > li:first-child button'] },
  { id: 's-ref-read', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'references'); await p.click('#ref-list > li:first-child button'); }, clip: '#ref-view', mark: () => ['#ref-close'] },
  { id: 's-record', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'record'); await p.waitForSelector('#record dl'); }, clip: ['#record section >> nth=0 >> h2', '#record section >> nth=0 >> dl'], mark: h => [`#dir-up-${h.ids.ana}`, `#dir-${h.ids.ana}`] },
  { id: 's-record-profile', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'record'); await p.click(`#dir-${h.ids.ana}`); }, clip: dlg },

  { id: 's-calendar', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.calendar(p, h.day(-13)), clip: '.cal', numbers: true,
    mark: h => ['.cal-nav', `#day-${h.day(-13)}`, '#cal-day', '#add-plan', '.cal-side .tabs', '#cal-legend'] },
  { id: 's-plan', as: 'ana', go: h => h.team('sava'), do: async (p, h) => { await h.calendar(p, h.day(5)); await p.click('#add-plan'); }, clip: dlg, mark: () => ['#p-name', '#p-start', '#p-end', '#p-partner'] },
  { id: 's-plan-day', as: 'ana', go: h => h.team('sava'), do: (p, h) => h.calendar(p, h.day(5)), clip: '#cal-day', mark: () => ['[id^=plan-e-]', '[id^=plan-d-]'] },

  /* ---------- coach ---------- */
  { id: 'k-nav', as: 'coach', go: h => h.team('sava'), clip: '#nav', mark: () => ['#team', '#new-team'], phone: true },
  { id: 'k-create-team', as: 'coach', go: h => h.team('sava'),
    do: async p => { await p.click('#new-team'); await p.fill('#f-name', 'Drina'); await p.fill('#f-emails', 'nina@example.com\nvuk@example.com'); },
    clip: dlg, mark: () => ['#f-kind', '#f-emails', '#save'] },
  { id: 'k-header', as: 'coach', go: h => h.team('sava'), clip: ['#view header h1', '#view header .who'], mark: () => ['#edit-team', '#delete-team'] },
  { id: 'k-edit-team', as: 'coach', go: h => h.team('sava'), do: p => p.click('#edit-team'), clip: dlg },
  { id: 'k-skills', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: [lastSkill, '#add-skill'], mark: h => ['#add-skill', `#e-s${h.ids.skills[4]}`, `#d-s${h.ids.skills[4]}`] },
  { id: 'k-add-skill', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'training'); await p.click('#add-skill'); await p.fill('#f-name', h.T.newSkill); }, clip: dlg, mark: () => ['#save'] },
  { id: 'k-lists', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: ['#lists section:has(#add-debates) h2', '#tabs-debates'], mark: () => ['#add-debates', '#prog-debates', '#tabs-debates'], phone: true },
  { id: 'k-add-debate', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'training'); await p.click('#add-debates'); await p.fill('#f-link', 'https://www.youtube.com/watch?v=ddddddddddd'); await p.fill('#f-motion', h.T.motions[1]); await p.fill('#f-due', h.day(7)); },
    clip: dlg, mark: () => ['#f-link', '#f-due', '#save'] },
  { id: 'k-item', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: firstDebate, mark: () => [`${firstDebate} .tick >> nth=1`, `${firstDebate} .acts`] },
  { id: 'k-due', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: '#due' },
  { id: 'k-group', as: 'coach2', go: h => h.team('group'), do: (p, h) => h.tab(p, 'training'), clip: ['#view header h1', '#lists section:has(#prog-debates)'], mark: () => ['#prog-debates', '#tabs-debates'] },
  { id: 'k-group-students', as: 'coach2', go: h => h.team('group'), do: async (p, h) => { await h.tab(p, 'training'); await p.click('#prog-debates details.by > summary'); }, clip: ['#lists section:has(#prog-debates)'], mark: () => ['#prog-debates details.by > summary'] },
  { id: 'k-motions', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'motions'); await p.selectOption('#m-origin', { label: h.t('Team bank') }); }, clip: '#motions', mark: () => ['#add-motion', '#import-motions', '#m-q'] },
  { id: 'k-add-motion', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'motions'); await p.selectOption('#m-origin', { label: h.t('Team bank') }); await p.click('#add-motion'); await p.fill('#f-text', h.T.motions[0]); }, clip: dlg, mark: () => ['#f-category', '#f-level', '#f-format'] },
  { id: 'k-import', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'motions'); await p.selectOption('#m-origin', { label: h.t('Team bank') }); await p.click('#import-motions'); await p.fill('#f-lines', h.T.bank.groupMotions.join('\n')); }, clip: dlg, mark: () => ['#f-lines', '#f-category'] },
  { id: 'k-refs', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'references'), clip: '#refs', mark: () => ['#add-ref', '#ref-list > li:first-child'] },
  { id: 'k-ref-edit', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'references'); await p.click('#ref-list [id^="rt-"] >> nth=0'); }, clip: '#ref-view', mark: () => ['#ref-view .md-edit'] },
  { id: 'k-add-ref', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'references'); await p.click('#add-ref'); await p.setInputFiles('#r-file', NEW_FILE); await p.fill('#r-title', h.T.bank.refs[0].title); }, clip: dlg, mark: () => ['#r-at', '#r-item', '#r-share'] },
  { id: 'k-upload', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'upload'); await p.waitForSelector('#d-tournament'); await p.setInputFiles('#up-file', FAKE_FILE); },
    clip: ['#upload h2', '#up-lang'], mark: () => ['#up-file', '#up-user'] },
  { id: 'k-upload-notes', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.tab(p, 'upload'); await p.waitForSelector('#d-tournament'); }, clip: ['#up-coach-l', '#up-send'], mark: () => ['#up-coach', '#up-send'] },
  { id: 'k-feedback', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.openSpeech(p), clip: ['.talk-head h2', '.notes-row'], mark: () => ['#note-coach'] },
  { id: 'k-whole', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.openSpeech(p), clip: '.whole', mark: h => [`#c-add-${h.ids.speech}`] },
  { id: 'k-calendar', as: 'coach', go: h => h.team('sava'), do: (p, h) => h.calendar(p, h.day(5)), clip: '.cal-side', mark: () => ['#add-plan', '.cal-side .tabs', '#cal-day'] },
  { id: 'k-plan', as: 'coach', go: h => h.team('sava'), do: async (p, h) => { await h.calendar(p); await p.click('#add-plan'); }, clip: dlg, mark: () => ['#p-user', '#p-partner'] },

  /* ---------- admin ---------- */
  { id: 'a-panel', as: 'admin', go: '#admin', height: { desktop: 720 }, mark: () => ['#panel', '#team'], phone: true },
  { id: 'a-teams', as: 'admin', go: '#admin', clip: 'section:has(#add-team)', mark: () => ['#add-team', `${teamRow('Sava')} a`, `${teamRow('Sava')} button >> nth=0`, `${teamRow('Sava')} button >> nth=1`] },
  { id: 'a-create-team', numbers: true, as: 'admin', go: '#admin',
    do: async (p, h) => { await p.click('#add-team'); await p.fill('#f-name', 'Drina'); await p.selectOption('#f-coach', String(h.ids.coach2)); await p.fill('#f-speakers', 'nina@example.com\nvuk@example.com'); },
    clip: dlg, mark: () => ['#f-kind', '#f-coach', '#f-speakers'] },
  { id: 'a-defaults', as: 'admin', go: '#admin', clip: 'section:has(#add-default)', mark: () => ['#add-default', 'section:has(#add-default) tbody tr >> nth=1 >> button >> nth=0', 'section:has(#add-default) tbody tr >> nth=1 >> button >> nth=1'] },
  { id: 'a-people', as: 'admin', go: '#admin', clip: ['section:has(#add-user) h2', peopleRow('Ana Petrović')], mark: () => ['#add-user', `${peopleRow('Ana Petrović')} button >> nth=0`, `${peopleRow('Ana Petrović')} button >> nth=1`, `${peopleRow('Ana Petrović')} button >> nth=2`], phone: true },
  { id: 'a-add-person', as: 'admin', go: '#admin', do: async p => { await p.click('#add-user'); await p.fill('#f-name', 'Lena Ristić'); await p.fill('#f-email', 'lena@example.com'); }, clip: dlg, mark: () => ['#f-role', '#save'] },
  { id: 'a-edit-person', as: 'admin', go: '#admin', do: p => p.click(`${peopleRow('Ana Petrović')} button >> nth=0`), clip: dlg, mark: () => ['#f-role'] },
  { id: 'a-reset', as: 'admin', go: '#admin', do: p => p.click(`${peopleRow('Luka Jovanović')} button >> nth=1`), clip: dlg },
  { id: 'a-backup', as: 'admin', go: '#admin', clip: ['#backup', '#test-mail'], mark: () => ['#backup', '#test-mail'] },
  { id: 'a-tab-order', as: 'admin', go: '#admin', clip: 'section:has(#tab-down-training)', mark: () => ['#tab-down-training', '#tab-up-motions'] },
  { id: 'guest-nav', wait: '#nav.guest', go: '#timer', clip: '#nav', mark: () => ['#go-upload', '#go-in'] },
  { id: 'guest-upload', wait: '#g-form', go: '#transcribe', do: async p => { await p.setInputFiles('#g-file', FAKE_FILE); await p.fill('#g-name', 'Marko'); }, clip: '#g-form', mark: () => ['#g-file', '#g-send'] },
  { id: 'a-team', as: 'admin', go: h => h.team('sava'), do: (p, h) => h.tab(p, 'training'), clip: [firstSkill], mark: h => [`#l${h.ids.skills[0]}-${h.ids.luka}-5`, `#n${h.ids.skills[0]}-${h.ids.luka}`] },
  // Adds Lena for real, to show the temporary password
  { id: 'a-temp-password', as: 'admin', go: '#admin', changes: true,
    do: async p => { await p.click('#add-user'); await p.fill('#f-name', 'Lena Ristić'); await p.fill('#f-email', 'lena@example.com'); await p.click('#save'); await p.waitForSelector('#dlg[open] #dtext:not(:empty)'); await p.waitForTimeout(300); },
    clip: dlg },
];
