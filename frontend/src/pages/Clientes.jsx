import { useEffect, useState } from "react";
import { getClientes, createCliente } from "../api/cliente.api";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    correo: "",
  });

  const cargar = async () => {
    try {
      setLoading(true);
      const res = await getClientes();
      setClientes(res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const guardar = async () => {
    if (!form.nombre || !form.telefono || !form.correo) {
      alert("Completa nombre, teléfono y correo.");
      return;
    }

    try {
      await createCliente(form);
      setForm({ nombre: "", telefono: "", correo: "" });
      cargar();
    } catch (error) {
      console.error(error);
      alert("No se pudo guardar el cliente.");
    }
  };

  return (
    <div className="clientes-page">
      <div className="clientes-header">
        <div>
          <p className="clientes-eyebrow">Gestión</p>
          <h2>Clientes</h2>
        </div>
        <span className="clientes-count">{clientes.length} clientes</span>
      </div>

      <div className="clientes-panel">
        <div className="clientes-form-card">
          <h3>Agregar cliente</h3>
          <div className="clientes-form-grid">
            <input
              name="nombre"
              placeholder="Nombre completo"
              value={form.nombre}
              onChange={handleChange}
            />
            <input
              name="telefono"
              placeholder="Teléfono"
              value={form.telefono}
              onChange={handleChange}
            />
            <input
              name="correo"
              placeholder="Correo electrónico"
              type="email"
              value={form.correo}
              onChange={handleChange}
            />
            <button onClick={guardar}>Agregar cliente</button>
          </div>
        </div>

        <div className="clientes-table-card">
          <div className="clientes-table-header">
            <h3>Listado de clientes</h3>
          </div>

          {loading ? (
            <div className="clientes-empty">Cargando clientes...</div>
          ) : clientes.length === 0 ? (
            <div className="clientes-empty">No hay clientes registrados.</div>
          ) : (
            <div className="clientes-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Teléfono</th>
                    <th>Correo</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((c) => (
                    <tr key={c.id_cliente}>
                      <td>{c.id_cliente}</td>
                      <td>
                        <div className="cliente-name-cell">
                          <span className="cliente-avatar">{c.nombre?.charAt(0)?.toUpperCase() || "C"}</span>
                          <span>{c.nombre}</span>
                        </div>
                      </td>
                      <td>{c.telefono || "—"}</td>
                      <td>{c.correo || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}