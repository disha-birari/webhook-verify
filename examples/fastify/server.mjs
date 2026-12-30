import Fastify from 'fastify';
import { verifyGitHubWebhook } from '@mohmad-dev/webhook-verify';

const secret = process.env.GITHUB_WEBHOOK_SECRET;
if (!secret) {
  console.error('Set GITHUB_WEBHOOK_SECRET first.');
  process.exit(1);
}

const fastify = Fastify({ bodyLimit: 1024 * 1024 });

// Register a custom content-type parser in an encapsulated scope so Fastify
// keeps the raw bytes for the webhook route without affecting other routes.
fastify.register(async function webhookPlugin(instance) {
  instance.addContentTypeParser('application/json', { parseAs: 'buffer' }, (_req, body, done) => {
    done(null, body);
  });

  instance.post('/webhook', async (request, reply) => {
    if (!Buffer.isBuffer(request.body)) {
      return reply.code(400).send('Expected raw JSON body');
    }

    const valid = await verifyGitHubWebhook({
      payload: request.body,
      signature: request.headers['x-hub-signature-256'],
      secret,
    });
    if (!valid) {
      return reply.code(400).send('Invalid signature');
    }

    const event = JSON.parse(request.body.toString('utf8'));
    console.log(`Verified GitHub event: ${request.headers['x-github-event'] ?? 'unknown'} (${event.action ?? 'no action'})`);
    return reply.code(200).send({ received: true });
  });
});

await fastify.listen({ port: 3000 });
console.log('Listening on http://localhost:3000');
