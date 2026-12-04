import { useCallback, useEffect, useState } from 'react'

// Carga datos asíncronos (del API) con useEffect y lleva el estado de la carga.
//   const { datos, cargando, error, recargar } = useDatos(() => api(...), [clave])
// `claves` son los valores que, al cambiar, vuelven a pedir los datos.
export function useDatos(cargar, claves) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: '' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true // evita actualizar el estado si el componente ya se desmontó
    cargar()
      .then((datos) => activo && setEstado({ datos, cargando: false, error: '' }))
      .catch((error) => activo && setEstado({ datos: null, cargando: false, error: error.message }))
    return () => {
      activo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...claves, intento])

  // Recargar en silencio conserva lo que ya se ve; solo tras un error vuelve a
  // mostrar "Cargando…", para que el botón Reintentar tenga respuesta visible.
  const recargar = useCallback(() => {
    setEstado((actual) => (actual.error ? { ...actual, cargando: true, error: '' } : actual))
    setIntento((n) => n + 1)
  }, [])

  return { ...estado, recargar }
}
