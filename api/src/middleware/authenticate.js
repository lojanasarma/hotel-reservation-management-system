const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (request, _response, next) => {
  const authorization = request.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Sign in to continue.', 'AUTH_REQUIRED');
  }

  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET);
  } catch (_error) {
    throw new HttpError(401, 'Your session is invalid or expired. Sign in again.', 'INVALID_TOKEN');
  }

  const user = await User.findById(claims.sub);
  if (!user) throw new HttpError(401, 'Account not found.', 'ACCOUNT_NOT_FOUND');

  request.user = user;
  next();
});

function requireRole(...roles) {
  return (request, _response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new HttpError(403, 'You do not have permission to do that.', 'FORBIDDEN'));
    }
    return next();
  };
}

module.exports = { authenticate, requireRole };
