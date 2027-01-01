const router = require('express').Router();
const ctl = require('../controllers/payment');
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
 *     summary: Start paying for an order. The server charges the order's own total.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId]
 *             properties:
 *               orderId: { type: string }
 *     responses:
 *       200: { description: Returns clientSecret, or the order if it is already paid }
 *       404: { description: Order not found }
 *       409: { description: Order is already paid or closed }
 */
router.post('/intent', protect, ctl.intent);

/**
 * @swagger
 * /api/payments/confirm:
 *   post:
 *     tags: [Payments]
 *     summary: Check the payment with Stripe and mark the order paid
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId]
 *             properties:
 *               orderId: { type: string }
 *     responses:
 *       200: { description: Order object }
 *       402: { description: Stripe has not received the full payment }
 */
router.post('/confirm', protect, ctl.confirm);

/**
 * @swagger
 * /api/payments/webhook:
 *   post:
 *     tags: [Payments]
 *     summary: Called by Stripe when a payment succeeds. The signature is checked.
 *     responses:
 *       200: { description: Event received }
 *       400: { description: Stripe did not sign this request }
 */
router.post('/webhook', ctl.webhook);

module.exports = router;
