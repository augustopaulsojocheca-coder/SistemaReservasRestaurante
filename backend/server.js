const express = require("express");
const cors = require("cors");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/usuarios", require("./routes/usuario.routes"));
app.use("/api/clientes", require("./routes/cliente.routes"));
app.use("/api/mesas", require("./routes/mesa.routes"));
app.use("/api/reservas", require("./routes/reserva.routes"));

// Ruta prueba
app.get("/", (req, res) => {
  res.send("API OK 🚀");
});

// Puerto
app.listen(3000, () => {
  console.log("Servidor en puerto 3000");
});