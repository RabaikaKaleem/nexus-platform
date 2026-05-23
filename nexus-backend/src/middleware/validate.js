const { validationResult } = require('express-validator');
const { HttpError } = require('./errorHandler');

module.exports = function validate(req, _res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return next(new HttpError(400, 'Validation failed', errors.array()));
};
