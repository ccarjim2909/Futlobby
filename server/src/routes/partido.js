import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { validatePartido } from '../middlewares/validatePartido.js';
import { crearPartido } from '../controllers/partido.controller.js';

const router = Router();
router.post('/partidos', authenticate, validatePartido, crearPartido);

export default router;
