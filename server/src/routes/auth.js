import { Router } from 'express';
import { validateRegister } from '../middlewares/validateRegister.js';
import { validateLogin } from '../middlewares/validateLogin.js';
import { authenticate } from '../middlewares/auth.js';
import { register, login, logout } from '../controllers/auth.controller.js';

const router = Router();
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.get('/me', authenticate, (_req, res) => {
  res.json({ user: _req.user });
});

export default router;
