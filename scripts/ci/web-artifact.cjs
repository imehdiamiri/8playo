const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve('website/public');
const { android, ios } = require('../../expo/app.json').expo;
const links = JSON.parse(fs.readFileSync(path.join(root, '.well-known/assetlinks.json'), 'utf8'));
const [link] = links;
const certs = link?.target?.sha256_cert_fingerprints;
if (links.length !== 1 || link?.target?.namespace !== 'android_app' || link.target.package_name !== android.package ||
    link.relation?.length !== 1 || link.relation[0] !== 'delegate_permission/common.handle_all_urls' ||
    !Array.isArray(certs) || !certs.length || certs.some(cert => !/^([A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(cert))) {
  throw new Error('Invalid Android invite association');
}
const apple = JSON.parse(fs.readFileSync(path.join(root, '.well-known/apple-app-site-association'), 'utf8'));
if (!apple.applinks?.details?.some(app => app.appID === ios.appleTeamId + '.' + ios.bundleIdentifier && app.paths?.includes('/invite'))) {
  throw new Error('Missing Apple invite association');
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
// Both crawlers and first-time visitors must have a public path to real rules.
for (const url of ['/games', '/games/host-a-game-night']) {
  if (!html.includes('href="' + url + '"') || !fs.existsSync(path.join(root, url + '.html'))) {
    throw new Error('Public guide missing: ' + url);
  }
}
if (/adsbygoogle\.js/.test(html)) throw new Error('Do not serve auto ads on the app shell');
for (const file of ['ads.txt', 'app-ads.txt']) {
  if (!/^google\.com,\s*pub-9376144248169220,\s*DIRECT,\s*f08c47fec0942fa0\s*$/m.test(fs.readFileSync(path.join(root, file), 'utf8'))) {
    throw new Error('Missing 8Playo seller record: ' + file);
  }
}
const match = html.match(/src="(\/_expo\/static\/js\/web\/entry-[^"\s]+\.js)"/);
if (!match) throw new Error('Exported entry bundle missing');
const entry = path.resolve(root, '.' + match[1]);
if (!entry.startsWith(root + path.sep) || !fs.existsSync(entry)) throw new Error('Entry outside artifact or missing');
const entryBytes = fs.readFileSync(entry);
const chunks = [...new Set(entryBytes.toString('utf8').match(/\/_expo\/static\/js\/web\/[\w-]+-[a-f0-9]{32}\.js/g) || [])]
  .filter(url => url !== match[1]).sort();
if (!chunks.some(url => url.includes('/translationBank-'))) throw new Error('Split translation bank missing from entry');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const lazy = chunks.map(url => {
  const bytes = fs.readFileSync(path.resolve(root, '.' + url));
  if (!bytes.length) throw new Error('Empty lazy bundle: ' + url);
  return { url, sha256: digest(bytes) };
});
for (const file of ['app.html', 'privacy.html', 'terms.html', 'app-ads.txt', 'ads.txt', 'manifest.webmanifest', '8playo-icon.png', '8playo-install-icon.png']) {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Missing required route/asset: ${file}`);
}
// Fail closed if an older checked-in or renamed commercial recording leaks
// back into the deploy artifact. Check the actual bytes, not only imports.
function checkAudioAssets(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) checkAudioAssets(file);
    else if (/\.(wav|mp3|webm|m4a|ogg)$/i.test(item.name)) {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
      if (/whitney|phil_challenge/i.test(item.name) || hash === '96d64b877cf3658ef0cbf95db82c2c89d51d26a172ba2e74e5abea6060d6669d') {
        throw new Error(`Retired commercial audio in deploy artifact: ${path.relative(root, file)}`);
      }
    }
  }
}
checkAudioAssets(path.join(root, 'assets'));
const receipt = { commit: process.env.GITHUB_SHA, entry: match[1], sha256: digest(entryBytes), lazy };
if (!/^[a-f0-9]{40}$/.test(receipt.commit || '')) throw new Error('Missing source revision');
fs.writeFileSync(path.join(root, 'ci-release.json'), JSON.stringify(receipt));
console.log(`Web artifact verified for ${receipt.commit}.`);
