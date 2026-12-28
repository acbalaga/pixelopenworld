/** How long to wait before asking again, ms. */
const RETRY_MS = 15_000;

/**
 * Fetches the late text and puts it in place (`content/late`). It is precached for offline play like
 * every other chunk; if it cannot be had, it is asked for again until it comes.
 */
export async function loadLateText(): Promise<void> {
  try {
    (await import('../content/late')).bringLateText();
  } catch {
    setTimeout(() => void loadLateText(), RETRY_MS);
  }
}
