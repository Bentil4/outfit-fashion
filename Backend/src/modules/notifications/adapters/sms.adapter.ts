import type { SmsConfig } from '../../../shared/config/index.js';
import { trimToSmsLength } from '../domain/notification-templates.js';
import type { ChannelAdapter, OutboundMessage } from '../domain/notification.models.js';
import { ChannelDeliveryError, assertAccepted } from './channel-delivery.error.js';
import type { HttpClient } from './http-client.js';

export class SmsAdapter implements ChannelAdapter {
  readonly channel = 'sms';

  constructor(
    private readonly config: SmsConfig,
    private readonly http: HttpClient,
    private readonly timeoutMs: number,
  ) {}

  async send({ recipient, text }: OutboundMessage): Promise<void> {
    if (!recipient.phone) {
      throw new ChannelDeliveryError('sms message cannot be built');
    }
    const response = await this.http.postJson({
      url: this.config.apiUrl,
      headers: { 'api-key': this.config.apiKey },
      body: {
        sender: this.config.senderId,
        message: trimToSmsLength(text),
        recipients: [recipient.phone.replace('+', '')],
      },
      timeoutMs: this.timeoutMs,
    });
    assertAccepted('sms', response.status);
    assertProviderConfirmed(response.body);
  }
}

function assertProviderConfirmed(body: unknown): void {
  const { status, code } = (body ?? {}) as { status?: unknown; code?: unknown };
  const confirmed =
    (typeof status === 'string' && status.toLowerCase() === 'success') ||
    (typeof code === 'string' && code.toLowerCase() === 'ok');
  if (!confirmed) {
    throw new ChannelDeliveryError('sms provider did not confirm delivery');
  }
}
