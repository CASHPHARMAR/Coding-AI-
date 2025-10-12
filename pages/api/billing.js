import { createCheckoutSession } from '../../lib/stripe';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { email, priceId } = req.body || {};
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const session = await createCheckoutSession({
      customerEmail: email,
      priceId,
      successUrl: `${appUrl}/dashboard?billing=success`,
      cancelUrl: `${appUrl}/dashboard?billing=cancel`,
    });
    res.status(200).json({ url: session.url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
