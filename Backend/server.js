import dotenv from 'dotenv';
import app from './src/app.js';
import { pool } from './src/config/db.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

const iniciarServidor = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('Conexión exitosa a PostgreSQL');

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo conectar a PostgreSQL:', error.message);
    process.exit(1);
  }
};

iniciarServidor();