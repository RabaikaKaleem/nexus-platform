const mongoose = require('mongoose');

const signatureSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    signatureUrl: { type: String, required: true }, // image/png url or data uri
    signedAt: { type: Date, default: Date.now },
    ipAddress: String,
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 256 },
    description: { type: String, maxlength: 2000 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
    storage: {
      driver: { type: String, enum: ['local', 's3'], default: 'local' },
      key: String, // s3 key or local path
      url: String, // signed/public URL
      bucket: String,
    },
    mimeType: String,
    sizeBytes: Number,
    version: { type: Number, default: 1 },
    parentDocument: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
    status: {
      type: String,
      enum: ['draft', 'pending-signature', 'signed', 'archived'],
      default: 'draft',
      index: true,
    },
    signatures: [signatureSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
