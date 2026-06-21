import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import "../styles/login.css";

export default function RegistroCliente() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState(searchParams.get("telefono") || "");
  const [correo, setCorreo] = useState(searchParams.get("correo") || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registrar = async (e) => {
    e.preventDefault();
    setError("");

    const nombreTrim = nombre.trim();
    const telefonoTrim = telefono.trim();
    const correoTrim = correo.trim().toLowerCase();

    if (!nombreTrim || !telefonoTrim || !correoTrim) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/clientes", {
        nombre: nombreTrim,
        telefono: telefonoTrim,
        correo: correoTrim,
      });

      const cliente = {
        id_cliente: res.data.id,
        nombre: nombreTrim,
        telefono: telefonoTrim,
        correo: correoTrim,
      };

      localStorage.setItem("cliente", JSON.stringify(cliente));
      navigate("/reserva-cliente");
    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          err.response.data?.mensaje ||
            "Ya existe un cliente con esos datos. Puedes iniciar sesión."
        );
      } else {
        setError("No se pudo registrar el cliente. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={registrar} className="login-card">
        <span className="login-icon">📝</span>
        <h1>Crear cuenta</h1>
        <p className="subtitle">Completa tus datos para reservar</p>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div className="input-group">
          <label htmlFor="nombre">Nombre completo</label>
          <div className="input-wrapper">
            <span className="input-icon">👤</span>
            <input
              id="nombre"
              className={`login-input${error && !nombre.trim() ? " error-border" : ""}`}
              placeholder="Tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoComplete="name"
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="telefono">Teléfono</label>
          <div className="input-wrapper">
            <span className="input-icon">📞</span>
            <input
              id="telefono"
              className={`login-input${error && !telefono.trim() ? " error-border" : ""}`}
              placeholder="999 999 999"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              autoComplete="tel"
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="correo">Correo electrónico</label>
          <div className="input-wrapper">
            <span className="input-icon">✉️</span>
            <input
              id="correo"
              className={`login-input${error && !correo.trim() ? " error-border" : ""}`}
              type="email"
              placeholder="tu@correo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Guardando...
            </>
          ) : (
            "✨ Crear cuenta"
          )}
        </button>

        <div className="divider-text">o</div>

        <button
          type="button"
          className="secondary-btn"
          onClick={() => navigate("/login-cliente")}
        >
          🔐 Ya tengo cuenta
        </button>
      </form>
    </div>
  );
}