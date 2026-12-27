import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyLinearWebhook } from '../src/index.js';

describe('verifyLinearWebhook', () => {
  const payload = '{"action":"create","type":"Issue"}'; const secret = 'lin_wh_secret';
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  it('accepts a valid linear-signature', async () => {
    expect(await verifyLinearWebhook({ payload, signature: sig, secret })).toBe(true);
  });
  it('rejects tampering and malformed signatures', async () => {
    expect(await verifyLinearWebhook({ payload: '{}', signature: sig, secret })).toBe(false);
    expect(await verifyLinearWebhook({ payload, signature: sig.toUpperCase(), secret })).toBe(true);
    expect(await verifyLinearWebhook({ payload, signature: '', secret })).toBe(false);
  });
});
