# Fastify

A server that verifies GitHub webhooks (`X-Hub-Signature-256`) with Fastify using a custom content-type parser so the raw body is checked before JSON parsing. The code is in [`server.mjs`](server.mjs). It needs Node.js 18 or newer.

```bash
cd examples/fastify
npm install
GITHUB_WEBHOOK_SECRET=whsec_local_test_only npm start
```

In PowerShell, set the variable first: `$env:GITHUB_WEBHOOK_SECRET = 'whsec_local_test_only'`.

- The webhook route is registered inside an encapsulated plugin with `addContentTypeParser('application/json', { parseAs: 'buffer' }, ...)` so the raw bytes are preserved without affecting other routes. Never verify JSON that was parsed and serialized again.
- The secret comes from the `GITHUB_WEBHOOK_SECRET` environment variable. Never hard-code it. `whsec_local_test_only` is a made-up value for local tests.
- Returns `200` on a valid signature and `400` on an invalid signature.
