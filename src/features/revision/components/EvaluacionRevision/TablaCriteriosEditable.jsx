import './EvaluacionRevision.css'

// Tabla del formulario: un puntaje (0–20) y un comentario por cada criterio.
function TablaCriteriosEditable({
  criterios,
  puntajes,
  comentarios,
  errorPuntaje,
  onPuntaje,
  onComentario,
}) {
  return (
    <div className="ev-tabla-wrapper">
      <table className="ev-tabla">
        <thead>
          <tr>
            <th>CRITERIO</th>
            <th>PESO</th>
            <th>PUNTAJE (0–20)</th>
            <th>COMENTARIO DEL CRITERIO</th>
          </tr>
        </thead>
        <tbody>
          {criterios.map((criterio) => {
            const error = errorPuntaje(criterio.clave)
            return (
              <tr key={criterio.clave}>
                <td className="ev-criterio-nombre">
                  <label htmlFor={`puntaje-${criterio.clave}`}>{criterio.nombre}</label>
                </td>
                <td className="ev-criterio-peso">{criterio.peso} %</td>
                <td>
                  <input
                    id={`puntaje-${criterio.clave}`}
                    className={`ev-puntaje ${error ? 'invalido' : ''}`}
                    type="number"
                    min="0"
                    max="20"
                    step="1"
                    placeholder="—"
                    value={puntajes[criterio.clave]}
                    aria-invalid={error ? 'true' : 'false'}
                    onChange={(e) => onPuntaje(criterio.clave, e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    className="ev-observacion"
                    rows="1"
                    placeholder="Escriba su comentario..."
                    aria-label={`Comentario de ${criterio.nombre}`}
                    value={comentarios[criterio.clave] ?? ''}
                    onChange={(e) => onComentario(criterio.clave, e.target.value)}
                  />
                  {error && (
                    <span className="ev-error" role="alert">
                      {error}
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default TablaCriteriosEditable
