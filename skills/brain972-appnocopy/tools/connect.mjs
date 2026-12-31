// Fetches the installation guide and tools from the Brain972 service into .appnocopy/. Sends the access code and nothing else.
//   node connect.mjs
// Settings: APPNOCOPY_SERVICE (address of the service) and APPNOCOPY_CODE (access code), both given by Brain972.
import fs from 'node:fs'; import path from 'node:path';
const stop = m => { console.error('STOP: ' + m); process.exit(1); };
const service = (process.env.APPNOCOPY_SERVICE || '').replace(/\/$/, ''), code = process.env.APPNOCOPY_CODE;
if (!service || !code) stop('set APPNOCOPY_SERVICE and APPNOCOPY_CODE');
if (!/^https:\/\//.test(service) && !/^http:\/\/(127\.0\.0\.1|localhost)(:|$)/.test(service)) stop('the service address must start with https://');
const r = await fetch(service + '/kit', { redirect: 'error', headers: { authorization: 'Bearer ' + code } }).catch(e => stop('service unreachable: ' + e.message));
const j = await r.json().catch(() => ({})); if (!r.ok) stop(j.error || 'service answered ' + r.status);
const names = Object.keys(j.files || {}); if (!names.length) stop('empty answer from the service');
if (!names.every(n => /^([a-z0-9_-]+\/)*[a-z0-9_-]+\.(md|mjs|html)$/.test(n))) stop('unexpected file name from the service');
const out = path.join(process.cwd(), '.appnocopy'); fs.rmSync(out, { recursive: true, force: true });
for (const n of names) { const f = path.join(out, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, j.files[n]); }
console.log('Received in .appnocopy/ (keep this folder private):\n' + names.map(n => '  ' + n).join('\n') + '\nNext: read .appnocopy/guide.md');
