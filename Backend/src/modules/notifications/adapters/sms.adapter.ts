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
    assertProviderSuccess(response.body);
  }
}

function assertProviderSuccess(body: unknown): void {
  const status = (body as { status?: unknown } | undefined)?.status;
  if (typeof status === 'string' && status.toLowerCase() !== 'success') {
    throw new ChannelDeliveryError(`sms provider reported status "${status.slice(0, 40)}"`);
  }
}
