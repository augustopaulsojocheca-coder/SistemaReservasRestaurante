const db = require("../config/db");

// ==========================
// LISTAR CLIENTES
// ==========================
exports.getClientes = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM clientes");
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
};

// ==========================
// REGISTRAR CLIENTE
// ==========================
exports.createCliente = async (req, res) => {
  try {
    const { nombre, telefono, correo } = req.body;

    const nombreTrim = nombre?.trim();
    const telefonoTrim = telefono?.trim();
    const correoTrim = correo?.trim().toLowerCase();

    if (!nombreTrim || !telefonoTrim || !correoTrim) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios"
      });
    }

    const [existing] = await db.query(
      "SELECT id_cliente FROM clientes WHERE correo=? OR telefono=?",
      [correoTrim, telefonoTrim]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        mensaje: "Ya existe un cliente con ese correo o teléfono"
      });
    }

    const [result] = await db.query(
      "INSERT INTO clientes(nombre,telefono,correo) VALUES(?,?,?)",
      [nombreTrim, telefonoTrim, correoTrim]
    );

    res.status(201).json({
      mensaje: "Cliente registrado",
      id: result.insertId,
    });

  } catch (error) {
    res.status(500).json({ mensaje: "Error al registrar el cliente" });
  }
};

// ==========================
// LOGIN CLIENTE (NUEVO)
// ==========================
exports.loginCliente = async (req, res) => {
  try {
    const { correo, telefono } = req.body;

    const [rows] = await db.query(
      "SELECT * FROM clientes WHERE correo=? AND telefono=?",
      [correo, telefono]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        mensaje: "Cliente no encontrado"
      });
    }

    res.json({
      mensaje: "Login cliente correcto",
      cliente: rows[0]
    });

  } catch (error) {
    res.status(500).json(error);
  }
};