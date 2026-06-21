const db = require("../config/db");

// Listar mesas
exports.getMesas = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM mesas");
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
};

// Cambiar estado mesa
exports.actualizarEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    await db.query(
      "UPDATE mesas SET estado=? WHERE id_mesa=?",
      [estado, id]
    );

    res.json({
      mensaje: "Estado actualizado",
    });
  } catch (error) {
    res.status(500).json(error);
  }
};