import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Clientes from "./pages/Clientes";
import Mesas from "./pages/Mesas";
import Reservas from "./pages/Reservas";
import Usuarios from "./pages/Usuarios";

import Sidebar from "./components/Sidebar";
import PrivateRoute from "./components/PrivateRoute";

import ReservaCliente from "./pages/ReservaCliente";
import RegistroCliente from "./pages/RegistroCliente";
import LoginCliente from "./pages/LoginCliente";

function Layout() {
  const location = useLocation();

  // Ocultar sidebar en páginas públicas
  const mostrarSidebar =
    location.pathname !== "/" &&
    location.pathname !== "/login" &&
    location.pathname !== "/home" &&
    location.pathname !== "/registro-cliente" &&
    location.pathname !== "/login-cliente" &&
    location.pathname !== "/reserva-cliente";

  return (
    <div className="layout">
      {mostrarSidebar && <Sidebar />}

      <div className="main">
        <Routes>

          {/* LOGIN ADMIN / EMPLEADO */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />

          {/* HOME CLIENTE */}
          <Route path="/home" element={<Home />} />

          {/* DASHBOARD */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* CLIENTES */}
          <Route
            path="/clientes"
            element={
              <PrivateRoute>
                <Clientes />
              </PrivateRoute>
            }
          />

          {/* MESAS - SOLO ADMIN */}
          <Route
            path="/mesas"
            element={
              <PrivateRoute role="ADMIN">
                <Mesas />
              </PrivateRoute>
            }
          />

          {/* RESERVAS */}
          <Route
            path="/reservas"
            element={
              <PrivateRoute>
                <Reservas />
              </PrivateRoute>
            }
          />

          {/* USUARIOS - SOLO ADMIN */}
          <Route
            path="/usuarios"
            element={
              <PrivateRoute role="ADMIN">
                <Usuarios />
              </PrivateRoute>
            }
          />

          {/* FLUJO CLIENTE */}
          <Route path="/registro-cliente" element={<RegistroCliente />} />
          <Route path="/login-cliente" element={<LoginCliente />} />
          <Route path="/reserva-cliente" element={<ReservaCliente />} />

          {/* RUTA NO ENCONTRADA */}
          <Route
            path="*"
            element={
              <div style={{ padding: "40px", textAlign: "center" }}>
                <h2>404 - Página no encontrada</h2>
              </div>
            }
          />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}