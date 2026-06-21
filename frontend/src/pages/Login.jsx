import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/login.css";

export default function Login() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const usuarioTrim = usuario.trim();
    const claveTrim = clave.trim();

    if (!usuarioTrim || !claveTrim) {
      setError("Completa usuario y contraseña para continuar.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/usuarios/login", {
        usuario: usuarioTrim,
        clave: claveTrim,
      });

      const user = res.data.user;

      if (!user) {
        setError("No se recibió la información del usuario.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(user));

      if (user.rol === "ADMIN" || user.rol === "EMPLEADO") {
        navigate("/dashboard");
      } else {
        navigate("/home");
      }
    } catch (err) {
      if (!err.response) {
        setError("No se puede conectar con el servidor. Verifica que el backend esté ejecutándose (puerto 3000).");
      } else {
        const message =
          err.response?.data?.mensaje ||
          err.response?.data?.msg ||
          "Usuario o contraseña incorrectos";
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-card">
        <span className="login-icon">🍽️</span>
        <h1>Bienvenido a FUSSION</h1>
        <p className="subtitle">Acceso para personal del restaurante</p>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div className="input-group">
          <label htmlFor="usuario">Usuario</label>
          <div className="input-wrapper">
            <span className="input-icon">👤</span>
            <input
              id="usuario"
              className={`login-input${error && !usuario.trim() ? " error-border" : ""}`}
              placeholder="Ingresa tu usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="clave">Contraseña</label>
          <div className="input-wrapper password-field">
            <span className="input-icon">🔒</span>
            <input
              id="clave"
              className={`login-input${error && !clave.trim() ? " error-border" : ""}`}
              type={showPassword ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoComplete="current-password"
            />
           
          </div>
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Ingresando...
            </>
          ) : (
            "🔑 Ingresar"
          )}
        </button>

        <div className="divider-text">o</div>

        <button
          type="button"
          className="secondary-btn"
          onClick={() => navigate("/home")}
        >
          🏠 Volver al inicio
        </button>
      </form>
    </div>
  );
}