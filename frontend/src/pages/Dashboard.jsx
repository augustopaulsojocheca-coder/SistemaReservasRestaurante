import { useEffect, useState } from "react";
import { getClientes } from "../api/cliente.api";
import { getMesas } from "../api/mesa.api";
import { getReservas } from "../api/reserva.api";
import { getUsuarios } from "../api/usuario.api";
import "../styles/dashboard.css";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const normalizeStatus = (value) => {
  const text = String(value || "").toUpperCase();

  if (text === "CONFIRMADA") return "Confirmada";
  if (text === "CANCELADA") return "Cancelada";
  if (text === "PENDIENTE") return "Pendiente";
  return value || "Sin estado";
};

export default function Dashboard() {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [reservas, setReservas] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        setError("");

        const [resReservas, resMesas, resClientes, resUsuarios] = await Promise.all([
          getReservas(),
          getMesas(),
          getClientes(),
          getUsuarios(),
        ]);

        setReservas(resReservas.data || []);
        setMesas(resMesas.data || []);
        setClientes(resClientes.data || []);
        setUsuarios(resUsuarios.data || []);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los datos del panel.");
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayLabel = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const reservasHoy = reservas.filter((r) => String(r.fecha) === today).length;
  const mesasDisponibles = mesas.filter((m) => {
    const estado = String(m.estado || "").toUpperCase();
    return estado === "LIBRE" || estado === "DISPONIBLE" || estado === "ACTIVO";
  }).length;
  const mesasOcupadas = mesas.length - mesasDisponibles;
  const reservasPendientes = reservas.filter((r) => {
    const estado = String(r.estado || "").toUpperCase();
    return estado !== "CONFIRMADA" && estado !== "CANCELADA";
  }).length;
  const ocupacion = mesas.length ? Math.round((mesasOcupadas / mesas.length) * 100) : 0;

  return (
    <div className="dashboard">
      <div className="dashboard-header-card">
        <div>
          <p className="dashboard-eyebrow">Panel principal</p>
          <h1>Bienvenido, {user?.nombre || "Usuario"}</h1>
          <span className="dashboard-date">{todayLabel}</span>
        </div>
        <span className="role-pill">{user?.rol || "Empleado"}</span>
      </div>

      {error && <p className="dashboard-error">{error}</p>}

      <div className="cards">
        <div className="card card-blue">
          <div>
            <h3>📅 Reservas hoy</h3>
            <p>{loading ? "..." : reservasHoy}</p>
          </div>
          <span>{reservasHoy === 1 ? "Reserva programada" : "Reservas programadas"}</span>
        </div>

        <div className="card card-green">
          <div>
            <h3>🍽️ Mesas libres</h3>
            <p>{loading ? "..." : mesasDisponibles}</p>
          </div>
          <span>{mesas.length} mesas en total</span>
        </div>

        <div className="card card-orange">
          <div>
            <h3>👥 Clientes</h3>
            <p>{loading ? "..." : clientes.length}</p>
          </div>
          <span>Registrados en el sistema</span>
        </div>

        <div className="card card-purple">
          <div>
            <h3>⏳ Pendientes</h3>
            <p>{loading ? "..." : reservasPendientes}</p>
          </div>
          <span>Requieren atención</span>
        </div>

        {user?.rol === "ADMIN" && (
          <div className="card card-dark">
            <div>
              <h3>👨‍💼 Usuarios</h3>
              <p>{loading ? "..." : usuarios.length}</p>
            </div>
            <span>Personal autorizado</span>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        <section className="table-container">
          <div className="table-header">
            <h2>Últimas reservas</h2>
            <span>{reservas.length} en total</span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Mesa</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="table-empty">Cargando reservas...</td>
                  </tr>
                ) : reservas.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="table-empty">No hay reservas registradas</td>
                  </tr>
                ) : (
                  reservas.slice(0, 6).map((r) => (
                    <tr key={r.id_reserva}>
                      <td>{r.cliente || "Sin cliente"}</td>
                      <td>{r.numero_mesa || r.id_mesa}</td>
                      <td>{formatDate(r.fecha)}</td>
                      <td>{r.hora}</td>
                      <td>
                        <span className={`status-pill ${String(r.estado || "").toLowerCase()}`}>
                          {normalizeStatus(r.estado)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="summary-panel">
          <div className="summary-top">
            <h3>Resumen del día</h3>
            <span>{ocupacion}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${ocupacion}%` }} />
          </div>
          <div className="summary-item">
            <span>Mesas ocupadas</span>
            <strong>{loading ? "..." : mesasOcupadas}</strong>
          </div>
          <div className="summary-item">
            <span>Reservas pendientes</span>
            <strong>{loading ? "..." : reservasPendientes}</strong>
          </div>
          <div className="summary-item">
            <span>Personal activo</span>
            <strong>{loading ? "..." : usuarios.length}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}