const asyncHandler = require('express-async-handler');
const Document = require('../models/Document');
const { fileToStorage } = require('../utils/storage');
const { HttpError } = require('../middleware/errorHandler');

exports.upload = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'File is required');
  const storage = fileToStorage(req, req.file);
  const doc = await Document.create({
    name: req.body.name || req.file.originalname,
    description: req.body.description,
    uploadedBy: req.user._id,
    sharedWith: req.body.sharedWith
      ? Array.isArray(req.body.sharedWith)
        ? req.body.sharedWith
        : [req.body.sharedWith]
      : [],
    storage,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    status: req.body.status || 'draft',
  });
  res.status(201).json({ document: doc });
});

exports.list = asyncHandler(async (req, res) => {
  const filter = {
    $or: [{ uploadedBy: req.user._id }, { sharedWith: req.user._id }],
  };
  if (req.query.status) filter.status = req.query.status;
  const docs = await Document.find(filter)
    .sort({ createdAt: -1 })
    .populate('uploadedBy', 'fullName email')
    .populate('signatures.user', 'fullName email');
  res.json({ documents: docs });
});

exports.getOne = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id)
    .populate('uploadedBy', 'fullName email')
    .populate('signatures.user', 'fullName email');
  if (!doc) throw new HttpError(404, 'Document not found');
  const allowed =
    String(doc.uploadedBy._id) === String(req.user._id) ||
    doc.sharedWith.some((u) => String(u) === String(req.user._id));
  if (!allowed) throw new HttpError(403, 'Not authorised');
  res.json({ document: doc });
});

exports.requestSignature = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Document not found');
  if (String(doc.uploadedBy) !== String(req.user._id))
    throw new HttpError(403, 'Only the uploader can request signatures');
  const { signers } = req.body;
  if (!Array.isArray(signers) || signers.length === 0)
    throw new HttpError(400, 'signers[] required');
  doc.sharedWith = Array.from(new Set([...doc.sharedWith.map(String), ...signers]));
  doc.status = 'pending-signature';
  await doc.save();
  res.json({ document: doc });
});

exports.sign = asyncHandler(async (req, res) => {
  const { signatureUrl } = req.body;
  if (!signatureUrl) throw new HttpError(400, 'signatureUrl required');
  const doc = await Document.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Document not found');
  const allowed =
    String(doc.uploadedBy) === String(req.user._id) ||
    doc.sharedWith.some((u) => String(u) === String(req.user._id));
  if (!allowed) throw new HttpError(403, 'Not authorised');

  const already = doc.signatures.find((s) => String(s.user) === String(req.user._id));
  if (already) throw new HttpError(409, 'Already signed');

  doc.signatures.push({
    user: req.user._id,
    signatureUrl,
    ipAddress: req.ip,
  });

  // If every shared-with user has signed, mark signed
  const requiredSigners = new Set(doc.sharedWith.map(String));
  const haveSigned = new Set(doc.signatures.map((s) => String(s.user)));
  const allSigned = [...requiredSigners].every((u) => haveSigned.has(u));
  if (allSigned && doc.status === 'pending-signature') doc.status = 'signed';

  await doc.save();
  res.json({ document: doc });
});

exports.archive = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Document not found');
  if (String(doc.uploadedBy) !== String(req.user._id))
    throw new HttpError(403, 'Only the uploader can archive');
  doc.status = 'archived';
  await doc.save();
  res.json({ document: doc });
});
