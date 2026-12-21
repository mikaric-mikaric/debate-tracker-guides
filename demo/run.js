'use strict';
// npm run demo [-- sr-Latn]: starts the demo app so you can look around. Every password is the one in data.js.
const { start, PEOPLE, PASSWORD } = require('./server');
const lang = process.argv[2] || 'en';
start({ lang, port: Number(process.env.PORT) || 4100 }).then(d => {
  console.log(`Demo app: ${d.url}\nPassword for everyone: ${PASSWORD}\n` + Object.values(PEOPLE).map(p => `  ${p.role.padEnd(8)} ${p.email}`).join('\n') + '\nPress Ctrl+C to stop.');
  process.on('SIGINT', () => { d.stop(); process.exit(0); });
}, e => { console.error(e.message); process.exit(1); });
