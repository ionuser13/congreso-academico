import {
  esPuntajeValido,
  formatearFecha,
  formatearHora,
  promedioPonderado,
} from '../../services/revisionService'
import { abrirDocumento } from '../../utils/documento'
import { TONOS } from '../../utils/recomendaciones'
import './EvaluacionRevision.css'

// Vista de solo lectura de una evaluación ya enviada: sin campos editables.
function EvaluacionSoloLectura({ trabajo, evaluacion, criterios, onVolver }) {
  const puntajes = evaluacion?.puntajes ?? {}
  const comentariosCriterios = evaluacion?.comentariosCriterios ?? {}
  const recomendacion = evaluacion?.recomendacion ?? trabajo.recomendacion
  const promedio = promedioPonderado(puntajes, criterios)

  const hora = formatearHora(trabajo.fechaEntrega)
  const momentoEnvio = hora
    ? `${formatearFecha(trabajo.fechaEntrega)} · ${hora}`
    : formatearFecha(trabajo.fechaEntrega)

  return (
    <main className="ev-page">
      <div className="ev-container">
        <div className="ev-banner" role="status">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path
              d="M5.5 10.5l3 3 6-6.5"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p>
            Evaluación enviada el {formatearFecha(trabajo.fechaEntrega)}
            {hora ? ` a las ${hora}` : ''}. Ya no admite cambios; si necesita corregirla,
            solicítelo al comité.
          </p>
        </div>

        <section className="ev-cabecera">
          <div className="ev-cabecera-main">
            <div className="ev-meta">
              <span className="ev-id">{trabajo.codigo}</span>
              <span className="ev-tag ev-tag-eje">{trabajo.eje}</span>
              <span className="ev-tag ev-tag-tipo">{trabajo.tipo}</span>
              <span className="ev-tag ev-tag-estado">Solo lectura</span>
            </div>
            <h1>{trabajo.titulo}</h1>
          </div>

          <div className="ev-cabecera-lado">
            <button
              type="button"
              className="ev-btn ev-btn-secundario"
              onClick={() => abrirDocumento(trabajo.enlaceDocumento)}
            >
              Abrir documento
            </button>
            {recomendacion && (
              <span
                className={`ev-recomendacion-badge ev-opcion--${
                  TONOS[recomendacion] ?? 'observaciones'
                }`}
              >
                Recomendación: {recomendacion.toLowerCase()}
              </span>
            )}
          </div>
        </section>

        <div className="ev-form">
          <section className="ev-principal">
            <div className="ev-tabla-wrapper">
              <table className="ev-tabla ev-tabla--lectura">
                <thead>
                  <tr>
                    <th>CRITERIO</th>
                    <th>PESO</th>
                    <th>PUNTAJE</th>
                    <th>COMENTARIO DEL CRITERIO</th>
                  </tr>
                </thead>
                <tbody>
                  {criterios.map((criterio) => (
                    <tr key={criterio.clave}>
                      <td className="ev-criterio-texto">{criterio.nombre}</td>
                      <td>{criterio.peso} %</td>
                      <td className="ev-puntaje-texto">
                        {esPuntajeValido(puntajes[criterio.clave]) ? puntajes[criterio.clave] : '—'}
                      </td>
                      <td className="ev-comentario-texto">
                        {comentariosCriterios[criterio.clave] || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ev-promedio">
              <span>Promedio ponderado</span>
              <strong>{promedio === null ? '—' : promedio.toFixed(1)}</strong>
            </div>
          </section>

          <aside className="ev-lateral">
            <section className="ev-datos">
              <h2>DATOS DE LA ENTREGA</h2>
              <dl>
                <div>
                  <dt>Enviada</dt>
                  <dd>{momentoEnvio}</dd>
                </div>
                <div>
                  <dt>Fecha límite</dt>
                  <dd>{formatearFecha(trabajo.fechaLimite)}</dd>
                </div>
                <div>
                  <dt>Tiempo empleado</dt>
                  <dd>{trabajo.tiempoEmpleado ?? '—'}</dd>
                </div>
              </dl>
            </section>

            <p className="ev-aviso-lectura">
              Los campos se muestran como texto: en modo lectura no hay controles de edición ni
              botón de envío.
            </p>
          </aside>

          <section className="ev-comentarios">
            <article className="ev-lectura-card">
              <h2>COMENTARIOS AL AUTOR</h2>
              <p>{evaluacion?.comentariosAutor || '—'}</p>
            </article>

            <article className="ev-lectura-card">
              <h2>OBSERVACIONES AL COMITÉ (CONFIDENCIAL)</h2>
              <p>{evaluacion?.notasComite || '—'}</p>
            </article>
          </section>

          <div className="ev-lectura-pie">
            <button type="button" className="ev-btn ev-btn-secundario" onClick={onVolver}>
              Volver a la bandeja
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default EvaluacionSoloLectura
