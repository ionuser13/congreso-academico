import { obtenerEvaluacion } from '../../services/revisionApi'
import { conFechasLocales } from '../../services/revisionService'
import { useDatos } from '../../hooks/useDatos'
import EstadoCarga from '../EstadoCarga/EstadoCarga'
import EvaluacionFormulario from './EvaluacionFormulario'
import EvaluacionSoloLectura from './EvaluacionSoloLectura'

// Pantalla de una revisión: formulario si está pendiente o vencida, solo
// lectura si ya se envió. La evaluación guardada (borrador o enviada) se pide
// al API. `onCambio` avisa a la bandeja que hubo un cambio para que se actualice.
function EvaluacionRevision({ trabajo, criterios, onVolver, onCambio }) {
  const { datos: evaluacion, cargando, error, recargar } = useDatos(
    async () => conFechasLocales(await obtenerEvaluacion(trabajo.revisionId)),
    [trabajo.revisionId, trabajo.estado],
  )

  if (cargando || error) {
    return <EstadoCarga error={error} onReintentar={recargar} texto="Cargando la evaluación…" />
  }

  if (trabajo.estado === 'Entregada') {
    return (
      <EvaluacionSoloLectura
        trabajo={trabajo}
        evaluacion={evaluacion}
        criterios={criterios}
        onVolver={onVolver}
      />
    )
  }

  return (
    <EvaluacionFormulario
      key={trabajo.revisionId}
      trabajo={trabajo}
      evaluacion={evaluacion}
      criterios={criterios}
      onVolver={onVolver}
      onCambio={onCambio}
    />
  )
}

export default EvaluacionRevision
