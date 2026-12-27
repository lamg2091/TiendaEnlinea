import { Router } from 'express';
import {
  obtenerProductos,
  crearProducto,
  obtenerTallas,
  actualizarProducto,
  eliminarProducto,
} from '../config/controllers/controllers.productos.js';

const router = Router();

router.get('/', obtenerProductos);
router.get("/tallas", obtenerTallas);
router.post('/', crearProducto);
router.put('/:id', actualizarProducto);
router.delete('/:id', eliminarProducto);

export default router;