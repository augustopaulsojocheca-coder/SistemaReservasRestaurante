const express = require("express");
const router = express.Router();

const mesaController = require("../controllers/mesa.controller");

router.get("/", mesaController.getMesas);
router.put("/:id", mesaController.actualizarEstado);

module.exports = router;