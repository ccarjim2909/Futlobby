import { Router } from 'express';
import { validateRegister } from '../middlewares/validateRegister.js';
import { validateLogin } from '../middlewares/validateLogin.js';
import { authenticate } from '../middlewares/auth.js';
import { rateLimiter } from '../middlewares/rateLimiter.js';
import { register, login, logout } from '../controllers/auth.controller.js';

const router = Router();
router.post('/register', rateLimiter, validateRegister, register);
router.post('/login', rateLimiter, validateLogin, login);
router.post('/logout', rateLimiter, logout);
router.get('/me', rateLimiter, authenticate, (_req, res) => {
  res.json({ user: _req.user });
});

export default router;
