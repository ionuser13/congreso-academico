import { useSyncExternalStore } from 'react'
import { obtenerVersion, suscribir } from '../../asignacion/services/asignacionService'

// Devuelve un número que cambia cuando HU-4 modifica las asignaciones, para que
// las vistas de HU-5 se vuelvan a dibujar con las asignaciones al día.
export const useVersionAsignacion = () => useSyncExternalStore(suscribir, obtenerVersion)
