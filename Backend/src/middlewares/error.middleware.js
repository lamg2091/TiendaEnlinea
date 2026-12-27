export const errorHandler = (err, req, res, next) => {
  console.error(err);

  // Error de llave foránea en PostgreSQL (ej. seccion_id inexistente)
  if (err.code === '23503') {
    return res.status(400).json({
      mensaje: 'La sección seleccionada no existe en la base de datos',
      detalle: err.detail,
    });
  }

  // Error de valor duplicado (UNIQUE)
  if (err.code === '23505') {
    return res.status(409).json({
      mensaje: 'Ya existe un registro con ese valor',
      detalle: err.detail,
    });
  }

  res.status(500).json({
    mensaje: 'Error interno del servidor',
    error: err.message,
  });
};