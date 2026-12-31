const React = require('react');
const { act, create } = require('react-test-renderer');

global.IS_REACT_ACT_ENVIRONMENT = true;
let mockFocused;
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));
jest.mock('../services/webAdsConsent', () => ({
  ...jest.requireActual('../services/webAdsConsent'),
  loadConsentTag: jest.fn(() => ({ addEventListener() {}, removeEventListener() {} })),
}));
const { loadConsentTag } = require('../services/webAdsConsent');
const { AdBanner } = require('../components/ads/AdBanner.web');

test('only a focused production guide with settled consent can enqueue one ad per slot', async () => {
  let listener, observe, screen;
  const queue = [];
  global.MutationObserver = class {
    constructor(callback) { observe = callback; }
    observe() {}
    disconnect() {}
  };
  global.window = {
    location: { hostname: 'localhost' }, adsbygoogle: queue,
    setTimeout, clearTimeout, setInterval, clearInterval,
    __tcfapi: jest.fn((action, version, callback) => {
      if (action === 'addEventListener') listener = callback;
    }),
  };
  const signal = status => act(async () => listener({
    listenerId: 12, cmpStatus: 'loaded', gdprApplies: false, eventStatus: status,
  }, true));
  const render = () => React.createElement(AdBanner);
  let slot;
  try {
    mockFocused = true;
    await act(async () => {
      screen = create(render(), { createNodeMock: () => (slot = { dataset: {} }) });
    });
    expect(loadConsentTag).not.toHaveBeenCalled();
    window.location.hostname = '8playo.com';
    await act(async () => screen.update(render()));
    await signal('cmpuishown');
    expect(queue).toHaveLength(0);
    await signal('tcloaded');
    await signal('useractioncomplete');
    expect(queue).toHaveLength(1);
    expect(screen.root.findByType('ins').props['data-ad-slot']).toBe('1116184196');
    slot.dataset.adStatus = 'unfilled';
    await act(async () => observe());
    await signal('tcloaded');
    expect(screen.toJSON()).toBeNull();
    expect(queue).toHaveLength(1);
    mockFocused = false;
    await act(async () => screen.update(render()));
    expect(window.__tcfapi).toHaveBeenCalledWith('removeEventListener', 2, expect.any(Function), 12);
    mockFocused = true;
    await act(async () => screen.update(render()));
    await signal('tcloaded');
    expect(queue).toHaveLength(2);
    await signal('cmpuishown');
    expect(screen.toJSON()).toBeNull();
  } finally {
    if (screen) await act(async () => screen.unmount());
    delete global.MutationObserver;
    delete global.window;
  }
});
