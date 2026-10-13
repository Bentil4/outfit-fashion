import type { NotificationParams } from './notification.models.js';

export const SMS_MAX_LENGTH = 160;

export type WhatsAppTemplateSetting = 'loginCode' | 'resetCode';

export interface TemplateDefinition {
  requiredParams: readonly string[];
  whatsAppTemplateSetting: WhatsAppTemplateSetting;
  subject: string;
  render(params: NotificationParams): string;
}

const NOTIFICATION_TEMPLATES: Readonly<Record<string, TemplateDefinition>> = {
  'auth.login-code': {
    requiredParams: ['code'],
    whatsAppTemplateSetting: 'loginCode',
    subject: 'Your Outfits Fashion sign-in code',
    render: ({ code }) =>
      `Outfits Fashion: your sign-in code is ${code}. Do not share it with anyone.`,
  },
  'auth.reset-code': {
    requiredParams: ['code'],
    whatsAppTemplateSetting: 'resetCode',
    subject: 'Your Outfits Fashion password reset code',
    render: ({ code }) =>
      `Outfits Fashion: your password reset code is ${code}. Do not share it with anyone.`,
  },
};

export function findTemplate(templateKey: string): TemplateDefinition | undefined {
  return Object.hasOwn(NOTIFICATION_TEMPLATES, templateKey)
    ? NOTIFICATION_TEMPLATES[templateKey]
    : undefined;
}

export function trimToSmsLength(text: string): string {
  return text.length <= SMS_MAX_LENGTH ? text : text.slice(0, SMS_MAX_LENGTH);
}
