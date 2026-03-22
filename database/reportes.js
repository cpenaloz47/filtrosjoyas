const path = require("path");

const envPath = path.resolve(__dirname, ".env");
require("dotenv").config({ path: envPath })

const pool  = require('./db.js')

const reportarConsulta = async (req, res, next) => {
  try {
    const metodo = req.method;
    const ruta = req.originalUrl;

    await pool.query(
      "INSERT INTO reportes (metodo, ruta) VALUES ($1, $2)",
      [metodo, ruta]
    );

    next();
  } catch (error) {
    console.error("Error al registrar reporte:", error.message);
    next();
  }
};

module.exports = reportarConsulta;