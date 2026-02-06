const router = require('express').Router();
const { protect, admin } = require('../middleware/auth');
const ctl = require('../controllers/order');

/**
 * @swagger
 * tags: [Orders]
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create an order
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [product, qty]
 *                   properties:
 *                     product: { type: string }
 *                     qty:     { type: integer, minimum: 1 }
 *               shipping:
 *                 type: object
 *     responses:
 *       201: { description: Created }
 *       400: { description: Out of stock }
 *   get:
 *     tags: [Orders]
 *     summary: Get orders belonging to logged‑in user
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Array of orders }
 */
router.post('/', protect, ctl.create)
      .get('/', protect, ctl.mine);

/**
 * @swagger
 * /api/orders/{id}:
 *   put:
 *     tags: [Orders]
 *     summary: User updates their order (address, etc.)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Updated }
 */
router.put('/:id', protect, ctl.update);

/**
 * @swagger
 * /api/orders/admin/all:
 *   get:
 *     tags: [Orders]
 *     summary: List all orders (admin)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Array of orders }
 */
router.get('/admin/all', admin, ctl.listAll);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   put:
 *     tags: [Orders]
 *     summary: Admin updates order status
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [pending, paid, shipped, delivered, cancelled] }
 *     responses:
 *       200: { description: Updated }
 */
router.put('/:id/status', admin, ctl.updateStatus);

module.exports = router;
