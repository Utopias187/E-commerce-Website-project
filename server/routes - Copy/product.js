const router = require('express').Router();
const ctl = require('../controllers/product');
const { protect, admin } = require('../middleware/auth');

/**
 * @swagger
 * tags: [Products]
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: List products (public)
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Full‑text search term
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Array of products }
 *   post:
 *     tags: [Products]
 *     summary: Create product (admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201: { description: Created }
 */
router.route('/')
  .get(ctl.list)
  .post(protect, admin, ctl.create);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get product by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Product object }
 *       404: { description: Not Found }
 *   put:
 *     tags: [Products]
 *     summary: Update product (admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Product' }
 *     responses:
 *       200: { description: Updated }
 *   delete:
 *     tags: [Products]
 *     summary: Delete product (admin)
 *     security: [{ bearerAuth: [] }]
 */
router.route('/:id')
  .get(ctl.getOne)
  .put(protect, admin, ctl.update)
  .delete(protect, admin, ctl.remove);

module.exports = router;
