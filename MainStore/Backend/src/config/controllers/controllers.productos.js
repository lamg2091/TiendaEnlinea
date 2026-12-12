import { pool } from "../db.js";

export const obtenerProductos = async (req, res, next) => {
  try {
    const {
      seccion_id,
      categorias,
      buscar,
      precio_min,
      precio_max,
      orden = "recientes",
    } = req.query;

    let query = `
      SELECT p.*, s.nombre AS seccion_nombre
      FROM productos p
      LEFT JOIN secciones s ON p.seccion_id = s.id
      WHERE 1=1
    `;

    const params = [];

    if (seccion_id) {
      params.push(Number(seccion_id));
      query += ` AND p.seccion_id = $${params.length}`;
    }

    if (categorias && categorias.trim()) {
      const listaCategorias = categorias
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);

      if (listaCategorias.length > 0) {
        const patrones = listaCategorias.flatMap((categoria) => [
          `%${categoria}%`,
          `%${categoria === "pantalones" ? "pantalone" : categoria}%`,
        ]);
        params.push(patrones);
        query += ` AND (
          LOWER(COALESCE(s.nombre, '')) LIKE ANY($${params.length})
          OR LOWER(p.nombre) LIKE ANY($${params.length})
          OR LOWER(COALESCE(p.descripcion, '')) LIKE ANY($${params.length})
        )`;
      }
    }

    if (buscar && buscar.trim()) {
      params.push(`%${buscar.trim()}%`);
      query += ` AND (p.nombre ILIKE $${params.length} OR p.descripcion ILIKE $${params.length})`;
    }

    if (precio_min !== undefined && precio_min !== "") {
      const precioMin = Number(precio_min);
      if (!Number.isFinite(precioMin) || precioMin < 0) {
        return res.status(400).json({ mensaje: "El precio mínimo no es válido" });
      }
      params.push(precioMin);
      query += ` AND p.precio >= $${params.length}`;
    }

    if (precio_max !== undefined && precio_max !== "") {
      const precioMax = Number(precio_max);
      if (!Number.isFinite(precioMax) || precioMax < 0) {
        return res.status(400).json({ mensaje: "El precio máximo no es válido" });
      }
      params.push(precioMax);
      query += ` AND p.precio <= $${params.length}`;
    }

    if (
      precio_min !== undefined &&
      precio_min !== "" &&
      precio_max !== undefined &&
      precio_max !== "" &&
      Number(precio_min) > Number(precio_max)
    ) {
      return res.status(400).json({
        mensaje: "El precio mínimo no puede ser mayor que el precio máximo",
      });
    }

    const ordenesPermitidos = {
      recientes: "p.id DESC",
      precio_asc: "p.precio ASC",
      precio_desc: "p.precio DESC",
      nombre_asc: "p.nombre ASC",
    };

    query += ` ORDER BY ${ordenesPermitidos[orden] || ordenesPermitidos.recientes}`;

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const crearProducto = async (req, res, next) => {
  try {
    const { nombre, descripcion, precio, imagen, seccion_id, categoria_id } =
      req.body;

    if (!nombre || precio === undefined || !seccion_id) {
      return res.status(400).json({
        mensaje: "Los campos nombre, precio y seccion_id son obligatorios",
      });
    }

    const { rows } = await pool.query(
      `INSERT INTO productos (nombre, descripcion, precio, imagen, seccion_id, categoria_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        nombre.trim(),
        descripcion || "",
        precio,
        imagen || "",
        seccion_id,
        categoria_id || null,
      ]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
};

export const actualizarProducto = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, imagen, seccion_id } = req.body;

    const { rows } = await pool.query(
      `UPDATE productos
       SET nombre = COALESCE($1, nombre),
           descripcion = COALESCE($2, descripcion),
           precio = COALESCE($3, precio),
           imagen = COALESCE($4, imagen),
           seccion_id = COALESCE($5, seccion_id)
       WHERE id = $6
       RETURNING *`,
      [nombre, descripcion, precio, imagen, seccion_id, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

export const eliminarProducto = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query(
      "DELETE FROM productos WHERE id = $1",
      [id]
    );

    if (rowCount === 0) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }

    res.json({ mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    next(error);
  }
};