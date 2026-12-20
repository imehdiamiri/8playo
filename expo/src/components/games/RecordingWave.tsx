import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { seekFraction, type VoiceWave } from '@/src/utils/voiceWave';

type Props = {
  wave?: VoiceWave;
  recording: boolean;
  playing: boolean;
  disabled: boolean;
  level: () => number;
  progress: () => number;
  onDrag: (active: boolean) => void;
  seek: (fraction: number) => void;
  compact: boolean;
};

export function RecordingWave(props: Props) {
  const { wave, recording, playing, compact } = props;
  const width = useRef(0);
  const [live, setLive] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    if (!playing) setCursor(0);
    if (recording) setLive([]);
    if (!recording && !playing) return;
    const tick = () => {
      if (recording) setLive(values => [...values.slice(-63), latest.current.level()]);
      else setCursor(latest.current.progress());
    };
    const timer = setInterval(tick, recording ? 48 : 33);
    return () => clearInterval(timer);
  }, [recording, playing, wave]);

  useEffect(() => () => latest.current.onDrag(false), []);
  const enabled = !!wave && !recording && !props.disabled;
  const fraction = drag ?? cursor;
  const bars = recording ? live : wave?.peaks;
  const color = recording ? '#FF8BA3' : '#72E9D5';
  const read = (event: any) => seekFraction(event.nativeEvent.locationX, width.current);
  const commit = (value: number) => {
    props.onDrag(false);
    setDrag(null);
    if (enabled) { setCursor(value); props.seek(value); }
  };
  const height = compact ? 24 : 38;
  return <View testID="recording-wave" accessible={enabled} accessibilityRole="adjustable"
    accessibilityLabel="Seek recording" accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={e => commit(seekFraction(fraction + (e.nativeEvent.actionName === 'increment' ? .05 : -.05), 1))}
    style={[{ minHeight: 44, justifyContent: 'center' }, Platform.OS === 'web' && ({ touchAction: 'none', cursor: enabled ? 'pointer' : 'default' } as any)]}
    onLayout={e => { width.current = e.nativeEvent.layout.width; }}
    onStartShouldSetResponder={() => enabled}
    onResponderGrant={e => { props.onDrag(true); setDrag(read(e)); }}
    onResponderMove={e => setDrag(read(e))}
    onResponderRelease={e => commit(read(e))}
    onResponderTerminationRequest={() => false}
    onResponderTerminate={() => { props.onDrag(false); setDrag(null); }}>
    <View pointerEvents="none" style={{ height, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {Array.from({ length: 64 }, (_, i) => <View key={i} style={{
        width: '1%', borderRadius: 3, height: Math.max(2, (bars?.[i] || 0) * height),
        backgroundColor: recording ? (i < live.length ? color : '#594E67') : i / 64 < fraction ? color : '#BC9FFF',
      }}/>)}
      {wave && !recording && <View style={{ position: 'absolute', left: `${fraction * 100}%`, width: 2, height, backgroundColor: 'white' }}/>}
    </View>
    {!!wave && !recording && <Text pointerEvents="none" style={{ textAlign: 'right', fontSize: 11, color: '#D7CFF4', fontVariant: ['tabular-nums'] }}>
      {(wave.seconds * fraction).toFixed(1)} / {wave.seconds.toFixed(1)} s
    </Text>}
  </View>;
}
