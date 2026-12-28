# @mohmad-dev/webhook-verify

[![CI](https://img.shields.io/github/actions/workflow/status/mohmad-dev/webhook-verify/ci.yml?branch=main&label=tests&style=flat-square)](https://github.com/mohmad-dev/webhook-verify/actions)
[![License](https://img.shields.io/github/license/mohmad-dev/webhook-verify?style=flat-square)](LICENSE)

Zero-dependency **Web Crypto API** webhook signature verifier for **Stripe**, **GitHub**, **Shopify**, **Slack**, **Lemon Squeezy**, **Twilio**, **Paddle**, **Razorpay**, **Meta**, **Linear**, and custom HMAC webhooks — runs identically on **Node.js 18+**, **Next.js Edge**, **Cloudflare Workers**, and **Deno**.

## Installation

```bash
npm install @mohmad-dev/webhook-verify
```

## Usage (Next.js App Router / Edge)

```ts
import { verifyStripeWebhook, verifyGitHubWebhook } from '@mohmad-dev/webhook-verify';

export async function POST(req: Request) {
  const payload = await req.text();
  const signature = req.headers.get('stripe-signature');

  const valid = await verifyStripeWebhook({
    payload,
    signature,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });

  if (!valid) {
    return new Response('Invalid signature', { status: 401 });
  }

  return Response.json({ received: true });
}
```

### Shopify

```ts
import { verifyShopifyWebhook } from '@mohmad-dev/webhook-verify';

export async function POST(req: Request) {
  const payload = await req.text();
  const signature = req.headers.get('X-Shopify-Hmac-Sha256');

  const valid = await verifyShopifyWebhook({
    payload,
    signature,
    secret: process.env.SHOPIFY_WEBHOOK_SECRET!,
  });

  if (!valid) {
    return new Response('Invalid signature', { status: 400 });
  }

  const event = JSON.parse(payload);
  return Response.json({ received: true, topic: req.headers.get('X-Shopify-Topic'), id: event.id });
}
```

### Lemon Squeezy

```ts
import { verifyLemonSqueezyWebhook } from '@mohmad-dev/webhook-verify';

export async function POST(req: Request) {
  const payload = await req.text();
  const signature = req.headers.get('X-Signature');

  const valid = await verifyLemonSqueezyWebhook({
    payload,
    signature,
    secret: process.env.LEMON_SQUEEZY_WEBHOOK_SECRET!,
  });

  if (!valid) {
    return new Response('Invalid signature', { status: 400 });
  }

  const event = JSON.parse(payload);
  return Response.json({ received: true, event: event.meta?.event_name });
}
```

Runnable examples for **Cloudflare Workers**, **Deno**, and plain **Node.js** (`node:http`) are in [`examples/`](examples/). Whatever the runtime: verify the **raw** request body, never JSON that was parsed and serialized again, and never hard-code the signing secret.

## Supported Verifiers

- `verifyStripeWebhook` (`Stripe-Signature` + replay tolerance)
- `verifyGitHubWebhook` (`X-Hub-Signature-256`)
- `verifyShopifyWebhook` (`X-Shopify-Hmac-Sha256`)
- `verifySlackWebhook` (`X-Slack-Signature` + replay tolerance)
- `verifyLemonSqueezyWebhook` (`X-Signature`)
- `verifyTwilioWebhook` (`X-Twilio-Signature` — base64 HMAC-SHA1 over URL + sorted params)
- `verifyPaddleWebhook` (`Paddle-Signature` + replay tolerance)
- `verifyRazorpayWebhook` (`x-razorpay-signature`)
- `verifyMetaWebhook` (`X-Hub-Signature-256` — Facebook / Instagram / WhatsApp)
- `verifyLinearWebhook` (`linear-signature`)
- `verifyHmacSignature` (custom SHA-256 / SHA-512 hex or base64)

## Scripts

```bash
npm run typecheck
npm test
npm run build
```

## Related packages

- [`@mohmad-dev/shipproof`](https://www.npmjs.com/package/@mohmad-dev/shipproof) — pre-ship release gate: secret/manifest/CI audit with a verifiable proof receipt
- [`@mohmad-dev/egypt-id-js`](https://www.npmjs.com/package/@mohmad-dev/egypt-id-js) — parse & validate 14-digit Egyptian National IDs (الرقم القومي)
- [`@mohmad-dev/rtlguard`](https://www.npmjs.com/package/@mohmad-dev/rtlguard) — RTL / CSS logical-properties / bidi checker for CI (Next.js, React, Laravel)
- [`@mohmad-dev/bidi-guard`](https://www.npmjs.com/package/@mohmad-dev/bidi-guard) — Arabic i18n & bidi QA for CI: locale drift, CLDR plurals, digit mix-ups
- [`@mohmad-dev/arabic-helpers-js`](https://www.npmjs.com/package/@mohmad-dev/arabic-helpers-js) — Arabic text & Egyptian/Saudi data helpers: phones, dates, slugs, EGP money, plurals

## License

MIT © [mohmad-dev](https://github.com/mohmad-dev)
