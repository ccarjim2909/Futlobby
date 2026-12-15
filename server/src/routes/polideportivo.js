import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middlewares/auth.js';
import { validatePolideportivo } from '../middlewares/validatePolideportivo.js';
import { crearPolideportivo, listarPolideportivos } from '../controllers/polideportivo.controller.js';

const polideportivoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 peticiones por IP por ventana
  message: 'Demasiadas peticiones, inténtalo más tarde',
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();
router.post('/', polideportivoLimiter, authenticate, validatePolideportivo, crearPolideportivo);
router.get('/', polideportivoLimiter, authenticate, listarPolideportivos);

export default router;
