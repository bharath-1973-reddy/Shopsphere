import jwt from 'jsonwebtoken';

export const COOKIE_NAME = 'ss_token';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// httpOnly: JavaScript in the browser cannot read the cookie (protects against XSS token theft).
// In production the frontend and API live on different domains, so the cookie must be
// SameSite=None + Secure (HTTPS only). Locally, Vite's proxy makes them same-origin, so Lax works.
export const cookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: SEVEN_DAYS,
    path: '/',
  };
};

export const sendAuthResponse = (res, user, status = 200) => {
  res.cookie(COOKIE_NAME, signToken(user._id), cookieOptions());
  res.status(status).json({ user: user.toSafeJSON() });
};
