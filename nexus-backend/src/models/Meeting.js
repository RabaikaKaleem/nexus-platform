const mongoose = require('mongoose');

const MEETING_STATUSES = ['pending', 'accepted', 'rejected', 'cancelled', 'completed'];

const attendeeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    respondedAt: Date,
  },
  { _id: false }
);

const meetingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, maxlength: 4000 },
    startsAt: { type: Date, required: true, index: true },
    endsAt: { type: Date, required: true, index: true },
    timezone: { type: String, default: 'UTC' },
    attendees: [attendeeSchema],
    status: { type: String, enum: MEETING_STATUSES, default: 'pending', index: true },
    roomId: { type: String, required: true, unique: true, index: true },
    location: { type: String, maxlength: 200 }, // optional in-person fallback
    agenda: [{ type: String, maxlength: 500 }],
  },
  { timestamps: true }
);

meetingSchema.statics.STATUSES = MEETING_STATUSES;

// Validate dates
meetingSchema.pre('validate', function (next) {
  if (this.endsAt && this.startsAt && this.endsAt <= this.startsAt) {
    return next(new Error('endsAt must be after startsAt'));
  }
  next();
});

/**
 * Find any overlapping meeting for a given set of user IDs in a time window.
 * Used for conflict detection.
 */
meetingSchema.statics.findConflicts = function findConflicts({ userIds, startsAt, endsAt, ignoreId }) {
  const filter = {
    status: { $in: ['pending', 'accepted'] },
    startsAt: { $lt: endsAt },
    endsAt: { $gt: startsAt },
    $or: [
      { host: { $in: userIds } },
      { 'attendees.user': { $in: userIds } },
    ],
  };
  if (ignoreId) filter._id = { $ne: ignoreId };
  return this.find(filter).select('_id host attendees startsAt endsAt title');
};

module.exports = mongoose.model('Meeting', meetingSchema);
