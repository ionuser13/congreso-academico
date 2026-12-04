import { useState } from 'react'
import { useAuth } from '../../../auth/hooks/useAuth'
import EstadoCarga from '../../components/EstadoCarga/EstadoCarga'
import EvaluacionRevision from '../../components/EvaluacionRevision/EvaluacionRevision'
import { useBandeja } from '../../hooks/useBandeja'
import { useEdicionRevision } from '../../hooks/useEdicionRevision'
import BandejaVacia from './BandejaVacia'
import FiltrosBandeja from './FiltrosBandeja'
import TarjetaRevision from './TarjetaRevision'
import './RevisionDictamen.css'

const esPendiente = (t) => t.estado === 'Pendiente' || t.estado === 'Vencida'

// Bandeja del revisor (HU-5). Muestra solo las revisiones que HU-4 asignó al
// usuario en sesión; el estado de cada evaluación y los criterios vienen del API.
function RevisionDictamen() {
  const { usuario } = useAuth()
  const bandeja = useBandeja(usuario?.id)
  const edicion = useEdicionRevision()

  const [filtro, setFiltro] = useState('Todas')
  const [revisionSeleccionada, setRevisionSeleccionada] = useState(null)

  const cargando = bandeja.cargando || edicion.cargando
  const error = bandeja.error || edicion.error
  if (cargando || error) {
    return (
      <EstadoCarga
        error={error}
        texto="Cargando su bandeja…"
        onReintentar={() => {
          bandeja.recargar()
          edicion.recargar()
        }}
      />
    )
  }

  const { criterios, cierreRevision, cierreRecepcion } = edicion.datos
  const trabajos = bandeja.tarjetas

  const pendientes = trabajos.filter(esPendiente).length
  const entregadas = trabajos.filter((t) => t.estado === 'Entregada').length
  const vencidas = trabajos.filter((t) => t.estado === 'Vencida').length

  const trabajosFiltrados = trabajos.filter(
    (t) =>
      filtro === 'Todas' ||
      (filtro === 'Pendientes' && esPendiente(t)) ||
      (filtro === 'Entregadas' && t.estado === 'Entregada') ||
      (filtro === 'Vencidas' && t.estado === 'Vencida'),
  )

  const seleccionado = trabajos.find((t) => t.revisionId === revisionSeleccionada)
  if (seleccionado) {
    return (
      <EvaluacionRevision
        trabajo={seleccionado}
        criterios={criterios}
        onVolver={() => setRevisionSeleccionada(null)}
        onCambio={bandeja.recargar}
      />
    )
  }

  if (trabajos.length === 0) return <BandejaVacia cierreRecepcion={cierreRecepcion} />

  return (
    <main className="revision-page">
      <div className="revision-container">
        <section className="revision-heading">
          <div>
            <h1>Mi bandeja de revisión</h1>
            <p>
              {trabajos.length} trabajos asignados
              {cierreRevision
                ? ` · la etapa de revisión cierra el ${cierreRevision.fecha} a las ${cierreRevision.hora}`
                : ''}
            </p>
          </div>

          <div className="revision-stats">
            <article className="revision-stat stat-pendientes">
              <span>PENDIENTES</span>
              <strong>{pendientes}</strong>
            </article>

            <article className="revision-stat stat-entregadas">
              <span>ENTREGADAS</span>
              <strong>{entregadas}</strong>
            </article>
          </div>
        </section>

        <FiltrosBandeja
          filtro={filtro}
          onCambio={setFiltro}
          conteos={{
            Todas: trabajos.length,
            Pendientes: pendientes,
            Entregadas: entregadas,
            Vencidas: vencidas,
          }}
        />

        <div className="revision-work-list">
          {trabajosFiltrados.map((trabajo) => (
            <TarjetaRevision
              key={trabajo.revisionId}
              trabajo={trabajo}
              onAbrir={() => setRevisionSeleccionada(trabajo.revisionId)}
            />
          ))}

          {trabajosFiltrados.length === 0 && (
            <div className="revision-empty">
              <h3>No se encontraron trabajos</h3>
              <p>Cambia el filtro seleccionado para ver más resultados.</p>
              <button type="button" onClick={() => setFiltro('Todas')}>
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default RevisionDictamen
