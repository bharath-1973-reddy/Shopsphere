import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { COOKIE_NAME, cookieOptions, sendAuthResponse } from '../utils/token.js';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

// Force every input to a plain string. This blocks NoSQL-injection payloads such as
// { "email": { "$gt": "" } } from ever reaching a MongoDB query.
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const raw = (v) => (typeof v === 'string' ? v : '');

// POST /api/auth/register
export const register = async (req, res) => {
  const name = str(req.body?.name);
  const email = str(req.body?.email).toLowerCase();
  const password = raw(req.body?.password);

  if (name.length < 2 || name.length > 50) throw new ApiError(400, 'Name must be 2-50 characters');
  if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Please enter a valid email');
  if (!PASSWORD_RE.test(password)) {
    throw new ApiError(400, 'Password must be 8+ characters and contain a letter and a number');
  }

  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password });
  sendAuthResponse(res, user, 201);
};

// POST /api/auth/login
export const login = async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = raw(req.body?.password);
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+password');
  // Same message for "no user" and "wrong password" so attackers can't discover emails.
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  sendAuthResponse(res, user);
};

// POST /api/auth/logout
export const logout = (req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ message: 'Logged out successfully' });
};

// GET /api/auth/me  -> { user } or { user: null } for guests
export const getMe = (req, res) => {
  res.json({ user: req.user ? req.user.toSafeJSON() : null });
};

// PUT /api/auth/profile (protected)
export const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, email, phone, currentPassword, newPassword } = req.body || {};

  if (name !== undefined) {
    const v = str(name);
    if (v.length < 2 || v.length > 50) throw new ApiError(400, 'Name must be 2-50 characters');
    user.name = v;
  }
  if (email !== undefined) {
    const v = str(email).toLowerCase();
    if (!EMAIL_RE.test(v)) throw new ApiError(400, 'Please enter a valid email');
    if (v !== user.email && (await User.exists({ email: v }))) {
      throw new ApiError(409, 'That email is already in use');
    }
    user.email = v;
  }
  if (phone !== undefined) {
    const v = str(phone);
    if (v && !/^[+\d][\d\s-]{6,17}$/.test(v)) throw new ApiError(400, 'Please enter a valid phone number');
    user.phone = v;
  }
  if (newPassword) {
    if (!(await user.matchPassword(raw(currentPassword)))) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    if (!PASSWORD_RE.test(raw(newPassword))) {
      throw new ApiError(400, 'New password must be 8+ characters and contain a letter and a number');
    }
    user.password = raw(newPassword);
  }

  await user.save();
  res.json({ user: user.toSafeJSON() });
};
