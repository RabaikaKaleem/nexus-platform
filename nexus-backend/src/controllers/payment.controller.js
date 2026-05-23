const asyncHandler = require('express-async-handler');
const Stripe = require('stripe');
const Transaction = require('../models/Transaction');
const { HttpError } = require('../middleware/errorHandler');

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

/** Create a Stripe PaymentIntent for a deposit. */
exports.createIntent = asyncHandler(async (req, res) => {
  if (!stripe) throw new HttpError(503, 'Stripe is not configured');
  const { amountCents, currency = 'usd', description, kind = 'deposit' } = req.body;
  if (!Transaction.KINDS.includes(kind)) throw new HttpError(400, 'Invalid kind');
  if (!Number.isInteger(amountCents) || amountCents <= 0)
    throw new HttpError(400, 'amountCents must be a positive integer');

  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency,
    description,
    metadata: { userId: String(req.user._id), kind },
  });

  const tx = await Transaction.create({
    user: req.user._id,
    kind,
    amountCents,
    currency: currency.toUpperCase(),
    status: 'pending',
    description,
    stripePaymentIntentId: intent.id,
  });

  res.status(201).json({
    clientSecret: intent.client_secret,
    transaction: tx,
  });
});

/** Confirm a transaction once the client tells us it succeeded.
 *  Production should rely on `/payments/webhook` instead. */
exports.confirm = asyncHandler(async (req, res) => {
  const { paymentIntentId } = req.body;
  const tx = await Transaction.findOne({
    user: req.user._id,
    stripePaymentIntentId: paymentIntentId,
  });
  if (!tx) throw new HttpError(404, 'Transaction not found');

  if (stripe) {
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    tx.status = intent.status === 'succeeded' ? 'completed' : 'failed';
    if (intent.latest_charge) tx.stripeChargeId = intent.latest_charge;
  } else {
    tx.status = 'completed';
  }
  await tx.save();
  res.json({ transaction: tx });
});

/** Internal transfer between two Nexus users (no real money moves). */
exports.transfer = asyncHandler(async (req, res) => {
  const { toUserId, amountCents, description } = req.body;
  if (!Number.isInteger(amountCents) || amountCents <= 0)
    throw new HttpError(400, 'amountCents must be a positive integer');

  const tx = await Transaction.create({
    user: req.user._id,
    counterparty: toUserId,
    kind: 'transfer',
    amountCents,
    status: 'completed',
    description,
  });
  res.status(201).json({ transaction: tx });
});

exports.history = asyncHandler(async (req, res) => {
  const { kind, status, page = 1, limit = 50 } = req.query;
  const filter = {
    $or: [{ user: req.user._id }, { counterparty: req.user._id }],
  };
  if (kind) filter.kind = kind;
  if (status) filter.status = status;
  const txs = await Transaction.find(filter)
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate('counterparty', 'fullName email');
  res.json({ transactions: txs });
});

/** Stripe webhook handler. Mount with raw body parser. */
exports.webhook = async (req, res) => {
  if (!stripe) return res.status(503).end();
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    await Transaction.findOneAndUpdate(
      { stripePaymentIntentId: pi.id },
      { status: 'completed', stripeChargeId: pi.latest_charge }
    );
  } else if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object;
    await Transaction.findOneAndUpdate(
      { stripePaymentIntentId: pi.id },
      { status: 'failed' }
    );
  }
  res.json({ received: true });
};
