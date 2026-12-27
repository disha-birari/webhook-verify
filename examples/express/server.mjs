import express from 'express';
import { verifyStripeWebhook } from '@mohmad-dev/webhook-verify';

const secret = process.env.STRIPE_WEBHOOK_SECRET;
if (!secret) {
  console.error('Set STRIPE_WEBHOOK_SECRET first.');
  process.exit(1);
}

const app = express();

// Keep the raw bytes on the webhook route. Using express.json() first would break the signature.
app.post('/webhook', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).send('Expected raw JSON body');
    }

    const valid = await verifyStripeWebhook({
      payload: req.body,
      signature: req.headers['stripe-signature'],
      secret,
    });
    if (!valid) {
      return res.status(400).send('Invalid signature');
    }

    const event = JSON.parse(req.body.toString('utf8'));
    console.log(`Verified event: ${event.type}`);
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error(error);
    return res.status(500).send('Internal error');
  }
});

app.listen(3000, () => console.log('Listening on http://localhost:3000'));
