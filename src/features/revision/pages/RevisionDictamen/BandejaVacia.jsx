import { useNavigate } from 'react-router-dom'
import './RevisionDictamen.css'

// Estado vacío: el comité todavía no le asignó trabajos al revisor.
function BandejaVacia({ cierreRecepcion }) {
  const navigate = useNavigate()

  return (
    <main className="revision-page">
      <div className="revision-container">
        <section className="revision-heading">
          <div>
            <h1>Mi bandeja de revisión</h1>
            <p>Sin trabajos asignados por ahora</p>
          </div>
        </section>

        <section className="revision-vacio">
          <span className="revision-vacio-icono" aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <path
                d="M4.5 10.5l3.5 3.5 7.5-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h2>No tiene revisiones asignadas</h2>
          <p>
            El comité asigna los trabajos cuando cierra la recepción
            {cierreRecepcion ? `, el ${cierreRecepcion}` : ''}. Mantenga sus líneas de interés
            actualizadas para recibir trabajos afines.
          </p>
          <button
            type="button"
            className="revision-vacio-boton"
            onClick={() => navigate('/mi-cuenta')}
          >
            Actualizar mis líneas de interés
          </button>
        </section>
      </div>
    </main>
  )
}

export default BandejaVacia
