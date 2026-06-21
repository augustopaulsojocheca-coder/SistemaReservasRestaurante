const db = require("../config/db");

// LISTAR
exports.getUsuarios = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM usuarios");
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { usuario, clave } = req.body;

    if (!usuario || !clave) {
      return res.status(400).json({ mensaje: "Usuario y clave requeridos" });
    }

    const [rows] = await db.query(
      "SELECT id_usuario, nombre, usuario, rol FROM usuarios WHERE usuario=? AND clave=?",
      [usuario, clave]
    );

    if (rows.length === 0) {
      return res.status(401).json({ mensaje: "Credenciales incorrectas" });
    }

    res.json({
      mensaje: "Login correcto",
      user: rows[0]
    });

  } catch (error) {
    console.error("❌ Error en login:", error.message);
    res.status(500).json({ mensaje: "Error interno del servidor. Verifica que la base de datos esté conectada." });
  }
};

// CREAR USUARIO
exports.createUsuario = async (req, res) => {
  try {
    const { nombre, usuario, clave, rol } = req.body;

    const [result] = await db.query(
      "INSERT INTO usuarios(nombre,usuario,clave,rol) VALUES(?,?,?,?)",
      [nombre, usuario, clave, rol]
    );

    res.json({
      id: result.insertId,
      mensaje: "Usuario creado"
    });

  } catch (error) {
    res.status(500).json(error);
  }
};

// ACTUALIZAR USUARIO
exports.updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, usuario, clave, rol } = req.body;

    const [result] = await db.query(
      "UPDATE usuarios SET nombre = ?, usuario = ?, clave = ?, rol = ? WHERE id_usuario = ?",
      [nombre, usuario, clave, rol, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    res.json({
      mensaje: "Usuario actualizado"
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

// ELIMINAR USUARIO
exports.deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM usuarios WHERE id_usuario = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    res.json({
      mensaje: "Usuario eliminado"
    });
  } catch (error) {
    res.status(500).json(error);
  }
};