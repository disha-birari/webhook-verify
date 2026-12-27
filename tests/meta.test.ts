import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyMetaWebhook } from '../src/index.js';

describe('verifyMetaWebhook', () => {
  const payload = '{"object":"whatsapp_business_account","entry":[]}';
  const secret = 'meta_app_secret';
  const sig = `sha256=${createHmac('sha256', secret).update(payload).digest('hex')}`;
  it('accepts X-Hub-Signature-256 values', async () => {
    expect(await verifyMetaWebhook({ payload, signature: sig, secret })).toBe(true);
  });
  it('requires the sha256= prefix and rejects tampering', async () => {
    expect(await verifyMetaWebhook({ payload, signature: sig.slice(7), secret })).toBe(false);
    expect(await verifyMetaWebhook({ payload: '{}', signature: sig, secret })).toBe(false);
    expect(await verifyMetaWebhook({ payload, signature: 'sha1=' + sig.slice(7), secret })).toBe(false);
  });
});
