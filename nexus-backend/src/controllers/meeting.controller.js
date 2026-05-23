const asyncHandler = require('express-async-handler');
const { v4: uuid } = require('uuid');
const Meeting = require('../models/Meeting');
const { HttpError } = require('../middleware/errorHandler');

exports.create = asyncHandler(async (req, res) => {
  const { title, description, startsAt, endsAt, timezone, attendees, agenda, location } = req.body;
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
    throw new HttpError(400, 'Invalid date');
  if (end <= start) throw new HttpError(400, 'endsAt must be after startsAt');

  const userIds = [req.user._id, ...(attendees || []).map((a) => a.user || a)];
  const conflicts = await Meeting.findConflicts({ userIds, startsAt: start, endsAt: end });
  if (conflicts.length) {
    throw new HttpError(409, 'Time slot conflict', conflicts);
  }

  const meeting = await Meeting.create({
    host: req.user._id,
    title,
    description,
    startsAt: start,
    endsAt: end,
    timezone: timezone || 'UTC',
    attendees: (attendees || []).map((a) => ({ user: a.user || a })),
    agenda,
    location,
    roomId: uuid(),
  });

  res.status(201).json({ meeting });
});

exports.listMine = asyncHandler(async (req, res) => {
  const { from, to, status } = req.query;
  const filter = {
    $or: [{ host: req.user._id }, { 'attendees.user': req.user._id }],
  };
  if (status) filter.status = status;
  if (from || to) {
    filter.startsAt = {};
    if (from) filter.startsAt.$gte = new Date(from);
    if (to) filter.startsAt.$lte = new Date(to);
  }
  const meetings = await Meeting.find(filter)
    .sort({ startsAt: 1 })
    .populate('host', 'fullName email role')
    .populate('attendees.user', 'fullName email role');
  res.json({ meetings });
});

exports.getOne = asyncHandler(async (req, res) => {
  const m = await Meeting.findById(req.params.id)
    .populate('host', 'fullName email role')
    .populate('attendees.user', 'fullName email role');
  if (!m) throw new HttpError(404, 'Meeting not found');
  const isParticipant =
    String(m.host._id) === String(req.user._id) ||
    m.attendees.some((a) => String(a.user._id) === String(req.user._id));
  if (!isParticipant) throw new HttpError(403, 'Not a participant');
  res.json({ meeting: m });
});

exports.respond = asyncHandler(async (req, res) => {
  const { decision } = req.body; // 'accepted' | 'rejected'
  if (!['accepted', 'rejected'].includes(decision))
    throw new HttpError(400, 'Invalid decision');
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw new HttpError(404, 'Meeting not found');

  const att = meeting.attendees.find(
    (a) => String(a.user) === String(req.user._id)
  );
  if (!att) throw new HttpError(403, 'You are not invited to this meeting');
  att.status = decision;
  att.respondedAt = new Date();

  // If everyone accepted, the meeting is accepted
  if (meeting.attendees.every((a) => a.status === 'accepted')) {
    meeting.status = 'accepted';
  } else if (meeting.attendees.some((a) => a.status === 'rejected')) {
    meeting.status = 'rejected';
  }
  await meeting.save();
  res.json({ meeting });
});

exports.cancel = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw new HttpError(404, 'Meeting not found');
  if (String(meeting.host) !== String(req.user._id))
    throw new HttpError(403, 'Only the host can cancel');
  meeting.status = 'cancelled';
  await meeting.save();
  res.json({ meeting });
});
