import { useMemo } from 'react'
import { listarEvaluaciones, obtenerDecision } from '../services/revisionApi'
import { armarConsolidado, buscarTrabajo, conFechasLocales } from '../services/revisionService'
import { useDatos } from './useDatos'
import { useVersionAsignacion } from './useVersionAsignacion'

// Consolidado de un trabajo para el comité. `idParam` es el :id de la ruta.
// Devuelve consolidado = null cuando el trabajo no existe en el proceso.
export function useConsolidado(idParam) {
  const version = useVersionAsignacion()
  const trabajo = useMemo(
    () => buscarTrabajo(idParam),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [idParam, version],
  )
  const trabajoId = trabajo?.id ?? null

  const { datos, cargando, error, recargar } = useDatos(async () => {
    if (trabajoId === null) return null
    const [evaluaciones, decision] = await Promise.all([
      listarEvaluaciones({ trabajoId, estado: 'enviada' }),
      obtenerDecision(trabajoId),
    ])
    return { evaluaciones, decision: conFechasLocales(decision) }
  }, [trabajoId])

  const consolidado = useMemo(
    () => (trabajo && datos ? armarConsolidado(trabajo, datos.evaluaciones) : null),
    [trabajo, datos],
  )

  return {
    trabajoExiste: trabajo !== null,
    consolidado,
    decision: datos?.decision ?? null,
    cargando,
    error,
    recargar,
  }
}
