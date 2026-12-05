// src/features/envioTrabajos/services/clienteApi.js
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

// TEMPORAL (opción B): el backend identifica al usuario por X-Usuario-Id. No verifica identidad.
let usuarioId = null;
export const fijarUsuario = (id) => { usuarioId = id; };

export class ErrorHttp extends Error {
  constructor(status, codigo, mensaje, campos) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
    this.campos = campos;
  }
}

export async function peticion(metodo, ruta, cuerpo) {
  let resp;
  try {
    resp = await fetch(`${BASE}${ruta}`, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(usuarioId ? { 'X-Usuario-Id': String(usuarioId) } : {}),
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorHttp(0, 'SIN_CONEXION', 'No se pudo conectar con el servidor. Intente de nuevo.');
  }

  let datos = null;
  try { datos = await resp.json(); } catch { /* respuesta sin JSON */ }

  if (!resp.ok) {
    // Acepta el formato de HU-3 { error, mensaje, campos } y el de HU-1 { codigo, message }.
    throw new ErrorHttp(
      resp.status,
      datos?.error ?? datos?.codigo ?? 'ERROR',
      datos?.mensaje ?? datos?.message ?? 'Ocurrió un error inesperado.',
      datos?.campos,
    );
  }
  return datos;
}