const fs = require('node:fs');
const crypto = require('node:crypto');
(async () => {
  const expected = JSON.parse(fs.readFileSync('website/public/ci-release.json', 'utf8'));
  const res = await fetch(`https://8playo.com/ci-release.json?revision=${expected.commit}`, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Release receipt HTTP ${res.status}`);
  const actual = await res.json();
  if (actual.commit !== expected.commit || actual.sha256 !== expected.sha256) throw new Error('Live release does not match tested artifact');
  const home = await fetch('https://8playo.com/', { signal: AbortSignal.timeout(20000) });
  if (!home.ok || !(await home.text()).includes(expected.entry)) throw new Error('Live HTML does not reference expected entry');
  for (const name of ['assetlinks.json', 'apple-app-site-association']) {
    const path = '/.well-known/' + name;
    const association = await fetch('https://8playo.com' + path + '?revision=' + expected.commit, {
      redirect: 'error', signal: AbortSignal.timeout(20000),
    });
    if (association.status !== 200 || !/^application\/json\b/i.test(association.headers.get('content-type') || '') ||
        JSON.stringify(await association.json()) !== JSON.stringify(JSON.parse(fs.readFileSync('website/public' + path, 'utf8')))) {
      throw new Error('Live invite association missing or changed: ' + name);
    }
  }
  // An HTML redirect can return HTTP 200 when a script is missing. Verify the
  // actual deployed bytes, including card translations and account deletion.
  for (const { url, sha256 } of [{ url: expected.entry, sha256: expected.sha256 }, ...expected.lazy]) {
    if (!/^\/_expo\/static\/js\/web\/[\w-]+\.js$/.test(url)) throw new Error('Invalid asset path');
    const asset = await fetch('https://8playo.com' + url, { signal: AbortSignal.timeout(30000) });
    if (!asset.ok || !/javascript/.test(asset.headers.get('content-type') || '')) throw new Error('Missing live script: ' + url);
    const actualDigest = crypto.createHash('sha256').update(new Uint8Array(await asset.arrayBuffer())).digest('hex');
    if (actualDigest !== sha256) throw new Error('Live script differs from tested file: ' + url);
  }
  const summary = `Web published and verified: https://8playo.com\nSource: ${expected.commit}\nEntry: ${expected.entry}\n`;
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  console.log(summary);
})().catch(e => { console.error(e.message); process.exitCode = 1; });
