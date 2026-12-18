// Guide A pairs an action with one short explanation. The game-specific setup
// and full rules stay in the session. In particular, never disclose a target.
type Step = readonly [action: string, description: string];
type Guide = readonly [Step, Step, Step];

export const webGameGuides: Record<string, Guide> = {
  reverse_singing: [
    ['Record', 'One friend records a short phrase.'],
    ['Mimic', 'The other listens backwards and copies it.'],
    ['Compare', 'Reverse the imitation and hear both takes.'],
  ],
  guess_the_seconds: [
    ['Set a target', 'Choose the time you want to hit.'],
    ['Count silently', 'Start the hidden timer.'],
    ['Stop', 'Aim for the smallest time difference.'],
  ],
  imposter: [
    ['Check your role', 'Hold to peek. Only the imposter sees no word.'],
    ['Give clues', 'Describe the word without saying it.'],
    ['Vote', 'Pick a suspect. A tie lets the imposter escape.'],
  ],
  memory_grid: [
    ['Flip', 'Tap two tiles to see the pictures.'],
    ['Remember', 'Mismatched tiles turn over again.'],
    ['Pair up', 'Find all the pairs as fast as you can.'],
  ],
  reaction_time: [
    ['Wait', 'Keep your finger off the red screen.'],
    ['Tap', 'React the instant it turns green.'],
    ['Beat your time', 'Your fastest valid attempt counts.'],
  ],
  eye_sight: [
    ['Focus', 'Watch the countdown.'],
    ['Remember', 'The number only flashes for a moment.'],
    ['Type it', 'Get it right to unlock a harder number.'],
  ],
  drum_challenge: [
    ['Listen', 'Follow the rhythm for four bars.'],
    ['Keep counting', 'Count four more bars in silence.'],
    ['Tap', 'Hit the first beat of the next bar.'],
  ],
  color_match: [
    ['Look', 'Remember the color before it fades.'],
    ['Mix', 'Use the three sliders to recreate it.'],
    ['Compare', 'Submit your shade. A closer match scores higher.'],
  ],
  sound_match: [
    ['Listen', 'Remember the pitch of the hidden tone.'],
    ['Tune', 'Move the slider and play your guess.'],
    ['Compare', 'Submit to see how close you came.'],
  ],
  memory_path: [
    ['Explore', 'Tap a neighbor of the starting tile.'],
    ['Retrace', 'A wrong move sends you back to Start.'],
    ['Finish', 'Remember the turns all the way to End.'],
  ],
  tap_in_order: [
    ['Memorize', 'Study the positions before the numbers hide.'],
    ['Tap', 'Start at 1 and go in order.'],
    ['Keep going', 'Clear the board with as few mistakes as possible.'],
  ],
  color_trap: [
    ['Check the trap', 'Remember the forbidden color and symbol.'],
    ['Tap', 'Hit only the safe targets.'],
    ['Score', 'Each safe hit earns 10 points.'],
  ],
  draw_rush: [
    ['Pick a subject', 'Keep the drawing prompt a secret.'],
    ['Sketch', 'Draw it in 60 seconds.'],
    ['Guess', 'Show your friends, then mark the result.'],
  ],
  spin_bottle: [
    ['Spin', 'Let the bottle choose a player.'],
    ['Choose', 'Pick Truth or Dare.'],
    ['Take the turn', 'Answer, do the dare or pass.'],
  ],
  finger_count: [
    ['Hold', 'Everyone puts one finger on the screen.'],
    ['On GO', 'The caller guesses out loud how many will stay. Everyone can lift or hold.'],
    ['Check', 'After half a second, mark the guess. Each correct call earns 1 point.'],
  ],
  mind_sync: [
    ['Pair up', 'Two players read the same prompt.'],
    ['Speak together', 'Say one answer each on GO. No hints!'],
    ['Check the match', 'Each match earns a point for the group.'],
  ],
  wrong_answers_only: [
    ['Take turns', 'A friend reads the questions and scores.'],
    ['Be wrong', 'Give wrong answers before time runs out.'],
    ['Score', 'Tap Valid for a wrong answer. Pass on a true one.'],
  ],
  secret_mission: [
    ['Peek', 'Hold to reveal your mission. Release to hide it.'],
    ['Blend in', 'Finish your task without being noticed.'],
    ['Reveal', 'Score one point if you succeeded undetected.'],
  ],
  pass_guess: [
    ['Write', 'Answer privately, then pass the phone.'],
    ['Read', 'See one anonymous answer at a time.'],
    ['Guess', 'Match every answer to a friend.'],
  ],
  ten_tangle: [
    ['Get a number', 'Everyone except the guesser gets a rank.'],
    ['Act', 'Show your rank through your performance.'],
    ['Solve', 'The guesser puts the actors in order.'],
  ],
};
