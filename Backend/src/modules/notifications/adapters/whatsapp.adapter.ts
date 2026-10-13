import type { WhatsAppConfig } from '../../../shared/config/index.js';
import { findTemplate } from '../domain/notification-templates.js';
import type { TemplateDefinition } from '../domain/notification-templates.js';
import type { ChannelAdapter, OutboundMessage } from '../domain/notification.models.js';
import { ChannelDeliveryError, assertAccepted } from './channel-delivery.error.js';
import type { HttpClient } from './http-client.js';

export class WhatsAppAdapter implements ChannelAdapter {
  readonly channel = 'whatsapp';

  constructor(
    private readonly config: WhatsAppConfig,
    private readonly http: HttpClient,
    private readonly timeoutMs: number,
  ) {}

  async send(message: OutboundMessage): Promise<void> {
    const template = findTemplate(message.templateKey);
    if (!template || !message.recipient.phone) {
      throw new ChannelDeliveryError('whatsapp message cannot be built');
    }
    const response = await this.http.postJson({
      url: `${this.config.apiBaseUrl}/${this.config.phoneNumberId}/messages`,
      headers: { authorization: `Bearer ${this.config.accessToken}` },
      body: this.buildPayload(message, template, message.recipient.phone),
      timeoutMs: this.timeoutMs,
    });
    assertAccepted('whatsapp', response.status);
  }

  private buildPayload(message: OutboundMessage, template: TemplateDefinition, phone: string) {
    const parameters = template.requiredParams.map((name) => ({
      type: 'text',
      text: message.params[name],
    }));
    return {
      messaging_product: 'whatsapp',
      to: phone.replace('+', ''),
      type: 'template',
      template: {
        name: this.config.templateNames[template.whatsAppTemplateSetting],
        language: { code: this.config.templateLanguage },
        components: [
          { type: 'body', parameters },
          { type: 'button', sub_type: 'url', index: '0', parameters },
        ],
      },
    };
  }
}
