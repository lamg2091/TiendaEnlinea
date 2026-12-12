import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import seccionesRoutes from './routes/secciones.routes.js';
import productosRoutes from './routes/productos.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

// Rutas principales
app.use('/api/secciones', seccionesRoutes);
app.use('/api/productos', productosRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mensaje: 'API MainStore funcionando' });
});

// Middleware global de errores
app.use(errorHandler);

export default app;