import { useEffect, useRef, useState } from 'react'
import './DecisionFinalModal.css'

const OPCIONES = [
  {
    valor: 'Aceptar',
    tono: 'aceptar',
    descripcion: 'Pasa al programa del congreso.',
  },
  {
    valor: 'Rechazar',
    tono: 'rechazar',
    descripcion: 'No participa en esta edición.',
  },
]

// Convierte un comentario en una observación breve, en minúscula y sin punto final
function limpiarObservacion(texto) {
  const sinPunto = texto.trim().replace(/\.$/, '')
  return sinPunto.charAt(0).toLowerCase() + sinPunto.slice(1)
}

// Texto que se precarga a partir de lo que escribió cada revisor
function textoSugerido(decision, revisiones) {
  const observaciones = revisiones
    .map((r) => limpiarObservacion(r.comentarioAutor ?? ''))
    .filter(Boolean)
    .join('; ')

  const detalle = observaciones
    ? ` Los revisores señalan las siguientes observaciones: ${observaciones}.`
    : ''

  if (decision === 'Aceptar') {
    return `El comité acepta el trabajo para presentación oral.${
      observaciones
        ? ` Antes de la versión final, atienda las siguientes observaciones: ${observaciones}.`
        : ''
    }`
  }

  return `El comité no acepta el trabajo en esta edición.${detalle} Se invita a los autores a reformular el trabajo y presentarlo en una próxima edición.`
}

function DecisionFinalModal({
  trabajo,
  revisiones,
  promedio,
  decisionInicial = 'Aceptar',
  borrador,
  onCancelar,
  onGuardarBorrador,
  onPublicar,
}) {
  const [decision, setDecision] = useState(borrador?.decision ?? decisionInicial)
  const [texto, setTexto] = useState(
    borrador?.retroalimentacion ?? textoSugerido(decisionInicial, revisiones),
  )
  const [editado, setEditado] = useState(borrador?.editado ?? false)
  const [intentoPublicar, setIntentoPublicar] = useState(false)
  const [errorPublicar, setErrorPublicar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const dialogoRef = useRef(null)

  // El fondo no se desplaza mientras la ventana está abierta y el foco entra al diálogo
  useEffect(() => {
    const overflowPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogoRef.current?.focus()
    return () => {
      document.body.style.overflow = overflowPrevio
    }
  }, [])

  // Escape cierra la ventana
  useEffect(() => {
    function alPresionar(evento) {
      if (evento.key === 'Escape') onCancelar()
    }
    document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  }, [onCancelar])

  const errorTexto = intentoPublicar && !texto.trim()

  function cambiarDecision(nueva) {
    setDecision(nueva)
    // Si el comité no tocó el texto, se actualiza la sugerencia
    if (!editado) setTexto(textoSugerido(nueva, revisiones))
  }

  function restaurarTexto() {
    setTexto(textoSugerido(decision, revisiones))
    setEditado(false)
  }

  function obtenerDecision() {
    return { decision, retroalimentacion: texto, editado }
  }

  // Publicar y guardar llaman al API: la pantalla de atrás devuelve
  // { ok, error } y, si falló, el mensaje se muestra aquí.
  async function ejecutar(accion) {
    setErrorPublicar('')
    setGuardando(true)
    const resultado = await accion(obtenerDecision())
    if (resultado && !resultado.ok) {
      setErrorPublicar(resultado.error)
      setGuardando(false)
    }
  }

  function manejarPublicar() {
    setIntentoPublicar(true)
    if (!texto.trim()) return
    ejecutar(onPublicar)
  }

  function manejarGuardar() {
    ejecutar(onGuardarBorrador)
  }

  return (
    <div className="dm-overlay">
      <div
        className="dm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dm-titulo"
        tabIndex={-1}
        ref={dialogoRef}
      >
        <header className="dm-cabecera">
          <div>
            <h2 id="dm-titulo">Decisión final del comité</h2>
            <p className="dm-subtitulo">
              {trabajo.codigo} · promedio {promedio} · {revisiones.length}{' '}
              {revisiones.length === 1 ? 'revisión entregada' : 'revisiones entregadas'}
            </p>
          </div>
          <button
            type="button"
            className="dm-cerrar"
            aria-label="Cerrar"
            onClick={onCancelar}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3 3l10 10M13 3L3 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="dm-cuerpo">
          <fieldset className="dm-opciones">
            <legend className="dm-sr">Decisión</legend>
            {OPCIONES.map((opcion) => (
              <label
                key={opcion.valor}
                className={`dm-opcion dm-tono--${opcion.tono} ${
                  decision === opcion.valor ? 'seleccionada' : ''
                }`}
              >
                <input
                  type="radio"
                  name="decision-final"
                  value={opcion.valor}
                  checked={decision === opcion.valor}
                  onChange={() => cambiarDecision(opcion.valor)}
                />
                <span className="dm-opcion-texto">
                  <strong>{opcion.valor}</strong>
                  <small>{opcion.descripcion}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="dm-campo">
            <div className="dm-campo-cabecera">
              <label htmlFor="dm-retroalimentacion">
                RETROALIMENTACIÓN AL AUTOR *
              </label>
              <button
                type="button"
                className="dm-restaurar"
                onClick={restaurarTexto}
              >
                Restaurar texto de los revisores
              </button>
            </div>
            <textarea
              id="dm-retroalimentacion"
              rows="6"
              value={texto}
              aria-invalid={errorTexto ? 'true' : 'false'}
              className={errorTexto ? 'invalido' : ''}
              onChange={(e) => {
                setTexto(e.target.value)
                setEditado(true)
              }}
            />
            {errorTexto && (
              <span className="dm-error" role="alert">
                Escriba la retroalimentación para el autor.
              </span>
            )}
            {errorPublicar && (
              <span className="dm-error" role="alert">
                {errorPublicar}
              </span>
            )}
            <p className="dm-ayuda">
              Precargado con los comentarios al autor de los {revisiones.length}{' '}
              {revisiones.length === 1 ? 'revisor' : 'revisores'}. Puede
              editarlo antes de publicar.
            </p>
          </div>

          <p className="dm-aviso" role="note">
            Al publicar, el autor de correspondencia recibirá un correo y el
            resultado será visible en su detalle del trabajo. La decisión no se
            puede modificar después.
          </p>
        </div>

        <footer className="dm-pie">
          <button
            type="button"
            className="dm-btn dm-btn-secundario"
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button type="button" className="dm-enlace" onClick={manejarGuardar} disabled={guardando}>
            Guardar sin publicar
          </button>
          <button
            type="button"
            className="dm-btn dm-btn-primario"
            onClick={manejarPublicar}
            disabled={guardando}
          >
            {guardando ? 'Guardando…' : 'Publicar decisión'}
          </button>
        </footer>
      </div>
    </div>
  )
}

export default DecisionFinalModal
