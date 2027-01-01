const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

async function main() {
  const receipt = path.join(process.env.RUNNER_TEMP, 'capture-account.json');
  if (process.argv[2] === 'cleanup') {
    if (!fs.existsSync(receipt)) return;
    const { token } = JSON.parse(fs.readFileSync(receipt, 'utf8'));
    const response = await fetch('https://us-central1-partyplay-8.cloudfunctions.net/deleteAccount', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: {} }),
    });
    if (!response.ok) throw new Error(`Test account cleanup failed (HTTP ${response.status})`);
    fs.unlinkSync(receipt);
    return;
  }
  if (process.argv[2] !== 'create') throw new Error('Expected create or cleanup');
  // The guest screenshot flow needs no temporary Firebase login.
  const flow = fs.readFileSync(path.join(__dirname, 'native-gameplay.yaml'), 'utf8');
  if (flow.includes('id: play-as-guest')) {
    console.log('Local play selected. Skipping temporary account creation.');
    return;
  }
  const config = JSON.parse(process.env.EXPO_PUBLIC_CONFIG);
  if (config.EXPO_PUBLIC_FIREBASE_PROJECT_ID !== 'partyplay-8') throw new Error('Unexpected Firebase project');
  const username = 'capture' + randomBytes(6).toString('hex');
  const password = randomBytes(12).toString('hex');
  const email = username + '@partygames.app';
  const response = await fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(config.EXPO_PUBLIC_FIREBASE_API_KEY),
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) },
  );
  const payload = await response.json();
  if (!response.ok || payload.email !== email || !payload.idToken) {
    const code = String(payload.error?.message || '').match(/^[A-Z_]+/)?.[0] || 'UNKNOWN';
    throw new Error(`Simulator signup failed (HTTP ${response.status}, ${code})`);
  }
  fs.writeFileSync(receipt, JSON.stringify({ token: payload.idToken }), { flag: 'wx', mode: 0o600 });
  console.log(`::add-mask::${password}`);
  fs.appendFileSync(process.env.GITHUB_ENV, `QA_USER=${username}\nQA_PASS=${password}\n`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
