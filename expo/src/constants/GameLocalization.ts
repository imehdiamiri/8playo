import { getGameHint } from './GameModeHints';

/**
 * GameLocalization — matches iOS GameLocalization.swift
 * Game-specific instructions (how-to-play) for each game.
 * Currently English-only but structured for i18n.
 */

export const GameInstructions: Record<string, string[]> = {
  reverse_singing: [
    "Player 1 records anything — a word, a sound, a melody.",
    "Player 2 listens to the reversed version.",
    "Player 2 records their best mimic of what they heard.",
    "Hit Result and hear how close they got!"
  ],
  guess_the_seconds: [
    "Pick players and rounds, then choose a target time.",
    "Press Start to hide the target and begin counting mentally.",
    "Press Stop when you think the exact time has passed.",
    "Complete as many turns as possible. For equal turn counts, lowest total difference wins."
  ],
  ten_tangle: [
    "One person guesses. Everyone else gets a different secret number from 1 to the number of actors.",
    "Act out the scene. 1 means disaster and the highest number means perfect.",
    "The Guesser watches and tries to guess each player's secret number.",
    "Exact match = +1 point. Most points after all rounds wins!"
  ],
  imposter: [
    "Each player secretly sees their role — one is the Imposter.",
    "A secret word is revealed to everyone except the Imposter.",
    "Discuss or give clues to figure out who the Imposter is.",
    "Vote for a suspect. The player with the most votes is accused. A tie lets the Imposter escape."
  ],
  memory_path: [
    "A hidden path exists from Start to End on the grid.",
    "Tap tiles to discover the path — wrong tile resets your progress!",
    "Memorize the path and complete it faster than everyone else.",
    "In Turn-Based mode you have three tries. In Time Race you can keep trying."
  ],
  pass_guess: [
    "In Classic Q&A, everyone answers the same question. In Who Said It?, everyone writes a fact or story about themselves.",
    "Pass the phone to the next player so they can write theirs.",
    "Once everyone has answered, all answers are revealed and players guess who wrote what.",
    "Correct guess = points! Most points wins."
  ],
  memory_grid: [
    "A grid of face-down tiles is shown.",
    "Tap two tiles to flip them — if they match, they stay open.",
    "If they don't match, they flip back — use your memory!",
    "Find all pairs as fast as possible to win."
  ],
  tap_in_order: [
    "Memorize where each number is before the preview ends.",
    "Tap the tiles in order (1 → N) from memory.",
    "Most correct taps with the fewest mistakes wins."
  ],
  spin_bottle: [
    "Add player names — they sit around in a circle on screen.",
    "Tap Spin to send the bottle spinning. It will randomly stop at one player.",
    "That player picks Truth or Dare. A full-screen card is revealed.",
    "Reroll twice or pass any time, with no penalty."
  ],
  color_trap: [
    "A forbidden color is shown before you start.",
    "Tap every colored tile EXCEPT the forbidden one.",
    "Earn 10 points per hit. A missed tile costs 5 points and a forbidden tap costs 15.",
    "Play until time runs out. Highest score wins."
  ],
  reaction_time: [
    "When the screen turns RED, get ready — but don't tap yet!",
    "Wait for the screen to turn GREEN, then tap as fast as you can.",
    "Your reaction time is measured in milliseconds — lower is better!",
    "If you tap too early (while still red), it's a foul and you must try again.",
    "Each player gets 3 attempts and the best time counts.",
  ],
  eye_sight: [
    "A countdown of 3, 2, 1 prepares you for the next number.",
    "A random number flashes on screen for a brief moment — watch carefully!",
    "Type the number you saw as fast as you can and hit submit.",
    "Correct answers advance you to the next round with more digits and shorter display time.",
    "One wrong answer ends your turn — try to beat your high score!",
  ],
  draw_rush: [
    "Each player takes turns as the drawer. Others guess.",
    "Draw the secret prompt, or pick your own subject in Free Draw. You have 60 seconds.",
    "Show the finished drawing and let the others guess aloud.",
    "Mark whether they guessed correctly, then pass to the next drawer."
  ],
  drum_challenge: [
    "Listen to four bars of your chosen rhythm. The accented click starts each group.",
    "When the clicks stop, count four more complete bars in your head.",
    "Tap the drum on the first beat AFTER those four silent bars.",
    "Your timing is measured in milliseconds — closest to 0 ms wins.",
    "Each player gets 3 attempts. Best attempt counts."
  ],
};

/** Get game instructions, with fallback */
export function getGameInstructions(gameId: string): string[] {
  return GameInstructions[gameId] || getGameHint(gameId).tip?.split(' | ') || [
    "This game is ready to play!",
    "Set up players and tap Start.",
  ];
}
