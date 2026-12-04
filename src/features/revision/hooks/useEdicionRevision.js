import { obtenerEdicion } from '../../../services/edicionService'
import { interpretarEdicion } from '../services/revisionService'
import { useDatos } from './useDatos'

// Criterios de evaluación y fechas de cierre, tal como los configuró el comité
// en HU-2 (vienen del API, no están escritos en el código).
export function useEdicionRevision() {
  return useDatos(async () => interpretarEdicion(await obtenerEdicion()), [])
}
