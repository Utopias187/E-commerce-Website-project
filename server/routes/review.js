const router = require('express').Router();
const ctl = require('../controllers/review');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * tags: [Reviews]
 */

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Add review (logged‑in user)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product, rating, comment]
 *             properties:
 *               product: { type: string }
 *               rating:  { type: integer, minimum: 1, maximum: 5 }
 *               comment: { type: string }
 *     responses:
 *       201: { description: Created }
 */
router.post('/', protect, ctl.add);

/**
 * @swagger
 * /api/reviews/{productId}:
 *   get:
 *     tags: [Reviews]
 *     summary: List reviews for product
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Array of reviews }
 */
router.get('/:productId', ctl.list);

module.exports = router;
