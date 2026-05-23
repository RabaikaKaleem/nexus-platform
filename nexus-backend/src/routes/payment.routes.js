const router = require('express').Router();
const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/payment.controller');

// Stripe webhook needs the raw body, so mount BEFORE express.json which is
// applied globally in app.js. We accept either path; the README explains how
// to wire it. For dev, set STRIPE_WEBHOOK_SECRET=whsec_xxx and run
//   stripe listen --forward-to localhost:5000/api/payments/webhook
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  c.webhook
);

router.use(requireAuth);

router.post(
  '/intent',
  body('amountCents').isInt({ min: 1 }),
  body('kind').optional().isIn(['deposit', 'withdraw', 'transfer']),
  validate,
  c.createIntent
);

router.post(
  '/confirm',
  body('paymentIntentId').isString().notEmpty(),
  validate,
  c.confirm
);

router.post(
  '/transfer',
  body('toUserId').isMongoId(),
  body('amountCents').isInt({ min: 1 }),
  validate,
  c.transfer
);

router.get('/history', c.history);

module.exports = router;
