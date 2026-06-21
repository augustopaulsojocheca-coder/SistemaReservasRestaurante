import { useEffect, useState } from "react";
import api from "../api/axios";
import { updateReservaEstado, createReserva } from "../api/reserva.api";
import { getClientes, createCliente } from "../api/cliente.api";
import { getMesas } from "../api/mesa.api";

const estadoInicial = {
  id_mesa: "",
  fecha: "",
  hora: "",
  personas: "",
};

const clienteInicial = {
  nombre: "",
  telefono: "",
  correo: "",
};

export default function Reservas() {
  const [reservas, setReservas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [form, setForm] = useState(estadoInicial);
  const [clienteSeleccionado, setClienteSeleccionado] = useState("");
  const [usarNuevoCliente, setUsarNuevoCliente] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState(clienteInicial);

  const cargar = async () => {
    try {
      setLoading(true);
      const [resReservas, resMesas, resClientes] = await Promise.all([
        api.get("/reservas"),
        getMesas(),
        getClientes(),
      ]);
      setReservas(resReservas.data || []);
      setMesas(resMesas.data || []);
      setClientes(resClientes.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await updateReservaEstado(id, nuevoEstado);
      cargar();
    } catch (error) {
      console.log(error);
      alert("No se pudo actualizar el estado.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMessage("");
    setSuccessMessage("");
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleClienteNuevoChange = (e) => {
    const { name, value } = e.target;
    setNuevoCliente((prev) => ({ ...prev, [name]: value }));
  };

  const crearReservaManual = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!form.id_mesa || !form.fecha || !form.hora || !form.personas) {
      setErrorMessage("Completa todos los datos de la reserva.");
      return;
    }

    if (!clienteSeleccionado && !usarNuevoCliente) {
      setErrorMessage("Selecciona un cliente registrado o registra uno nuevo.");
      return;
    }

    try {
      let idCliente = clienteSeleccionado;

      if (usarNuevoCliente) {
        if (!nuevoCliente.nombre || !nuevoCliente.telefono || !nuevoCliente.correo) {
          setErrorMessage("Completa nombre, teléfono y correo del cliente.");
          return;
        }

        const resCliente = await createCliente(nuevoCliente);
        idCliente = resCliente.data.id;
      }

      await createReserva({
        id_cliente: idCliente,
        id_mesa: form.id_mesa,
        fecha: form.fecha,
        hora: form.hora,
        personas: form.personas,
      });

      setForm(estadoInicial);
      setNuevoCliente(clienteInicial);
      setClienteSeleccionado("");
      setUsarNuevoCliente(false);
      setSuccessMessage("Reserva creada correctamente");
      cargar();
    } catch (error) {
      console.log(error);
      setErrorMessage(
        error.response?.data?.mensaje || "No se pudo crear la reserva."
      );
    }
  };

  // ✅ FORMATO DE FECHA: "20 de junio de 2026"
  const formatearFecha = (fecha) => {
    if (!fecha) return "—";

    const f = new Date(fecha);

    const texto = f.toLocaleDateString("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    return texto.charAt(0).toUpperCase() + texto.slice(1);
  };

  const reservasConfirmadas = reservas.filter((r) => r.estado === "CONFIRMADA").length;
  const reservasPendientes = reservas.filter((r) => r.estado === "PENDIENTE").length;
  const reservasCanceladas = reservas.filter((r) => r.estado === "CANCELADA").length;

  const getEstadoSelectClass = (estado) => {
    switch (estado) {
      case "CONFIRMADA":
        return "estado-select confirmada";
      case "PENDIENTE":
        return "estado-select pendiente";
      case "CANCELADA":
        return "estado-select cancelada";
      default:
        return "estado-select";
    }
  };

  return (
    <div className="reservas-page">

      <div className="reservas-header">
        <div>
          <p className="reservas-eyebrow">Administración</p>
          <h2>Reservas</h2>
        </div>
        <span className="reservas-count">{reservas.length} reservas</span>
      </div>

      <div className="reservas-summary">
        <div className="reservas-summary-card">
          <span>Total</span>
          <strong>{reservas.length}</strong>
        </div>
        <div className="reservas-summary-card active">
          <span>Confirmadas</span>
          <strong>{reservasConfirmadas}</strong>
        </div>
        <div className="reservas-summary-card pending">
          <span>Pendientes</span>
          <strong>{reservasPendientes}</strong>
        </div>
        <div className="reservas-summary-card canceled">
          <span>Canceladas</span>
          <strong>{reservasCanceladas}</strong>
        </div>
      </div>

      <div className="reservas-form-card">
        <h3>Crear reserva</h3>

        {errorMessage && <p className="form-error">{errorMessage}</p>}
        {successMessage && <p className="form-success">{successMessage}</p>}

        <form onSubmit={crearReservaManual} className="reserva-form-grid">

          <div className="form-field">
            <label>Cliente</label>
            <select
              value={usarNuevoCliente ? "nuevo" : clienteSeleccionado}
              onChange={(e) => {
                const value = e.target.value;
                setUsarNuevoCliente(value === "nuevo");
                setClienteSeleccionado(value === "nuevo" ? "" : value);
              }}
            >
              <option value="">Selecciona cliente</option>
              {clientes.map((c) => (
                <option key={c.id_cliente} value={c.id_cliente}>
                  {c.nombre}
                </option>
              ))}
              <option value="nuevo">Registrar nuevo cliente</option>
            </select>
          </div>

          {usarNuevoCliente && (
            <>
              <div className="form-field">
                <label>Nombre</label>
                <input name="nombre" value={nuevoCliente.nombre} onChange={handleClienteNuevoChange} />
              </div>
              <div className="form-field">
                <label>Teléfono</label>
                <input name="telefono" value={nuevoCliente.telefono} onChange={handleClienteNuevoChange} />
              </div>
              <div className="form-field">
                <label>Correo</label>
                <input name="correo" value={nuevoCliente.correo} onChange={handleClienteNuevoChange} />
              </div>
              <div className="form-field form-field-empty" aria-hidden="true"></div>
            </>
          )}

          <div className="form-field">
            <label>Mesa</label>
            <select name="id_mesa" value={form.id_mesa} onChange={handleChange}>
              <option value="">Selecciona una mesa</option>
              {mesas.map((m) => (
                <option key={m.id_mesa} value={m.id_mesa}>
                  Mesa {m.numero_mesa} ({m.capacidad} personas)
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Fecha</label>
            <input type="date" name="fecha" value={form.fecha} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Hora</label>
            <input type="time" name="hora" value={form.hora} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Personas</label>
            <input type="number" name="personas" min="1" value={form.personas} onChange={handleChange} />
          </div>

          <button type="submit" className="reserva-submit-btn">
            Reservar
          </button>
        </form>
      </div>

      <div className="reservas-table-card">
        <div className="reservas-table-header">
          <h3>Listado de reservas</h3>
        </div>

        {loading ? (
          <div className="reservas-empty">Cargando reservas...</div>
        ) : reservas.length === 0 ? (
          <div className="reservas-empty">No hay reservas registradas.</div>
        ) : (
          <div className="reservas-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Mesa</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Personas</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {reservas.map((r) => (
                  <tr key={r.id_reserva}>
                    <td>{r.cliente}</td>
                    <td>{r.numero_mesa}</td>

                    {/* ✅ FECHA FORMATEADA */}
                    <td>{formatearFecha(r.fecha)}</td>

                    <td>{r.hora}</td>
                    <td>{r.personas || "—"}</td>

                    <td>
                      <select
                        className={getEstadoSelectClass(r.estado)}
                        value={r.estado || "PENDIENTE"}
                        onChange={(e) => cambiarEstado(r.id_reserva, e.target.value)}
                      >
                        <option value="PENDIENTE">Pendiente</option>
                        <option value="CONFIRMADA">Confirmada</option>
                        <option value="CANCELADA">Cancelada</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>
    </div>
  );
}