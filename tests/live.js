// Compares the live website with this repo, byte for byte, so tampering, a takeover or a failed publish is noticed.
import { execFileSync } from 'node:child_process';
import { resolve4, resolve6, resolveCname } from 'node:dns/promises';
import { connect } from 'node:tls';
import { findSecrets } from './secrets.js';

const host = 'champsdj.com';
const git = (...args) => execFileSync('git', args, { maxBuffer: 1e9 });
const files = git('ls-files', '-z').toString().split('\0').filter((f) => /\.(html|css|js|png|jpg|webp|woff2|mp4|pdf|xml)$|^robots\.txt$/.test(f) && !f.startsWith('tests/') && f !== 'playwright.config.js');
const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) });

async function checkFile(file) {
  const path = file.replace(/index\.html$/, '');
  const response = await get(`https://${host}/${path}?check=${Date.now()}`);
  if (response.status !== 200) return `${file} answered ${response.status}`;
  const body = Buffer.from(await response.arrayBuffer());
  if (!body.equals(git('show', `HEAD:${file}`))) return `${file} is not the same as in the repo`;
  return findSecrets(file, body.toString('latin1'))[0];
}

async function checkFiles(names) {
  const queue = [...names];
  const failed = new Map();
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let f; (f = queue.shift());) {
      const problem = await checkFile(f).catch((e) => `${f}: ${e.message}`);
      if (problem) failed.set(f, problem);
    }
  }));
  return failed;
}

const problems = [];
const check = async (name, run) => {
  try { if (!(await run())) problems.push(name); } catch (e) { problems.push(`${name} (${e.message})`); }
};

await Promise.all([
  (async () => {
    // Publishing takes a moment after a push, so files that differ are tried again.
    let failed = await checkFiles(files);
    for (let i = 0; failed.size && i < 5; i++) {
      await new Promise((r) => setTimeout(r, 10000));
      failed = await checkFiles(failed.keys());
    }
    problems.push(...failed.values());
  })(),
  ...[`http://${host}/`, `http://www.${host}/`, `https://www.${host}/`].map((url) =>
    check(`${url} does not redirect to https://${host}/`, async () => (await get(url)).headers.get('location') === `https://${host}/`)),
  check('unknown addresses do not answer 404', async () => (await get(`https://${host}/no-such-page`)).status === 404),
  check('the domain points somewhere other than GitHub Pages', async () => {
    const ips = await resolve4(host);
    return ips.length > 0 && ips.every((ip) => /^185\.199\.(108|109|110|111)\.153$/.test(ip));
  }),
  check('the domain has an unexpected IPv6 address', async () => {
    const ips = await resolve6(host).catch((e) => { if (e.code === 'ENODATA') return []; throw e; });
    return ips.every((ip) => /^2606:50c0:800[0-3]::153$/.test(ip));
  }),
  check('www points somewhere other than GitHub Pages', async () => (await resolveCname(`www.${host}`)).join().toLowerCase() === 'champsdj.github.io'),
  check('the HTTPS certificate is invalid or expires within 10 days', () => new Promise((resolve, reject) => {
    const socket = connect({ host, port: 443, servername: host, timeout: 15000 }, () => {
      resolve(new Date(socket.getPeerCertificate().valid_to) - Date.now() > 10 * 864e5);
      socket.end();
    });
    socket.on('error', reject).on('timeout', () => socket.destroy(new Error('timed out')));
  })),
]);

if (problems.length) {
  console.error(`The live site has problems:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Live site OK: ${files.length} files match the repo; redirects, domain and certificate are right.`);
