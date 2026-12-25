import { useState } from 'react';
import { Platform, Share } from 'react-native';

/** Copy only after a deliberate tap. A dismissed share sheet must never copy. */
export function useResultShare(message: string) {
  const copyOnly = Platform.OS === 'web' && typeof window !== 'undefined'
    && typeof window.navigator?.share !== 'function';
  const [feedback, setFeedback] = useState<{ message: string; copied: boolean }>();
  const copied = feedback?.message === message && feedback.copied;
  const manual = feedback?.message === message && !feedback.copied;
  const share = async () => {
    setFeedback(undefined);
    try {
      if (copyOnly) {
        await window.navigator.clipboard.writeText(message);
        setFeedback({ message, copied: true });
      } else {
        await Share.share({ message });
      }
    } catch (error) {
      if ((error as { name?: string } | null)?.name !== 'AbortError') {
        setFeedback({ message, copied: false });
      }
    }
  };
  return { share, copyOnly, copied, manual };
}
