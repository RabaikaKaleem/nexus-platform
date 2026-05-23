const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError } = require('./errorHandler');

async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token =
      (header.startsWith('Bearer ') ? header.slice(7) : null) ||
      req.cookies?.access_token;
    if (!token) throw new HttpError(401, 'Authentication required');

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id email role isVerified');
    if (!user) throw new HttpError(401, 'User no longer exists');

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')
      return next(new HttpError(401, 'Token expired'));
    if (err.name === 'JsonWebTokenError')
      return next(new HttpError(401, 'Invalid token'));
    next(err);
  }
}

function requireRole(...allowed) {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'Authentication required'));
    if (!allowed.includes(req.user.role))
      return next(new HttpError(403, `Role ${req.user.role} not permitted`));
    next();
  };
}

module.exports = { requireAuth, requireRole };
