'use strict';
// Stand-ins for the services the app talks to, so every optional feature shows up in the screenshots:
// a speech "model" that returns the uploaded text, a mail server that accepts everything,
// and a small made-up Debate Directory. Nothing leaves this computer.
const fs = require('node:fs'), path = require('node:path'), net = require('node:net'), http = require('node:http');

// The app runs `python transcribe.py <file> [language]`. This file is the "python": it ignores the script and
// "transcribes" by reading the uploaded file, which is plain text.
function fakePython(dir) {
  const f = path.join(dir, 'python');
  fs.writeFileSync(f, `#!${process.execPath}
const a = process.argv.slice(3); if (a[0] === '--check') process.exit(0);
const t = require('fs').readFileSync(a[0], 'utf8'), say = o => console.log(JSON.stringify(o));
say({ progress: 0.5 }); setTimeout(() => say({ text: t, language: a[1] || 'en', seconds: 412 }), 200);
`, { mode: 0o755 });
  return f;
}

// Says yes to everything and keeps nothing
function fakeMail() {
  const server = net.createServer(s => {
    let buf = '', data = false; const say = t => s.write(t + '\r\n'); say('220 ready');
    s.on('error', () => {}).on('data', d => {
      buf += d;
      for (;;) {
        if (data) { const i = buf.indexOf('\r\n.\r\n'); if (i < 0) return; buf = buf.slice(i + 5); data = false; say('250 ok'); continue; }
        const i = buf.indexOf('\r\n'); if (i < 0) return; const l = buf.slice(0, i); buf = buf.slice(i + 2);
        if (/^EHLO/.test(l)) say('250-demo\r\n250 AUTH PLAIN LOGIN'); else if (/^AUTH/.test(l)) say('235 ok');
        else if (l === 'DATA') { data = true; say('354 go'); } else if (l === 'QUIT') { say('221 bye'); s.end(); } else say('250 ok');
      }
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// A tiny Debate Directory in the site's file format (see directory.js in the app)
function directoryData(names) {
  const DAY = 864e5, epoch = '2015-01-01', day = d => Math.round((Date.parse(d) - Date.parse(epoch)) / DAY);
  const tags = ['Economics', 'Education', 'International relations', 'Philosophy', 'Politics'];
  const tour = ['Novi Sad Open', 'Zagreb IV', 'Ljubljana Open', 'Belgrade Open', 'Sarajevo IV', 'Skopje Cup', 'Budapest Open', 'Vienna IV', 'Podgorica Open'];
  const dates = ['2024-03-02', '2024-05-18', '2024-10-12', '2025-01-25', '2025-04-05', '2025-06-21', '2025-10-18', '2026-02-07', '2026-05-16'];
  // The last tournament is recent, so it shows on the calendar next to the speeches recorded there
  dates[dates.length - 1] = new Date(Date.now() - 13 * 864e5).toISOString().slice(0, 10);
  const tournaments = tour.map((n, i) => ({ i, n, d: dates[i], rounds: [0, 1, 2, 3, 4].map(r => [r + 1, 'P', 'R' + (r + 1), null, '', [{ t: 'm', tg: [(i + r) % tags.length] }]]) }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const players = [], board = [], careers = {}, curves = {};
  names.forEach((name, p) => {
    const base = 74 + p * 1.5, grow = 0.45, mu = [];
    careers[p] = tournaments.map((t, i) => [i, '', [], t.rounds.map((_, r) => [r, Math.floor(rnd() * 4), 0, Math.round(base + grow * i + rnd() * 3), 1.5])]);
    tournaments.forEach((t, i) => mu.push([day(t.d), +(0.1 + p * 0.1 + i * 0.06 + rnd() * 0.08).toFixed(3), 0.2]));
    curves[p] = mu;
    players.push([name, mu.at(-1)[1], 0.2, day(dates.at(-1)), mu.at(-1)[1]]);
    board.push([tournaments.length, 45, +(base + grow * 8).toFixed(1), 1.62 + p * 0.05, 0, 0, 0, 0, 'Belgrade Debate Society', []]);
  });
  const data = { built: '2026-06-01', epoch, tournaments, players, aliases: {}, moved: {}, board, tags };
  const rest = { n_players: players.length, careers, curves };
  return { data, rest };
}
function fakeDirectory(names) {
  const { data, rest } = directoryData(names);
  const server = http.createServer((q, r) => { r.setHeader('etag', '"1"'); r.end(JSON.stringify(q.url.startsWith('/data') ? data : rest)); });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

module.exports = { fakePython, fakeMail, fakeDirectory };
