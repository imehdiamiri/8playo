import React, { memo, useLayoutEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FlipInEasyY } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { memoryTileSize } from '@/src/utils/mobileLayout';
import { symbols } from './MemoryBoardSymbols';
import type { WebMemoryGrid } from './WebMemoryBoard';

type BoardProps = React.ComponentProps<typeof WebMemoryGrid>;
const tone = '#92CFFF';
const flip = FlipInEasyY.duration(170);

function Mark({ name, size, color = tone }: { name: string; size: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d={symbols[name]} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

// Keep the 10 Hz clock independent of the tile tree. Each session retains its
// own flip handler, authoritative state, scoring, and mismatch timeout.
const Tiles = memo(function Tiles({ tiles, cols, rows, resolving, onFlip, sideways }: Pick<BoardProps,
  'tiles' | 'cols' | 'rows' | 'resolving' | 'onFlip'> & { sideways: boolean }) {
  const [area, setArea] = useState({ width: 0, height: 0 });
  const gap = sideways ? 4 : 7;
  const size = Math.floor(memoryTileSize(area.width, area.height, cols, rows, gap));
  const radius = Math.min(16, size / 4);
  const mark = Math.max(14, Math.min(30, size * 0.4));
  return <View testID="memory-grid-board" style={[styles.board, { gap }]}
    onLayout={({ nativeEvent }) => setArea(nativeEvent.layout)}>
    {area.width > 0 && area.height > 0 && Array.from({ length: rows }, (_, row) => (
      <View key={row} style={{ flexDirection: 'row', gap }}>
        {tiles.slice(row * cols, (row + 1) * cols).map((tile, col) => {
          const index = row * cols + col;
          const shown = tile.isMatched || tile.isFlipped;
          const symbol = tile.symbol.split('.')[0];
          const label = shown ? `${tile.isMatched ? 'Matched' : 'Flipped'} ${symbol} tile ${index + 1}` : `Hidden tile ${index + 1}`;
          return <Pressable key={tile.id} testID={`memory-tile-${index}`}
            accessibilityRole="button" accessibilityLabel={label}
            accessibilityState={{ selected: shown, disabled: shown || resolving }}
            disabled={shown || resolving} onPress={() => onFlip(index)}
            style={[styles.tile, { height: size, width: size, borderRadius: radius },
              tile.isMatched ? styles.matched : shown && styles.flipped]}>
            {shown ? <Animated.View entering={flip}>
              <Mark name={symbol} size={mark} color={tile.isMatched ? '#96BCDA' : '#E0CDFF'} />
            </Animated.View> : <LinearGradient colors={['#323951', '#23273A']} start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }} style={[styles.face, { borderRadius: Math.max(0, radius - 1) }]}>
              <View style={styles.dot} />
            </LinearGradient>}
          </Pressable>;
        })}
      </View>
    ))}
  </View>;
});

export function AndroidMemoryGrid({ tiles, cols, rows, player, moves, pairs, time, resolving, onFlip }: BoardProps) {
  const window = useWindowDimensions();
  const [area, setArea] = useState({ width: window.width, height: window.height });
  const compact = area.height <= 540;
  const sideways = area.height <= 430 && area.width >= 480;
  const total = Math.floor(tiles.length / 2);
  const found = [...new Set(tiles.filter(t => t.isMatched).map(t => t.symbol.split('.')[0]))];
  const currentFlip = useRef(onFlip);
  useLayoutEffect(() => { currentFlip.current = onFlip; }, [onFlip]);
  const handleFlip = React.useCallback((index: number) => currentFlip.current(index), []);
  const gap = sideways ? 6 : compact ? 8 : 13;
  const hint = <Text style={styles.hint} maxFontSizeMultiplier={1.3} accessibilityLiveRegion="polite">
    {resolving ? 'No match. Remember these two!' : 'Flip two tiles to find a pair.'}
  </Text>;
  const boardWidth = Math.min(342, area.width - 32);
  const boardHeight = memoryTileSize(boardWidth, 1000, cols, rows, 7) * rows + (rows - 1) * 7;

  return <LinearGradient colors={['#111A28', '#0B0E16']} style={styles.screen}
    onLayout={({ nativeEvent }) => setArea(nativeEvent.layout)}>
    <View style={[styles.shell, { gap, paddingVertical: compact ? 6 : 12 }, sideways && styles.horizontal]}>
      <View style={[{ gap }, sideways && styles.sideMeta]}>
        <View style={[styles.line, sideways && styles.wrap]}>
          {player && <View testID="game-active-player" style={[styles.player, sideways && { width: '100%' }]}>
            <Text style={styles.initial} accessible={false} maxFontSizeMultiplier={1}>{Array.from(player)[0]}</Text>
            <Text testID="game-active-player-name" style={styles.name} maxFontSizeMultiplier={1.25} numberOfLines={1}>{player}</Text>
          </View>}
          <Text style={styles.moves} maxFontSizeMultiplier={1.25}>
            <Text testID="memory-grid-move-count">{moves}</Text> {moves === 1 ? 'move' : 'moves'}
          </Text>
          <Text accessibilityLabel={'Elapsed time ' + time} style={styles.time} maxFontSizeMultiplier={1.25}>{time}</Text>
        </View>
        <View style={styles.line}>
          <Text style={[styles.title, { fontSize: sideways ? 16 : compact ? 20 : 24 }]}
            numberOfLines={1} adjustsFontSizeToFit>Find a pair</Text>
          <Text style={styles.score} maxFontSizeMultiplier={1.2} accessibilityLiveRegion="polite">{pairs} / {total}</Text>
        </View>
        <View style={styles.progress} accessible accessibilityRole="progressbar" accessibilityLabel="Pairs found"
          accessibilityValue={{ min: 0, max: total, now: pairs }}>
          {Array.from({ length: total }, (_, i) => <View key={i} style={[styles.segment, i >= pairs && styles.empty]} />)}
        </View>
        <View style={styles.history} accessible accessibilityLabel={found.length ? 'Matched pairs: ' + found.join(', ') : 'No pairs yet'}>
          {found.slice(-6).map(name => <Mark key={name} name={name} size={sideways ? 17 : 22} />)}
          {found.length > 6 ? <Text style={styles.moves}>+{found.length - 6}</Text> :
            !found.length && <Text style={styles.moves}>No pairs yet</Text>}
        </View>
        {sideways && hint}
      </View>
      <View style={[styles.space, !sideways && { maxHeight: boardHeight }]}>
        <Tiles tiles={tiles} cols={cols} rows={rows} resolving={resolving} sideways={sideways} onFlip={handleFlip} />
      </View>
      {!sideways && hint}
    </View>
  </LinearGradient>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  shell: { flex: 1, width: '100%', maxWidth: 372, justifyContent: 'center' },
  horizontal: { flexDirection: 'row', alignItems: 'center', maxWidth: 554, gap: 20 },
  sideMeta: { width: 192 },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  wrap: { flexWrap: 'wrap', gap: 4 },
  player: { flexDirection: 'row', alignItems: 'center', flexGrow: 1, flexShrink: 1, gap: 8 },
  initial: { color: '#15162A', backgroundColor: tone, width: 27, lineHeight: 27, borderRadius: 14, textAlign: 'center', fontFamily: 'Viral-Bold' },
  name: { color: '#DCE0F1', fontWeight: '600', flexShrink: 1 },
  moves: { color: tone, fontSize: 15, fontFamily: 'Viral-Bold' },
  time: { color: '#CBD3E9', fontSize: 13, fontVariant: ['tabular-nums'] },
  title: { color: '#F4F7FC', fontFamily: 'Viral-Black', flexShrink: 1 },
  score: { color: tone, backgroundColor: '#242B41', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, fontSize: 16, fontFamily: 'Viral-Bold' },
  progress: { flexDirection: 'row', gap: 3 },
  segment: { flex: 1, height: 6, backgroundColor: tone, borderRadius: 6 },
  empty: { opacity: 0.18 },
  history: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 24, gap: 8 },
  space: { flex: 1, alignSelf: 'stretch' },
  board: { flex: 1, alignItems: 'center', justifyContent: 'center', width: '100%', maxWidth: 342, alignSelf: 'center' },
  tile: { borderColor: '#4D5371', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  flipped: { backgroundColor: '#392960', borderColor: '#A28AED' },
  matched: { backgroundColor: '#202E43', borderColor: '#304765' },
  face: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  dot: { height: 4, width: 4, borderRadius: 2, backgroundColor: '#E2E6F7' },
  hint: { color: '#C6C9DC', textAlign: 'center' },
});
