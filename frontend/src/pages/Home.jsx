import { useNavigate } from "react-router-dom";
import "../styles/home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">

      <div className="home-card">

        {/* LOGO */}
        <div className="logo-circle">
          <span>🍽️</span>
        </div>

        {/* TITULO */}
        <h1 className="title">FUSSION</h1>
        <p className="subtitle">RESTAURANTE & RESERVAS</p>

        {/* BIENVENIDO */}
        <h2 className="welcome">BIENVENIDO</h2>

        {/* BOTONES */}
        <div className="buttons">

          <button
            className="btn personal"
            onClick={() => navigate("/login")}
          >
            <span>👨‍💼</span>
            Personal
          </button>

          <button
            className="btn register"
            onClick={() => navigate("/registro-cliente")}
          >
            <span>✨</span>
            Registrarme
          </button>

          <button
            className="btn client"
            onClick={() => navigate("/login-cliente")}
          >
            <span>👤</span>
            Ya soy cliente
          </button>

        </div>

      </div>

    </div>
  );
}