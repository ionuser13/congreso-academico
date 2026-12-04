import { RECOMENDACIONES } from '../../services/revisionService'
import { TONOS } from '../../utils/recomendaciones'
import './EvaluacionRevision.css'

// Las tres opciones de recomendación (Aceptar, con observaciones, Rechazar).
function SelectorRecomendacion({ valor, onCambio, error }) {
  return (
    <fieldset className="ev-recomendacion">
      <legend>RECOMENDACIÓN *</legend>
      {RECOMENDACIONES.map((opcion) => (
        <label
          key={opcion}
          className={`ev-opcion ev-opcion--${TONOS[opcion]} ${
            valor === opcion ? 'seleccionada' : ''
          }`}
        >
          <input
            type="radio"
            name="recomendacion"
            value={opcion}
            checked={valor === opcion}
            onChange={() => onCambio(opcion)}
          />
          {opcion}
        </label>
      ))}
      {error && (
        <span className="ev-error" role="alert">
          Seleccione una recomendación.
        </span>
      )}
    </fieldset>
  )
}

export default SelectorRecomendacion
