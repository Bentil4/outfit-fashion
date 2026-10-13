import { maskRecipient } from '../../../shared/redaction/index.js';
import { contactFor } from '../domain/channel-plan.js';
import type { ChannelAdapter, OutboundMessage } from '../domain/notification.models.js';
import type { StubOutbox } from './stub-outbox.js';

export class StubAdapter implements ChannelAdapter {
  readonly channel = 'stub';

  constructor(private readonly outbox: StubOutbox) {}

  send({ templateKey, recipient, params, text }: OutboundMessage): Promise<void> {
    this.outbox.add({ templateKey, recipient, params, text });
    const target = maskRecipient(contactFor('stub', recipient));
    process.stdout.write(`[notification-stub] ${templateKey} to ${target}: ${text}\n`);
    return Promise.resolve();
  }
}
