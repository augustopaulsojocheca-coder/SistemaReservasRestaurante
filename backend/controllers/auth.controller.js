const db = require("../config/db");

exports.login = (req, res) => {
  const { usuario, clave } = req.body;

  if (!usuario || !clave) {
    return res.status(400).json({ msg: "Usuario y clave son requeridos" });
  }

  const sql = "SELECT * FROM usuarios WHERE usuario = ? AND clave = ?";

  db.query(sql, [usuario, clave], (err, results) => {
    if (err) {
      console.error("❌ Error en base de datos:", err);
      return res.status(500).json({ msg: "Error interno del servidor" });
    }

    if (results.length === 0) {
      return res.status(401).json({ msg: "Usuario o clave incorrectos" });
    }

    const user = results[0];

    res.json({
      id: user.id_usuario,
      nombre: user.nombre,
      usuario: user.usuario,
      rol: user.rol
    });
  });
};