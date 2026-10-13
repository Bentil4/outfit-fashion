import { jest } from '@jest/globals';
import { RecordingHttpClient } from '../../../../test/support/notification-fakes.js';
import type { OutboundMessage } from '../domain/notification.models.js';
import { summariseDeliveryError } from './channel-delivery.error.js';
import { EmailAdapter } from './email.adapter.js';
import { SmsAdapter } from './sms.adapter.js';
import { StubOutbox } from './stub-outbox.js';
import { StubAdapter } from './stub.adapter.js';
import { WhatsAppAdapter } from './whatsapp.adapter.js';

const MESSAGE: OutboundMessage = {
  templateKey: 'auth.login-code',
  recipient: { phone: '+233241234567', email: 'ama@example.com' },
  params: { code: '482913' },
  text: 'Outfits Fashion: your sign-in code is 482913.',
  subject: 'Your code',
};

const WHATSAPP_CONFIG = {
  apiBaseUrl: 'https://graph.example/v1',
  accessToken: 'secret-token',
  phoneNumberId: '555',
  templateLanguage: 'en',
  templateNames: { loginCode: 'login_code_tpl', resetCode: 'reset_code_tpl' },
};

describe('WhatsAppAdapter', () => {
  it('posts the approved template with the code to the Cloud API', async () => {
    const http = new RecordingHttpClient();
    await new WhatsAppAdapter(WHATSAPP_CONFIG, http, 1000).send(MESSAGE);
    const [request] = http.requests;
    expect(request.url).toBe('https://graph.example/v1/555/messages');
    expect(request.headers.authorization).toBe('Bearer secret-token');
    expect(request.body).toMatchObject({
      to: '233241234567',
      type: 'template',
      template: { name: 'login_code_tpl', language: { code: 'en' } },
    });
    expect(JSON.stringify(request.body)).toContain('482913');
  });

  it('sends auth.reset-code with the reset template, button and code parameters', async () => {
    const http = new RecordingHttpClient();
    await new WhatsAppAdapter(WHATSAPP_CONFIG, http, 1000).send({
      ...MESSAGE,
      templateKey: 'auth.reset-code',
    });
    const { template } = http.requests[0].body as {
      template: { name: string; components: unknown[] };
    };
    const parameters = [{ type: 'text', text: '482913' }];
    expect(template.name).toBe('reset_code_tpl');
    expect(template.components).toEqual([
      { type: 'body', parameters },
      { type: 'button', sub_type: 'url', index: '0', parameters },
    ]);
  });

  it('fails with a safe summary when the provider rejects the message', async () => {
    const http = new RecordingHttpClient({ status: 401, body: { error: '+233241234567' } });
    const outcome = new WhatsAppAdapter(WHATSAPP_CONFIG, http, 1000).send(MESSAGE);
    await expect(outcome).rejects.toThrow('whatsapp responded with HTTP 401');
  });
});

describe('SmsAdapter', () => {
  const config = { apiUrl: 'https://sms.example/send', apiKey: 'key', senderId: 'Outfits' };

  it('sends a message trimmed to 160 characters', async () => {
    const http = new RecordingHttpClient({ status: 200, body: { status: 'success' } });
    await new SmsAdapter(config, http, 1000).send({ ...MESSAGE, text: 'x'.repeat(300) });
    const body = http.requests[0].body as { message: string; recipients: string[] };
    expect(body.message).toHaveLength(160);
    expect(body.recipients).toEqual(['233241234567']);
    expect(http.requests[0].headers['api-key']).toBe('key');
  });

  it('fails when the provider answers 200 with a non-success status', async () => {
    const http = new RecordingHttpClient({ status: 200, body: { status: 'error' } });
    await expect(new SmsAdapter(config, http, 1000).send(MESSAGE)).rejects.toThrow(
      'sms provider did not confirm delivery',
    );
  });

  it.each([undefined, 'not json', {}, { status: 'pending' }])(
    'does not count a 2xx with body %j as delivered',
    async (body) => {
      const http = new RecordingHttpClient({ status: 200, body });
      await expect(new SmsAdapter(config, http, 1000).send(MESSAGE)).rejects.toThrow(
        'sms provider did not confirm delivery',
      );
    },
  );

  it('accepts status success in any case and code ok', async () => {
    for (const body of [{ status: 'SUCCESS' }, { code: 'ok' }]) {
      const http = new RecordingHttpClient({ status: 200, body });
      await expect(new SmsAdapter(config, http, 1000).send(MESSAGE)).resolves.toBeUndefined();
    }
  });
});

describe('EmailAdapter', () => {
  it('sends the message text to the recipient email', async () => {
    const sendMail = jest.fn(() => Promise.resolve({}));
    const adapter = new EmailAdapter(
      { host: 'smtp', port: 587, secure: false, from: 'shop@example.com' },
      { sendMail },
    );
    await adapter.send(MESSAGE);
    expect(sendMail).toHaveBeenCalledWith({
      from: 'shop@example.com',
      to: 'ama@example.com',
      subject: 'Your code',
      text: MESSAGE.text,
    });
  });
});

describe('StubAdapter', () => {
  it('stores the message in the outbox and prints one marker line', async () => {
    const write = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const outbox = new StubOutbox();
    await new StubAdapter(outbox).send(MESSAGE);
    expect(outbox.list()).toHaveLength(1);
    expect(outbox.list()[0].params.code).toBe('482913');
    const line = String(write.mock.calls[0][0]);
    expect(line).toContain('[notification-stub] auth.login-code');
    expect(line).not.toContain('+233241234567');
    write.mockRestore();
  });
});

describe('summariseDeliveryError', () => {
  it('never echoes an unexpected error message', () => {
    expect(summariseDeliveryError(new Error('failed for +233241234567'))).toBe(
      'provider request failed (Error)',
    );
  });

  it('names a timeout', () => {
    const timeout = Object.assign(new Error('x'), { name: 'TimeoutError' });
    expect(summariseDeliveryError(timeout)).toBe('provider request timed out');
  });
});
