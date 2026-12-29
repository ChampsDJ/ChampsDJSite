import { test, expect } from '@playwright/test';
import { findSecrets, scan } from './secrets.js';

// Fake keys, built here so this file does not set off the scanner itself.
const hex = (n) => 'a1'.repeat(n / 2);
const uuid = [8, 4, 4, 4, 12].map(hex);
const fakes = {
  'a Web3Forms key in a form': `<${'input'} type="hidden" name="access_key" value="${uuid.join('-')}">`,
  'a form field with any key': `<${'input'} value="${hex(10)}" name="access_key">`,
  'a UUID key in a script': `const k = '${uuid.join('-')}'`,
  'a UUID key split into pieces': `[${uuid.map((p) => `'${p}'`).join(', ')}].join('-')`,
  'a key split with plus signs': `'${'gh'}p_${hex(18)}' + '${hex(18)}'`,
  'a GitHub token': `${'gh'}p_${hex(36)}`,
  'a Google key': `${'AI'}za${'b'.repeat(35)}`,
  'an AWS key': `${'AK'}IA${'B'.repeat(16)}`,
  'a Stripe key': `${'sk'}_live_${hex(24)}`,
  'a private key': `-----BEGIN ${'RSA'} PRIVATE KEY-----`,
  'a Discord webhook': `https://discord.com/${'api'}/webhooks/${'1'.repeat(18)}/x`,
  'a named password': `${'pass'}word: "${hex(12)}"`,
  'a login in a link': `https://${'user'}:${hex(8)}@example.com`,
  'a token inside a photo': `\0\0 ${'gh'}p_${hex(36)}`,
};
for (const [name, text] of Object.entries(fakes)) {
  test(`scanner catches ${name}`, () => expect(findSecrets('x.html', text).length).toBeGreaterThan(0));
}

test('scanner catches secret files and archives', () => {
  for (const file of ['.env', 'a/.env.local', 'server.pem', 'champsdj.zip']) expect(findSecrets(file, '').length, file).toBe(1);
});

test('scanner never prints a whole key', () => {
  expect(findSecrets('x.js', fakes['a GitHub token']).join()).not.toContain(hex(8));
});

test('no secrets in the files or the history', () => {
  expect(scan()).toEqual([]);
  expect(scan('--history')).toEqual([]);
});
