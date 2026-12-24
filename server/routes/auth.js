const router = require('express').Router();
const { register, login, logout } = require('../controllers/auth');

/**
 * @swagger
 * tags: [Auth]
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string }
 *               email:    { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *     responses:
 *       201: { description: JWT issued }
 *       400: { description: Invalid details }
 *       409: { description: Email already registered }
 */
router.post('/register', register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in and receive JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: JWT issued }
 *       401: { description: Invalid credentials }
 */
router.post('/login',  login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Client‑side logout helper (no server state)
 *     responses:
 *       200: { description: OK }
 */
router.post('/logout', logout);

module.exports = router;
