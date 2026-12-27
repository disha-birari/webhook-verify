import { computeHmacBytes, hexToBytes, timingSafeEqualBytes, verifyHmacSignature } from './crypto.js';

export interface BasicWebhookOptions {
  payload: string | Uint8Array;
  signature: string | null | undefined;
  secret: string;
}

export interface StripeWebhookOptions extends BasicWebhookOptions {
  toleranceSeconds?: number;
  nowSeconds?: number;
}

export interface SlackWebhookOptions extends BasicWebhookOptions {
  timestamp: string | null | undefined;
  toleranceSeconds?: number;
  nowSeconds?: number;
}

export async function verifyGitHubWebhook(options: BasicWebhookOptions): Promise<boolean> {
  return verifyHmacSignature({
    payload: options.payload,
    signature: options.signature,
    secret: options.secret,
    algorithm: 'SHA-256',
    encoding: 'hex',
    prefix: 'sha256=',
  });
}

export async function verifyShopifyWebhook(options: BasicWebhookOptions): Promise<boolean> {
  return verifyHmacSignature({
    payload: options.payload,
    signature: options.signature,
    secret: options.secret,
    algorithm: 'SHA-256',
    encoding: 'base64',
  });
}

export async function verifyLemonSqueezyWebhook(options: BasicWebhookOptions): Promise<boolean> {
  return verifyHmacSignature({
    payload: options.payload,
    signature: options.signature,
    secret: options.secret,
    algorithm: 'SHA-256',
    encoding: 'hex',
  });
}

export async function verifyStripeWebhook(options: StripeWebhookOptions): Promise<boolean> {
  const {
    payload,
    signature,
    secret,
    toleranceSeconds = 300,
    nowSeconds = Math.floor(Date.now() / 1000),
  } = options;

  if (!signature || typeof signature !== 'string') {
    return false;
  }

  let timestamp: number | null = null;
  const v1Signatures: string[] = [];

  for (const part of signature.split(',')) {
    const [rawKey, rawVal] = part.split('=');
    const key = rawKey?.trim();
    const val = rawVal?.trim();
    if (!key || !val) {
      continue;
    }
    if (key === 't') {
      const parsed = Number.parseInt(val, 10);
      if (!Number.isNaN(parsed)) {
        timestamp = parsed;
      }
    } else if (key === 'v1') {
      v1Signatures.push(val);
    }
  }

  if (timestamp === null || v1Signatures.length === 0) {
    return false;
  }

  if (toleranceSeconds > 0 && Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return false;
  }

  const rawText = typeof payload === 'string' ? payload : new TextDecoder().decode(payload);
  const signedPayload = `${timestamp}.${rawText}`;
  const expectedBytes = await computeHmacBytes(secret, signedPayload, 'SHA-256');

  for (const v1 of v1Signatures) {
    const providedBytes = hexToBytes(v1);
    if (providedBytes !== null && timingSafeEqualBytes(expectedBytes, providedBytes)) {
      return true;
    }
  }

  return false;
}

export async function verifySlackWebhook(options: SlackWebhookOptions): Promise<boolean> {
  const {
    payload,
    signature,
    timestamp,
    secret,
    toleranceSeconds = 300,
    nowSeconds = Math.floor(Date.now() / 1000),
  } = options;

  if (!timestamp || !signature) {
    return false;
  }

  const tsNum = Number.parseInt(timestamp, 10);
  if (Number.isNaN(tsNum)) {
    return false;
  }

  if (toleranceSeconds > 0 && Math.abs(nowSeconds - tsNum) > toleranceSeconds) {
    return false;
  }

  const rawText = typeof payload === 'string' ? payload : new TextDecoder().decode(payload);
  const baseString = `v0:${tsNum}:${rawText}`;

  return verifyHmacSignature({
    payload: baseString,
    signature,
    secret,
    algorithm: 'SHA-256',
    encoding: 'hex',
    prefix: 'v0=',
  });
}

export interface TwilioWebhookOptions {
  /** Full webhook URL exactly as Twilio requested it (including query string). */
  url: string;
  /** Form parameters of the request body. */
  params?: Record<string, string> | Array<[string, string]>;
  signature: string | null | undefined;
  /** Twilio auth token. */
  secret: string;
}

/**
 * Verify a Twilio `X-Twilio-Signature`: base64 HMAC-SHA1 over the URL
 * followed by each POST parameter name+value in alphabetical order.
 * For GET webhooks pass no params (the query string is part of `url`).
 */
export async function verifyTwilioWebhook(options: TwilioWebhookOptions): Promise<boolean> {
  const { url, params = {}, signature, secret } = options;
  if (!signature || typeof signature !== 'string' || !url) return false;
  const pairs: Array<[string, string]> = Array.isArray(params)
    ? [...params] : Object.entries(params);
  pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const data = url + pairs.map(([k, v]) => `${k}${v}`).join('');
  return verifyHmacSignature({
    payload: data, signature, secret, algorithm: 'SHA-1', encoding: 'base64',
  });
}

export interface PaddleWebhookOptions extends BasicWebhookOptions {
  toleranceSeconds?: number;
  nowSeconds?: number;
}

/**
 * Verify a Paddle Billing `Paddle-Signature` header (`ts=<unix>;h1=<hex>`):
 * HMAC-SHA256 over `<ts>:<raw payload>`. Timestamps outside the tolerance
 * window (default 300s, 0 disables) are rejected to stop replays.
 */
export async function verifyPaddleWebhook(options: PaddleWebhookOptions): Promise<boolean> {
  const { payload, signature, secret, toleranceSeconds = 300,
    nowSeconds = Math.floor(Date.now() / 1000) } = options;
  if (!signature || typeof signature !== 'string') return false;
  let ts: string | null = null; let h1: string | null = null;
  for (const part of signature.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim(); const val = part.slice(eq + 1).trim();
    if (key === 'ts') ts = val; else if (key === 'h1') h1 = val;
  }
  if (!ts || !h1) return false;
  const tsNum = Number.parseInt(ts, 10);
  if (Number.isNaN(tsNum)) return false;
  if (toleranceSeconds > 0 && Math.abs(nowSeconds - tsNum) > toleranceSeconds) return false;
  const rawText = typeof payload === 'string' ? payload : new TextDecoder().decode(payload);
  return verifyHmacSignature({
    payload: `${ts}:${rawText}`, signature: h1, secret,
    algorithm: 'SHA-256', encoding: 'hex',
  });
}

/**
 * Verify a Razorpay `x-razorpay-signature`: hex HMAC-SHA256 of the raw
 * request body using the webhook secret from the Razorpay dashboard.
 */
export async function verifyRazorpayWebhook(options: BasicWebhookOptions): Promise<boolean> {
  return verifyHmacSignature({
    payload: options.payload, signature: options.signature, secret: options.secret,
    algorithm: 'SHA-256', encoding: 'hex',
  });
}

/**
 * Verify a Meta (Facebook / Instagram / WhatsApp Cloud API)
 * `X-Hub-Signature-256` header: `sha256=<hex HMAC-SHA256 of raw body>`
 * keyed with the app secret.
 */
export async function verifyMetaWebhook(options: BasicWebhookOptions): Promise<boolean> {
  return verifyHmacSignature({
    payload: options.payload, signature: options.signature, secret: options.secret,
    algorithm: 'SHA-256', encoding: 'hex', prefix: 'sha256=',
  });
}

/**
 * Verify a Linear `linear-signature` header: hex HMAC-SHA256 of the raw
 * request body using the webhook signing secret.
 */
export async function verifyLinearWebhook(options: BasicWebhookOptions): Promise<boolean> {
  return verifyHmacSignature({
    payload: options.payload, signature: options.signature, secret: options.secret,
    algorithm: 'SHA-256', encoding: 'hex',
  });
}
