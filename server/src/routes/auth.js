import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validateRegister } from '../middlewares/validateRegister.js';
import { validateLogin } from '../middlewares/validateLogin.js';
import { authenticate } from '../middlewares/auth.js';
import { register, login, logout, me } from '../controllers/auth.controller.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 peticiones por IP por ventana
  message: 'Demasiadas peticiones, inténtalo más tarde',
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();
router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.post('/logout', authLimiter, logout);
router.get('/me', authLimiter, authenticate, me);

export default router;
