import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyTwilioWebhook } from '../src/index.js';

describe('verifyTwilioWebhook', () => {
  const secret = 'twilio_auth_token';
  const url = 'https://example.com/sms/incoming';
  const params = { From: '+201005550199', Body: 'hello', To: '+15551234567' };
  const sign = (data: string) => createHmac('sha1', secret).update(data).digest('base64');

  it('accepts the documented URL + sorted-params signature', async () => {
    const sig = sign(url + 'Bodyhello' + 'From+201005550199' + 'To+15551234567');
    expect(await verifyTwilioWebhook({ url, params, signature: sig, secret })).toBe(true);
    // parameter order in the input object must not matter
    expect(await verifyTwilioWebhook({ url, signature: sig, secret,
      params: { To: params.To, Body: params.Body, From: params.From } })).toBe(true);
  });
  it('rejects tampered params, wrong URL and missing signature', async () => {
    const sig = sign(url + 'Bodyhello');
    expect(await verifyTwilioWebhook({ url, params: { Body: 'bye' }, signature: sig, secret })).toBe(false);
    expect(await verifyTwilioWebhook({ url: url + '?x=1', params: { Body: 'hello' }, signature: sig, secret })).toBe(false);
    expect(await verifyTwilioWebhook({ url, params, signature: null, secret })).toBe(false);
  });
  it('supports GET webhooks (query string in URL, no params)', async () => {
    const getUrl = 'https://example.com/voice?CallSid=CA123';
    expect(await verifyTwilioWebhook({ url: getUrl, signature: sign(getUrl), secret })).toBe(true);
  });
});
