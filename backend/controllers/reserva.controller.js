const db = require("../config/db");

// ========================
// LISTAR RESERVAS
// ========================
exports.getReservas = async (req, res) => {
  try {

    const [rows] = await db.query(`
      SELECT
        r.id_reserva,
        c.nombre AS cliente,
        m.numero_mesa,
        r.fecha,
        r.hora,
        r.personas,
        r.estado
      FROM reservas r
      INNER JOIN clientes c ON r.id_cliente = c.id_cliente
      INNER JOIN mesas m ON r.id_mesa = m.id_mesa
    `);

    res.json(rows);

  } catch (error) {
    console.log(error);
    res.status(500).json({ mensaje: "Error al obtener reservas" });
  }
};


// ========================
// CREAR RESERVA
// ========================
exports.createReserva = async (req, res) => {
  try {

    const {
      id_cliente,
      id_mesa,
      fecha,
      hora,
      personas,
    } = req.body;

    // VALIDACIÓN BÁSICA
    if (!id_cliente || !id_mesa || !fecha || !hora || !personas) {
      return res.status(400).json({
        mensaje: "Faltan datos obligatorios"
      });
    }

    const cantidadPersonas = Number(personas);

    if (!Number.isInteger(cantidadPersonas) || cantidadPersonas <= 0) {
      return res.status(400).json({
        mensaje: "La cantidad de personas debe ser válida"
      });
    }

    const [mesa] = await db.query(
      "SELECT capacidad FROM mesas WHERE id_mesa = ?",
      [id_mesa]
    );

    if (mesa.length === 0) {
      return res.status(404).json({
        mensaje: "Mesa no encontrada"
      });
    }

    if (cantidadPersonas > mesa[0].capacidad) {
      return res.status(400).json({
        mensaje: "La cantidad de personas excede la capacidad de la mesa"
      });
    }

    // VERIFICAR DISPONIBILIDAD
    const [existe] = await db.query(
      `
      SELECT *
      FROM reservas
      WHERE id_mesa = ?
      AND fecha = ?
      AND hora = ?
      AND estado <> 'CANCELADA'
      `,
      [id_mesa, fecha, hora]
    );

    if (existe.length > 0) {
      return res.status(400).json({
        mensaje: "Mesa no disponible"
      });
    }

    // INSERT RESERVA
    const [result] = await db.query(
      `
      INSERT INTO reservas
      (id_cliente, id_mesa, fecha, hora, personas)
      VALUES (?,?,?,?,?)
      `,
      [id_cliente, id_mesa, fecha, hora, personas]
    );

    // ACTUALIZAR MESA
    await db.query(
      "UPDATE mesas SET estado='RESERVADA' WHERE id_mesa=?",
      [id_mesa]
    );

    res.json({
      mensaje: "Reserva registrada correctamente",
      id: result.insertId
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ mensaje: "Error al crear reserva" });
  }
};


// ========================
// CONFIRMAR RESERVA
// ========================
exports.confirmarReserva = async (req, res) => {
  try {

    const { id } = req.params;

    await db.query(
      "UPDATE reservas SET estado='CONFIRMADA' WHERE id_reserva=?",
      [id]
    );

    res.json({
      mensaje: "Reserva confirmada"
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ mensaje: "Error al confirmar reserva" });
  }
};


// ========================
// CANCELAR RESERVA
// ========================
exports.actualizarEstadoReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosValidos = ["CONFIRMADA", "PENDIENTE", "CANCELADA"];

    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        mensaje: "Estado inválido"
      });
    }

    const [reserva] = await db.query(
      "SELECT id_mesa FROM reservas WHERE id_reserva=?",
      [id]
    );

    if (reserva.length === 0) {
      return res.status(404).json({
        mensaje: "Reserva no encontrada"
      });
    }

    await db.query(
      "UPDATE reservas SET estado=? WHERE id_reserva=?",
      [estado, id]
    );

    if (estado === "CANCELADA") {
      await db.query(
        "UPDATE mesas SET estado='LIBRE' WHERE id_mesa=?",
        [reserva[0].id_mesa]
      );
    }

    res.json({
      mensaje: "Estado actualizado correctamente"
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ mensaje: "Error al actualizar el estado" });
  }
};

exports.cancelarReserva = async (req, res) => {
  try {

    const { id } = req.params;

    const [reserva] = await db.query(
      "SELECT id_mesa FROM reservas WHERE id_reserva=?",
      [id]
    );

    // VALIDACIÓN SEGURA (EVITA CRASH)
    if (reserva.length === 0) {
      return res.status(404).json({
        mensaje: "Reserva no encontrada"
      });
    }

    await db.query(
      "UPDATE reservas SET estado='CANCELADA' WHERE id_reserva=?",
      [id]
    );

    await db.query(
      "UPDATE mesas SET estado='LIBRE' WHERE id_mesa=?",
      [reserva[0].id_mesa]
    );

    res.json({
      mensaje: "Reserva cancelada correctamente"
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ mensaje: "Error al cancelar reserva" });
  }
};