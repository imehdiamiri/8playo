/** Keep the click's user activation by using the recorder's existing WAV blob synchronously. */
export async function shareRecording(url: string, name: string, blob?: Blob) {
  if (!url.startsWith('blob:')) throw new Error('Local recording unavailable');
  if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
    try {
      const file = new File([blob], name, { type: 'audio/wav' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: '8Playo · Reverse Singing' });
        return 'shared';
      }
    } catch (error) {
      // Cancelling a share must never trigger a download.
      if ((error as Error)?.name === 'AbortError') return 'cancelled';
    }
  }
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  try { link.click(); } finally { link.remove(); }
  return 'downloaded';
}
