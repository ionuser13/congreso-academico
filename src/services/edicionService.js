// src/services/edicionService.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3005';

export const obtenerEdicion = async (id = 1) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${id}`);
  const json = await respuesta.json();
  
  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al obtener la edición');
  }
  return json.data;
};

export const actualizarEdicion = async (id, datos) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  const json = await respuesta.json();
  
  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al actualizar la edición');
  }
  return json.data;
  
};

export const crearEje = async (edicionId, datosEje) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/ejes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosEje)
  });
  const json = await respuesta.json();
  
  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al crear el eje temático');
  }
  return json.data; // Devuelve el eje con el ID que le asignó Postgres
};
export const eliminarEje = async (edicionId, ejeId) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/ejes/${ejeId}`, {
    method: 'DELETE'
  });
  const json = await respuesta.json();
  
  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al eliminar el eje');
  }
  return json.data;
};
export const crearTipoTrabajo = async (edicionId, datosTipo) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/tipos-trabajo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosTipo)
  });
  const json = await respuesta.json();
  
  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al crear el tipo de trabajo');
  }
  return json.data;
};

export const eliminarTipoTrabajo = async (edicionId, tipoId) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/tipos-trabajo/${tipoId}`, {
    method: 'DELETE'
  });
  const json = await respuesta.json();
  
  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al eliminar el tipo de trabajo');
  }
  return json.data;
};

// --- FECHAS LÍMITE ---
export const actualizarFechaLimite = async (edicionId, fechaId, datosFecha) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/fechas-limite/${fechaId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosFecha)
  });
  const json = await respuesta.json();

  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al actualizar la fecha límite');
  }
  return json.data;
};

// --- CRITERIOS DE EVALUACIÓN ---
export const crearCriterio = async (edicionId, datosCriterio) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/criterios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosCriterio)
  });
  const json = await respuesta.json();

  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al crear el criterio de evaluación');
  }
  return json.data;
};

export const eliminarCriterio = async (edicionId, criterioId) => {
  const respuesta = await fetch(`${API_URL}/ediciones/${edicionId}/criterios/${criterioId}`, {
    method: 'DELETE'
  });
  const json = await respuesta.json();

  if (!json.ok) {
    throw new Error(json.mensaje || 'Error al eliminar el criterio de evaluación');
  }
  return json.data;
};