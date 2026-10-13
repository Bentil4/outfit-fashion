import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../../shared/errors/index.js';
import { isValidGhanaPhone, normaliseGhanaPhone } from '../../../shared/phone/index.js';
import type {
  ChannelName,
  NotificationParams,
  NotificationRecipient,
} from './notification.models.js';
import { findTemplate } from './notification-templates.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class NotificationValidationError extends AppException {
  constructor(problem: string) {
    super({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      code: 'notification_invalid',
      message: 'The notification request is invalid.',
      details: { problem },
    });
  }
}

export function assertValidTemplateAndParams(
  templateKey: string,
  params: NotificationParams,
): void {
  const template = findTemplate(templateKey);
  if (!template) {
    throw new NotificationValidationError(`unknown template key "${templateKey}"`);
  }
  const missing = template.requiredParams.filter((name) => !params[name]?.trim());
  if (missing.length > 0) {
    throw new NotificationValidationError(`missing params: ${missing.join(', ')}`);
  }
}

export function normaliseRecipient(recipient: NotificationRecipient): NotificationRecipient {
  const phone = recipient.phone?.trim();
  const email = recipient.email?.trim();
  if (phone && !isValidGhanaPhone(phone)) {
    throw new NotificationValidationError('recipient phone is not a valid Ghana number');
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    throw new NotificationValidationError('recipient email is not valid');
  }
  return {
    ...(phone ? { phone: normaliseGhanaPhone(phone) } : {}),
    ...(email ? { email } : {}),
  };
}

export function selectEligibleChannels(
  configured: readonly ChannelName[],
  recipient: NotificationRecipient,
): ChannelName[] {
  const eligible = configured.filter((channel) => canReach(channel, recipient));
  if (eligible.length === 0) {
    throw new NotificationValidationError('recipient has no contact for any configured channel');
  }
  return eligible;
}

function canReach(channel: ChannelName, recipient: NotificationRecipient): boolean {
  if (channel === 'email') {
    return Boolean(recipient.email);
  }
  return channel === 'stub'
    ? Boolean(recipient.phone ?? recipient.email)
    : Boolean(recipient.phone);
}
