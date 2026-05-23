const asyncHandler = require('express-async-handler');
const Profile = require('../models/Profile');
const { HttpError } = require('../middleware/errorHandler');

const ALLOWED_FIELDS = [
  'bio',
  'headline',
  'location',
  'avatarUrl',
  'linkedinUrl',
  'twitterUrl',
  'websiteUrl',
  'industries',
  'skills',
  'startups',
  'investments',
  'preferences',
];

exports.getMyProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id }).populate('user', 'email fullName role');
  if (!profile) throw new HttpError(404, 'Profile not found');
  res.json({ profile });
});

exports.updateMyProfile = asyncHandler(async (req, res) => {
  const updates = {};
  for (const k of ALLOWED_FIELDS) {
    if (k in req.body) updates[k] = req.body[k];
  }
  const profile = await Profile.findOneAndUpdate(
    { user: req.user._id },
    { $set: updates },
    { new: true, upsert: true }
  );
  res.json({ profile });
});

exports.getByUser = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.params.userId }).populate(
    'user',
    'email fullName role'
  );
  if (!profile) throw new HttpError(404, 'Profile not found');
  res.json({ profile });
});

exports.search = asyncHandler(async (req, res) => {
  const { role, industry, q, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (industry) filter.industries = industry;
  if (q) filter.$or = [{ headline: new RegExp(q, 'i') }, { bio: new RegExp(q, 'i') }];

  const aggregate = [
    { $match: filter },
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    ...(role ? [{ $match: { 'user.role': role } }] : []),
    { $skip: (Number(page) - 1) * Number(limit) },
    { $limit: Number(limit) },
    {
      $project: {
        bio: 1,
        headline: 1,
        location: 1,
        avatarUrl: 1,
        industries: 1,
        skills: 1,
        'user._id': 1,
        'user.fullName': 1,
        'user.role': 1,
        'user.email': 1,
      },
    },
  ];

  const profiles = await Profile.aggregate(aggregate);
  res.json({ profiles, page: Number(page), limit: Number(limit) });
});
