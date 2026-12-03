// src/services/edicionService.js
import api from '../api/base.js';

const validarRespuesta = (json, mensajePorDefecto) => {
  if (!json?.ok) {
    throw new Error(json?.mensaje || json?.message || mensajePorDefecto);
  }
  return json.data;
};

export const obtenerEdicion = async (id = 1) => {
  const json = await api.get(`/ediciones/${id}`);
  return validarRespuesta(json, 'Error al obtener la edición');
};

export const actualizarEdicion = async (id, datos) => {
  const json = await api.put(`/ediciones/${id}`, datos);
  return validarRespuesta(json, 'Error al actualizar la edición');
};

// --- EJES TEMÁTICOS ---
export const crearEje = async (edicionId, datosEje) => {
  const json = await api.post(`/ediciones/${edicionId}/ejes`, datosEje);
  return validarRespuesta(json, 'Error al crear el eje temático');
};

export const eliminarEje = async (edicionId, ejeId) => {
  const json = await api.remove(`/ediciones/${edicionId}/ejes/${ejeId}`);
  return validarRespuesta(json, 'Error al eliminar el eje');
};

// --- TIPOS DE TRABAJO ---
export const crearTipoTrabajo = async (edicionId, datosTipo) => {
  const json = await api.post(`/ediciones/${edicionId}/tipos-trabajo`, datosTipo);
  return validarRespuesta(json, 'Error al crear el tipo de trabajo');
};

export const eliminarTipoTrabajo = async (edicionId, tipoId) => {
  const json = await api.remove(`/ediciones/${edicionId}/tipos-trabajo/${tipoId}`);
  return validarRespuesta(json, 'Error al eliminar el tipo de trabajo');
};

// --- FECHAS LÍMITE ---
export const actualizarFechaLimite = async (edicionId, fechaId, datosFecha) => {
  const json = await api.put(`/ediciones/${edicionId}/fechas-limite/${fechaId}`, datosFecha);
  return validarRespuesta(json, 'Error al actualizar la fecha límite');
};

// --- CRITERIOS DE EVALUACIÓN ---
export const crearCriterio = async (edicionId, datosCriterio) => {
  const json = await api.post(`/ediciones/${edicionId}/criterios`, datosCriterio);
  return validarRespuesta(json, 'Error al crear el criterio de evaluación');
};

export const eliminarCriterio = async (edicionId, criterioId) => {
  const json = await api.remove(`/ediciones/${edicionId}/criterios/${criterioId}`);
  return validarRespuesta(json, 'Error al eliminar el criterio de evaluación');
};