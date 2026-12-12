import { Router } from 'express';
import { obtenerSecciones, crearSeccion } from '../config/controllers/secciones.controllers.js';

const router = Router();

router.get('/', obtenerSecciones);
router.post('/', crearSeccion);

export default router;