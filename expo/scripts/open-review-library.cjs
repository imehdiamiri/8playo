// Static export verification: every request is intercepted; no server or real account.
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.env.EXPO_REVIEW_DIR || '.expo/layout-review');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function openReviewPage(browser, phone, { handleCallable } = {}) {
  const page = phone ? await browser.newPage({ ...phone, serviceWorkers: 'block' }) : await browser.newPage();
  if (!phone) await page.setViewport({ width: 390, height: 844 });
  const errors = [], warnings = [], authRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.text().includes('No route named')) warnings.push(message.text()); });
  function intercept(request) {
    const url = new URL(request.url());
    if (handleCallable && url.hostname.endsWith('.cloudfunctions.net')) {
      const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
      if (request.method() === 'OPTIONS') return request.respond({ status: 200, headers });
      const mock = handleCallable(url.pathname);
      if (!mock) return request.abort();
      return request.respond({ status: mock.error ? 400 : 200, headers, contentType: 'application/json', body: JSON.stringify(mock) });
    }
    if (url.hostname === 'identitytoolkit.googleapis.com') {
      authRequests.push({ path: url.pathname, method: request.method() });
      const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
      if (request.method() === 'OPTIONS') return void request.respond({ status: 200, headers });
      const payload = { sub: 'ui-review-user', user_id: 'ui-review-user', aud: 'partyplay-8', iss: 'https://securetoken.google.com/partyplay-8', iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000)+3600, auth_time: Math.floor(Date.now()/1000), firebase: { sign_in_provider: 'password', identities: { email: ['ui-review@partygames.app'] } } };
      const token = Buffer.from('{"alg":"none"}').toString('base64url') + '.' + Buffer.from(JSON.stringify(payload)).toString('base64url') + '.test';
      const user = { localId: 'ui-review-user', email: 'ui-review@partygames.app', emailVerified: false, providerUserInfo: [{ providerId: 'password', email: 'ui-review@partygames.app', rawId: 'ui-review@partygames.app' }], lastLoginAt: String(Date.now()), createdAt: String(Date.now()) };
      const body = url.pathname.endsWith(':lookup') ? { users: [user] } : { ...user, idToken: token, refreshToken: 'test-only-refresh', expiresIn: '3600' };
      return void request.respond({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(body) });
    }
    if (url.hostname !== 'layout.invalid') return void request.abort();
    let file = path.resolve(root, '.' + (decodeURIComponent(url.pathname) === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
    if (!file.startsWith(root + path.sep)) return void request.abort();
    if ((!fs.existsSync(file) || fs.statSync(file).isDirectory()) && !path.extname(file)) file += '.html';
    if (!fs.existsSync(file)) file = path.join(root, 'index.html');
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };
    return request.respond({ status: 200, contentType: types[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  }
  if (phone) {
    await page.route('**/*', route => intercept({
      url: () => route.request().url(), method: () => route.request().method(),
      abort: () => route.abort(), respond: response => route.fulfill(response),
    }));
  } else {
    await page.setRequestInterception(true);
    page.on('request', intercept);
  }

  const click = async id => {
    const selector = '[data-testid="' + id + '"]';
    await page.waitForSelector(selector);
    if (phone) {
      await page.tap(selector);
      await wait(100);
    } else await page.click(selector);
  };
  return { page, errors, warnings, authRequests, click };
}

async function openReviewLibrary(browser, phone) {
  const { page, errors, click } = await openReviewPage(browser, phone);
  await page.goto('https://layout.invalid/onboarding',{waitUntil: phone ? 'domcontentloaded' : 'networkidle0'});
  for(let i=0;i<2;i++){await click('onboarding-continue');await wait(500);}
  await page.type('[data-testid="onboarding-name"]','UI Reviewer');
  await click('onboarding-continue');
  await page.waitForSelector('[data-testid="auth-username"], [data-testid="web-install-continue"]');
  if (await page.$('[data-testid="web-install-continue"]')) await click('web-install-continue');
  await page.waitForSelector('[data-testid="auth-username"]');
  await page.type('[data-testid="auth-username"]','layout-review');
  await page.type('[data-testid="auth-password"]','test-password-only');await click('auth-submit');
  await page.waitForSelector('[data-testid="games-grid"]');
  return { page, errors, click };
}

module.exports = { openReviewLibrary, openReviewPage };
