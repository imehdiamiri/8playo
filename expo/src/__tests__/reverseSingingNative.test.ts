import { pcm16ToWav } from '../utils/pcmWav';
import React from 'react';
const { create, act } = require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', Pressable: 'Pressable', ScrollView: 'ScrollView',
  Platform: { OS: 'ios' }, StyleSheet: { create: (s: unknown) => s },
  Alert: { alert: jest.fn() }, AppState: { addEventListener: () => ({ remove() {} }) },
}));
jest.mock('../theme/Colors', () => ({ Colors: { red: '#f00', green: '#0f0', yellow: '#ff0' } }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('../utils/platform', () => ({ isWeb: false }));
jest.mock('expo-sharing', () => ({}));
jest.mock('../utils/browserMediaAdapter', () => ({ revokeWebAudioUrl: jest.fn(), getWebAudioContext: () => null }));
const mockFiles = new Map<string, Uint8Array>();
const mockRead = jest.fn(async (uri: string) => mockFiles.get(uri)!.slice());
const mockPermission = jest.fn(async () => ({ granted: true }));
jest.mock('expo-file-system', () => ({
  File: class {
    constructor(public uri: string) {}
    get exists() { return mockFiles.has(this.uri); }
    delete() { mockFiles.delete(this.uri); }
    async write(bytes: Uint8Array) { mockFiles.set(this.uri, bytes.slice()); }
    bytes() { return mockRead(this.uri); }
  },
}));
const mockSounds: any[] = [];
let mockTake = 0;
let mockWav = pcm16ToWav([new Uint8Array(100)], 44100, 1);
const mockMode = jest.fn();
jest.mock('../services/GameAudio', () => ({
  Audio: {
    requestPermissionsAsync: () => mockPermission(), setAudioModeAsync: (...args: any[]) => mockMode(...args),
    Recording: { createAsync: async () => {
      const uri = `file:///take-${++mockTake}.wav`;
      const { NativeVoiceTake } = require('../services/NativeVoiceTake');
      const take = new NativeVoiceTake(new (require('expo-file-system').File)(uri));
      return { recording: { wave: { peaks: [1, 0], seconds: 3 }, take, discard: () => take.dispose(),
        stopAndUnloadAsync: async () => take.save(mockWav.slice(), 1) } };
    } },
    Sound: { createAsync: async ({ uri }: { uri: string }) => {
      if (!mockFiles.has(uri)) throw new Error('Missing audio file');
      const sound = { uri, setPositionAsync: jest.fn(), playAsync: jest.fn(), unloadAsync: jest.fn(async () => {}),
        setRateAsync: jest.fn(async () => {}), setOnPlaybackStatusUpdate: jest.fn() };
      mockSounds.push(sound); return { sound };
    } },
  },
}));

import { ReverseSingingSession } from '../components/games/ReverseSingingSession';

test('native source and mimic reversal produce playable WAVs; replay and Retry keep only the source record locked', async () => {
  const pcm = new Uint8Array(100);
  const view = new DataView(pcm.buffer);
  for (let i = 0; i < 50; i++) view.setInt16(i * 2, i * 300 - 7500, true);
  mockWav = pcm16ToWav([pcm], 44100, 1);
  let screen: any;
  await act(async () => { screen = create(React.createElement(ReverseSingingSession, {
    session: { players: [{ displayName: 'Alex' }, { displayName: 'Sam' }] } as any,
  })); });
  const button = (id: string) => screen.root.findByProps({ testID: 'reverse-singing-' + id });
  const press = async (id: string) => {
    expect(button(id).props.disabled).not.toBe(true);
    await act(async () => { await button(id).props.onPress(); });
  };
  try {
    await press('p1-record'); await press('p1-record');
    expect(screen.root.findAllByProps({ testID: 'reverse-singing-p1-record' })).toHaveLength(0);
    await press('p1-play-reverse');
    expect(mockSounds.at(-1).uri).toBe('file:///take-1_reversed.wav');
    expect(mockSounds.at(-1).playAsync).toHaveBeenCalled();
    const reversed = Buffer.from(mockFiles.get('file:///take-1_reversed.wav')!);
    expect(reversed.readInt16LE(44)).toBe(view.getInt16(98, true));
    await press('p1-play-slow');
    expect(mockSounds.at(-1).setRateAsync).not.toHaveBeenCalled();
    expect(mockSounds.at(-1).uri).toBe('file:///take-1_reversed_slow_pitch_v2.wav');
    const wave = screen.root.findByProps({ testID: 'recording-wave' });
    await act(async () => {
      wave.props.onLayout({ nativeEvent: { layout: { width: 300 } } });
      wave.props.onResponderRelease({ nativeEvent: { locationX: 75 } });
    });
    expect(mockSounds.at(-1).setPositionAsync).toHaveBeenCalledWith(1500);
    const slow = Buffer.from(mockFiles.get(mockSounds.at(-1).uri)!);
    expect(slow.readUInt32LE(24)).toBe(44100);
    expect(slow.length - 44).toBe((reversed.length - 44) * 2);
    await press('stop-playback');
    expect(mockSounds.at(-1).unloadAsync).toHaveBeenCalled();
    await press('p1-play');
    await press('p2-record'); await press('p2-record');
    await press('p2-result');
    expect(mockSounds.at(-1).uri).toBe('file:///take-2_reversed.wav');
    await press('p1-play-reverse');
    expect(mockSounds.at(-1).uri).toBe('file:///take-1_reversed.wav');
    await press('p2-result');
    const playing = mockSounds.at(-1);
    await press('retry');
    expect(mockFiles.size).toBe(0);
    expect(playing.unloadAsync).toHaveBeenCalled();
    expect(button('p1-record').props.disabled).toBeFalsy();
    expect(screen.root.findAllByProps({ testID: 'reverse-singing-p2-result' })).toHaveLength(0);
    expect(mockMode).toHaveBeenCalledWith({ allowsRecordingIOS: false, playsInSilentModeIOS: true, playThroughEarpieceAndroid: false });
  } finally { await act(async () => screen.unmount()); }
});


test('Retry cancels pending slow preparation and cannot start stale audio', async () => {
  let screen: any;
  await act(async () => { screen = create(React.createElement(ReverseSingingSession, {
    session: { players: [{ displayName: 'Alex' }, { displayName: 'Sam' }] } as any,
  })); });
  const button = (id: string) => screen.root.findByProps({ testID: 'reverse-singing-' + id });
  const press = async (id: string) => { await act(async () => { await button(id).props.onPress(); }); };
  try {
    await press('p1-record'); await press('p1-record');
    let release!: (value: Uint8Array<ArrayBuffer>) => void;
    mockRead.mockImplementationOnce(() => new Promise(resolve => { release = resolve; }));
    const before = mockSounds.length;
    let pending!: Promise<void>;
    await act(async () => { pending = button('p1-play-slow').props.onPress(); });
    await press('retry');
    await act(async () => { release(mockWav.slice()); await pending; });
    expect(mockSounds).toHaveLength(before);
    expect(mockFiles.size).toBe(0);
    expect(screen.root.findAllByProps({ testID: 'reverse-singing-p1-play-slow' })).toHaveLength(0);
  } finally { await act(async () => screen.unmount()); }
});

test('the recording stops at 60 seconds and the result is removed on exit', async () => {
  jest.useFakeTimers();
  let screen: any;
  try {
    await act(async () => { screen = create(React.createElement(ReverseSingingSession, {
      session: { players: [{ displayName: 'A' }, { displayName: 'B' }] } as any,
    })); });
    await act(async () => { await screen.root.findByProps({ testID: 'reverse-singing-p1-record' }).props.onPress(); });
    await act(async () => { await jest.advanceTimersByTimeAsync(59999); });
    expect(mockFiles.size).toBe(0);
    await act(async () => { await jest.advanceTimersByTimeAsync(1); });
    expect(mockFiles.size).toBe(2);
    expect(screen.root.findByProps({ testID: 'reverse-singing-p1-play-reverse' }).props.disabled).toBeFalsy();
  } finally {
    await act(async () => screen?.unmount());
    jest.useRealTimers();
  }
  expect(mockFiles.size).toBe(0);
});

test('ask for the microphone only on Record, recover after denial and discard files on exit', async () => {
  mockPermission.mockClear().mockResolvedValueOnce({ granted: false });
  let screen: any;
  await act(async () => { screen = create(React.createElement(ReverseSingingSession, {
    session: { players: [{ displayName: 'A' }, { displayName: 'B' }] } as any,
  })); });
  const record = () => act(async () => { await screen.root.findByProps({ testID: 'reverse-singing-p1-record' }).props.onPress(); });
  try {
    expect(mockPermission).not.toHaveBeenCalled();
    await record();
    expect(mockFiles.size).toBe(0);
    expect(JSON.stringify(screen.toJSON())).toContain('Microphone access is off');
    await record();
    await record();
    expect(mockFiles.size).toBe(2);
  } finally { await act(async () => screen.unmount()); }
  expect(mockFiles.size).toBe(0);
});
