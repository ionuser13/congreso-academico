import './RevisionDictamen.css'

// Botones de filtro de la bandeja: Todas, Pendientes, Entregadas y Vencidas.
function FiltrosBandeja({ filtro, conteos, onCambio }) {
  return (
    <div className="revision-filters" aria-label="Filtrar trabajos">
      {Object.entries(conteos).map(([opcion, cantidad]) => (
        <button
          key={opcion}
          type="button"
          className={`${filtro === opcion ? 'active' : ''} ${
            opcion === 'Vencidas' ? 'filtro-vencidas' : ''
          }`}
          onClick={() => onCambio(opcion)}
        >
          {opcion} · {cantidad}
        </button>
      ))}
    </div>
  )
}

export default FiltrosBandeja
