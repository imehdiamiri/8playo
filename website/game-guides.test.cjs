const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const buildGuides = require('./build-game-guides.cjs');
const editorial = require('../expo/src/constants/gameEditorial.json');
const { hosting } = require('../firebase.json');

test('visitors can read the library, host guide and every game guide without loading the app', t => {
  const output = fs.mkdtempSync(path.join(__dirname, '.guide-test-'));
  t.after(() => fs.rmSync(output, { recursive: true, force: true }));
  const covers = path.join(output, 'assets/assets/images/covers');
  fs.mkdirSync(covers, { recursive: true });
  const source = path.join(__dirname, '../expo/assets/images/covers');
  for (const image of fs.readdirSync(source).filter(file => file.endsWith('.webp'))) {
    fs.writeFileSync(path.join(covers, image.replace('.webp', '.samplehash.webp')), '');
  }
  buildGuides(output);
  const read = name => fs.readFileSync(path.join(output, name), 'utf8');
  const index = read('games.html');
  const host = '/games/host-a-game-night';
  const urls = new Set(['/games', host]);
  const gameLinks = new Set();
  const examples = new Set();
  assert.equal(hosting.cleanUrls, true);
  assert.ok(hosting.rewrites.some(rule => rule.source === '/game/*'));
  for (const [id, entry] of Object.entries(editorial)) {
    const url = '/games/' + (id === 'spin_bottle' ? 'truth-or-dare' : id.replaceAll('_', '-'));
    const html = read(url + '.html');
    assert.ok(index.includes('href="' + url + '"'), url);
    assert.ok(html.includes('href="/game/' + id + '"'), id);
    assert.equal(html.match(/<li>/g)?.length, 3, id);
    assert.ok(html.includes('Example round'), id);
    assert.ok(html.includes(entry.example.replaceAll('&', '&amp;').replaceAll('"', '&quot;')), id);
    assert.ok(editorial[entry.next] && entry.next !== id, id);
    assert.ok(!examples.has(entry.example), id);
    examples.add(entry.example);
    urls.add(url);
    gameLinks.add('/game/' + id);
  }
  const sitemap = read('sitemap.xml');
  const legalLinks = new Set(['/', '/support', '/terms', '/privacy']);
  for (const url of urls) {
    const html = read(url + '.html');
    assert.ok(sitemap.includes('<loc>https://8playo.com' + url + '</loc>'), url);
    assert.ok(html.includes('rel="canonical" href="https://8playo.com' + url + '"'), url);
    assert.match(html, /<nav aria-label="Guides">/);
    assert.ok(html.includes('href="' + host + '"'), url);
    assert.match(html, /href="\/games"/);
    assert.doesNotMatch(html, /<script|undefined/);
    for (const [, href] of html.matchAll(/<a href="([^"]+)"/g)) {
      assert.ok(urls.has(href) || gameLinks.has(href) || legalLinks.has(href), url + ' links to ' + href);
    }
  }
});
