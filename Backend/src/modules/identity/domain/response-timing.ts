export const FORGOT_MINIMUM_RESPONSE_MS = 400;

// Pads fast answers so a known account (queues a message) and an unknown one take about as long.
export async function waitUntilElapsed(startedAt: number, minimumMs: number): Promise<void> {
  const remaining = minimumMs - (Date.now() - startedAt);
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}
