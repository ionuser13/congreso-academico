import { useState } from 'react'
import { enviarEvaluacion, guardarBorrador } from '../../services/revisionApi'
import {
  cantidadValidos,
  esPuntajeValido,
  formatearFecha,
  formatearHora,
  prepararDatos,
  promedioPonderado,
  textoPlazo,
} from '../../services/revisionService'
import { abrirDocumento } from '../../utils/documento'
import SelectorRecomendacion from './SelectorRecomendacion'
import TablaCriteriosEditable from './TablaCriteriosEditable'
import './EvaluacionRevision.css'

const MENSAJE_PUNTAJE = 'Ingrese un puntaje entre 0 y 20.'

const vacios = (criterios) => Object.fromEntries(criterios.map((c) => [c.clave, '']))

const formatearBorrador = (iso) => `${formatearFecha(iso)} a las ${formatearHora(iso)}`

// Formulario de evaluación (revisión pendiente o vencida). Guarda el borrador y
// envía la evaluación llamando al API.
function EvaluacionFormulario({ trabajo, evaluacion, criterios, onVolver, onCambio }) {
  const [puntajes, setPuntajes] = useState({
    ...vacios(criterios),
    ...(evaluacion?.puntajes ?? {}),
  })
  const [comentariosCriterios, setComentariosCriterios] = useState({
    ...vacios(criterios),
    ...(evaluacion?.comentariosCriterios ?? {}),
  })
  const [recomendacion, setRecomendacion] = useState(evaluacion?.recomendacion ?? '')
  const [comentariosAutor, setComentariosAutor] = useState(evaluacion?.comentariosAutor ?? '')
  const [notasComite, setNotasComite] = useState(evaluacion?.notasComite ?? '')
  const [intentoEnvio, setIntentoEnvio] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cantidad = cantidadValidos(puntajes, criterios)
  const promedio = promedioPonderado(puntajes, criterios)
  const todosValidos = cantidad === criterios.length

  function errorPuntaje(clave) {
    const valor = puntajes[clave]
    if (valor === '') return intentoEnvio ? MENSAJE_PUNTAJE : ''
    return esPuntajeValido(valor) ? '' : MENSAJE_PUNTAJE
  }

  const errorRecomendacion = intentoEnvio && !recomendacion
  const errorComentarios = intentoEnvio && !comentariosAutor.trim()

  const obtenerDatos = () =>
    prepararDatos(
      { puntajes, comentariosCriterios, recomendacion, comentariosAutor, notasComite },
      trabajo,
    )

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setIntentoEnvio(true)
    setErrorEnvio('')

    if (!todosValidos || !recomendacion || !comentariosAutor.trim()) return

    setEnviando(true)
    try {
      await enviarEvaluacion(trabajo.revisionId, obtenerDatos())
      // La bandeja vuelve a pedir sus datos: esta revisión pasa a "Entregada"
      // y se muestra la vista de solo lectura.
      onCambio()
    } catch (error) {
      setErrorEnvio(error.message)
      setEnviando(false)
    }
  }

  async function manejarBorrador() {
    setErrorEnvio('')
    setEnviando(true)
    try {
      await guardarBorrador(trabajo.revisionId, obtenerDatos())
      onCambio()
      onVolver()
    } catch (error) {
      setErrorEnvio(error.message)
      setEnviando(false)
    }
  }

  return (
    <main className="ev-page">
      <div className="ev-container">
        <div className="ev-breadcrumb">
          <button type="button" onClick={onVolver}>
            Mi bandeja
          </button>
          <span>›</span>
          <button type="button" onClick={onVolver}>
            {trabajo.codigo}
          </button>
          <span>›</span>
          <span>Evaluación</span>
        </div>

        <section className="ev-cabecera">
          <div className="ev-cabecera-main">
            <div className="ev-meta">
              <span className="ev-id">{trabajo.codigo}</span>
              <span className="ev-tag ev-tag-eje">{trabajo.eje}</span>
              <span className="ev-tag ev-tag-tipo">{trabajo.tipo}</span>
            </div>
            <h1>{trabajo.titulo}</h1>
            <p className="ev-resumen">{trabajo.resumen}</p>
          </div>

          <div className="ev-cabecera-lado">
            <button
              type="button"
              className="ev-btn ev-btn-secundario"
              onClick={() => abrirDocumento(trabajo.enlaceDocumento)}
            >
              Abrir documento
            </button>
            <div className="ev-plazo">
              <strong className={`ev-plazo-${trabajo.estado.toLowerCase()}`}>
                {textoPlazo(trabajo)}
              </strong>
              <span>Revisión ciega: no verá los nombres de los autores.</span>
            </div>
          </div>
        </section>

        <form className="ev-form" onSubmit={manejarEnvio} noValidate>
          <section className="ev-principal">
            <TablaCriteriosEditable
              criterios={criterios}
              puntajes={puntajes}
              comentarios={comentariosCriterios}
              errorPuntaje={errorPuntaje}
              onPuntaje={(clave, valor) => setPuntajes((actuales) => ({ ...actuales, [clave]: valor }))}
              onComentario={(clave, valor) =>
                setComentariosCriterios((actuales) => ({ ...actuales, [clave]: valor }))
              }
            />

            <div className="ev-promedio">
              <span>
                Promedio ponderado provisional ({cantidad} de {criterios.length} criterios)
              </span>
              <strong>{promedio === null ? '—' : promedio.toFixed(1)}</strong>
            </div>
          </section>

          <aside className="ev-lateral">
            <SelectorRecomendacion
              valor={recomendacion}
              onCambio={setRecomendacion}
              error={errorRecomendacion}
            />
            <p className="ev-aviso">
              Los comentarios al autor se publican con el dictamen. Las observaciones al comité
              son confidenciales.
            </p>
          </aside>

          <section className="ev-comentarios">
            <div className="ev-campo">
              <label htmlFor="comentarios-autor">COMENTARIOS AL AUTOR *</label>
              <textarea
                id="comentarios-autor"
                rows="4"
                value={comentariosAutor}
                aria-invalid={errorComentarios ? 'true' : 'false'}
                className={errorComentarios ? 'invalido' : ''}
                onChange={(e) => setComentariosAutor(e.target.value)}
              />
              {errorComentarios && (
                <span className="ev-error" role="alert">
                  Escriba los comentarios para el autor.
                </span>
              )}
            </div>

            <div className="ev-campo">
              <label htmlFor="notas-comite">OBSERVACIONES AL COMITÉ (CONFIDENCIAL)</label>
              <textarea
                id="notas-comite"
                rows="4"
                value={notasComite}
                onChange={(e) => setNotasComite(e.target.value)}
              />
            </div>
          </section>

          <footer className="ev-footer">
            <p>
              {errorEnvio ? (
                <span className="ev-error" role="alert">
                  {errorEnvio}
                </span>
              ) : evaluacion?.borradorGuardado ? (
                `Borrador guardado el ${formatearBorrador(evaluacion.borradorGuardado)}`
              ) : (
                'Aún no has guardado un borrador.'
              )}
            </p>

            <div className="ev-acciones">
              <button
                type="button"
                className="ev-btn ev-btn-secundario"
                onClick={manejarBorrador}
                disabled={enviando}
              >
                Guardar borrador
              </button>
              <button type="submit" className="ev-btn ev-btn-primario" disabled={enviando}>
                {enviando ? 'Enviando…' : 'Enviar recomendación'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  )
}

export default EvaluacionFormulario
