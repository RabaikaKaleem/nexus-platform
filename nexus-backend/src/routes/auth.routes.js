const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/auth.controller');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many auth attempts, try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 */
router.post(
  '/register',
  authLimiter,
  body('email').isEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be 8+ chars'),
  body('fullName').trim().isLength({ min: 1, max: 120 }),
  body('role').optional().isIn(['investor', 'entrepreneur']),
  validate,
  c.register
);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in (returns 2FA requirement when enabled)
 */
router.post(
  '/login',
  authLimiter,
  body('email').isEmail(),
  body('password').isString().notEmpty(),
  validate,
  c.login
);

/**
 * @openapi
 * /api/auth/2fa/verify:
 *   post:
 *     tags: [Auth]
 *     summary: Verify 2FA code after login
 */
router.post(
  '/2fa/verify',
  authLimiter,
  body('userId').isMongoId(),
  body('code').isLength({ min: 6, max: 6 }),
  validate,
  c.verify2FA
);

router.post('/refresh', c.refresh);
router.post('/logout', c.logout);
router.get('/me', requireAuth, c.me);
router.post('/2fa/toggle', requireAuth, c.toggle2FA);

module.exports = router;
