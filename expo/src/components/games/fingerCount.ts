export type Contact = { id: number; x: number; y: number };
export type FingerTurn = {
  contacts: Contact[];
  phase: 'waiting' | 'countdown' | 'go' | 'result';
  deadline: number;
  seconds: number;
  remaining: number | null;
  retry: boolean;
};
export const emptyTurn: FingerTurn = {
  contacts: [], phase: 'waiting', deadline: 0, seconds: 0, remaining: null, retry: false,
};

export type FingerEvent =
  | { type: 'down' | 'up' | 'move'; changes: Contact[]; now: number }
  | { type: 'tick' | 'cancel'; now: number };

// Each turn has one clock. A release after the cutoff cannot change the
// answer, even when its event reaches JS before the scheduled final tick.
export function updateTurn(turn: FingerTurn, event: FingerEvent, players: number): FingerTurn {
  const { now, type } = event;
  const frozen = turn.phase === 'result' || (turn.phase === 'go' && now >= turn.deadline);
  const contacts = type === 'cancel' ? [] : turn.contacts.slice();
  if ('changes' in event) {
    for (const contact of event.changes) {
      const index = contacts.findIndex(c => c.id === contact.id);
      if (type === 'down' && index < 0) contacts.push(contact);
      if (type === 'move' && index >= 0) contacts[index] = contact;
      if (type === 'up' && index >= 0) contacts.splice(index, 1);
    }
  }
  if (frozen) {
    return { ...turn, contacts, phase: 'result', remaining: turn.remaining ?? turn.contacts.length };
  }
  if (type === 'cancel') return { ...emptyTurn, retry: turn.phase !== 'waiting' };
  if (turn.phase === 'go' && contacts.length <= players) return { ...turn, contacts };
  if (contacts.length !== players) {
    return { ...emptyTurn, contacts, retry: turn.retry || turn.phase !== 'waiting' };
  }
  if (turn.phase === 'waiting') {
    return { ...emptyTurn, contacts, phase: 'countdown', seconds: 3, deadline: now + 3000 };
  }
  if (now < turn.deadline) {
    return { ...turn, contacts, seconds: Math.ceil((turn.deadline - now) / 1000) };
  }
  // Give the full half second from the GO cue, even if the countdown tick was late.
  return { ...turn, contacts, phase: 'go', seconds: 0, deadline: now + 500 };
}
