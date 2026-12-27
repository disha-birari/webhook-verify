import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyRazorpayWebhook } from '../src/index.js';

describe('verifyRazorpayWebhook', () => {
  const payload = '{"event":"payment.captured"}'; const secret = 'rzp_webhook_secret';
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  it('accepts a valid hex HMAC-SHA256 signature', async () => {
    expect(await verifyRazorpayWebhook({ payload, signature: sig, secret })).toBe(true);
    expect(await verifyRazorpayWebhook({ payload: new TextEncoder().encode(payload), signature: sig, secret })).toBe(true);
  });
  it('rejects tampering, wrong secret and garbage', async () => {
    expect(await verifyRazorpayWebhook({ payload: '{}', signature: sig, secret })).toBe(false);
    expect(await verifyRazorpayWebhook({ payload, signature: sig, secret: 'other' })).toBe(false);
    expect(await verifyRazorpayWebhook({ payload, signature: 'zz', secret })).toBe(false);
    expect(await verifyRazorpayWebhook({ payload, signature: undefined, secret })).toBe(false);
  });
});
