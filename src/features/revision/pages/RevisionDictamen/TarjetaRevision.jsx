import { textoPlazo } from '../../services/revisionService'
import './RevisionDictamen.css'

// Tarjeta de una revisión asignada en la bandeja del revisor.
function TarjetaRevision({ trabajo, onAbrir }) {
  const estado = trabajo.estado.toLowerCase()

  return (
    <article className="revision-work-card">
      <div className="revision-work-meta">
        <span className="revision-work-id">{trabajo.codigo}</span>
        <span className={`revision-status status-${estado}`}>
          {trabajo.estado === 'Pendiente' ? 'Revisión pendiente' : trabajo.estado}
        </span>
      </div>

      <h3>{trabajo.titulo}</h3>

      <div className="revision-work-tags">
        <span className="tag-eje">{trabajo.eje}</span>
        <span className="tag-tipo">{trabajo.tipo}</span>
      </div>

      <div className="revision-work-footer">
        <p className={`revision-work-deadline deadline-${estado}`}>{textoPlazo(trabajo)}</p>

        {trabajo.estado === 'Entregada' ? (
          <button type="button" className="revision-work-link" onClick={onAbrir}>
            Ver evaluación
          </button>
        ) : (
          <button type="button" className="revision-work-action" onClick={onAbrir}>
            {trabajo.estado === 'Vencida' ? 'Evaluar ahora' : 'Evaluar'}
          </button>
        )}
      </div>
    </article>
  )
}

export default TarjetaRevision
