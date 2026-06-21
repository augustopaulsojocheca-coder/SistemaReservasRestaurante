import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/reservaCliente.css";

export default function ReservaCliente() {
  const navigate = useNavigate();
  const cliente = JSON.parse(localStorage.getItem("cliente"));

  const [mesas, setMesas] = useState([]);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState("");
  const [mesaSeleccionada, setMesaSeleccionada] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cliente) {
      navigate("/registro-cliente");
      return;
    }

    cargarMesas();
  }, [cliente, navigate]);

  const cargarMesas = async () => {
    try {
      const res = await api.get("/mesas");
      setMesas(res.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const reservar = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!fecha || !hora || !personas || !mesaSeleccionada) {
      setErrorMessage("Completa todos los campos para continuar.");
      return;
    }

    if (Number(personas) < 1) {
      setErrorMessage("La cantidad de personas debe ser al menos 1.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/reservas", {
        id_cliente: cliente.id_cliente,
        id_mesa: mesaSeleccionada,
        fecha,
        hora,
        personas,
      });

      setSuccessMessage(response.data?.mensaje || "Reserva realizada con éxito.");
      setFecha("");
      setHora("");
      setPersonas("");
      setMesaSeleccionada("");
    } catch (error) {
      console.log(error);
      setErrorMessage(error.response?.data?.mensaje || "No se pudo realizar la reserva.");
    } finally {
      setLoading(false);
    }
  };

  const salir = () => {
    navigate("/");
  };

  // Helper to get selected mesa detail for summary
  const mesaSeleccionadaDetalle = mesas.find(
    (m) => m.id_mesa === Number(mesaSeleccionada)
  );

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr + "T00:00:00");
      return d.toLocaleDateString("es-PE", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  // Format time for display
  const formatTime = (timeStr) => {
    if (!timeStr) return null;
    try {
      const [h, m] = timeStr.split(":");
      return `${h}:${m}`;
    } catch {
      return timeStr;
    }
  };

  const hasSummary =
    fecha || hora || personas || mesaSeleccionadaDetalle;

  return (
    <div className="reserva-cliente-page">
      <div className="reserva-cliente-card">
        <div className="reserva-cliente-header">
          <div className="reserva-cliente-header-title">
            <p className="reserva-cliente-eyebrow">Reserva tu mesa</p>
            <h2>
              Hola, <span>{cliente?.nombre || "cliente"}</span>
            </h2>
          </div>
          <span className="reserva-cliente-badge">Reservar</span>
        </div>

        {/* Client info mini */}
        {cliente && (
          <div className="reserva-cliente-client-info">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>
              {cliente.email && (
                <>{cliente.email} {cliente.telefono ? `· ${cliente.telefono}` : ""}</>
              )}
            </span>
          </div>
        )}

        <form className="reserva-cliente-form" onSubmit={reservar}>
          {successMessage && (
            <p className="reserva-cliente-success">{successMessage}</p>
          )}
          {errorMessage && (
            <p className="reserva-cliente-error">{errorMessage}</p>
          )}

          <div className="reserva-cliente-grid">
            <div className="reserva-cliente-field">
              <label>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Fecha
              </label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </div>
            <div className="reserva-cliente-field">
              <label>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Hora
              </label>
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
              />
            </div>
            <div className="reserva-cliente-field">
              <label>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Personas
              </label>
              <input
                type="number"
                min="1"
                value={personas}
                onChange={(e) => setPersonas(e.target.value)}
                placeholder="Ej. 4"
              />
            </div>
            <div className="reserva-cliente-field">
              <label>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="4" width="16" height="16" rx="2" />
                  <rect x="9" y="9" width="6" height="6" />
                </svg>
                Mesa
              </label>
              <select
                value={mesaSeleccionada}
                onChange={(e) => setMesaSeleccionada(e.target.value)}
              >
                <option value="">Seleccione una mesa</option>
                {mesas.map((m) => (
                  <option key={m.id_mesa} value={m.id_mesa}>
                    Mesa {m.numero_mesa} · {m.capacidad} personas
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Resumen dinámico de la reserva */}
          <div className="reserva-cliente-summary">
            <p className="reserva-cliente-summary-title">Resumen de reserva</p>
            {hasSummary ? (
              <div className="reserva-cliente-summary-items">
                {fecha && (
                  <div className="reserva-cliente-summary-item">
                    <span className="reserva-cliente-summary-item-label">Fecha</span>
                    <span className="reserva-cliente-summary-item-value">
                      {formatDate(fecha)}
                    </span>
                  </div>
                )}
                {hora && (
                  <div className="reserva-cliente-summary-item">
                    <span className="reserva-cliente-summary-item-label">Hora</span>
                    <span className="reserva-cliente-summary-item-value">
                      {formatTime(hora)}
                    </span>
                  </div>
                )}
                {personas && (
                  <div className="reserva-cliente-summary-item">
                    <span className="reserva-cliente-summary-item-label">Personas</span>
                    <span className="reserva-cliente-summary-item-value">
                      {personas} {Number(personas) === 1 ? "persona" : "personas"}
                    </span>
                  </div>
                )}
                {mesaSeleccionadaDetalle && (
                  <div className="reserva-cliente-summary-item">
                    <span className="reserva-cliente-summary-item-label">Mesa</span>
                    <span className="reserva-cliente-summary-item-value">
                      Mesa {mesaSeleccionadaDetalle.numero_mesa}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="reserva-cliente-summary-empty">
                Completa los campos para ver el resumen
              </p>
            )}
          </div>

          <button
            className="reserva-cliente-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="reserva-cliente-spinner"></span>
                Reservando...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Reservar ahora
              </>
            )}
          </button>
        </form>

        {/* Botón para salir */}
        <button
          className="reserva-cliente-btn-secondary"
          onClick={salir}
          type="button"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Salir
        </button>
      </div>
    </div>
  );
}