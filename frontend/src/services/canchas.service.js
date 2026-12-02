import { request } from './api';

export const listarCanchas = (deporte) =>
  request(deporte ? `/canchas?deporte=${encodeURIComponent(deporte)}` : '/canchas');

export const obtenerCancha = (id) => request(`/canchas/${id}`);

// Solo administradores (la API responde 403 a un cliente)
export const crearCancha = (datos) => request('/canchas', { method: 'POST', body: datos, auth: true });

export const actualizarCancha = (id, datos) => request(`/canchas/${id}`, { method: 'PUT', body: datos, auth: true });

export const desactivarCancha = (id) => request(`/canchas/${id}`, { method: 'DELETE', auth: true });

// Sube la foto de la cancha a la API, que la guarda en Cloudinary
export const subirFotoCancha = (id, archivo) => {
  const datos = new FormData();
  datos.append('imagen', archivo);
  return request(`/canchas/${id}/imagen`, { method: 'PATCH', body: datos, auth: true });
};
