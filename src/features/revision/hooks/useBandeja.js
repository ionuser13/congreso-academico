import { useMemo } from 'react'
import { listarEvaluaciones } from '../services/revisionApi'
import { armarBandeja } from '../services/revisionService'
import { useDatos } from './useDatos'
import { useVersionAsignacion } from './useVersionAsignacion'

// Tarjetas de la bandeja del revisor en sesión: las asignaciones salen de HU-4
// y el estado de cada evaluación, del API.
export function useBandeja(revisorId) {
  const version = useVersionAsignacion()
  const { datos, cargando, error, recargar } = useDatos(
    () => (revisorId == null ? Promise.resolve([]) : listarEvaluaciones({ revisorId })),
    [revisorId],
  )

  const tarjetas = useMemo(
    // `version` fuerza a recalcular cuando HU-4 cambia las asignaciones
    () => (datos ? armarBandeja(revisorId, datos) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [datos, revisorId, version],
  )

  return { tarjetas, cargando, error, recargar }
}
