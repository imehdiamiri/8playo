// Optional asset packing after the original PNGs change. Uses Next's installed
// sharp package from the website lockfile. Metro bundles the checked-in outputs.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require(require.resolve('sharp', { paths: [path.resolve(__dirname, '../../website')] }));
const source = path.resolve(__dirname, '../assets/images');

async function pack(name) {
  const file = path.join(source, name + '.png');
  const image = sharp(file);
  const encoded = await image.webp({ lossless: true, effort: 6 }).toBuffer();
  const pixels = input => sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const original = await pixels(file);
  const compressed = await pixels(encoded);
  assert.deepEqual(compressed.info, original.info, 'Image geometry changed');
  // WebP is free to discard RGB at alpha=0. Every visible pixel must match.
  for (let i = 0; i < original.data.length; i += 4) {
    const a = original.data, b = compressed.data;
    if (a[i+3] !== b[i+3] || (a[i+3] && (a[i] !== b[i] || a[i+1] !== b[i+1] || a[i+2] !== b[i+2]))) {
      throw new Error('Visible pixel changed in ' + name + ' at ' + i/4);
    }
  }
  const output = path.join(source, 'web-packed', path.basename(name) + '.webp');
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, encoded);
  console.log(name, (await fs.stat(file)).size, '->', encoded.length, 'bytes, visible pixels identical');
}

(async () => {
  for (const name of ['onboarding/onboarding-1', 'onboarding/onboarding-2', '8playo-logo']) await pack(name);
})().catch(error => { console.error(error); process.exitCode = 1; });
