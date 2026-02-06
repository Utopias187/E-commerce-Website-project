const stripeKey = process.env.STRIPE_SECRET;
if (!stripeKey) {
  throw new Error('STRIPE_SECRET missing in server/.env');
}

const Stripe = require('stripe');
const stripe = new Stripe(stripeKey);

const router = require('express').Router();
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * tags: [Payments]
 */

/**
 * @swagger
 * /api/payments/intent:
 *   post:
 *     tags: [Payments]
 *     summary: Create Stripe PaymentIntent
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, orderId]
 *             properties:
 *               amount:  { type: number, example: 49.99 }
 *               orderId: { type: string }
 *     responses:
 *       200: { description: Returns clientSecret }
 */
router.post('/intent', protect, async (req, res, next) => {
  try {
    const { amount, orderId } = req.body;
    const pi = await stripe.paymentIntents.create({
      amount:   Math.round(amount * 100),
      currency: 'usd',
      metadata: { orderId }
    });
    res.json({ clientSecret: pi.client_secret });
  } catch (err) { next(err); }
});

module.exports = router;
