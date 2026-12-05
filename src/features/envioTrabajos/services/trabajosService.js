import { peticion } from './clienteApi';

const R = '/trabajos';
const url = (codigo) => `${R}/${encodeURIComponent(codigo)}`;

export const obtenerCatalogos = () => peticion('GET', `${R}/catalogos`);
export const listarMisTrabajos = async () => (await peticion('GET', R)).trabajos;
export const obtenerDetalle = (codigo) => peticion('GET', url(codigo));
export const crearTrabajo = (datos) => peticion('POST', R, datos);
export const actualizarTrabajo = (codigo, cambios, version) =>
  peticion('PATCH', url(codigo), { ...cambios, version });
export const guardarCoautores = (codigo, { coautores, correspondencia }, version) =>
  peticion('PUT', `${url(codigo)}/coautores`, { coautores, correspondencia, version });
export const enviarTrabajo = (codigo, version) =>
  peticion('POST', `${url(codigo)}/enviar`, { version });