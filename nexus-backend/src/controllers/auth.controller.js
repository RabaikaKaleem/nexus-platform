const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Otp = require('../models/Otp');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const { sendOtpEmail } = require('../utils/mailer');
const { HttpError } = require('../middleware/errorHandler');

const REFRESH_COOKIE = 'refresh_token';
const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function publicUser(u) {
  return {
    id: u._id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    isVerified: u.isVerified,
    twoFactorEnabled: u.twoFactorEnabled,
  };
}

exports.register = asyncHandler(async (req, res) => {
  const { email, password, fullName, role } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new HttpError(409, 'Email already registered');

  const user = new User({
    email,
    fullName,
    role: role && User.ROLES.includes(role) ? role : 'entrepreneur',
  });
  await user.setPassword(password);
  await user.save();
  await Profile.create({ user: user._id });

  const access = signAccess(user);
  const refresh = signRefresh(user);
  res.cookie(REFRESH_COOKIE, refresh, cookieOpts);
  res.status(201).json({ user: publicUser(user), accessToken: access });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) throw new HttpError(401, 'Invalid credentials');
  const ok = await user.verifyPassword(password);
  if (!ok) throw new HttpError(401, 'Invalid credentials');

  user.lastLoginAt = new Date();
  await user.save();

  // 2FA gate
  if (user.twoFactorEnabled) {
    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = await Otp.hashCode(code);
    const ttlMin = Number(process.env.OTP_TTL_MINUTES) || 10;
    await Otp.create({
      user: user._id,
      purpose: 'login-2fa',
      codeHash,
      expiresAt: new Date(Date.now() + ttlMin * 60 * 1000),
    });
    await sendOtpEmail(user.email, code, 'login-2fa');
    return res.json({ twoFactorRequired: true, userId: user._id });
  }

  const access = signAccess(user);
  const refresh = signRefresh(user);
  res.cookie(REFRESH_COOKIE, refresh, cookieOpts);
  res.json({ user: publicUser(user), accessToken: access });
});

exports.verify2FA = asyncHandler(async (req, res) => {
  const { userId, code } = req.body;
  const otp = await Otp.findOne({
    user: userId,
    purpose: 'login-2fa',
    consumedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });
  if (!otp) throw new HttpError(400, 'No active OTP');

  const ok = await otp.verifyCode(code);
  if (!ok) throw new HttpError(400, 'Invalid code');
  otp.consumedAt = new Date();
  await otp.save();

  const user = await User.findById(userId);
  const access = signAccess(user);
  const refresh = signRefresh(user);
  res.cookie(REFRESH_COOKIE, refresh, cookieOpts);
  res.json({ user: publicUser(user), accessToken: access });
});

exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE] || req.body?.refreshToken;
  if (!token) throw new HttpError(401, 'No refresh token');
  let payload;
  try {
    payload = verifyRefresh(token);
  } catch {
    throw new HttpError(401, 'Invalid refresh token');
  }
  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, 'User no longer exists');
  res.json({ accessToken: signAccess(user) });
});

exports.logout = asyncHandler(async (_req, res) => {
  res.clearCookie(REFRESH_COOKIE, cookieOpts);
  res.json({ ok: true });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ user: publicUser(user) });
});

exports.toggle2FA = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.twoFactorEnabled = !user.twoFactorEnabled;
  await user.save();
  res.json({ twoFactorEnabled: user.twoFactorEnabled });
});
