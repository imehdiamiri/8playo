import { Colors } from '@/src/theme/Colors';
export enum GameMode {
  singleDevice = 'singleDevice',
  multiDevice = 'multiDevice',
}

export const GameModeDetails: Record<
  GameMode,
  { title: string; subtitle: string; icon: string; accentColor: string; shortLabel: string }
> = {
  [GameMode.singleDevice]: {
    title: '1 Phone',
    subtitle: 'Everyone plays on 1 phone',
    icon: 'smartphone', // SF: iphone.gen3
    accentColor: '#007AFF', // blue
    shortLabel: '1-D',
  },
  [GameMode.multiDevice]: {
    title: 'Multi Phone',
    subtitle: 'Everyone plays on their own phone',
    icon: 'iphone.radiowaves.left.and.right', // SF
    accentColor: Colors.green, // green
    shortLabel: 'Multi-D',
  },
};

export interface GameType {
  id: string;
  name: string;
  shortDescription: string;
  minPlayers: number;
  maxPlayers: number;
  unlockCostStars: number;
  isFreeForever: boolean;
  hasFreeTrial: boolean;
  isPremium: boolean;
  symbolName: string; // React Native / Expo vector icon mapping
  supportedModes: GameMode[];
  roundDuration: number;
  heroImageURL: string | null;
  /** Optional local require() asset for the hero image (takes precedence over URL). */
  heroImageLocal?: number;
}

// Local sessions on one shared device, never available in room pickers.
const localParty = {
  unlockCostStars: 0, isFreeForever: true, hasFreeTrial: false, isPremium: false,
  supportedModes: [GameMode.singleDevice], roundDuration: 0, heroImageURL: null,
};
const webPartyGames: Record<string, GameType> = {
  fingerCount: {
    heroImageLocal: require('@/assets/images/covers/finger-count.webp'),
    ...localParty, id: 'finger_count', name: 'Finger Count', minPlayers: 2, maxPlayers: 10,
    symbolName: 'hand.point.up.left.fill',
    shortDescription: 'On GO, call out how many fingers will stay on the screen. Can you read your friends?',
  },
  mindSync: {
    heroImageLocal: require('@/assets/images/covers/mind-sync.webp'),
    ...localParty, id: 'mind_sync', name: 'Mind Sync', minPlayers: 2, maxPlayers: 12,
    symbolName: 'bubble.left.and.bubble.right.fill',
    shortDescription: 'Say your answers at the same time. How often can your group think alike?',
  },
  wrongAnswersOnly: {
    heroImageLocal: require('@/assets/images/covers/wrong-answers-only.webp'),
    ...localParty, id: 'wrong_answers_only', name: 'Wrong Answers Only', minPlayers: 2, maxPlayers: 12,
    symbolName: 'questionmark.circle.fill',
    shortDescription: 'Answer obvious questions as fast as you can. Only wrong answers count!',
  },
  secretMission: {
    heroImageLocal: require('@/assets/images/covers/secret-mission.webp'),
    ...localParty, id: 'secret_mission', name: 'Secret Mission', minPlayers: 3, maxPlayers: 12,
    symbolName: 'lock.fill',
    shortDescription: 'Pull off a secret task during a group conversation without getting caught.',
  },
};

const sharedGames: Record<string, GameType> = {
  reverseSinging: {
    id: 'reverse_singing',
    name: 'Reverse Singing',
    shortDescription: 'Pass the phone. Record anything. Hear it reversed. Mimic it. Compare the chaos.',
    minPlayers: 2,
    maxPlayers: 2,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'backward.fill', // SF: backward.fill
    supportedModes: [GameMode.singleDevice],
    roundDuration: 75,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/reverse-singing.webp'),
  },
  guessTheSeconds: {
    id: 'guess_the_seconds',
    name: 'Guess the Seconds',
    shortDescription: 'Choose a target time, hide it, count in your head, then stop as close as you can.',
    minPlayers: 2,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'stopwatch.fill', // SF: stopwatch.fill
    // Real multiplayer is implemented via useGameSync (host-authoritative reducer).
    supportedModes: [GameMode.singleDevice, GameMode.multiDevice],
    roundDuration: 90,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/guess-the-seconds.webp'),
  },
  tenTangle: {
    id: 'ten_tangle',
    name: 'Ten Tangle',
    shortDescription: 'Get a secret number 1–10, act it out for a scenario, and fool the guesser.',
    minPlayers: 3,
    maxPlayers: 11,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'theatermasks.fill', // SF: theatermasks.fill
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/ten-tangle.webp'),
  },
  imposter: {
    id: 'imposter',
    name: 'Imposter',
    shortDescription: "One player is the Imposter — find them before it's too late, or bluff your way to victory.",
    minPlayers: 4,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'eye.fill', // SF: eye.fill
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/imposter.webp'),
  },
  memoryGrid: {
    id: 'memory_grid',
    name: 'Memory Grid',
    shortDescription: 'Flip tiles, find matching pairs, and race the clock — or your friends.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'square.grid.3x3.fill', // SF: square.grid.3x3.fill
    // Individual multiplayer only.
    supportedModes: [GameMode.singleDevice, GameMode.multiDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/memory-grid.webp'),
  },
  memoryPath: {
    id: 'memory_path',
    name: 'Memory Path',
    shortDescription: 'Find the hidden path from start to end — one wrong step and you restart.',
    minPlayers: 2,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'map.fill', // SF: map.fill
    // Single-device only until proper multi-device sync ships.
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/memory-path.webp'),
  },
  tapInOrder: {
    id: 'tap_in_order',
    name: 'Tap in Order',
    shortDescription: 'Race against the clock to tap numbered tiles in order. Same board for every player.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'number.square.fill', // SF: number.square.fill -> roughly 123
    supportedModes: [GameMode.singleDevice, GameMode.multiDevice],
    roundDuration: 60,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/tap-in-order.webp'),
  },
  colorTrap: {
    id: 'color_trap',
    name: 'Color Trap',
    shortDescription: "Tap every color except the forbidden one. Three strikes and you're out.",
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'paintpalette.fill', // SF: paintpalette.fill
    // Single-device only — multi-device sync not implemented for this game.
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/color-trap.webp'),
  },
  passGuess: {
    id: 'pass_guess',
    name: 'Pass & Guess',
    shortDescription: 'Pass one phone, write private answers, then guess who wrote each one before the final reveal.',
    minPlayers: 3,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'text.bubble.fill', // SF: text.bubble.fill
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/pass-guess.webp'),
  },
  spinBottle: {
    id: 'spin_bottle',
    name: 'Truth or Dare',
    shortDescription: 'Spin the bottle, get picked, and pick Truth or Dare. Classic party energy.',
    minPlayers: 3,
    maxPlayers: 12,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'arrow.triangle.2.circlepath', // SF: arrow.triangle.2.circlepath
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/spin-bottle.webp'),
  },
  reactionTime: {
    id: 'reaction_time',
    name: 'Reaction Time',
    shortDescription: 'Wait for green, then tap as fast as you can. Lowest reaction time wins.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'bolt.fill',
    supportedModes: [GameMode.singleDevice, GameMode.multiDevice],
    roundDuration: 40,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/reaction-time.webp'),
  },
  eyeSight: {
    id: 'eye_sight',
    name: 'Eye Sight',
    shortDescription: 'Numbers flash for a split second — memorize them and type them back. Each round gets harder.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'eye.circle.fill',
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/eye-sight.webp'),
  },
  drawRush: {
    id: 'draw_rush',
    name: 'Draw & Rush',
    shortDescription: 'One player draws a secret concept while everyone else rushes to guess what it is.',
    minPlayers: 2,
    maxPlayers: 12,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'pencil.and.scribble', // SF: pencil.and.scribble
    // Single-device only — the multi-device draft is not wired into useGameSync
    // and was removed from supported modes to avoid dead lobby flows.
    supportedModes: [GameMode.singleDevice],
    roundDuration: 100,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/draw-rush.webp'),
  },
  drumChallenge: {
    id: 'drum_challenge',
    name: 'Drum Challenge',
    shortDescription: 'Keep the rhythm in your head, then tap on the next beat. Closest to 0 ms wins.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'music.note',
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/drum-challenge.webp'),
  },

  colorMatch: {
    id: 'color_match',
    name: 'Color Match',
    shortDescription: 'We show you a color. You recreate it from memory. Challenge friends to beat your score.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'paintpalette.fill',
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/color-match.webp'),
  },
  soundMatch: {
    id: 'sound_match',
    name: 'Sound Match',
    shortDescription: 'Listen to a target tone, then recreate its pitch from memory using a frequency slider.',
    minPlayers: 1,
    maxPlayers: 30,
    unlockCostStars: 0,
    isFreeForever: true,
    hasFreeTrial: false,
    isPremium: false,
    symbolName: 'waveform',
    supportedModes: [GameMode.singleDevice],
    roundDuration: 0,
    heroImageURL: null,
    heroImageLocal: require('@/assets/images/heroes/sound-match.webp'),
  },
};

// The static guide builder reads the two literal catalogs without running native code.
const partyGames: Record<string, GameType> = webPartyGames;
export const Games: Record<string, GameType> = { ...sharedGames, ...partyGames };

const baseGameLibrary: GameType[] = [
  Games.reverseSinging,
  Games.guessTheSeconds,
  Games.imposter,
  Games.memoryGrid,
  Games.tenTangle,
  Games.memoryPath,
  Games.passGuess,
  Games.tapInOrder,
  Games.colorTrap,
  Games.drawRush,
  Games.spinBottle,
  Games.reactionTime,
  Games.eyeSight,
  Games.drumChallenge,
  Games.colorMatch,
  Games.soundMatch,
  ...Object.values(partyGames),
];

export const GameLibrary: GameType[] = baseGameLibrary;

export interface GameDefinition {
  id: GameType;
  accentName: string;
  /** Library artwork, also used for the web detail hero (378 × 250). */
  cover: number;
}

const baseGamesDefinitions: GameDefinition[] = [
  // ── Free games first ──
  { id: Games.reverseSinging, accentName: 'pink', cover: require('@/assets/images/covers/reverse-singing.webp') },
  { id: Games.guessTheSeconds, accentName: 'cyan', cover: require('@/assets/images/covers/guess-the-seconds.webp') },
  { id: Games.imposter, accentName: 'red', cover: require('@/assets/images/covers/imposter.webp') },
  { id: Games.memoryGrid, accentName: 'blue', cover: require('@/assets/images/covers/memory-grid.webp') },
  { id: Games.reactionTime, accentName: 'green', cover: require('@/assets/images/covers/reaction-time.webp') },
  { id: Games.eyeSight, accentName: 'cyan', cover: require('@/assets/images/covers/eye-sight.webp') },
  { id: Games.drumChallenge, accentName: 'pink', cover: require('@/assets/images/covers/drum-challenge.webp') },
  { id: Games.colorMatch, accentName: 'green', cover: require('@/assets/images/covers/color-match.webp') },
  { id: Games.soundMatch, accentName: 'pink', cover: require('@/assets/images/covers/sound-match.webp') },
  { id: Games.memoryPath, accentName: 'orange', cover: require('@/assets/images/covers/memory-path.webp') },
  { id: Games.tapInOrder, accentName: 'teal', cover: require('@/assets/images/covers/tap-in-order.webp') },
  { id: Games.colorTrap, accentName: 'red', cover: require('@/assets/images/covers/color-trap.webp') },
  { id: Games.drawRush, accentName: 'blue', cover: require('@/assets/images/covers/draw-rush.webp') },
  { id: Games.spinBottle, accentName: 'purple', cover: require('@/assets/images/covers/spin-bottle.webp') },
  { id: Games.fingerCount, accentName: 'purple', cover: require('@/assets/images/covers/finger-count.webp') },
  { id: Games.mindSync, accentName: 'purple', cover: require('@/assets/images/covers/mind-sync.webp') },
  { id: Games.wrongAnswersOnly, accentName: 'orange', cover: require('@/assets/images/covers/wrong-answers-only.webp') },
  { id: Games.secretMission, accentName: 'teal', cover: require('@/assets/images/covers/secret-mission.webp') },
  { id: Games.passGuess, accentName: 'yellow', cover: require('@/assets/images/covers/pass-guess.webp') },
  { id: Games.tenTangle, accentName: 'purple', cover: require('@/assets/images/covers/ten-tangle.webp') },
];

export const GamesDefinitions: GameDefinition[] = baseGamesDefinitions;

export const getPlayerCountText = (min: number, max: number): string => min === max ? `${min} ${min === 1 ? "player" : "players"}` : `${min}–${max} players`;
