import type { EmailConfig } from '../../../shared/config/index.js';
import type { ChannelAdapter, OutboundMessage } from '../domain/notification.models.js';
import { ChannelDeliveryError } from './channel-delivery.error.js';

export interface MailTransport {
  sendMail(options: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
}

export class EmailAdapter implements ChannelAdapter {
  readonly channel = 'email';

  constructor(
    private readonly config: EmailConfig,
    private readonly transport: MailTransport,
  ) {}

  async send({ recipient, subject, text }: OutboundMessage): Promise<void> {
    if (!recipient.email) {
      throw new ChannelDeliveryError('email message cannot be built');
    }
    await this.transport.sendMail({ from: this.config.from, to: recipient.email, subject, text });
  }
}
