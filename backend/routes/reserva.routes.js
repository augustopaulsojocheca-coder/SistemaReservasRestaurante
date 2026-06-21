const express = require("express");
const router = express.Router();

const reservaController = require("../controllers/reserva.controller");

router.get("/", reservaController.getReservas);
router.post("/", reservaController.createReserva);

router.put(
  "/:id/estado",
  reservaController.actualizarEstadoReserva
);

router.put(
  "/confirmar/:id",
  reservaController.confirmarReserva
);

router.put(
  "/cancelar/:id",
  reservaController.cancelarReserva
);

module.exports = router;