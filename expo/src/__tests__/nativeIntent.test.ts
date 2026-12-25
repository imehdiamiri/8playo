import { redirectSystemPath } from '../../app/+native-intent';
import { rememberInvite, consumeInvite } from '../utils/pendingInvite';

test('Android verifies only the direct invite hosts, retaining legacy links in the router', () => {
  const { android } = require('../../app.json').expo;
  const targets = android.intentFilters.filter((entry: { autoVerify: boolean }) => entry.autoVerify)
    .flatMap((entry: { data: unknown[] }) => entry.data);
  expect(targets).toEqual(['8playo.com', 'partybot.games'].map(host => ({
    scheme: 'https', host, pathPrefix: '/invite',
  })));
});

test('holds a valid invite for one sign-in only', () => {
  rememberInvite(' ab3XYZ ');
  expect(consumeInvite()).toBe('AB3XYZ');
  expect(consumeInvite()).toBe('');
});

test.each([undefined, 'ABC', 'a'.repeat(13), '/profile', ['ABC123'], 'A+B&C', 'https://example.com'])(
  'discards invalid invite input %p', (input) => {
    rememberInvite('FIRST');
    rememberInvite(input);
    expect(consumeInvite()).toBe('');
  }
);

test('an abandoned invite expires before another player signs in', () => {
  const now = Date.now();
  const time = jest.spyOn(Date, 'now').mockReturnValue(now);
  try {
    rememberInvite('ABC123');
    time.mockReturnValue(now + 30 * 60 * 1000);
    expect(consumeInvite()).toBe('');
  } finally {
    time.mockRestore();
  }
});

test.each([
  ['eightplayo://onboarding', '/onboarding'],
  ['eightplayo:///game/memory_grid/setup?mode=singleDevice', '/game/memory_grid/setup?mode=singleDevice'],
  ['https://8playo.com/invite?code=ABC123', '/invite?code=ABC123'],
  ['https://www.8playo.com/invite?code=ABC123', '/invite?code=ABC123'],
  ['https://8playo.com.attacker.example/invite', '/'],
  ['partybot://onboarding', '/onboarding'],
  ['partybot:///game/memory_grid/setup?mode=singleDevice', '/game/memory_grid/setup?mode=singleDevice'],
  ['https://partybot.games/invite?code=ABC123', '/invite?code=ABC123'],
  ['https://www.partybot.games/invite?code=ABC123', '/invite?code=ABC123'],
  ['invite://ABC123', '/invite?code=ABC123'],
  ['/invite?code=ABC123', '/invite?code=ABC123'],
  ['https://untrusted.example/invite', '/'],
  ['//untrusted.example/path', '/'],
  ['not a URL', '/'],
])('routes native link %s safely', (path, expected) => {
  expect(redirectSystemPath({ path, initial: true })).toBe(expected);
  expect(redirectSystemPath({ path, initial: false })).toBe(expected);
});
