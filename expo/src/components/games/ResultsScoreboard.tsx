import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import { useResultShare } from '@/src/hooks/useResultShare';
import { rankedGroups } from '@/src/utils/partyRounds';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';

/**
 * Shared modern final scoreboard primitive used across mini-games.
 * Renders an ultra-modern ranking card with podium highlights and
 * dedicated handling for skipped / DNF players.
 */

export interface RankEntry {
  id: string;
  name: string;
  /** Primary metric shown on the right (e.g. "12.4s" or "350 pts") or "Skipped". */
  primary: string;
  /** Optional secondary line under the player name. */
  secondary?: string;
  /** Optional tint override for the player name. */
  nameColor?: string;
  /** When true, player is clearly marked as skipped and placed at the bottom without winning. */
  isSkipped?: boolean;
  rankKey?: readonly number[];
  unrankedReason?: string;
}

interface Props {
  /** The session header already shows the game title on short screens. */
  compact?: boolean;
  entries: RankEntry[];
  title?: string;
  subtitle?: string;
  /** When provided, renders a primary "Play Again" CTA under the scoreboard. */
  onPlayAgain?: () => void;
  /** Game name used in the share-card text; enables a share button when set. */
  shareGameName?: string;
  playAgainTitle?: string;
  playAgainIcon?: string;
  badgeLabel?: string;
}

export function ResultsScoreboard({
  compact = false,
  entries, title = 'Final Results', subtitle, onPlayAgain, shareGameName,
  playAgainTitle = 'Play Again', playAgainIcon = 'arrow.clockwise', badgeLabel = 'STANDINGS',
}: Props) {
  const excluded = (entry: RankEntry) => !!entry.isSkipped || !!entry.unrankedReason || entry.primary === 'Skipped' || entry.primary === '—';
  const solo = entries.length === 1;
  const { height, width, fontScale } = useWindowDimensions();
  const dense = compact || entries.length >= 3 || height < 720;
  const inlineActions = dense && !!onPlayAgain && !!shareGameName && width / fontScale >= 320;
  const [top, ...others] = rankedGroups(entries.filter(e => !excluded(e)));
  const leaders = top?.entries ?? [];
  const skipped = entries.filter(excluded);
  const outcome = !top ? 'Round ended' : solo ? 'Your result' : leaders.length > 1 ? 'Joint winners' : 'Winner';
  useEffect(() => {
    if (!top) return;
    import('@/src/services/AudioManager').then(({ AudioManager }) => AudioManager.play('success')).catch(() => {});
  }, []);
  const message = [
    `${shareGameName} on 8Playo! · ${outcome}`,
    ...leaders.map(entry => `${entry.name} · ${entry.primary}`),
    'Play with friends → https://8playo.com',
  ].join('\n');
  const { share, copyOnly, copied, manual } = useResultShare(message);
  return <View testID="final-results" style={[styles.wrap, dense && { paddingBottom: compact ? 0 : 12, gap: 8 }]}>
    {!compact && <View style={[styles.header, dense && { paddingVertical: 6, gap: 4 }]}>
      {!dense && <View accessible={false} style={styles.podium}>
        {[24, 40, 16].map((height, i) => <View key={i} style={{ width: 12, height, borderRadius: 3, backgroundColor: i === 1 ? '#68E8A8' : '#35495A' }} />)}
      </View>}
      {!dense && <Text style={styles.eyebrow}>{solo ? 'SOLO' : badgeLabel}</Text>}
      <Text style={styles.title}>{title}</Text>
      {!!subtitle && !!top && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>}
    {top ? <View testID="results-winner" style={[styles.winner, (dense || leaders.length > 1) && { padding: 12, gap: 8 }]}>
      <Text style={styles.eyebrow}>{outcome.toUpperCase()}</Text>
      {leaders.map(entry => {
        const line = (dense && !solo) || leaders.length > 1;
        return <View key={entry.id} style={{ width: '100%', alignItems: 'center', gap: 4 }}>
          <View style={[{ alignItems: 'center', gap: 6 }, line && styles.line]}>
            {!solo && <Text style={[styles.winnerName, line && styles.smallName, entry.nameColor ? { color: entry.nameColor } : null]}>{entry.name}</Text>}
            <Text style={[styles.score, line && { fontSize: 22, flexShrink: 1 }]}>{entry.primary}</Text>
          </View>
          {!!entry.secondary && <Text style={styles.subtitle}>{entry.secondary}</Text>}
        </View>;
      })}
    </View> : <Text style={styles.subtitle}>No completed scores recorded this round.</Text>}
    {others.map(group => group.entries.map(entry => <View key={entry.id} style={[styles.row, dense && styles.denseRow]}>
      <Text style={styles.rank}>{String(group.rank).padStart(2, '0')}</Text>
      <View style={styles.rowBody}>
        <View style={dense ? styles.line : { gap: 4 }}>
          <Text style={[styles.name, dense && { flexShrink: 1 }, entry.nameColor ? { color: entry.nameColor } : null]}>{entry.name}</Text>
          <Text style={[styles.metric, dense && { flexShrink: 1, textAlign: 'right' }]}>{entry.primary}</Text>
        </View>
        {!!entry.secondary && <Text style={styles.detail}>{entry.secondary}</Text>}
      </View>
    </View>))}
    {!!skipped.length && <Text style={styles.eyebrow}>UNRANKED</Text>}
    {skipped.map(entry => <View key={entry.id} style={[styles.row, dense && styles.denseRow]}>
      <Text style={styles.rank}>—</Text>
      <View style={styles.rowBody}><Text style={styles.name}>{entry.name}</Text>
        <Text style={styles.detail}>{entry.secondary || 'Skipped turn'}</Text>
      </View><Text style={styles.skipped}>{entry.unrankedReason || 'Skipped'}</Text>
    </View>)}
    {!!(onPlayAgain || shareGameName) && <View style={[styles.actions, dense && { marginTop: 8, gap: 8 }, inlineActions && { flexDirection: 'row' }]}>
      {!!onPlayAgain && <TouchableOpacity testID="results-play-again" accessibilityRole="button" style={[styles.primaryButton, inlineActions && { flex: 1, paddingHorizontal: 8 }]} onPress={onPlayAgain}>
        <IconSymbol name={playAgainIcon as any} size={20} color={isWeb ? '#FFFFFF' : '#10151E'} />
        <Text style={styles.buttonText}>{playAgainTitle}</Text>
      </TouchableOpacity>}
      {!!shareGameName && <TouchableOpacity testID="results-share" accessibilityRole="button" accessibilityLabel={copied ? 'Result copied' : copyOnly ? 'Copy result' : 'Share result'} style={[styles.shareButton, inlineActions && styles.inlineShare]} onPress={share}>
        <IconSymbol name={copied ? 'checkmark' : copyOnly ? 'doc.on.doc' : 'square.and.arrow.up'} size={20} color="#DCE3F0" />
        <Text accessibilityLiveRegion="polite" style={styles.name}>{copied ? 'Copied' : copyOnly ? 'Copy' : 'Share'}</Text>
      </TouchableOpacity>}
    </View>}
    {manual && <Text selectable accessibilityLiveRegion="polite" style={styles.subtitle}>Select to copy:{'\n'}{message}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  denseRow: { paddingVertical: 11, minHeight: 48, gap: 10 },
  inlineShare: { backgroundColor: '#202839', borderRadius: 16 },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 10 },
  smallName: { fontSize: 22, flexShrink: 1, textAlign: 'left' },
  wrap: { width: '100%', maxWidth: 680, alignSelf: 'center', gap: 12, paddingBottom: 24 },
  header: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 40, marginBottom: 8 },
  eyebrow: { color: '#AAB8CC', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#F3F6FB', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#B6C2D5', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  winner: { backgroundColor: '#14251F', borderColor: '#355E4F', borderWidth: 1, borderRadius: 22, padding: 24, alignItems: 'center', gap: 12 },
  winnerHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  winnerName: { color: isWeb ? WebDesign.success : '#68E8A8', fontSize: 30, fontWeight: '800', textAlign: 'center' },
  score: { color: '#FFFFFF', fontSize: 32, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'] },
  row: { backgroundColor: '#171D28', borderColor: '#2D3545', borderWidth: 1, padding: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rank: { color: '#8AA698', fontSize: 22, fontWeight: '700', minWidth: 30, fontVariant: ['tabular-nums'] },
  rowBody: { flex: 1, gap: 4, minWidth: 0 },
  name: { color: '#E8EEF7', fontSize: 16, fontWeight: '700' },
  metric: { color: '#FFFFFF', fontSize: 19, fontWeight: '600', ...(isWeb && WebDesign.numbers) },
  detail: { color: '#AAB8CC', fontSize: 13, lineHeight: 19 },
  skipped: { color: '#C3AD94', fontSize: 14, flexShrink: 1 },
  actions: { gap: isWeb ? 12 : 10, marginTop: isWeb ? WebDesign.actionGap : 12 },
  primaryButton: { minHeight: 56, padding: 16, borderRadius: 16, backgroundColor: isWeb ? WebDesign.primary : '#F1F5FA', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: isWeb ? 8 : 10 },
  buttonText: { color: isWeb ? '#FFFFFF' : '#10151E', fontSize: 17, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  shareButton: { minHeight: 48, padding: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
});
export { Platform };
