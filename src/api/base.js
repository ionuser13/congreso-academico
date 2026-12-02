// URL del API (repositorio del backend).
// En local:      http://localhost:3005
// Desplegado:    la URL de Domains del proyecto del API en Vercel (termina en .vercel.app)
const URI = 'http://localhost:3005'

// Hace la petición y devuelve el JSON. Si el API responde con error
// (400, 401, 403, 404, 409...), lanza un Error con:
//   codigo, message, status y los datos extra que mande el API (errores, restantes).
async function peticion(ruta, { method = 'GET', body } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${URI}${ruta}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const error = new Error('No se pudo conectar con el servidor. Intente nuevamente.');
    error.codigo = 'SIN_CONEXION';
    throw error;
  }

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const error = new Error(datos?.message || 'Ocurrió un error en el servidor.');
    Object.assign(error, datos, { status: respuesta.status });
    error.codigo = datos?.codigo || 'ERROR_SERVIDOR';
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
