import { TONOS } from '../../utils/recomendaciones'
import './ConsolidadoTrabajo.css'

const media = (valores) => valores.reduce((suma, valor) => suma + valor, 0) / valores.length

// Tabla de puntajes por revisor y criterio, con el promedio por criterio al pie.
// Los criterios y sus pesos son los de la edición (HU-2).
function TablaConsolidado({ criterios, revisiones, promedioGeneral }) {
  const conNota = revisiones.filter((r) => r.ponderado !== null)

  return (
    <section className="co-tabla-card">
      <div className="co-tabla-wrapper">
        <table className="co-tabla">
          <thead>
            <tr>
              <th>REVISOR</th>
              {criterios.map((c) => (
                <th key={c.clave} className="co-num">
                  {c.nombreCorto.toUpperCase()} {c.peso} %
                </th>
              ))}
              <th className="co-num">PONDERADO</th>
              <th className="co-num">RECOMENDACIÓN</th>
            </tr>
          </thead>
          <tbody>
            {revisiones.map((revision) => (
              <tr key={revision.revisionId}>
                <td className="co-revisor">
                  {revision.etiqueta} · {revision.nombre}
                </td>
                {criterios.map((c) => (
                  <td key={c.clave} className="co-num">
                    {revision.puntajes[c.clave] ?? '—'}
                  </td>
                ))}
                <td className="co-num co-ponderado">
                  {revision.ponderado === null ? '—' : revision.ponderado.toFixed(1)}
                </td>
                <td className="co-num">
                  {revision.recomendacion ? (
                    <span
                      className={`co-badge co-tono--${TONOS[revision.recomendacion] ?? 'observaciones'}`}
                    >
                      {revision.recomendacion}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
            {revisiones.length === 0 && (
              <tr>
                <td colSpan={criterios.length + 3}>
                  Todavía no hay revisiones entregadas para este trabajo.
                </td>
              </tr>
            )}
          </tbody>
          {conNota.length > 0 && (
            <tfoot>
              <tr>
                <td className="co-revisor">Promedio por criterio</td>
                {criterios.map((c) => {
                  const valores = revisiones
                    .map((r) => r.puntajes[c.clave])
                    .filter((valor) => typeof valor === 'number')
                  return (
                    <td key={c.clave} className="co-num">
                      {valores.length > 0 ? media(valores).toFixed(1) : '—'}
                    </td>
                  )
                })}
                <td className="co-num co-ponderado co-ponderado-total">
                  {promedioGeneral === null ? '—' : promedioGeneral.toFixed(1)}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}

export default TablaConsolidado
