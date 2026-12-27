# Express

A server that verifies Stripe webhooks with Express using `express.raw()` so the raw body is checked before JSON parsing. The code is in [`server.mjs`](server.mjs). It needs Node.js 18 or newer.

```bash
cd examples/express
npm install
STRIPE_WEBHOOK_SECRET=whsec_local_test_only npm start
```

In PowerShell, set the variable first: `$env:STRIPE_WEBHOOK_SECRET = 'whsec_local_test_only'`.

Then, from the root of the repository in a second terminal:

```bash
node examples/send-test-webhook.mjs http://localhost:3000/webhook
```

- The route mounts `express.raw({ type: 'application/json', limit: '1mb' })` instead of `express.json()`. Never verify JSON that was parsed and serialized again.
- The secret comes from the `STRIPE_WEBHOOK_SECRET` environment variable. Never hard-code it. `whsec_local_test_only` is a made-up value for local tests.
