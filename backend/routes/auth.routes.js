const express = require("express");
const router = express.Router();

const { login } = require("../controllers/usuario.controller");

// POST /api/auth/login
router.post("/login", login);

module.exports = router;