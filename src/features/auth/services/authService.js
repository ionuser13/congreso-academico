// HU-1 — Capa de acceso a datos de cuentas.
// Segunda entrega: los datos vienen del API REST (repositorio del backend),
// que los guarda en PostgreSQL. Las pantallas no cambiaron: siguen llamando
// a estas mismas funciones.
import api from '../../../api/base';

const CLAVE_SESION = 'congreso.sesion';

// Mismos valores que usa el API (se muestran en la interfaz).
export const MAX_INTENTOS = 5;
export const MINUTOS_VIGENCIA_ENLACE = 30;

const normalizarCorreo = (correo) => String(correo || '').trim().toLowerCase();
const normalizarCodigo = (codigo) => encodeURIComponent(String(codigo || '').trim().toUpperCase());

// ---------- Registro ----------

// GET /usuarios/existe?correo=  → validación en línea del formulario.
export async function existeCorreo(correo) {
  const { existe } = await api.get(`/usuarios/existe?correo=${encodeURIComponent(normalizarCorreo(correo))}`);
  return existe;
}

// POST /usuarios  → 201 con el usuario creado (sin contraseña).
export function registrarParticipante(datos) {
  return api.post('/usuarios', {
    nombres: datos.nombres,
    apellidos: datos.apellidos,
    correo: normalizarCorreo(datos.correo),
    contrasena: datos.contrasena,
    institucion: datos.institucion,
    carrera: datos.carrera,
    codigoAlumno: datos.codigoAlumno,
    rol: datos.rol,
  });
}

// GET /invitaciones/:codigo  → { codigo, correo, fechaVencimiento }
export function validarInvitacion(codigo) {
  return api.get(`/invitaciones/${normalizarCodigo(codigo)}`);
}

// POST /invitaciones/:codigo/registro  → el API toma el correo de la invitación.
export function registrarComite(codigo, datos) {
  return api.post(`/invitaciones/${normalizarCodigo(codigo)}/registro`, {
    nombres: datos.nombres,
    apellidos: datos.apellidos,
    institucion: datos.institucion,
    contrasena: datos.contrasena,
  });
}

// ---------- Inicio de sesión ----------
// El API controla los intentos fallidos y el bloqueo temporal.

// POST /usuarios/login  → 200 con el usuario · 401 (con "restantes") · 403 · 429
export function iniciarSesion(correo, contrasena) {
  return api.post('/usuarios/login', { correo: normalizarCorreo(correo), contrasena });
}

// ---------- Sesión ----------
// "Recordarme" guarda la sesión en localStorage; si no, en sessionStorage
// (se pierde al cerrar el navegador). Se guardan los datos públicos del
// usuario (nunca la contraseña) y al abrir la app se refrescan desde el API.

export function sesionRecordada() {
  return localStorage.getItem(CLAVE_SESION) !== null;
}

export function guardarSesion(usuario, recordar = sesionRecordada()) {
  const destino = recordar ? localStorage : sessionStorage;
  const otro = recordar ? sessionStorage : localStorage;
  otro.removeItem(CLAVE_SESION);
  destino.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

export function leerSesion() {
  try {
    const usuario =
      JSON.parse(sessionStorage.getItem(CLAVE_SESION)) ||
      JSON.parse(localStorage.getItem(CLAVE_SESION));
    return usuario?.id && usuario.estado === 'activo' ? usuario : null;
  } catch {
    return null;
  }
}

export function borrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  localStorage.removeItem(CLAVE_SESION);
}

// GET /usuarios/:id  → datos actuales de la cuenta.
export function obtenerCuenta(id) {
  return api.get(`/usuarios/${id}`);
}

// ---------- Mi cuenta ----------

// PUT /usuarios/:id
export function actualizarCuenta(id, cambios) {
  return api.put(`/usuarios/${id}`, {
    nombres: cambios.nombres,
    apellidos: cambios.apellidos,
    institucion: cambios.institucion,
    lineasInteres: cambios.lineasInteres,
  });
}

// PATCH /usuarios/:id/contrasena
export async function cambiarContrasena(id, actual, nueva) {
  await api.patch(`/usuarios/${id}/contrasena`, { actual, nueva });
}

// ---------- Recuperación de contraseña ----------
// No se envían correos reales (fuera del alcance): el API devuelve el enlace
// para la simulación. La respuesta es la misma exista o no el correo.

// POST /recuperacion  → { correo, enlace }
export function solicitarRecuperacion(correo) {
  return api.post('/recuperacion', { correo: normalizarCorreo(correo) });
}

// GET /recuperacion/:token  → el correo, o null si el enlace no es válido o venció.
export async function verificarTokenRecuperacion(token) {
  try {
    const { correo } = await api.get(`/recuperacion/${encodeURIComponent(token)}`);
    return correo;
  } catch {
    return null;
  }
}

// PUT /recuperacion/:token
export async function restablecerContrasena(token, nueva) {
  await api.put(`/recuperacion/${encodeURIComponent(token)}`, { contrasena: nueva });
}
