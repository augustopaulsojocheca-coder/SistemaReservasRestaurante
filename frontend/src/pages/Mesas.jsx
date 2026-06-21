import { useEffect, useState } from "react";
import { getMesas, createMesa } from "../api/mesa.api";

export default function Mesas() {
  const [mesas, setMesas] = useState([]);
  const [numero, setNumero] = useState("");
  const [capacidad, setCapacidad] = useState("");
  const [loading, setLoading] = useState(true);

  const cargar = async () => {
    try {
      setLoading(true);
      const res = await getMesas();
      setMesas(res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const guardar = async () => {
    if (!numero || !capacidad) {
      alert("Completa el número y la capacidad.");
      return;
    }

    try {
      await createMesa({ numero_mesa: numero, capacidad });
      setNumero("");
      setCapacidad("");
      cargar();
    } catch (error) {
      console.error(error);
      alert("No se pudo crear la mesa.");
    }
  };

  const disponibles = mesas.filter((m) => m.estado === "LIBRE").length;
  const reservadas = mesas.filter((m) => m.estado === "RESERVADA").length;

  return (
    <div className="mesas-page">
      <div className="mesas-header">
        <div>
          <p className="mesas-eyebrow">Gestión</p>
          <h2>Mesas</h2>
        </div>
        <span className="mesas-count">{mesas.length} mesas</span>
      </div>

      <div className="mesas-summary">
        <div className="mesas-summary-card">
          <span>Total</span>
          <strong>{mesas.length}</strong>
        </div>
        <div className="mesas-summary-card available">
          <span>Disponibles</span>
          <strong>{disponibles}</strong>
        </div>
        <div className="mesas-summary-card reserved">
          <span>Reservadas</span>
          <strong>{reservadas}</strong>
        </div>
      </div>

      <div className="mesas-panel">
        <div className="mesas-form-card">
          <h3>Agregar mesa</h3>
          <div className="mesas-form-grid">
            <input
              placeholder="Número de mesa"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
            />
            <input
              placeholder="Capacidad"
              value={capacidad}
              onChange={(e) => setCapacidad(e.target.value)}
            />
            <button onClick={guardar}>Agregar mesa</button>
          </div>
        </div>

        <div className="mesas-grid-card">
          <div className="mesas-grid-header">
            <h3>Disponibilidad</h3>
          </div>

          {loading ? (
            <div className="mesas-empty">Cargando mesas...</div>
          ) : (
            <div className="mesas-grid">
              {mesas.map((m) => (
                <div
                  key={m.id_mesa}
                  className={`mesa-card ${m.estado === "LIBRE" ? "libre" : "reservada"}`}
                >
                  <div className="mesa-icon">🪑</div>
                  <h4>Mesa {m.numero_mesa}</h4>
                  <p>{m.capacidad} personas</p>
                  <span className={`mesa-status ${m.estado === "LIBRE" ? "libre" : "reservada"}`}>
                    {m.estado === "LIBRE" ? "Disponible" : "Reservada"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}