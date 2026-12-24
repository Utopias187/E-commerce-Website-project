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
 *               shipping: { $ref: '#/components/schemas/Shipping' }
 *     responses:
 *       201: { description: Created. Prices and total are worked out by the server. }
 *       400: { description: Invalid items or address, or out of stock }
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
 * /api/orders/admin/all:
 *   get:
 *     tags: [Orders]
 *     summary: List all orders (admin)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Array of orders }
 */
router.get('/admin/all', protect, admin, ctl.listAll);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get one of the logged-in user's orders
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Order object }
 *       404: { description: Not found, or belongs to someone else }
 *   put:
 *     tags: [Orders]
 *     summary: Change the shipping address of an unpaid order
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
 *             required: [shipping]
 *             properties:
 *               shipping: { $ref: '#/components/schemas/Shipping' }
 *     responses:
 *       200: { description: Updated }
 *       409: { description: Already paid }
 */
router.route('/:id')
  .get(protect, ctl.getOne)
  .put(protect, ctl.updateShipping);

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
router.put('/:id/status', protect, admin, ctl.updateStatus);

module.exports = router;
