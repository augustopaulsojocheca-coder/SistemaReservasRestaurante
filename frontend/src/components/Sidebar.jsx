import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  if (!user) {
    return null;
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🍽️</div>
        <div>
          <p className="sidebar-brand-label">Restaurante</p>
          <h2>FUSSION</h2>
        </div>
      </div>

      <div className="sidebar-user-card">
        <div className="sidebar-user-avatar">{user.nombre?.charAt(0).toUpperCase() || "U"}</div>
        <div>
          <h4>{user.nombre}</h4>
          <span>{user.rol}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <span>📊</span> Dashboard
        </NavLink>

        <NavLink to="/clientes" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <span>👥</span> Clientes
        </NavLink>

        <NavLink to="/reservas" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
          <span>🗓️</span> Reservas
        </NavLink>

        {user.rol === "ADMIN" && (
          <>
            <NavLink to="/usuarios" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
              <span>👨‍💼</span> Usuarios
            </NavLink>

            <NavLink to="/mesas" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
              <span>🪑</span> Mesas
            </NavLink>
          </>
        )}
      </nav>

      <button
        className="sidebar-logout"
        onClick={() => {
          localStorage.removeItem("user");
          window.location.href = "/";
        }}
      >
        🚪 Cerrar Sesión
      </button>
    </aside>
  );
}