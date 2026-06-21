import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/login.css";

export default function LoginCliente() {
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const correoTrim = correo.trim().toLowerCase();
    const telefonoTrim = telefono.trim();

    if (!correoTrim || !telefonoTrim) {
      setError("Completa correo y teléfono para continuar.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/clientes/login", {
        correo: correoTrim,
        telefono: telefonoTrim,
      });

      localStorage.setItem("cliente", JSON.stringify(res.data.cliente));
      navigate("/reserva-cliente");
    } catch (err) {
      if (err.response?.status === 401) {
        setError(
          "No encontramos ese cliente. Puedes registrarte y continuar con tu reserva."
        );
      } else {
        setError("No se pudo conectar con el servidor. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  const irARegistro = () => {
    const query = new URLSearchParams({
      correo: correo.trim().toLowerCase(),
      telefono: telefono.trim(),
    }).toString();

    navigate(`/registro-cliente?${query}`);
  };

  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-card">
        <span className="login-icon">👤</span>
        <h1>Iniciar Sesión</h1>
        <p className="subtitle">
          Cliente de <span>FUSSION</span>
        </p>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>
              {error.includes("puedes registrarte") ? (
                <>
                  No encontramos ese cliente.{" "}
                  <button type="button" className="error-btn" onClick={irARegistro}>
                    Regístrate aquí
                  </button>
                </>
              ) : (
                error
              )}
            </span>
          </div>
        )}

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

        <div className="input-group">
          <label htmlFor="telefono">Teléfono</label>
          <div className="input-wrapper">
            <span className="input-icon">📞</span>
            <input
              id="telefono"
              className={`login-input${error && !telefono.trim() ? " error-border" : ""}`}
              type="text"
              placeholder="999 999 999"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              autoComplete="tel"
            />
          </div>
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Verificando...
            </>
          ) : (
            "🔑 Ingresar"
          )}
        </button>

        <div className="divider-text">¿No tienes cuenta?</div>

        <button type="button" className="secondary-btn" onClick={irARegistro}>
          📝 Registrarme ahora
        </button>
      </form>
    </div>
  );
}