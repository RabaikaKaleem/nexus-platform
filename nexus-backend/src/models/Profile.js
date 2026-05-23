const mongoose = require('mongoose');

const startupItemSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    industry: String,
    fundingStage: {
      type: String,
      enum: ['idea', 'pre-seed', 'seed', 'series-a', 'series-b', 'later', 'exited'],
    },
    website: String,
    foundedAt: Date,
  },
  { _id: false }
);

const investmentItemSchema = new mongoose.Schema(
  {
    company: String,
    amountUsd: Number,
    stage: String,
    investedAt: Date,
    notes: String,
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String, maxlength: 2000 },
    headline: { type: String, maxlength: 200 },
    location: { type: String, maxlength: 200 },
    avatarUrl: String,
    linkedinUrl: String,
    twitterUrl: String,
    websiteUrl: String,
    industries: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    startups: [startupItemSchema],
    investments: [investmentItemSchema],
    preferences: {
      ticketSizeMinUsd: Number,
      ticketSizeMaxUsd: Number,
      preferredStages: [String],
      preferredIndustries: [String],
      remoteOnly: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
