import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { signHmacSignature, verifyHmacSignature } from '../src/index.js';

describe('signHmacSignature', () => {
  const payload = '{"event":"ping"}'; const secret = 'whsec_test';
  it('matches node:crypto for hex and base64, with prefix', async () => {
    expect(await signHmacSignature({ payload, secret }))
      .toBe(createHmac('sha256', secret).update(payload).digest('hex'));
    expect(await signHmacSignature({ payload, secret, encoding: 'base64' }))
      .toBe(createHmac('sha256', secret).update(payload).digest('base64'));
    expect(await signHmacSignature({ payload, secret, prefix: 'sha256=' }))
      .toMatch(/^sha256=[0-9a-f]{64}$/);
  });
  it('round-trips through verifyHmacSignature (incl. SHA-512, byte payload)', async () => {
    const sig = await signHmacSignature({ payload, secret, algorithm: 'SHA-512' });
    expect(await verifyHmacSignature({ payload, signature: sig, secret, algorithm: 'SHA-512' })).toBe(true);
    const bytes = new TextEncoder().encode(payload);
    const sig2 = await signHmacSignature({ payload: bytes, secret });
    expect(await verifyHmacSignature({ payload: bytes, signature: sig2, secret })).toBe(true);
    expect(await verifyHmacSignature({ payload: 'tampered', signature: sig2, secret })).toBe(false);
  });
});
