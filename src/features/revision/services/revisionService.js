// HU-5 — Reglas y armado de datos de la revisión y el dictamen.
//
// Este archivo no guarda nada ni llama al API (eso lo hace revisionApi.js): solo
// combina datos de otras historias con las evaluaciones que llegan del API y
// calcula lo derivado (estado efectivo, vencimiento, promedios, totales), para
// que la bandeja, la evaluación y el consolidado no puedan contradecirse.
//
// Regla del proyecto: ninguna historia escribe sobre las entidades de otra.
//   - asignaciones (revisiones) → HU-4, solo lectura vía asignacionService
//   - trabajos y usuarios       → HU-3 / HU-1, solo lectura vía asignacionService
//   - criterios y fechas        → HU-2, vienen del API (edicionService)
//   - evaluaciones y decisiones → HU-5, vienen del API (revisionApi)
import * as asignacion from '../../asignacion/services/asignacionService'

const { ESTADO_REVISION } = asignacion

export const ESTADO_EVALUACION = { BORRADOR: 'borrador', ENVIADA: 'enviada' }
export const RECOMENDACIONES = ['Aceptar', 'Aceptar con observaciones', 'Rechazar']

export const formatearFecha = asignacion.formatearFecha
export const formatearHora = (iso) => (iso ? iso.slice(11, 16) : '')

const plural = (n, singular, pluralTexto) => `${n} ${n === 1 ? singular : pluralTexto}`

// ---------------------------------------------------------------------------
// Edición (HU-2): criterios y fechas de cierre
// ---------------------------------------------------------------------------

// Convierte la edición que entrega el API en lo que usa esta historia.
export function interpretarEdicion(edicion) {
  const criterios = (edicion?.criteriosEvaluacion ?? []).map((c) => ({
    id: c.id,
    clave: String(c.id), // las evaluaciones guardan los puntajes por esta clave
    nombre: c.nombre,
    nombreCorto: c.nombre.split(' ')[0],
    peso: c.pesoPorcentaje,
  }))

  const fecha = (clave) => (edicion?.fechasLimite ?? []).find((f) => f.claveEtapa === clave)
  const revision = fecha('revision')
  const recepcion = fecha('recepcion')

  return {
    criterios,
    cierreRevision: revision
      ? { fecha: formatearFecha(revision.fecha), hora: revision.hora }
      : null,
    cierreRecepcion: recepcion ? formatearFecha(recepcion.fecha) : null,
  }
}

// ---------------------------------------------------------------------------
// Utilidades de fechas
// ---------------------------------------------------------------------------

// El API devuelve las marcas de tiempo en UTC (2026-10-06T16:05:00.000Z). Se
// pasan a la hora local con el mismo formato que usa HU-4: AAAA-MM-DDTHH:mm.
export function aLocal(marca) {
  if (!marca) return null
  const d = new Date(marca)
  if (Number.isNaN(d.getTime())) return null
  const dos = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`
}

export function textoPlazo(tarjeta) {
  if (tarjeta.estado === 'Entregada') {
    const recomendacion = tarjeta.recomendacion ? tarjeta.recomendacion.toLowerCase() : 'entregada'
    return `Enviada el ${formatearFecha(tarjeta.fechaEntrega)} · ${recomendacion}`
  }
  const dias = plural(tarjeta.dias, 'día', 'días')
  if (tarjeta.estado === 'Vencida') {
    return `Venció el ${formatearFecha(tarjeta.fechaLimite)} · hace ${dias}`
  }
  return `Vence el ${formatearFecha(tarjeta.fechaLimite)} · faltan ${dias}`
}

function tiempoEmpleado(asignada, entregada) {
  if (!asignada || !entregada) return null
  const dias = Math.round((new Date(entregada) - new Date(asignada)) / 86400000)
  return dias < 1 ? 'Menos de 1 día' : plural(dias, 'día', 'días')
}

// ---------------------------------------------------------------------------
// Puntajes
// ---------------------------------------------------------------------------

export function esPuntajeValido(valor) {
  return (
    valor !== '' &&
    valor !== null &&
    valor !== undefined &&
    Number.isInteger(Number(valor)) &&
    Number(valor) >= 0 &&
    Number(valor) <= 20
  )
}

export const cantidadValidos = (puntajes, criterios) =>
  criterios.filter((c) => esPuntajeValido(puntajes?.[c.clave])).length

// Promedio ponderado solo con los criterios ya completados (null si no hay ninguno).
export function promedioPonderado(puntajes, criterios) {
  const validos = criterios.filter((c) => esPuntajeValido(puntajes?.[c.clave]))
  if (validos.length === 0) return null
  const pesoTotal = validos.reduce((suma, c) => suma + c.peso, 0)
  const suma = validos.reduce((acum, c) => acum + Number(puntajes[c.clave]) * c.peso, 0)
  // Se redondea con enteros para evitar errores de coma flotante (14.45 → 14.5).
  return Math.round((suma * 10) / pesoTotal) / 10
}

// Lo que se envía al API: solo los puntajes escritos, como números.
export function prepararDatos(datos, revision) {
  const puntajes = {}
  Object.entries(datos.puntajes ?? {}).forEach(([clave, valor]) => {
    if (valor !== '' && valor !== null && valor !== undefined) puntajes[clave] = Number(valor)
  })
  return {
    revisorId: revision.revisorId,
    trabajoId: revision.trabajoId,
    puntajes,
    comentariosCriterios: datos.comentariosCriterios ?? {},
    recomendacion: datos.recomendacion || null,
    comentariosAutor: datos.comentariosAutor ?? '',
    notasComite: datos.notasComite ?? '',
  }
}

// ---------------------------------------------------------------------------
// Asignaciones de HU-4 combinadas con las evaluaciones del API
// ---------------------------------------------------------------------------

// Los ids de revisión de HU-4 viven en memoria y se reinician al recargar; si
// una evaluación del API ya no corresponde a ese trabajo y revisor, se ignora.
const coincide = (evaluacion, revision) =>
  Boolean(evaluacion) &&
  evaluacion.trabajoId === revision.trabajoId &&
  evaluacion.revisorId === revision.revisorId

const evaluacionDe = (mapa, revision) => {
  const evaluacion = mapa.get(revision.id)
  return coincide(evaluacion, revision) ? evaluacion : null
}

const aMapa = (evaluaciones) => new Map((evaluaciones ?? []).map((e) => [e.revisionId, e]))

function estadoEfectivo(revision, evaluacion) {
  if (revision.estado === ESTADO_REVISION.RETIRADA) return ESTADO_REVISION.RETIRADA
  if (
    revision.estado === ESTADO_REVISION.ENTREGADA ||
    evaluacion?.estado === ESTADO_EVALUACION.ENVIADA
  ) {
    return ESTADO_REVISION.ENTREGADA
  }
  return ESTADO_REVISION.PENDIENTE
}

// HU-4 todavía no exporta una consulta de todas las revisiones. Sus ids son
// consecutivos desde 1, así que se recorren con obtenerRevision hasta el primer
// hueco. Cuando HU-4 exporte algo como obtenerRevisiones(), reemplazar esto.
const LIMITE_REVISIONES = 5000

function todasLasRevisiones() {
  const lista = []
  for (let id = 1; id <= LIMITE_REVISIONES; id += 1) {
    const revision = asignacion.obtenerRevision(id)
    if (!revision) break
    lista.push(revision)
  }
  return lista
}

// Cada revisión del revisor se muestra como una tarjeta de la bandeja.
function armarTarjeta(revision, trabajo, evaluacion) {
  if (!trabajo) return null

  const efectivo = estadoEfectivo(revision, evaluacion)
  const entregada = efectivo === ESTADO_REVISION.ENTREGADA
  const fechaEntrega = entregada
    ? (aLocal(evaluacion?.fechaEnvio) ?? revision.fechaEntrega ?? null)
    : null
  const vencida = asignacion.estaVencida({ ...revision, estado: efectivo })

  let estado = 'Pendiente'
  if (entregada) estado = 'Entregada'
  else if (vencida) estado = 'Vencida'

  return {
    revisionId: revision.id,
    trabajoId: trabajo.id,
    revisorId: revision.revisorId,
    codigo: trabajo.codigo,
    titulo: trabajo.titulo,
    resumen: trabajo.resumen ?? '',
    eje: trabajo.ejeNombre,
    tipo: trabajo.tipoNombre,
    enlaceDocumento: trabajo.enlaceDocumento ?? null,
    estado,
    fechaAsignacion: revision.fechaAsignacion,
    fechaLimite: revision.fechaLimite,
    fechaEntrega,
    dias: Math.abs(asignacion.diasDeDiferencia(revision.fechaLimite)),
    recomendacion: evaluacion?.recomendacion ?? null,
    tiempoEmpleado: entregada ? tiempoEmpleado(revision.fechaAsignacion, fechaEntrega) : null,
  }
}

const RANGO_ESTADO = { Vencida: 0, Pendiente: 1, Entregada: 2 }

function ordenBandeja(a, b) {
  if (a.estado !== b.estado) return RANGO_ESTADO[a.estado] - RANGO_ESTADO[b.estado]
  if (a.estado === 'Entregada') return (b.fechaEntrega ?? '').localeCompare(a.fechaEntrega ?? '')
  return a.fechaLimite.localeCompare(b.fechaLimite)
}

// Revisiones asignadas al revisor en sesión (las retiradas no se muestran).
export function armarBandeja(revisorId, evaluaciones) {
  if (revisorId === null || revisorId === undefined) return []

  const trabajos = new Map(asignacion.obtenerTrabajosRecibidos().map((t) => [t.id, t]))
  const mapa = aMapa(evaluaciones)

  return todasLasRevisiones()
    .filter((r) => r.revisorId === revisorId && r.estado !== ESTADO_REVISION.RETIRADA)
    .map((r) => armarTarjeta(r, trabajos.get(r.trabajoId), evaluacionDe(mapa, r)))
    .filter(Boolean)
    .sort(ordenBandeja)
}

// ---------------------------------------------------------------------------
// Consolidado del comité
// ---------------------------------------------------------------------------

// Busca el trabajo por el :id de la ruta (id numérico o código TRB-2026-031).
export function buscarTrabajo(idParam) {
  return (
    asignacion
      .obtenerTrabajosRecibidos()
      .find((t) => String(t.id) === String(idParam) || t.codigo === idParam) ?? null
  )
}

// `evaluaciones` son las evaluaciones enviadas de ese trabajo (vienen del API).
export function armarConsolidado(trabajo, evaluaciones) {
  const mapa = aMapa(evaluaciones)
  const activas = todasLasRevisiones().filter(
    (r) => r.trabajoId === trabajo.id && r.estado !== ESTADO_REVISION.RETIRADA,
  )

  const revisiones = activas
    .map((r) => ({ revision: r, evaluacion: evaluacionDe(mapa, r) }))
    .filter(({ revision, evaluacion }) => estadoEfectivo(revision, evaluacion) === ESTADO_REVISION.ENTREGADA)
    .map(({ revision, evaluacion }) => ({
      revision,
      evaluacion,
      fechaEntrega: aLocal(evaluacion?.fechaEnvio) ?? revision.fechaEntrega ?? '',
    }))
    .sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega))
    .map(({ revision, evaluacion, fechaEntrega }, indice) => ({
      revisionId: revision.id,
      etiqueta: `Revisor ${indice + 1}`,
      nombre: asignacion.nombreVisible(asignacion.obtenerUsuario(revision.revisorId)),
      puntajes: evaluacion?.puntajes ?? {},
      ponderado: evaluacion?.ponderado ?? null, // lo calcula el API
      recomendacion: evaluacion?.recomendacion ?? null,
      comentarioAutor: evaluacion?.comentariosAutor ?? '',
      fechaEntrega,
    }))

  const autor = asignacion.obtenerUsuario(trabajo.autorPrincipalId)
  const coautores = trabajo.coautores?.length ?? 0
  const nombreAutor = autor ? asignacion.nombreVisible(autor) : 'Autor no encontrado'
  const autores = coautores
    ? `${nombreAutor} y ${plural(coautores, 'coautor', 'coautores')}`
    : nombreAutor

  return {
    trabajo: {
      id: trabajo.id,
      codigo: trabajo.codigo,
      titulo: trabajo.titulo,
      eje: trabajo.ejeNombre,
      tipo: trabajo.tipoNombre,
      autores,
      enlaceDocumento: trabajo.enlaceDocumento ?? null,
      revisoresAsignados: activas.length,
    },
    revisiones,
  }
}

// Pasa las marcas de tiempo de una evaluación o decisión del API a hora local.
export const conFechasLocales = (registro) =>
  registro && {
    ...registro,
    fechaEnvio: aLocal(registro.fechaEnvio),
    borradorGuardado: aLocal(registro.borradorGuardado),
    fechaPublicacion: aLocal(registro.fechaPublicacion),
  }
