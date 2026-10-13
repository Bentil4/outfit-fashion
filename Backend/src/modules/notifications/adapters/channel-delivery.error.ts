const MAX_SUMMARY_LENGTH = 200;

export class ChannelDeliveryError extends Error {}

export function summariseDeliveryError(error: unknown): string {
  if (error instanceof ChannelDeliveryError) {
    return error.message.slice(0, MAX_SUMMARY_LENGTH);
  }
  if (error instanceof Error && error.name === 'TimeoutError') {
    return 'provider request timed out';
  }
  return `provider request failed (${error instanceof Error ? error.name : 'unknown'})`;
}

export function assertAccepted(provider: string, status: number): void {
  if (status < 200 || status >= 300) {
    throw new ChannelDeliveryError(`${provider} responded with HTTP ${status}`);
  }
}
