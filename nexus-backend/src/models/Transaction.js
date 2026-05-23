const mongoose = require('mongoose');

const STATUSES = ['pending', 'completed', 'failed', 'refunded'];
const KINDS = ['deposit', 'withdraw', 'transfer'];

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    counterparty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    kind: { type: String, enum: KINDS, required: true },
    amountCents: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD', uppercase: true, maxlength: 3 },
    status: { type: String, enum: STATUSES, default: 'pending', index: true },
    description: String,
    stripePaymentIntentId: { type: String, index: true },
    stripeChargeId: String,
    relatedDocument: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
    relatedMeeting: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting' },
    metadata: { type: Map, of: String },
  },
  { timestamps: true }
);

transactionSchema.statics.STATUSES = STATUSES;
transactionSchema.statics.KINDS = KINDS;

module.exports = mongoose.model('Transaction', transactionSchema);
