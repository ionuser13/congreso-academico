// URL del API (repositorio del backend).
// En local:      http://localhost:3005
// Desplegado:    la URL de Domains del proyecto del API en Vercel (termina en .vercel.app)
const URI = (import.meta.env.VITE_API_URL || 'http://localhost:3005').replace(/\/+$/, '')

// Misma clave con la que HU-1 (authService) guarda la sesión.
const CLAVE_SESION = 'congreso.sesion';

// Id del usuario logueado, o null si no hay sesión.
function idUsuarioSesion() {
  try {
    const usuario =
      JSON.parse(sessionStorage.getItem(CLAVE_SESION)) ||
      JSON.parse(localStorage.getItem(CLAVE_SESION));
    return usuario?.id ?? null;
  } catch {
    return null;
  }
}

// Hace la petición y devuelve el JSON.
// Si hay sesión, envía la cabecera X-Usuario-Id para que el API sepa quién
// hace la petición (la usa, por ejemplo, HU-3 para validar al autor).
// Si el API responde con error (400, 401, 403, 404, 409...), lanza un Error con:
//   codigo, message, status y los datos extra que mande el API (errores, campos, restantes).
async function peticion(ruta, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const idUsuario = idUsuarioSesion();
  if (idUsuario) headers['X-Usuario-Id'] = String(idUsuario);

  let respuesta;
  try {
    respuesta = await fetch(`${URI}${ruta}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const error = new Error('No se pudo conectar con el servidor. Intente nuevamente.');
    error.codigo = 'SIN_CONEXION';
    throw error;
  }

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    // Cada HU del API nombra el mensaje como "message" o "mensaje",
    // y el código como "codigo" o "error": se aceptan los dos.
    const mensaje = datos?.message || datos?.mensaje || 'Ocurrió un error en el servidor.';
    const error = new Error(mensaje);
    Object.assign(error, datos);
    error.message = mensaje;
    error.status = respuesta.status;
    error.codigo = datos?.codigo || datos?.error || 'ERROR_SERVIDOR';
    throw error;
  }
  return datos;
}

const get = (ruta) => peticion(ruta);
const post = (ruta, body) => peticion(ruta, { method: 'POST', body });
const put = (ruta, body) => peticion(ruta, { method: 'PUT', body });
const patch = (ruta, body) => peticion(ruta, { method: 'PATCH', body });
const remove = (ruta) => peticion(ruta, { method: 'DELETE' });

const api = { get, post, put, patch, remove };

export { URI };
export default api;
