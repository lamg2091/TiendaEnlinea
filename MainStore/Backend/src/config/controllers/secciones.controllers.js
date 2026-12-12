import { pool } from "../db.js";


export const obtenerSecciones = async (req, res, next) => {
    try{
        const {rows} = await pool.query('SELECT * FROM secciones ORDER BY id ASC');
       res.json(rows);
    }catch(error){
        next(error)
    }
}
export const crearSeccion = async (req, res, next) =>{
    try{
        const {nombre} = req.body;
        if(!nombre || !nombre.trim()){
            return res.status(400).json({mensaje: 'El nombre de la seccion es obligatorio'})
        }

        const {rows} = await pool.query(
            'INSERT INTO secciones (nombre) VALUES ($1) RETURNING *',
            [nombre.trim()]
        )
        res.status(201).json(rows[0])
    }catch(error){
        next(error)
    }
}