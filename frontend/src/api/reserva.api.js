import api from "./axios";

export const getReservas = () => api.get("/reservas");

export const createReserva = (data) =>
  api.post("/reservas", data);

export const updateReserva = (id, data) =>
  api.put(`/reservas/${id}`, data);

export const updateReservaEstado = (id, estado) =>
  api.put(`/reservas/${id}/estado`, { estado });

export const deleteReserva = (id) =>
  api.delete(`/reservas/${id}`);