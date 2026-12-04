import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DecisionFinalModal from '../../components/DecisionFinalModal/DecisionFinalModal'
import EstadoCarga from '../../components/EstadoCarga/EstadoCarga'
import { useConsolidado } from '../../hooks/useConsolidado'
import { useEdicionRevision } from '../../hooks/useEdicionRevision'
import { guardarBorradorDecision, publicarDecision } from '../../services/revisionApi'
import { formatearFecha } from '../../services/revisionService'
import { abrirDocumento } from '../../utils/documento'
import { TONOS } from '../../utils/recomendaciones'
import ComentariosReunidos from './ComentariosReunidos'
import ResumenConsolidado from './ResumenConsolidado'
import TablaConsolidado from './TablaConsolidado'
import './ConsolidadoTrabajo.css'

const RUTA_TRABAJOS = '/trabajos-recibidos'

const media = (valores) => valores.reduce((suma, valor) => suma + valor, 0) / valores.length

// Consolidado de un trabajo para el comité (HU-5). Las revisiones entregadas y
// la decisión vienen del API; el trabajo se busca con el :id de la ruta.
function ConsolidadoTrabajo() {
  const { id } = useParams()
  const navigate = useNavigate()
  const datos = useConsolidado(id)
  const edicion = useEdicionRevision()

  const [modalAbierto, setModalAbierto] = useState(false)
  const cerrarModal = useCallback(() => setModalAbierto(false), [])

  const volver = () => navigate(RUTA_TRABAJOS)

  if (!datos.trabajoExiste) {
    return (
      <main className="co-page">
        <div className="co-container">
          <section className="co-comentarios">
            <h2>No encontramos este trabajo</h2>
            <p className="co-detalle" style={{ marginBottom: 16 }}>
              El trabajo no existe o todavía no entró al proceso de revisión.
            </p>
            <button type="button" className="co-btn co-btn-secundario" onClick={volver}>
              Volver a trabajos recibidos
            </button>
          </section>
        </div>
      </main>
    )
  }

  const cargando = datos.cargando || edicion.cargando
  const error = datos.error || edicion.error
  if (cargando || error || !datos.consolidado) {
    return (
      <EstadoCarga
        error={error}
        texto="Cargando el consolidado…"
        onReintentar={() => {
          datos.recargar()
          edicion.recargar()
        }}
      />
    )
  }

  const { criterios } = edicion.datos
  const { trabajo, revisiones } = datos.consolidado
  const hayRevisiones = revisiones.length > 0
  const conNota = revisiones.filter((r) => r.ponderado !== null)

  const promedioGeneral = conNota.length > 0 ? media(conNota.map((r) => r.ponderado)) : null
  const dispersion =
    conNota.length > 0
      ? Math.max(...conNota.map((r) => r.ponderado)) - Math.min(...conNota.map((r) => r.ponderado))
      : null

  const aceptan = revisiones.filter((r) => r.recomendacion === 'Aceptar').length
  const conObservaciones = revisiones.filter(
    (r) => r.recomendacion === 'Aceptar con observaciones',
  ).length

  // La decisión que se propone al abrir la ventana sigue a la mayoría de revisores
  const decisionSugerida =
    aceptan + conObservaciones > revisiones.length / 2 ? 'Aceptar' : 'Rechazar'

  const ultimaEntrega = revisiones.map((r) => r.fechaEntrega).filter(Boolean).sort().at(-1) ?? null

  const decisionPublicada = datos.decision?.publicada ? datos.decision : null
  const borrador = datos.decision && !datos.decision.publicada ? datos.decision : null

  const textoPromedio = promedioGeneral === null ? '—' : promedioGeneral.toFixed(1)

  // Las dos acciones llaman al API; si responde bien se cierra la ventana y se
  // vuelve a pedir la decisión. Si falla, la ventana muestra el mensaje.
  async function registrar(accion, datosDecision) {
    try {
      await accion(trabajo.id, datosDecision)
      setModalAbierto(false)
      datos.recargar()
      return { ok: true }
    } catch (fallo) {
      return { ok: false, error: fallo.message }
    }
  }

  // Al registrar la decisión se muestra un resumen corto detrás de la ventana
  if (modalAbierto) {
    return (
      <main className="co-page">
        <div className="co-container">
          <h1 className="co-titulo-compacto">Consolidado · {trabajo.codigo}</h1>

          <section className="co-tabla-card">
            <div className="co-tabla-wrapper">
              <table className="co-tabla co-tabla--compacta">
                <thead>
                  <tr>
                    <th>REVISOR</th>
                    <th className="co-centro">PONDERADO</th>
                    <th className="co-num">RECOMENDACIÓN</th>
                  </tr>
                </thead>
                <tbody>
                  {revisiones.map((revision) => (
                    <tr key={revision.revisionId}>
                      <td className="co-revisor">
                        {revision.etiqueta} · {revision.nombre}
                      </td>
                      <td className="co-centro co-ponderado">
                        {revision.ponderado === null ? '—' : revision.ponderado.toFixed(1)}
                      </td>
                      <td className="co-num">{revision.recomendacion ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <DecisionFinalModal
          trabajo={trabajo}
          revisiones={revisiones}
          promedio={textoPromedio}
          decisionInicial={decisionSugerida}
          borrador={borrador}
          onCancelar={cerrarModal}
          onGuardarBorrador={(d) => registrar(guardarBorradorDecision, d)}
          onPublicar={(d) => registrar(publicarDecision, d)}
        />
      </main>
    )
  }

  return (
    <main className="co-page">
      <div className="co-container">
        <div className="co-breadcrumb">
          <button type="button" onClick={volver}>
            Trabajos recibidos
          </button>
          <span>›</span>
          <button type="button" onClick={volver}>
            {trabajo.codigo}
          </button>
          <span>›</span>
          <span>Consolidado</span>
        </div>

        {decisionPublicada && (
          <div className="co-banner" role="status">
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
              Decisión final publicada el {formatearFecha(decisionPublicada.fechaPublicacion)}:{' '}
              {decisionPublicada.decision}. El autor de correspondencia recibirá un correo con el
              resultado.
            </p>
          </div>
        )}

        <header className="co-cabecera">
          <div className="co-cabecera-main">
            <div className="co-meta">
              <span className="co-id">{trabajo.codigo}</span>
              {decisionPublicada ? (
                <span className={`co-badge co-tono--${TONOS[decisionPublicada.decision]}`}>
                  Decisión publicada · {decisionPublicada.decision}
                </span>
              ) : (
                <span className="co-estado">
                  En revisión · {revisiones.length} de {trabajo.revisoresAsignados} entregadas
                </span>
              )}
            </div>
            <h1>{trabajo.titulo}</h1>
            <p className="co-detalle">
              {trabajo.eje} · {trabajo.tipo} · {trabajo.autores}
            </p>
          </div>

          <div className="co-lado">
            <div className="co-acciones">
              <button
                type="button"
                className="co-btn co-btn-secundario"
                onClick={() => abrirDocumento(trabajo.enlaceDocumento)}
              >
                Ver documento
              </button>
              <button
                type="button"
                className="co-btn co-btn-primario"
                disabled={!hayRevisiones || Boolean(decisionPublicada)}
                onClick={() => setModalAbierto(true)}
              >
                {decisionPublicada ? 'Decisión publicada' : 'Registrar decisión final'}
              </button>
            </div>
            {borrador && !decisionPublicada && (
              <p className="co-borrador">Borrador de decisión guardado</p>
            )}
          </div>
        </header>

        <ResumenConsolidado
          promedio={promedioGeneral}
          dispersion={dispersion}
          aceptan={aceptan}
          conObservaciones={conObservaciones}
          total={revisiones.length}
          ultimaEntrega={ultimaEntrega}
        />

        <TablaConsolidado
          criterios={criterios}
          revisiones={revisiones}
          promedioGeneral={promedioGeneral}
        />

        {hayRevisiones && <ComentariosReunidos revisiones={revisiones} />}
      </div>
    </main>
  )
}

export default ConsolidadoTrabajo
