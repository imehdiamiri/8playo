// Intercept all requests. Exercise the exported web UI with a local identity only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewPage } = require('./open-review-library.cjs');

const output = '.expo/account-screens';
fs.mkdirSync(output, { recursive: true });
const byId = id => '[data-testid="' + id + '"]';
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    for (const [width, height] of [[390,844], [320,568], [844,390], [1440,900]]) {
      const context = await browser.createBrowserContext();
      const calls = [];
      const { page, errors, click, authRequests } = await openReviewPage(context, null, {
        handleCallable(path) {
          calls.push(path);
          if (path === '/redeemInvite') return { result: { credited: 10 } };
          if (path === '/deleteAccount') return width === 320
            ? { result: { ok: true, receipt: 'sent' } }
            : { error: { status: 'FAILED_PRECONDITION', message: 'Please reauthenticate', details: { reason: 'recent-login-required' } } };
        },
      });
      await page.setViewport({width, height, hasTouch: width < 900});
      page.setDefaultTimeout(9000);
      const ready = async id => { await page.waitForSelector(byId(id), {visible: true}); await page.evaluate(() => document.fonts.ready); };
      const capture = async (label, ids) => {
        await wait(350);
        await page.screenshot({path:output + '/' + label + '-' + width + '.png'});
        for (const id of ids) {
          const fits = await page.$eval(byId(id), el => {
            const box = el.getBoundingClientRect();
            return box.left >= -1 && box.right <= innerWidth + 1 && box.width > 0 && box.height > 0;
          });
          assert(fits, label + ' ' + id + ' fits ' + width);
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      };

      const invite = width <= 390;
      await page.goto('https://layout.invalid/' + (invite ? 'invite?code=abc123' : 'onboarding'), {waitUntil: 'networkidle0'});
      assert.equal(await page.$(byId('invite-code')), null);
      for (let step = 1; step <= 2; step++) {
        await click('onboarding-continue');
        // Wait for native CSS scroll-snap to settle. Larger screens travel farther.
        await page.waitForFunction(index => {
          const preview = document.querySelector('[data-testid="onboarding-preview"]').getBoundingClientRect();
          return Math.abs(preview.left + preview.width / 2 - (2.5 - index) * innerWidth) < 1;
        }, {}, step);
      }
      const name = byId('onboarding-name');
      await page.waitForFunction(selector => {
        const field = document.querySelector(selector);
        const box = field.getBoundingClientRect();
        return !field.readOnly && !field.disabled && box.left > 0 && box.right < innerWidth;
      }, {}, name);
      await page.click(name);
      await page.keyboard.type('S', {delay: 50});
      assert.equal(await page.$eval(name, el => el.value), 'S');
      await page.waitForSelector(byId('onboarding-continue') + '[aria-disabled="true"]');
      await page.type(name, 'am', {delay: 50});
      await page.waitForFunction(selector => document.querySelector(selector).textContent === 'Sam', {}, byId('onboarding-preview'));
      await page.keyboard.press('Tab');
      await page.click(name);
      assert.equal(await page.$eval(byId('onboarding-preview'), el => el.textContent), 'Sam');
      await capture('name', ['onboarding-preview','onboarding-name','onboarding-continue','onboarding-skip-name']);
      await page.click('[aria-label="Clear nickname"]');
      assert.equal(await page.$eval(name, el => el.value), '');
      await page.type(name, 'WWWWWWWWWWWWWWextra', {delay: 20});
      assert.equal(await page.$eval(name, el => el.value.length), 14);
      await page.click('[aria-label="Clear nickname"]');
      if (width !== 320) await page.type(name, 'Sam', {delay: 50});
      await click(width === 320 ? 'onboarding-skip-name' : 'onboarding-continue');
      await page.waitForSelector(byId('auth-username') + ',' + byId('web-install-continue'));
      if (await page.$(byId('web-install-continue'))) await click('web-install-continue');
      await ready('auth-mode');
      assert.equal(await page.$(byId('play-as-guest')), null);
      assert.equal(await page.$(byId('games-grid')), null);
      if ((await page.$eval(byId('auth-submit'), el => el.textContent)).includes('Create')) await click('auth-mode');
      await capture('auth', ['auth-google', 'auth-username', 'auth-password', 'auth-submit', 'auth-mode', 'auth-forgot']);
      assert(await page.evaluate(() => document.querySelector('[data-testid="auth-google"]').getBoundingClientRect().bottom <
        document.querySelector('[data-testid="auth-username"]').getBoundingClientRect().top));
      await click('auth-forgot');
      await ready('auth-recovery-info');
      await capture('recover', ['auth-username', 'auth-recovery-info', 'auth-submit', 'auth-mode']);
      assert.equal(await page.$(byId('auth-password')), null);
      await page.type(byId('auth-username'), 'ui-review');
      await click('auth-submit');
      await page.waitForFunction(() => document.body.innerText.includes('no recovery email'));
      const resetCalls = () => authRequests.filter(r => r.method === 'POST' && r.path.endsWith(':sendOobCode'));
      assert.equal(resetCalls().length, 0);
      await page.type(byId('auth-username'), '@example.com');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.body.innerText.includes('Check your inbox'));
      assert.equal(resetCalls().length, 1);
      await click('auth-mode');
      await ready('auth-password');
      await page.click(byId('auth-username'), { clickCount: 3 });
      await page.keyboard.press('Backspace');
      await click('auth-mode');
      await page.type(byId('auth-username'), 'ui-review', {delay: 20});
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.activeElement?.dataset.testid === 'auth-password');
      await page.keyboard.type('test-password-only', {delay: 20});
      await page.click('[aria-label="Show password"]');
      assert.equal(await page.$eval(byId('auth-password'), el => el.type), 'text');
      await page.click('[aria-label="Hide password"]');
      await click('auth-submit');
      if (invite) {
        await ready('invite-code');
        assert.equal(await page.$eval(byId('invite-code'), el => el.value), 'ABC123');
        assert.equal(calls.includes('/redeemInvite'), false);
        if (width === 390) {
          // RTDB is intentionally disconnected. Receiving a code still works.
          await page.waitForSelector(byId('invite-retry'), {visible:true,timeout:16000});
          await click('invite-retry');
          assert.equal(await page.$eval(byId('invite-code'), el => el.value), 'ABC123');
        }
        await capture('invite', ['invite-code', 'invite-redeem']);
        await click('invite-redeem');
        await page.waitForFunction(() => document.body.innerText.includes('Redeemed!'));
        assert.equal(calls.filter(c => c === '/redeemInvite').length, 1);
        await page.goto('https://layout.invalid/', { waitUntil: 'domcontentloaded' });
      }
      await ready('games-grid');
      assert(authRequests.some(r => r.path.endsWith(':signUp')));

      await page.goto('https://layout.invalid/friends', {waitUntil: 'domcontentloaded'});
      await ready('friends-add');
      await capture('friends', ['friends-name','friends-add','friends-profile-btn']);
      await page.type(byId('friends-name'), 'Alex', {delay: 50});
      await click('friends-add');
      await page.waitForSelector('[aria-label="Edit Alex"]');
      await page.click('[aria-label="Edit Alex"]');
      await page.type('[aria-label="Edit local player name"]', 'a');
      await page.click('[aria-label="Save name"]');
      await page.waitForSelector('[aria-label="Remove Alexa"]');
      await page.click('[aria-label="Remove Alexa"]');
      await ready('friends-empty');
      await page.waitForFunction(() => !document.body.innerText.includes('Alex added!'));
      await click('friends-profile-btn');
      await ready('profile-sign-out');
      await capture('profile', ['profile-identity-card','profile-sound-switch','profile-vibration-switch',
        'profile-support','profile-privacy','profile-terms','profile-ad-choices','profile-account-deletion','profile-invite','profile-sign-out']);
      const dialogs = [];
      const cancelDeletion = async dialog => {
        dialogs.push(dialog.message());
        if (dialogs.length === 1) await dialog.accept();
        else await dialog.dismiss();
      };
      page.on('dialog', cancelDeletion);
      await click('profile-account-deletion');
      page.off('dialog', cancelDeletion);
      assert.equal(dialogs.length, 2);
      assert.match(dialogs[1], /Delete my account permanently/);
      await ready('profile-sign-out');
      const rowWidth = id => page.$eval(byId(id), el => el.getBoundingClientRect().width);
      assert.equal(await rowWidth('profile-ad-choices'), await rowWidth('profile-privacy'));
      const soundState = () => page.$eval(byId('profile-sound-switch'), el => (el.querySelector('input') || el).checked);
      const before = await soundState();
      await click('profile-sound-switch');
      assert.equal(await soundState(), !before);
      assert.equal(calls.includes('/deleteAccount'), false);
      if (invite) {
        const confirmations = [];
        const testDeletion = async dialog => {
          confirmations.push(dialog.message());
          if (confirmations.length < 3 || width === 320) await dialog.accept();
          else await dialog.dismiss();
        };
        page.on('dialog', testDeletion);
        await click('profile-account-deletion');
        for (let i = 0; i < 90 && confirmations.length < 3; i++) await wait(100);
        assert.equal(calls.filter(c => c === '/deleteAccount').length, 1);
        assert.match(confirmations[2], width === 320 ? /Account deleted/ : /Sign out now/);
        page.off('dialog', testDeletion);
      }
      if (width !== 320) await click('profile-sign-out');
      // Successful deletion clears device preferences, including onboarding.
      await ready(width === 320 ? 'onboarding-continue' : 'auth-username');
      assert.equal(await page.$(byId('profile-sign-out')), null);
      assert.equal(await page.$(byId('games-grid')), null);
      assert.deepEqual(errors, []);
      console.log(width + '×' + height + ' nickname, credentials, local friends, profile and sign-out PASS');
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
