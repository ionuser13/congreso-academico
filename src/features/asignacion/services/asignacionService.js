// HU-4 — Capa de acceso a datos de la asignación de revisiones.
//
// Segunda entrega: los datos vienen del API REST. Las pantallas siguen
// llamando a las mismas funciones que en la primera entrega, así que los
// componentes casi no cambiaron: lo que antes leía un JSON, ahora pide al API
// y lo guarda en una caché en memoria que las vistas leen de forma síncrona.
//
//   /revisiones/carga-revisores     carga de cada revisor      (HU-4, mío)
//   /revisiones/seguimiento         pendientes + totales       (HU-4, mío)
//   /revisiones/resumen-trabajos    revisiones por trabajo     (HU-4, mío)
//   /revisiones/candidatos/:id      candidatos con conflicto   (HU-4, mío)
//   /revisiones                     crear y retirar            (HU-4, mío)
//   /revisiones/trabajos            trabajos recibidos         (HU-4, mío)
//   /usuarios                       autores de los trabajos    (HU-1)
//   /ediciones/1                    ejes, tipos y fechas       (HU-2)
//
// El listado de trabajos sale de /revisiones/trabajos (HU-4). No se usa el
// GET /trabajos de HU-3 porque ese devuelve solo los trabajos del usuario
// logueado y responde 403 al rol comité. Si algún día HU-3 expone un listado
// para el comité, se cambia una sola función: cargarTrabajosRecibidos().
// El JSON local queda como respaldo si el endpoint no responde.
import api from '../../../api/base';
import { obtenerEdicion } from '../../../services/edicionService';
import trabajosLocales from '../../../shared/mocks/trabajos.json';

export const ESTADO_TRABAJO = {
  BORRADOR: 'borrador',
  ENVIADO: 'enviado',
  EN_REVISION: 'en_revision',
  ACEPTADO: 'aceptado',
  RECHAZADO: 'rechazado',
};

export const ETIQUETA_ESTADO_TRABAJO = {
  borrador: 'Borrador',
  enviado: 'Enviado',
  en_revision: 'En revisión',
  aceptado: 'Aceptado',
  rechazado: 'Rechazado',
};

export const ESTADO_REVISION = {
  PENDIENTE: 'pendiente',
  ENTREGADA: 'entregada',
  RETIRADA: 'retirada',
};

export const MIN_REVISORES = 2;
export const MAX_REVISORES = 3;

export const CONFLICTO = {
  NINGUNO: 'ninguno',
  COAUTORIA: 'coautoria',
  INSTITUCION: 'institucion',
};

export const ETIQUETA_CONFLICTO = {
  ninguno: 'Sin conflicto',
  coautoria: 'Coautor del trabajo',
  institucion: 'Misma institución',
};

// ---------------------------------------------------------------------------
// Caché y suscripción
// ---------------------------------------------------------------------------
// Las vistas se enteran de los cambios igual que antes: con
// useSyncExternalStore(suscribir, obtenerVersion).

const cache = {
  revisores: [],
  trabajos: [],
  revisiones: [],
  seguimiento: [],
  totales: { total: 0, entregadas: 0, pendientesEnPlazo: 0, vencidas: 0 },
  resumenPorTrabajo: new Map(),
  usuarios: new Map(),
  fechaReferencia: null,
};

let version = 0;
let cargando = false;
let errorCarga = null;
let cargaIniciada = false;

const suscriptores = new Set();

const notificar = () => {
  version += 1;
  suscriptores.forEach((fn) => fn());
};

export function suscribir(fn) {
  suscriptores.add(fn);
  // La primera vista que se monta dispara la carga.
  if (!cargaIniciada) cargarDatos();
  return () => suscriptores.delete(fn);
}

export const obtenerVersion = () => version;
export const estaCargando = () => cargando;
export const obtenerErrorCarga = () => errorCarga;

// Catálogos de HU-2. Se exportan con `let` para que las vistas vean el valor
// actualizado cuando llegue la respuesta del API (enlaces vivos de ES modules).
export let ejes = [];
export let tiposTrabajo = [];
let fechasLimite = [];
let estadoEdicionActual = 'En revisión';

// ---------------------------------------------------------------------------
// Carga desde el API
// ---------------------------------------------------------------------------

async function cargarCatalogos() {
  try {
    const edicion = await obtenerEdicion(1);
    ejes = edicion?.ejesTematicos ?? [];
    tiposTrabajo = edicion?.tiposTrabajo ?? [];
    fechasLimite = edicion?.fechasLimite ?? [];
    estadoEdicionActual = edicion?.estadoEtiqueta ?? estadoEdicionActual;
  } catch {
    // Si HU-2 no responde, las vistas siguen funcionando sin los nombres.
    ejes = ejes.length ? ejes : [];
    tiposTrabajo = tiposTrabajo.length ? tiposTrabajo : [];
  }
}

async function cargarUsuarios() {
  try {
    const lista = await api.get('/usuarios');
    cache.usuarios = new Map((lista ?? []).map((u) => [u.id, u]));
  } catch {
    cache.usuarios = new Map();
  }
}

// PENDIENTE HU-3: reemplazar por `await api.get('/trabajos')`.
// Trae los trabajos del API. Si ese endpoint no está en la rama que se esté
// corriendo, se queda con el JSON local en vez de tumbar toda la carga.
async function cargarTrabajosRecibidos() {
  try {
    const trabajos = await api.get('/revisiones/trabajos');
    cache.trabajos = (trabajos ?? []).map((t) => ({
      ...t,
      autorPrincipalId: t.autorPrincipal?.id ?? null,
    }));
  } catch {
    cache.trabajos = [];
  }
}

// Si el API respondió, se usa lo del servidor; si no, el JSON local, para que
// las vistas sigan dibujándose aunque falte ese endpoint.
function cargarTrabajos() {
  return cache.trabajos.length ? cache.trabajos : trabajosLocales;
}

export async function cargarDatos() {
  if (cargando) return;
  cargaIniciada = true;
  cargando = true;
  errorCarga = null;
  notificar();

  try {
    const [, , seguimiento, revisores, resumen, revisiones] = await Promise.all([
      cargarCatalogos(),
      cargarUsuarios(),
      api.get('/revisiones/seguimiento'),
      api.get('/revisiones/carga-revisores'),
      api.get('/revisiones/resumen-trabajos'),
      // Incluye las retiradas: HU-5 recorre los ids y no debe encontrar huecos.
      api.get('/revisiones?incluirRetiradas=true'),
      cargarTrabajosRecibidos(),
    ]);

    cache.revisiones = revisiones ?? [];
    cache.seguimiento = seguimiento?.pendientes ?? [];
    cache.totales = seguimiento?.totales ?? cache.totales;
    cache.fechaReferencia = seguimiento?.fechaReferencia ?? null;
    cache.revisores = revisores ?? [];
    cache.resumenPorTrabajo = new Map((resumen ?? []).map((r) => [r.trabajoId, r]));
  } catch (error) {
    errorCarga = error?.message || 'No se pudo conectar con el servidor.';
  } finally {
    cargando = false;
    notificar();
  }
}

export const recargar = () => cargarDatos();

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

export function formatearFecha(iso) {
  if (!iso) return '';
  const [anio, mes, dia] = String(iso).slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

// El API ya calcula el vencimiento con su propia fecha de referencia. Antes
// esto era la constante FECHA_REFERENCIA; ahora es una función porque el valor
// llega del servidor (y hasta que llega se usa la fecha de hoy).
export const fechaReferencia = () =>
  cache.fechaReferencia || new Date().toISOString().slice(0, 10);

const fechaCorte = fechaReferencia;

export function diasDeDiferencia(isoFecha, desde = fechaCorte()) {
  if (!isoFecha) return 0;
  const limite = new Date(`${String(isoFecha).slice(0, 10)}T00:00:00`);
  const corte = new Date(`${String(desde).slice(0, 10)}T00:00:00`);
  return Math.round((limite - corte) / 86400000);
}

export function estaVencida(revision) {
  if (typeof revision?.vencida === 'boolean') return revision.vencida;
  return revision?.estado === ESTADO_REVISION.PENDIENTE &&
    diasDeDiferencia(revision?.fechaLimite) < 0;
}

const nombrePorId = (lista, id) => lista.find((x) => x.id === id)?.nombre ?? '—';
export const nombreEje = (id) => nombrePorId(ejes, id);
export const nombreTipo = (id) => nombrePorId(tiposTrabajo, id);

export function fechaLimiteRevision() {
  return fechasLimite.find((f) => f.id === 'revision')?.fecha ?? '2026-10-20';
}

export function estadoEdicion() {
  return estadoEdicionActual;
}

export function obtenerUsuario(id) {
  return cache.usuarios.get(id) ?? null;
}

export function nombreVisible(usuario) {
  if (!usuario) return 'Revisor no encontrado';
  return `${usuario.nombres} ${usuario.apellidos}`.trim();
}

// ---------------------------------------------------------------------------
// Consultas (síncronas: leen la caché que llenó cargarDatos)
// ---------------------------------------------------------------------------

export function obtenerTrabajosRecibidos() {
  return cargarTrabajos()
    .filter((t) => t.estado !== ESTADO_TRABAJO.BORRADOR)
    .map((t) => {
      const conteo = cache.resumenPorTrabajo.get(t.id) ?? { asignadas: 0, entregadas: 0, vencidas: 0 };
      return {
        ...t,
        ejeNombre: nombreEje(t.ejeId),
        tipoNombre: nombreTipo(t.tipoId),
        autorPrincipal: obtenerUsuario(t.autorPrincipalId),
        revisionesAsignadas: conteo.asignadas,
        revisionesEntregadas: conteo.entregadas,
        revisionesVencidas: conteo.vencidas,
      };
    });
}

export function obtenerTrabajo(id) {
  return obtenerTrabajosRecibidos().find((t) => t.id === Number(id)) ?? null;
}

export function resumenTrabajos() {
  const lista = obtenerTrabajosRecibidos();
  return {
    enviados: lista.length,
    enRevision: lista.filter((t) => t.estado === ESTADO_TRABAJO.EN_REVISION).length,
    sinRevisores: lista.filter((t) => t.revisionesAsignadas === 0).length,
    conDecision: lista.filter(
      (t) => t.estado === ESTADO_TRABAJO.ACEPTADO || t.estado === ESTADO_TRABAJO.RECHAZADO,
    ).length,
  };
}

export function obtenerRevisores() {
  return cache.revisores.map((r) => ({
    ...r,
    lineasNombres: (r.lineasInteres ?? []).map(nombreEje),
  }));
}

export function obtenerSeguimiento() {
  return cache.seguimiento.map((r) => {
    const trabajo = cargarTrabajos().find((t) => t.id === r.trabajoId);
    return {
      ...r,
      trabajoCodigo: trabajo?.codigo ?? `#${r.trabajoId}`,
      trabajoTitulo: trabajo?.titulo ?? 'Trabajo no encontrado',
    };
  });
}

export function totalesRevisiones() {
  return cache.totales;
}

// Consulta de las asignaciones. La usa HU-5 para armar la bandeja del revisor.
export function obtenerRevisiones() {
  return cache.revisiones;
}

export function obtenerRevision(id) {
  return cache.revisiones.find((r) => r.id === Number(id)) ?? null;
}

// ---------------------------------------------------------------------------
// Conflicto de interés
// ---------------------------------------------------------------------------
// La detección vive en el servidor. Esta copia en el cliente solo se usa como
// respaldo mientras el API de HU-3 no esté integrado, porque sin la tabla de
// trabajos el servidor no puede verificar quiénes son los autores.

function idsDeAutores(trabajo) {
  const ids = [trabajo?.autorPrincipalId];
  (trabajo?.coautores ?? []).forEach((c) => c.usuarioId != null && ids.push(c.usuarioId));
  return ids.filter((x) => x != null);
}

function institucionesDelTrabajo(trabajo) {
  const autor = obtenerUsuario(trabajo?.autorPrincipalId);
  const lista = autor ? [autor.institucion] : [];
  (trabajo?.coautores ?? []).forEach((c) => c.institucion && lista.push(c.institucion));
  return lista;
}

export function detectarConflicto(trabajo, revisor) {
  if (!trabajo || !revisor) return CONFLICTO.NINGUNO;
  if (idsDeAutores(trabajo).includes(revisor.id)) return CONFLICTO.COAUTORIA;
  const correos = (trabajo.coautores ?? []).map((c) => String(c.correo ?? '').toLowerCase());
  if (correos.includes(String(revisor.correo ?? '').toLowerCase())) return CONFLICTO.COAUTORIA;
  if (institucionesDelTrabajo(trabajo).includes(revisor.institucion)) return CONFLICTO.INSTITUCION;
  return CONFLICTO.NINGUNO;
}

// Devuelve { candidatos, desdeServidor }.
// desdeServidor === false significa que el API no pudo verificar el conflicto
// porque falta HU-3, y la lista se calculó en el navegador.
export async function candidatosPara(trabajoId) {
  try {
    const candidatos = await api.get(`/revisiones/candidatos/${trabajoId}`);
    // El API devuelve las líneas de interés como ids de eje; la tabla del
    // modal muestra los nombres, que salen del catálogo de HU-2.
    return {
      candidatos: (candidatos ?? []).map((r) => ({
        ...r,
        lineasNombres: (r.lineasInteres ?? []).map(nombreEje),
      })),
      desdeServidor: true,
    };
  } catch (error) {
    if (error?.codigo !== 'HU3_PENDIENTE') throw error;

    const trabajo = obtenerTrabajo(trabajoId);
    const asignados = cache.seguimiento
      .filter((r) => r.trabajoId === Number(trabajoId))
      .map((r) => r.revisorId);

    const orden = { ninguno: 0, institucion: 1, coautoria: 2 };
    const candidatos = obtenerRevisores()
      .filter((r) => !asignados.includes(r.id))
      .map((r) => {
        const conflicto = detectarConflicto(trabajo, r);
        return { ...r, conflicto, etiquetaConflicto: ETIQUETA_CONFLICTO[conflicto] };
      })
      .sort((a, b) =>
        a.conflicto !== b.conflicto
          ? orden[a.conflicto] - orden[b.conflicto]
          : a.pendientes - b.pendientes);

    return { candidatos, desdeServidor: false };
  }
}

// ---------------------------------------------------------------------------
// Escrituras
// ---------------------------------------------------------------------------

export async function asignarRevisores({ trabajoIds, revisorIds, fechaLimite, justificacion = null }) {
  const respuesta = await api.post('/revisiones', {
    trabajoIds,
    revisorIds,
    fechaLimite,
    justificacion,
  });
  await cargarDatos();
  return respuesta;
}

export async function retirarRevisor({ revisionId, motivo, revisorReemplazoId = null, fechaLimite = null }) {
  const respuesta = await api.put(`/revisiones/${revisionId}/retiro`, {
    motivo,
    revisorReemplazoId,
    fechaLimite,
  });
  await cargarDatos();
  return respuesta;
}

export function fechaLimiteParaReemplazo(fechaLimiteOriginal) {
  return diasDeDiferencia(fechaLimiteOriginal) < 0 ? fechaLimiteRevision() : fechaLimiteOriginal;
}
