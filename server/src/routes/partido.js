import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middlewares/auth.js';
import { validatePartido } from '../middlewares/validatePartido.js';
import {
  crearPartido,
  obtenerPartido,
  listarPartidos,
  listarPartidosPublicos,
} from '../controllers/partido.controller.js';

const partidoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 peticiones por IP por ventana
  message: 'Demasiadas peticiones, inténtalo más tarde',
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();
router.get('/partidos', partidoLimiter, authenticate, listarPartidos);
router.post('/partidos', partidoLimiter, authenticate, validatePartido, crearPartido);
router.get('/partidos/publicos', partidoLimiter, authenticate, listarPartidosPublicos);
router.get('/partidos/:id', partidoLimiter, authenticate, obtenerPartido);

export default router;