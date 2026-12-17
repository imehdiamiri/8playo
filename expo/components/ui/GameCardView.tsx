import React from 'react';
import { Image, View, Text, StyleSheet, Platform, useWindowDimensions, type TextStyle } from 'react-native';
import { GameDefinition, GameMode, getPlayerCountText } from '@/src/models/AppModels';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface GameCardViewProps {
  game: GameDefinition;
  isLocked?: boolean;
  pressed?: boolean;
}

// The library button owns the accessible label and the entire tap area.
export const GameCardView: React.FC<GameCardViewProps> = ({ game, isLocked = false, pressed = false }) => {
  const { width, fontScale } = useWindowDimensions();
  const compact = Platform.OS !== 'web' && (width < 380 || fontScale > 1.15);
  const modes = Platform.OS === 'web' ? [GameMode.singleDevice] : game.id.supportedModes;
  return (
    <View pointerEvents="none">
      <View style={coverStyles.base} />
      <View testID="library-tile" style={[coverStyles.tile, pressed && coverStyles.pressed]}>
        <View style={coverStyles.art}>
          <Image testID="library-card-cover" source={game.cover} style={coverStyles.image}
            resizeMode="cover" accessible={false} />
        </View>
        <View style={coverStyles.footer}>
          <Text testID="library-cover-title" style={[coverStyles.title, compact && { fontSize: 13 }]}
            numberOfLines={2} adjustsFontSizeToFit>
            {game.id.name}
          </Text>
          <View style={coverStyles.meta}>
            {modes.map(mode => (
              <IconSymbol key={mode} name={mode === GameMode.singleDevice ? 'iphone.gen3' : 'iphone.radiowaves.left.and.right'}
                size={12} color="#CED0E4" />
            ))}
            <Text style={coverStyles.count} numberOfLines={1} adjustsFontSizeToFit>
              {getPlayerCountText(game.id.minPlayers, game.id.maxPlayers)}
            </Text>
            <View style={coverStyles.play}>
              <IconSymbol name={isLocked ? 'lock.fill' : 'play.fill'} size={13} color="#fff" />
            </View>
          </View>
        </View>
        <View testID="library-bevel" style={coverStyles.bevel} />
      </View>
    </View>
  );
};

const coverStyles = StyleSheet.create({
  // A slightly narrower foot stays in place as the face is pressed.
  base: {
    position: 'absolute', left: 2, right: 2, top: 8, bottom: -3,
    backgroundColor: '#3F405D', borderRadius: 17,
    boxShadow: 'inset 0px -2px 2px rgba(6,5,22,0.42)',
  },
  tile: {
    width: '100%', aspectRatio: 1, borderRadius: 18, overflow: 'hidden',
    backgroundColor: '#1E1F30',
  },
  pressed: { transform: [{ translateY: 2 }] },
  // Light rolls off the curved edge without tinting the art or the text.
  bevel: {
    ...StyleSheet.absoluteFill, borderRadius: 18,
    boxShadow: [
      'inset 0px 2px 3px rgba(255,255,255,0.42)',
      'inset 3px 0px 4px rgba(255,255,255,0.16)',
      'inset -3px 0px 4px rgba(8,6,26,0.27)',
      'inset 0px -4px 5px rgba(6,5,22,0.58)',
    ].join(', '),
  },
  art: { flex: 1, minHeight: 0, overflow: 'hidden', backgroundColor: '#242234' },
  image: { width: '100%', height: '100%' },
  // Give the artwork 65% by default and let larger text claim space if needed.
  footer: { minHeight: '35%', justifyContent: 'center', paddingHorizontal: '5%', gap: 3 },
  title: {
    fontFamily: 'Viral-Black', color: '#fff', letterSpacing: -0.25, lineHeight: 20,
    // Web uses the same CSS value on the server and on the first client render.
    fontSize: Platform.OS === 'web' ? 'clamp(12px, 3.9vw, 18px)' : 15,
  } as TextStyle,
  meta: { flexDirection: 'row', gap: 3, alignItems: 'center' },
  count: { flex: 1, minWidth: 0, fontSize: 11, fontWeight: '500', color: '#CED0E4' },
  play: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#5342AC', justifyContent: 'center', alignItems: 'center' },
});
