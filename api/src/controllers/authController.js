const bcrypt = require('bcryptjs');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const issueToken = require('../utils/issueToken');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const register = asyncHandler(async (request, response) => {
  const { name, email, password } = request.body;
  if (typeof name !== 'string' || name.trim().length < 2) {
    throw new HttpError(400, 'Enter your name (at least 2 characters).', 'INVALID_NAME');
  }
  if (typeof email !== 'string' || !emailPattern.test(email.trim())) {
    throw new HttpError(400, 'Enter a valid email address.', 'INVALID_EMAIL');
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'Password must be at least 8 characters and no more than 72 bytes.', 'WEAK_PASSWORD');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    throw new HttpError(409, 'An account with this email already exists.', 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
  response.status(201).json({ data: { user, token: issueToken(user) } });
});

const login = asyncHandler(async (request, response) => {
  const { email, password } = request.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Email and password are required.', 'MISSING_CREDENTIALS');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  response.json({ data: { user, token: issueToken(user) } });
});

const currentUser = asyncHandler(async (request, response) => {
  response.json({ data: { user: request.user } });
});

module.exports = { register, login, currentUser };
