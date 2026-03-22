const express = require('express')
const cors = require('cors')
const app = express()
const path = require("path");

const envPath = path.resolve(__dirname, ".env");
require("dotenv").config({ path: envPath })

const { pool } = require('./database/db.js')

const { obtenerJoyas, filtrarJoyas } = require("./database/consultas.js");

const reportarConsulta = require("./database/reportes.js");

const PORT = 3001
app.use(express.json())
app.use(cors())

app.listen(PORT, console.log("funcionando"));

app.get("/joyas", reportarConsulta, async (req, res) => {
  try {
            const { limits = 3, page = 1, order_by = "id_ASC" } = req.query;

            const joyas = await obtenerJoyas({ limits, page, order_by });

            res.json(joyas);
      } catch (error) 
      {
        console.error("Error al obtener las joyas")
        res.status(500).json(
            {
                error: error.code,
                message: error.message
            }
        )
      }
});

app.get("/joyas/filtros", reportarConsulta, async (req, res) => {
  try {
            const filtros = req.query;

            const resultado = await filtrarJoyas(filtros);

            res.json(resultado);
      } catch (error) 
      {
        console.error("Error al filtrar joyas")
        res.status(500).json(
            {
                error: error.code,
                message: error.message
            }
        )
      }
});
