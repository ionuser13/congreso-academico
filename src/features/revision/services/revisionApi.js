// HU-5 — Llamadas al API REST (repositorio del backend) de evaluaciones y
// decisiones finales. Usa el cliente común de src/api/base.js.
//
//   GET  /evaluaciones?revisorId=&trabajoId=&estado=   lista (bandeja y consolidado)
//   GET  /evaluaciones/:revisionId                     una evaluación
//   PUT  /evaluaciones/:revisionId                     guarda el borrador
//   POST /evaluaciones/:revisionId/enviar              envío definitivo
//   GET  /decisiones/:trabajoId                        decisión final
//   PUT  /decisiones/:trabajoId                        guarda sin publicar
//   POST /decisiones/:trabajoId/publicar               publica la decisión
//
// Si el API responde con error (400, 403, 409...), api.* lanza un Error con
// message, status, codigo y, en validaciones, el detalle en "errores".
import api from '../../../api/base'

// 404 significa "todavía no existe": no es un fallo, se devuelve null.
async function obtenerOpcional(ruta) {
  try {
    return await api.get(ruta)
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export function listarEvaluaciones(filtros = {}) {
  const consulta = new URLSearchParams(
    Object.entries(filtros).filter(([, valor]) => valor !== undefined && valor !== null),
  ).toString()
  return api.get(`/evaluaciones${consulta ? `?${consulta}` : ''}`)
}

export const obtenerEvaluacion = (revisionId) => obtenerOpcional(`/evaluaciones/${revisionId}`)

export const guardarBorrador = (revisionId, datos) => api.put(`/evaluaciones/${revisionId}`, datos)

export const enviarEvaluacion = (revisionId, datos) =>
  api.post(`/evaluaciones/${revisionId}/enviar`, datos)

export const obtenerDecision = (trabajoId) => obtenerOpcional(`/decisiones/${trabajoId}`)

export const guardarBorradorDecision = (trabajoId, datos) =>
  api.put(`/decisiones/${trabajoId}`, datos)

export const publicarDecision = (trabajoId, datos) =>
  api.post(`/decisiones/${trabajoId}/publicar`, datos)
