# Contributing

Thanks for helping improve webhook-verify! Contributions in English or Arabic are welcome.

## Setup

```bash
git clone https://github.com/mohmad-dev/webhook-verify.git
cd webhook-verify
npm install
npm test
npm run typecheck
npm run build
```

Node 18+ is required. The library has zero runtime dependencies and uses Web Crypto only — please keep it that way (no Node-only APIs in `src/`), so it keeps working on Cloudflare Workers, Vercel Edge, and Deno.

## Good first contributions

- Runnable examples for more frameworks (Fastify and Hono are tracked in issues #11 and #6; Express, Cloudflare Workers, Deno, and plain Node examples already live in `examples/`).
- Support for another provider's signature scheme, with tests using that provider's documented test vectors.
- Docs fixes and clearer error messages.

Issues labeled [`good first issue`](https://github.com/mohmad-dev/webhook-verify/labels/good%20first%20issue) are scoped and include acceptance criteria — comment to claim one before starting.

## Pull requests

- Add or update tests for any behavior change; signature verification is security-sensitive, so timing-safe comparison and exact signed-payload handling must stay intact.
- Never paste real webhook secrets, signing keys, or production payloads into issues, tests, or PRs — use clearly fake values.
- Keep the PR focused on one change and explain what you verified.
