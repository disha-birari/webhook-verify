import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyPaddleWebhook } from '../src/index.js';

describe('verifyPaddleWebhook', () => {
  const payload = '{"event_type":"transaction.completed"}';
  const secret = 'pdl_ntfset_test';
  const now = 1_766_580_000;
  const header = (ts: number, body = payload) =>
    `ts=${ts};h1=${createHmac('sha256', secret).update(`${ts}:${body}`).digest('hex')}`;

  it('accepts a fresh, correctly signed header', async () => {
    expect(await verifyPaddleWebhook({ payload, signature: header(now), secret, nowSeconds: now + 60 })).toBe(true);
  });
  it('rejects replays outside tolerance, tampering and malformed headers', async () => {
    expect(await verifyPaddleWebhook({ payload, signature: header(now), secret, nowSeconds: now + 600 })).toBe(false);
    expect(await verifyPaddleWebhook({ payload: '{}', signature: header(now), secret, nowSeconds: now })).toBe(false);
    expect(await verifyPaddleWebhook({ payload, signature: 'h1=abc', secret, nowSeconds: now })).toBe(false);
    expect(await verifyPaddleWebhook({ payload, signature: null, secret })).toBe(false);
  });
  it('toleranceSeconds: 0 disables the freshness check', async () => {
    expect(await verifyPaddleWebhook({ payload, signature: header(now), secret,
      nowSeconds: now + 999_999, toleranceSeconds: 0 })).toBe(true);
  });
});
