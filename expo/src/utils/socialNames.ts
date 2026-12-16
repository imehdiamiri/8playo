import { cleanFriendName } from './friendNames';

// Public profile and lobby names only. Local pass-and-play names stay on device.
const unsafe = /(?:https?:|www\.|@|[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]|fuck|shit|bitch|nigg[ae]r?|faggot|kill yourself|کیر|جنده|کص|orospu|siktir)/i;

export function socialName(raw: string): string | null {
  const name = cleanFriendName(raw);
  if (name.length < 2 || name.length > 32 || unsafe.test(raw) || unsafe.test(name)) return null;
  return name;
}

export function publicPlayerName(raw: unknown, uid: string): string {
  const safe = typeof raw === 'string' && socialName(raw);
  return safe || `Player · ${uid.slice(-6).replace(/[^a-z\d]/gi, '')}`;
}

export function roomFailure(action: 'join' | 'create', error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  if (action === 'join' && /permission.denied|not found|already started|closed|unavailable room/i.test(message)) {
    return 'Room unavailable. Check the six digits or ask the host for a new code.';
  }
  if (/sign-in/i.test(message)) return 'Sign in again to use rooms.';
  if (/invalid name/i.test(message)) return 'Choose a different name, 2–32 characters long.';
  return `Could not ${action} the room. Check your connection and try again.`;
}
