import { useEffect, useState } from "react";
import { createUsuario, deleteUsuario, getUsuarios, updateUsuario } from "../api/usuario.api";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    nombre: "",
    usuario: "",
    clave: "",
    rol: "EMPLEADO",
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const res = await getUsuarios();
      setUsuarios(res.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm({ nombre: "", usuario: "", clave: "", rol: "EMPLEADO" });
    setEditingId(null);
  };

  const guardar = async () => {
    if (!form.nombre || !form.usuario || !form.clave || !form.rol) {
      setError("Completa nombre, usuario, contraseña y rol.");
      setSuccess("");
      return;
    }

    try {
      setError("");
      if (editingId) {
        await updateUsuario(editingId, form);
        setSuccess("Empleado actualizado correctamente.");
      } else {
        await createUsuario(form);
        setSuccess("Empleado creado correctamente.");
      }
      resetForm();
      cargarUsuarios();
    } catch (err) {
      console.error(err);
      setSuccess("");
      setError(
        editingId
          ? "No se pudo actualizar el empleado."
          : "No se pudo crear el empleado."
      );
    }
  };

  const editar = (usuario) => {
    setEditingId(usuario.id_usuario);
    setForm({
      nombre: usuario.nombre || "",
      usuario: usuario.usuario || "",
      clave: usuario.clave || "",
      rol: usuario.rol || "EMPLEADO",
    });
    setError("");
    setSuccess("");
  };

  const eliminar = async (id) => {
    const confirmado = window.confirm("¿Seguro que deseas eliminar este empleado?");
    if (!confirmado) return;

    try {
      await deleteUsuario(id);
      setSuccess("Empleado eliminado correctamente.");
      setError("");
      if (editingId === id) {
        resetForm();
      }
      cargarUsuarios();
    } catch (err) {
      console.error(err);
      setSuccess("");
      setError("No se pudo eliminar el empleado.");
    }
  };

  return (
    <div className="clientes-page">
      <div className="clientes-header">
        <div>
          <p className="clientes-eyebrow">Administración</p>
          <h2>Usuarios</h2>
        </div>
        <span className="clientes-count">{usuarios.length} usuarios</span>
      </div>

      <div className="clientes-panel">
        <div className="clientes-form-card usuario-form-card">
          <div className="usuario-form-header">
            <div className="usuario-form-title-group">
              <div className="usuario-form-icon">{editingId ? "✏️" : "＋"}</div>
              <div>
                <h3>{editingId ? "Editar empleado" : "Agregar nuevo usuario"}</h3>
                <p className="usuario-form-subtitle">
                  {editingId
                    ? "Actualiza los datos de acceso del personal."
                    : "Crea un acceso seguro para el equipo del restaurante."}
                </p>
              </div>
            </div>
            {editingId && (
              <button type="button" className="usuario-cancel-btn" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}
          <form
            className="clientes-form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              guardar();
            }}
          >
            <div className="form-field-group">
              <label htmlFor="nombre">Nombre completo</label>
              <input
                id="nombre"
                name="nombre"
                placeholder="Nombre completo"
                value={form.nombre}
                onChange={handleChange}
              />
            </div>
            <div className="form-field-group">
              <label htmlFor="usuario">Usuario</label>
              <input
                id="usuario"
                name="usuario"
                placeholder="Usuario"
                value={form.usuario}
                onChange={handleChange}
              />
            </div>
            <div className="form-field-group">
              <label htmlFor="clave">Contraseña</label>
              <input
                id="clave"
                name="clave"
                type="password"
                placeholder="Contraseña"
                value={form.clave}
                onChange={handleChange}
              />
            </div>
            <div className="form-field-group">
              <label htmlFor="rol">Rol</label>
              <select id="rol" name="rol" value={form.rol} onChange={handleChange}>
                <option value="EMPLEADO">Empleado</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </div>
            <button type="submit" className="usuario-submit-btn">
              <span className="usuario-submit-icon">{editingId ? "✓" : "+"}</span>
              <span>{editingId ? "Guardar cambios" : "Crear usuario"}</span>
            </button>
          </form>
        </div>

        <div className="clientes-table-card">
          <div className="clientes-table-header">
            <h3>Listado de usuarios</h3>
          </div>

          {loading ? (
            <div className="clientes-empty">Cargando usuarios...</div>
          ) : usuarios.length === 0 ? (
            <div className="clientes-empty">No hay usuarios registrados.</div>
          ) : (
            <div className="clientes-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id_usuario}>
                      <td>{u.id_usuario}</td>
                      <td>
                        <div className="cliente-name-cell">
                          <span className="cliente-avatar">{u.nombre?.charAt(0)?.toUpperCase() || "U"}</span>
                          <span>{u.nombre}</span>
                        </div>
                      </td>
                      <td>{u.usuario}</td>
                      <td>{u.rol}</td>
                      <td>
                        <div className="usuario-actions">
                          <button className="usuario-edit-btn" onClick={() => editar(u)}>
                            Editar
                          </button>
                          <button className="usuario-delete-btn" onClick={() => eliminar(u.id_usuario)}>
                            Eliminar
                          </button>
                        </div>
                      </td>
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
