// Looks for keys, passwords and tokens in the project, including ones split into pieces.
//   node tests/secrets.js            every file in the folder that Git doesn't ignore
//   node tests/secrets.js --staged   only what is about to be committed
//   node tests/secrets.js --history  every line ever committed, and the commit messages
// This site has no keys, so nothing is on an allowed list. Keep it that way.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// These are distinctive enough to look for inside photos and PDFs too.
const exact = {
  'private key': /-----BEGIN [A-Z ]*PRIVATE KEY/g,
  'AWS key': /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  'GitHub token': /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,})/g,
  'Google key': /\bAIza[\w-]{35}|\bGOCSPX-[\w-]{20,}/g,
  'OpenAI, Anthropic or Stripe key': /\b(?:sk|rk)[-_][\w-]{20,}/g,
  'Slack token or webhook': /\bxox[abeprs]-[\w-]{10,}|hooks\.slack\.com\/services\/\w+/g,
  'Discord webhook': /discord(?:app)?\.com\/api\/webhooks\/\d+/g,
  'npm token': /\bnpm_[A-Za-z0-9]{36}/g,
  'SendGrid key': /\bSG\.[\w-]{16,}\.[\w-]{16,}/g,
  'login token (JWT)': /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}/g,
};
const patterns = {
  ...exact,
  // Web3Forms and similar form keys look like this. GitHub's own scanner does not notice them.
  'access key (UUID)': /\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi,
  'password in a link': /\bhttps?:\/\/[^\s/:@"'<>]+:[^\s/@"'<>]+@/g,
  'named key or password': /\b(?:[\w-]*(?:api|access|secret|private)[_-]?key|[\w-]*(?:password|passwd|secret|token))["']?\s*[:=]\s*["'`][^"'`\s]{8,}["'`]/gi,
  'key in a form field': /<input\b(?=[^>]*name=["']?(?:access_?key|api_?key|token|secret))(?=[^>]*value=["']?[^"'\s>]+)[^>]*>/gi,
};
const secretFile = /(^|\/)(\.env(\..+)?|\.npmrc|\.netrc|id_(rsa|dsa|ecdsa|ed25519)|credentials.*\.json|.+\.(pem|key|p12|pfx|jks|kdbx))$/i;
const archive = /\.(zip|7z|rar|tar|t?gz)$/i;

export function findSecrets(file, content) {
  const found = [];
  if (secretFile.test(file)) found.push(`${file}: this kind of file holds secrets`);
  if (archive.test(file)) found.push(`${file}: archives can hide secrets, so they are not allowed`);
  const binary = content.includes('\0');
  // Also try with split strings joined: 'a', 'b' and 'a' + 'b'.
  const versions = binary ? [content] : [content, content.replace(/["'`]\s*,\s*["'`]/g, '-'), content.replace(/["'`]\s*[,+]\s*["'`]/g, '')];
  for (const [name, pattern] of Object.entries(binary ? exact : patterns)) {
    const matches = new Set(versions.flatMap((v) => v.match(pattern) ?? []));
    // Only the first few characters are shown, so the report can't leak the key itself.
    for (const s of matches) found.push(`${file}: ${name} starting "${s.slice(0, 6)}"`);
  }
  return found;
}

const git = (...args) => execFileSync('git', args, { encoding: 'latin1', maxBuffer: 1e9 });
const list = (...args) => Buffer.from(git(...args), 'latin1').toString().split('\0').filter(Boolean);

export function scan(mode) {
  if (mode === '--staged') {
    return list('diff', '--cached', '--name-only', '--diff-filter=d', '-z').flatMap((f) => findSecrets(f, git('show', `:${f}`)));
  }
  if (mode === '--history') {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') return ['only part of the history is here, so it can not be checked'];
    const messages = findSecrets('commit messages', git('log', '--all', '--format=%B'));
    return messages.concat(git('log', '--all', '-m', '-p', '--no-color', '--no-ext-diff', '--no-textconv', '--format=').split(/^diff --git /m).slice(1).flatMap((d) => {
      const file = d.match(/^\+\+\+ "?b\/(.*?)"?\t?$/m)?.[1];
      return file ? findSecrets(file, d.split('\n').filter((l) => /^\+(?!\+\+ )/.test(l)).map((l) => l.slice(1)).join('\n')) : [];
    }));
  }
  if (mode) throw new Error(`Unknown option ${mode}`);
  return list('ls-files', '-co', '--exclude-standard', '-z').filter((f) => existsSync(f)).flatMap((f) => findSecrets(f, readFileSync(f, 'latin1')));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const found = [...new Set(scan(process.argv[2]))];
  if (found.length) {
    console.error(`Stopped: possible secrets found.\n${found.join('\n')}\nRemove them. If one was ever pushed, replace it with a new one too.`);
    process.exit(1);
  }
  console.log(`No secrets found (${process.argv[2]?.slice(2) ?? 'files'}).`);
}
