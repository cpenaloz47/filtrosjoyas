
const path = require("path");

const envPath = path.resolve(__dirname, ".env");
require("dotenv").config({ path: envPath })

const pool  = require('./db.js')

// 🔹 GET /joyas
const obtenerJoyas = async ({ limits, page, order_by }) => {
  const [campo, direccion] = order_by.split("_");

  const camposPermitidos = ["id", "nombre", "categoria", "metal", "precio", "stock"];
  const direccionesPermitidas = ["ASC", "DESC"];

  const campoValido = camposPermitidos.includes(campo) ? campo : "id";
  const direccionValida = direccionesPermitidas.includes(direccion?.toUpperCase())
    ? direccion.toUpperCase()
    : "ASC";

  const limit = Number(limits);
  const pagina = Number(page);
  const offset = (pagina - 1) * limit;

  const consulta = `
    SELECT * FROM inventario
    ORDER BY ${campoValido} ${direccionValida}
    LIMIT $1 OFFSET $2
  `;

  const { rows: joyas } = await pool.query(consulta, [limit, offset]);
  const { rows: inventarioCompleto } = await pool.query("SELECT * FROM inventario");

  const stockTotal = inventarioCompleto.reduce((acc, j) => acc + j.stock, 0);

  const results = joyas.map((joya) => ({
    name: joya.nombre,
    href: `/joyas/${joya.id}`,
  }));

  return {
    totalJoyas: inventarioCompleto.length,
    stockTotal,
    results,
  };
};

// 🔹 GET /joyas/filtros
const filtrarJoyas = async ({ precio_min, precio_max, categoria, metal }) => {
  let filtros = [];
  let values = [];

  if (precio_min) {
    values.push(precio_min);
    filtros.push(`precio >= $${values.length}`);
  }

  if (precio_max) {
    values.push(precio_max);
    filtros.push(`precio <= $${values.length}`);
  }

  if (categoria) {
    values.push(categoria);
    filtros.push(`categoria = $${values.length}`);
  }

  if (metal) {
    values.push(metal);
    filtros.push(`metal = $${values.length}`);
  }

  let consulta = "SELECT * FROM inventario";

  if (filtros.length > 0) {
    consulta += " WHERE " + filtros.join(" AND ");
  }

  const { rows } = await pool.query(consulta, values);

  return rows;
};

// 🔥 exportas ambas
module.exports = {
  obtenerJoyas,
  filtrarJoyas
};