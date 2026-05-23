const jwt = require('jsonwebtoken');

function signAccess(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

function signRefresh(user) {
  return jwt.sign(
    { sub: user._id.toString(), typ: 'refresh' },
    process.env.REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_EXPIRES_IN || '7d' }
  );
}

function verifyRefresh(token) {
  return jwt.verify(token, process.env.REFRESH_SECRET);
}

module.exports = { signAccess, signRefresh, verifyRefresh };
