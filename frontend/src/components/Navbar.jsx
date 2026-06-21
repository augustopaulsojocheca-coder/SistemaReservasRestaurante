import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <div style={{
      height: "60px",
      background: "#1e293b",
      color: "white",
      display: "flex",
      justifyContent: "space-between",
      padding: "10px 20px"
    }}>
      <span>Bienvenido {user?.nombre}</span>
      <button onClick={logout}>Salir</button>
    </div>
  );
}