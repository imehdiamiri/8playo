import React, { createContext, useContext, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useResultShare } from '@/src/hooks/useResultShare';
import { useSliderDrag } from '@/src/hooks/useSliderDrag';
import { GameDesign as D } from '@/src/theme/GameDesign';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { isWeb } from '@/src/utils/platform';
import { WebDesign } from '@/src/theme/WebDesign';
import { webSliderGestureStyle } from '@/src/theme/webGestureStyle';

const sharedColorDesign = isWeb || Platform.OS === 'android';

export const MatchHeightContext = createContext(600);
export const CompactGameContext = createContext(false);
export const useCompactGame = () => useContext(CompactGameContext);

export function GameControlCard({ children }: { children: React.ReactNode }) {
  const compact = useCompactGame();
  return <View style={[s.card, { padding: compact ? (isWeb ? 8 : 6) : 12, gap: isWeb ? (compact ? 8 : 12) : compact ? 0 : 8 }]}>{children}</View>;
}

export function GameActionButton({ onPress, testID, label = 'Submit Match' }: { onPress: () => void; testID: string; label?: string }) {
  const compact = useCompactGame();
  return <Pressable accessibilityRole="button" testID={testID} onPress={onPress}
    style={({ pressed }) => [s.action, { marginTop: compact ? (sharedColorDesign ? WebDesign.actionGap - 8 : 8) : 0, minHeight: compact ? 48 : 52, opacity: pressed ? .8 : 1 }]}>
    <Text style={s.actionText}>{label}</Text><Text style={s.actionText} accessible={false}>→</Text>
  </Pressable>;
}

export function GameSlider({ label, icon, value, min, max, onChange, onComplete, onDraggingChange, formatValue,
  renderTrack, thumbColor, testID }: {
  label: string; value: number; min: number; max: number; onChange: (value: number) => void;
  icon?: 'paintpalette.fill' | 'drop.fill' | 'sun.max.fill';
  onComplete?: (value: number) => void; onDraggingChange: (value: boolean) => void;
  formatValue?: (value: number) => string; renderTrack: () => React.ReactNode; thumbColor: string; testID: string;
}) {
  const compact = useCompactGame() && !!formatValue;
  // Only color sliders display values. Pitch stays unlabelled until the result.
  const colorRow = sharedColorDesign && !!formatValue;
  const touchSize = colorRow ? WebDesign.touchSize : D.touchSize;
  const [width, setWidth] = useState(1);
  const responders = useSliderDrag({ axis: 'x', length: width, value, min, max, onChange, onComplete, onDraggingChange });
  return <View testID={`${testID}-row`} style={[s.slider, compact && s.sliderCompact,
    colorRow && { backgroundColor: '#1C2235', borderRadius: 18, paddingHorizontal: 12, paddingVertical: compact ? 2 : 5 }]}>
    <View style={[s.labelRow, compact && s.labelCompact, compact && colorRow && { width: 92 }]}>
      {colorRow && icon ? <View style={s.iconLabel}>
        <IconSymbol name={icon} size={16} color={WebDesign.accent} />
        <Text style={[s.label, { fontSize: compact ? 12 : 14 }]}>{label}</Text>
      </View> : <Text style={s.label}>{label}</Text>}
      {!compact && formatValue && <Text style={[s.value, colorRow && {
        color: '#CDE6FF', backgroundColor: '#303B58', paddingHorizontal: 10, borderRadius: 12,
      }]}>{formatValue(value)}</Text>}
      {isWeb && !formatValue && <IconSymbol name="slider.horizontal.3" size={18} color={D.muted} />}
    </View>
    <View style={{ flex: compact ? 1 : undefined, marginHorizontal: 16 }}>
      <View testID={testID} onLayout={e => setWidth(e.nativeEvent.layout.width)} {...responders}
        accessibilityRole="adjustable" role="slider" accessibilityLabel={label}
        accessibilityValue={{ min, max, now: Math.round(value), text: formatValue?.(value) ?? "Adjust by ear" }}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.round(value)}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => {
          const next = Math.max(min, Math.min(max, value + (e.nativeEvent.actionName === 'increment' ? 1 : -1)));
          onChange(next);
          onComplete?.(next);
        }}
        {...(Platform.OS === 'web' ? { tabIndex: 0, onKeyDown: (nativeEvent: Parameters<NonNullable<React.ComponentProps<typeof View>['onKeyDown']>>[0]) => {
          // react-native-web supplies a DOM keyboard event; RN's strict API uses a native event type.
          const event = nativeEvent as unknown as React.KeyboardEvent;
          const direction = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 0;
          if (!direction && event.key !== 'Home' && event.key !== 'End') return;
          event.preventDefault();
          const next = event.key === 'Home' ? min : event.key === 'End' ? max : Math.max(min, Math.min(max, value + direction));
          onChange(next); onComplete?.(next);
        } } : {})}
        style={[s.trackTouch, { height: touchSize }]}>
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { justifyContent: 'center' }]}>{renderTrack()}</View>
        <View pointerEvents="none" style={[s.thumb, { top: (touchSize - 32) / 2, left: `${(value - min) / (max - min) * 100}%` }]}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: thumbColor }} />
        </View>
      </View>
    </View>
    {compact && formatValue && <Text style={[s.value, { width: 38, textAlign: 'right', fontSize: 12 }]}>{formatValue(value)}</Text>}
  </View>;
}

export function MatchPreview({ color }: { color: string }) {
  const compact = useCompactGame();
  const height = useContext(MatchHeightContext);
  // Reserve the three drag targets, their labels, the submit gap and footer.
  const controlsHeight = isWeb ? (compact ? 286 : 456) : (compact ? 292 : 472);
  const swatchHeight = Math.max(76, Math.min(compact ? 200 : 300, height - controlsHeight));
  if (isWeb) return <View testID="color-match-guess-swatch" style={[s.webSwatch, { height: swatchHeight, backgroundColor: color }]}>
    <View style={s.swatchTag}>
      <IconSymbol name="paintpalette.fill" color="#fff" size={16} />
      <Text style={s.swatchTagText}>Your color</Text>
    </View>
  </View>;
  return <View style={[s.preview, { flexDirection: 'column', alignItems: 'stretch', padding: compact ? 8 : 12, gap: 8 }]}>
    <View testID="color-match-guess-swatch" style={{ width: '100%', height: swatchHeight, borderRadius: 14, backgroundColor: color, borderWidth: 1, borderColor: '#FFFFFF33' }} />
    <Text style={[s.previewLabel, { fontSize: compact ? 13 : 14 }]}>Your color</Text>
  </View>;
}

export function MatchShare({ game, score, total }: { game: string; score: number; total?: string }) {
  const message = `${game} · ${score.toFixed(2)}/10 on 8Playo!\nhttps://8playo.com`;
  const { share, copyOnly, copied, manual } = useResultShare(message);
  return <View style={{ alignItems: 'center' }}>
    {!!total && <Text style={{ color: D.text }}>Total · {total}</Text>}
    <Pressable onPress={share} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 24 }}>
      <View style={s.iconLabel}>
        {isWeb && <IconSymbol name={copied ? 'checkmark' : copyOnly ? 'doc.on.doc' : 'square.and.arrow.up'} color={D.text} size={17} />}
        <Text accessibilityLiveRegion="polite" style={{ color: D.text, fontWeight: '600' }}>{copied ? 'Copied' : copyOnly ? 'Copy result' : 'Share result'}</Text>
      </View>
    </Pressable>
    {manual && <Text selectable accessibilityLiveRegion="polite" style={{ color: D.text }}>Select to copy:{'\n'}{message}</Text>}
  </View>;
}

const s = StyleSheet.create({
  webSwatch: { width: '100%', borderRadius: D.radius, borderWidth: 1, borderColor: '#FFFFFF33', justifyContent: 'flex-end', alignItems: 'flex-start', padding: 14 },
  swatchTag: { flexDirection: 'row', gap: 6, alignItems: 'center', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#081326AA', borderColor: '#FFFFFF33', borderWidth: 1 },
  swatchTagText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  card: { borderRadius: D.radius, backgroundColor: D.surface, borderWidth: 1, borderColor: D.border },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: D.radius, backgroundColor: '#20283A', borderWidth: 1, borderColor: '#3A4862' },
  previewLabel: { color: D.text, fontSize: 16, fontWeight: '700' },
  action: { backgroundColor: sharedColorDesign ? WebDesign.primary : D.primary, borderRadius: D.buttonRadius, paddingHorizontal: 20, flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'center' },
  actionText: sharedColorDesign ? { color: '#FFF', fontSize: 18, fontFamily: 'Viral-Black' } : { color: '#FFF', fontSize: 16, fontWeight: '700' },
  slider: { width: '100%', paddingVertical: 0 },
  sliderCompact: { flexDirection: 'row', alignItems: 'center', paddingVertical: 0 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  labelCompact: { width: 72, paddingHorizontal: 0 },
  iconLabel: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  label: { color: D.text, fontSize: isWeb ? 14 : 13, fontWeight: '600' },
  value: { color: isWeb ? D.text : D.muted, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  trackTouch: { justifyContent: 'center', ...webSliderGestureStyle },
  thumb: { position: 'absolute', width: 32, height: 32, marginLeft: -16, borderRadius: 16, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#D6DDE8' },
});
