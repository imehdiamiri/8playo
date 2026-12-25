import React from 'react';
import { AudioManager } from '../services/AudioManager';
jest.mock('../services/AudioManager', () => ({ AudioManager: { play: jest.fn(), stopWebEffects: jest.fn() } }));
const { create, act } = require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', Pressable: 'Pressable', ScrollView: 'ScrollView',
  Platform: { OS: 'web' }, StyleSheet: { create: (s: unknown) => s },
  Alert: { alert: jest.fn() }, AppState: { addEventListener: () => ({ remove() {} }) },
}));
jest.mock('../theme/Colors', () => ({ Colors: { red: '#f00', green: '#0f0', yellow: '#ff0' } }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('../utils/platform', () => ({ isWeb: true }));

const mockSources: any[] = [];
const mockContext = {
  currentTime: 0, state: 'running', destination: {},
  createBuffer: (channels: number, length: number, sampleRate: number) => { const data = new Float32Array(length); return { length, numberOfChannels: channels, sampleRate, getChannelData: () => data }; },
  createBufferSource: jest.fn(() => {
    const source = { buffer: null, playbackRate: { value: 1 }, connect: jest.fn(),
      disconnect: jest.fn(), start: jest.fn(), stop: jest.fn(), onended: null };
    mockSources.push(source); return source;
  }),
};
let mockTake = 0;
const mockRecorder = {
  originalBuffer: null as any, reversedBuffer: null as any,
  start: jest.fn(async () => {}),
  stop: jest.fn(async () => {
    const take = ++mockTake;
    mockRecorder.originalBuffer = { take, reversed: false, duration: .1, numberOfChannels: 1, sampleRate: 44100, getChannelData: () => new Float32Array(4410) };
    mockRecorder.reversedBuffer = { take, reversed: true, duration: .1, numberOfChannels: 1, sampleRate: 44100, getChannelData: () => new Float32Array(4410) };
    return { originalWavUri: `blob:take-${take}`, reversedWavUri: `blob:reverse-${take}`, durationMs: 2500 };
  }),
  cleanup: jest.fn(), revokeUrl: jest.fn(), revokeAllCreatedUrls: jest.fn(),
};
jest.mock('../utils/browserMediaAdapter', () => ({
  WebAudioRecorder: jest.fn(() => mockRecorder), isWebMediaRecorderSupported: () => true,
  revokeWebAudioUrl: jest.fn(), getWebAudioContext: () => mockContext,
}));
jest.mock('../utils/shareRecording', () => ({ shareRecording: jest.fn() }));
import { shareRecording } from '../utils/shareRecording';
import { ReverseSingingSession } from '../components/games/ReverseSingingSession';

let screen: any;
const button = (suffix: string) => screen.root.findByProps({ testID: 'reverse-singing-' + suffix });
const press = async (suffix: string) => {
  const target = button(suffix);
  expect(target.props.disabled).not.toBe(true);
  await act(async () => { await target.props.onPress(); });
};
async function record(player: number) { await press(`p${player}-record`); await press(`p${player}-record`); }

beforeEach(async () => {
  mockSources.length = 0; mockTake = 0;
  jest.clearAllMocks();
  await act(async () => { screen = create(React.createElement(ReverseSingingSession, {
    session: { players: [{ id: '1', displayName: 'Player 1' }, { id: '2', displayName: 'Player 2' }] } as any,
  })); });
});
afterEach(async () => { await act(async () => screen.unmount()); });

test('browser share offers both WAV files for the current take and closes on retry', async () => {
  await record(1); await record(2);
  await press('p2-share'); await press('share-Mimic');
  expect(shareRecording).toHaveBeenCalledWith('blob:take-2', '8Playo-mimic.wav', undefined);
  await press('p2-share'); await press('share-Result');
  expect(shareRecording).toHaveBeenCalledWith('blob:reverse-2', '8Playo-result.wav', undefined);
  await press('p2-share'); await press('retry');
  expect(screen.root.findAllByProps({testID: 'reverse-singing-share-Result'})).toHaveLength(0);
});

test('only source Record locks; reverse, slow play, mimic Result, replay and Retry all work', async () => {
  expect(screen.root.findAllByProps({ testID: 'reverse-singing-p2-record' })).toHaveLength(0);
  await press('p1-record');
  expect(AudioManager.stopWebEffects).toHaveBeenCalledTimes(1);
  expect(AudioManager.play).not.toHaveBeenCalled();
  await press('p1-record');
  expect(AudioManager.play).toHaveBeenCalledWith('takeSaved', .6);
  expect(screen.root.findAllByProps({ testID: 'reverse-singing-p1-record' })).toHaveLength(0);
  expect(button('p1-play-reverse').props.disabled).toBe(false);
  expect(button('p2-record').props.disabled).toBe(false);
  expect(button('retry').props.disabled).toBe(false);
  await press('p1-play-reverse');
  expect(AudioManager.stopWebEffects).toHaveBeenCalledTimes(2);
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 1, reversed: true });
  expect(mockSources.at(-1).start).toHaveBeenCalledTimes(1);
  await press('p1-play-slow');
  expect(mockSources.at(-1).playbackRate.value).toBe(1);
  expect(mockSources.at(-1).buffer.length).toBe(8820);
  const previousSource = mockSources.at(-1);
  await record(2);
  expect(previousSource.stop).toHaveBeenCalled();
  await press('p1-play-reverse');
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 1, reversed: true });
  await press('p2-result');
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 2, reversed: true });
  await press('p2-result');
  expect(mockSources.at(-1).start).toHaveBeenCalledTimes(1);
  await press('p1-play');
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 1, reversed: false });
  await press('p2-play');
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 2, reversed: false });
  await press('retry');
  expect(button('p1-record').props.disabled).toBeFalsy();
  expect(screen.root.findAllByProps({ testID: 'reverse-singing-p1-play-reverse' })).toHaveLength(0);
  expect(screen.root.findAllByProps({ testID: 'reverse-singing-p2-result' })).toHaveLength(0);
  expect(screen.root.findAllByProps({ testID: 'reverse-singing-p2-record' })).toHaveLength(0);
  await record(1);
  await press('p1-play-reverse');
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 3, reversed: true });
});

test('the web mimic step stacks full-width reverse and record pads and switches to Result after capture', async () => {
  await record(1);
  const reverse = button('p1-play-reverse');
  expect(reverse.parent.props.testID).toBe('reverse-original-panel');
  expect(button('p2-record').parent.props.testID).toBe('reverse-mimic-panel');
  expect(button('p2-record').parent.parent).toBe(reverse.parent.parent);
  expect(button('p1-play-slow').parent.parent).toBe(reverse.parent);
  for (const pad of [reverse, button('p2-record')]) {
    expect(pad.props.style({pressed: false})[0].width).toBe('100%');
    expect(Object.assign({}, ...pad.findByType('Gradient').props.style).minHeight).toBeGreaterThanOrEqual(96);
  }
  await record(2);
  expect(button('p2-result').parent).toBe(button('p2-record').parent);
});

test('source playback remains available while the mimic is being processed', async () => {
  await record(1); await press('p2-record');
  let finish!: (value: any) => void;
  mockRecorder.stop.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  let stopping: Promise<void>;
  await act(async () => { stopping = button('p2-record').props.onPress(); });
  expect(button('p1-play-reverse').props.disabled).toBe(false);
  await press('p1-play-reverse');
  expect(mockSources.at(-1).buffer).toMatchObject({ take: 1, reversed: true });
  await act(async () => {
    finish({ originalWavUri: 'blob:mimic', reversedWavUri: 'blob:mimic-reversed', durationMs: 1000 });
    await stopping;
  });
});

test('a playback failure is visible and the same button can be retried', async () => {
  await record(1);
  mockContext.createBufferSource.mockImplementationOnce(() => {
    throw new Error('Audio output temporarily unavailable: file:///private/voice.wav');
  });
  await press('p1-play-reverse');
  expect(button('mic-error')).toBeDefined();
  const message = JSON.stringify(button('mic-error').findByType('Text').props.children);
  expect(message).toContain('Could not play this recording. Tap Play to try again.');
  expect(message).not.toContain('file:///private/voice.wav');
  await press('p1-play-reverse');
  expect(screen.root.findAllByProps({ testID: 'reverse-singing-mic-error' })).toHaveLength(0);
  expect(mockSources.at(-1).start).toHaveBeenCalled();
});

test('scrubbing uses the selected take and actual stretched duration', async () => {
  await press('p1-record'); await press('p1-record');
  for (const id of ['p1-play', 'p1-play-reverse', 'p1-play-slow']) {
    await press(id);
    const wave = screen.root.findByProps({ testID: 'recording-wave' });
    const node = mockSources.at(-1);
    await act(async () => {
      wave.props.onLayout({ nativeEvent: { layout: { width: 200 } } });
      wave.props.onResponderGrant({ nativeEvent: { locationX: 35 } });
      wave.props.onResponderMove({ nativeEvent: { locationX: 80 } });
      wave.props.onResponderRelease({ nativeEvent: { locationX: 100 } });
    });
    expect(node.stop).toHaveBeenCalled();
    expect(mockSources.at(-1).buffer).toBe(node.buffer);
    expect(mockSources.at(-1).start).toHaveBeenCalledWith(0, id === 'p1-play-slow' ? .1 : .05);
  }
});
