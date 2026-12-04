import './ConsolidadoTrabajo.css'

// Cuatro indicadores del consolidado: promedio, dispersión, aceptaciones y última entrega.
function ResumenConsolidado({ promedio, dispersion, aceptan, conObservaciones, total, ultimaEntrega }) {
  return (
    <section className="co-resumen" aria-label="Resumen del consolidado">
      <article className="co-stat co-stat--primario">
        <span>PUNTAJE PROMEDIO</span>
        <strong>{promedio === null ? '—' : promedio.toFixed(1)}</strong>
        <small>de 20</small>
      </article>

      <article className="co-stat co-stat--acento">
        <span>DISPERSIÓN</span>
        <strong>{dispersion === null ? '—' : dispersion.toFixed(1)}</strong>
        <small>diferencia máx.</small>
      </article>

      <article className="co-stat co-stat--exito">
        <span>RECOMIENDAN ACEPTAR</span>
        <strong>
          {aceptan} de {total}
        </strong>
        <small>{conObservaciones} con observaciones</small>
      </article>

      <article className="co-stat co-stat--info">
        <span>ÚLTIMA ENTREGA</span>
        <strong>
          {ultimaEntrega ? `${ultimaEntrega.slice(8, 10)}/${ultimaEntrega.slice(5, 7)}` : '—'}
        </strong>
        <small>{ultimaEntrega ? ultimaEntrega.slice(0, 4) : ''}</small>
      </article>
    </section>
  )
}

export default ResumenConsolidado
