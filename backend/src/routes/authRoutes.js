import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login, logout, getMe, updateProfile } from '../controllers/authController.js';
import { protect, loadUser } from '../middleware/auth.js';

const router = Router();

// Slows down brute-force password guessing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', loadUser, getMe);
router.put('/profile', protect, updateProfile);

export default router;
