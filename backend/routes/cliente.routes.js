const express = require("express");
const router = express.Router();

const clienteController = require("../controllers/cliente.controller");

// CRUD
router.get("/", clienteController.getClientes);
router.post("/", clienteController.createCliente);

// LOGIN CLIENTE
router.post("/login", clienteController.loginCliente);

module.exports = router;